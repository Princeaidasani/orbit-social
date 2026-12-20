import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { after, before, beforeEach, describe, test } from 'node:test';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';

// The config is read when the app is imported, so these come before the dynamic imports.
process.env.JWT_SECRET = 'test-secret';
process.env.MONGODB_URI = 'unused';
process.env.CLIENT_URL = 'https://app.example.com/';

const { createApp } = await import('../src/app.js');
const { connectDb } = await import('../src/config/db.js');
const { Post } = await import('../src/models/Post.js');
const { User } = await import('../src/models/User.js');

const photo = await readFile(new URL('../scripts/seed-images/hills.jpg', import.meta.url));
const app = createApp();
let mongo;
let api;
let testCount = 0;

/** Create an account and return helpers that send requests as that person. */
async function member(username) {
  const res = await api
    .post('/api/auth/signup')
    .send({ username, email: `${username}@example.com`, password: 'password1' })
    .expect(201);
  const auth = { Authorization: `Bearer ${res.body.token}` };
  return {
    username,
    get: (url) => api.get(url).set(auth),
    post: (url) => api.post(url).set(auth),
    put: (url) => api.put(url).set(auth),
    delete: (url) => api.delete(url).set(auth),
    async write(text) {
      const { body } = await api.post('/api/posts').set(auth).field('text', text).expect(201);
      return body.post;
    },
  };
}

before(async () => {
  mongo = await MongoMemoryServer.create();
  await connectDb(mongo.getUri('test'));
});

after(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

beforeEach(async () => {
  await Promise.all([User.deleteMany(), Post.deleteMany()]);
  // Each test comes from its own address, so one test cannot use up another's rate limit.
  testCount += 1;
  api = request.agent(app).set('X-Forwarded-For', `10.0.0.${testCount}`);
});

describe('accounts', () => {
  test('signs up, logs in, and never returns or stores the plain password', async () => {
    await member('asha');
    const { body } = await api
      .post('/api/auth/login')
      .send({ email: 'ASHA@example.com', password: 'password1' })
      .expect(200);
    assert.deepEqual(Object.keys(body.user).sort(), ['email', 'id', 'username']);
    const me = await api.get('/api/auth/me').set('Authorization', `Bearer ${body.token}`).expect(200);
    assert.equal(me.body.user.username, 'asha');
    const stored = await User.findOne({ username: 'asha' }).select('+passwordHash');
    assert.match(stored.passwordHash, /^\$2/);
  });

  test('rejects duplicates, weak input, wrong passwords and query injection', async () => {
    await member('asha');
    const signup = (body) => api.post('/api/auth/signup').send(body);
    const duplicate = await signup({
      username: 'Asha',
      email: 'x@example.com',
      password: 'password1',
    }).expect(409);
    assert.ok(duplicate.body.fields.username);
    const weak = await signup({ username: 'a', email: 'nope', password: '123' }).expect(400);
    assert.deepEqual(Object.keys(weak.body.fields).sort(), ['email', 'password', 'username']);
    await api.post('/api/auth/login').send({ email: 'asha@example.com', password: 'wrong' }).expect(401);
    await api
      .post('/api/auth/login')
      .send({ email: { $ne: null }, password: 'password1' })
      .expect(400);
  });

  test('slows down password guessing', async () => {
    const guess = () => api.post('/api/auth/login').send({ email: 'a@example.com', password: 'guess' });
    for (let i = 0; i < 20; i += 1) await guess().expect(401);
    await guess().expect(429);
  });
});

describe('posts', () => {
  test('accepts text, an image, or both, but not neither', async () => {
    const asha = await member('asha');
    const text = await asha.write('Hello');
    assert.equal(text.image, null);

    const image = await asha.post('/api/posts').attach('image', photo, 'hills.jpg').expect(201);
    assert.equal(image.body.post.text, '');
    assert.equal(image.body.post.image.width, 1200);

    await asha.post('/api/posts').field('text', 'Both').attach('image', photo, 'hills.jpg').expect(201);
    await asha.post('/api/posts').field('text', '   ').expect(400);

    const file = await api.get(image.body.post.image.url).expect(200).expect('Content-Type', 'image/jpeg');
    assert.ok(photo.equals(file.body));
  });

  test('rejects guests, fake images and files that are too large', async () => {
    const asha = await member('asha');
    await api.post('/api/posts').field('text', 'Hi').expect(401);
    await asha
      .post('/api/posts')
      .attach('image', Buffer.from('<script>alert(1)</script>'), {
        filename: 'a.jpg',
        contentType: 'image/jpeg',
      })
      .expect(400);
    await asha
      .post('/api/posts')
      .attach('image', Buffer.alloc(2 * 1024 * 1024 + 1), 'big.jpg')
      .expect(413);
  });

  test('only the author can delete a post', async () => {
    const [asha, ravi] = [await member('asha'), await member('ravi')];
    const post = await asha.write('Mine');
    await ravi.delete(`/api/posts/${post.id}`).expect(404);
    await asha.delete(`/api/posts/${post.id}`).expect(204);
    await api.get(`/api/posts/${post.id}`).expect(404);
  });
});

describe('feed', () => {
  async function readAll(query) {
    const pages = [];
    let cursor = null;
    do {
      const { body } = await api
        .get('/api/posts')
        .query({ ...query, limit: 3, ...(cursor && { cursor }) })
        .expect(200);
      pages.push(body.posts);
      cursor = body.nextCursor;
    } while (cursor);
    return pages;
  }

  test('is public and pages through every post once, newest first', async () => {
    const asha = await member('asha');
    for (let i = 1; i <= 7; i += 1) await asha.write(`Post ${i}`);
    const pages = await readAll({});
    assert.deepEqual(
      pages.map((page) => page.length),
      [3, 3, 1],
    );
    assert.deepEqual(
      pages.flat().map((post) => post.text),
      [7, 6, 5, 4, 3, 2, 1].map((n) => `Post ${n}`),
    );
  });

  test('a new post does not repeat old ones on the next page', async () => {
    const asha = await member('asha');
    for (let i = 1; i <= 4; i += 1) await asha.write(`Post ${i}`);
    const first = await api.get('/api/posts?limit=2').expect(200);
    await asha.write('Breaking news');
    const second = await api.get(`/api/posts?limit=2&cursor=${first.body.nextCursor}`).expect(200);
    assert.deepEqual(
      second.body.posts.map((post) => post.text),
      ['Post 2', 'Post 1'],
    );
  });

  test('ranks by likes and comments, with ties split across pages', async () => {
    const [asha, ravi] = [await member('asha'), await member('ravi')];
    const posts = [];
    for (let i = 1; i <= 5; i += 1) posts.push(await asha.write(`Post ${i}`));
    await asha.put(`/api/posts/${posts[1].id}/like`).expect(200);
    await ravi.put(`/api/posts/${posts[1].id}/like`).expect(200);
    await ravi.put(`/api/posts/${posts[0].id}/like`).expect(200);
    await ravi.post(`/api/posts/${posts[2].id}/comments`).send({ text: 'Hi' }).expect(201);

    const texts = async (sort) => (await readAll({ sort })).flat().map((post) => post.text);
    assert.deepEqual(await texts('liked'), ['Post 2', 'Post 1', 'Post 5', 'Post 4', 'Post 3']);
    assert.deepEqual(await texts('discussed'), ['Post 3', 'Post 5', 'Post 4', 'Post 2', 'Post 1']);
  });

  test('searches text and usernames, page by page, and treats symbols as plain text', async () => {
    const [asha, ravi] = [await member('asha'), await member('ravi')];
    await asha.write('Learning REACT today');
    await ravi.write('100% done (finally)');
    await asha.write('react again');
    await ravi.write('I asked Asha about it');
    const find = async (q, sort) => (await readAll({ q, sort })).flat().map((post) => post.text);
    assert.deepEqual(await find('react'), ['react again', 'Learning REACT today']);
    assert.deepEqual(await find('react', 'liked'), ['react again', 'Learning REACT today']);
    assert.equal((await find('asha')).length, 3);
    assert.deepEqual(await find('(finally)'), ['100% done (finally)']);
    assert.deepEqual(await find('.*'), []);
  });

  test('filters by username and rejects bad input', async () => {
    const [asha, ravi] = [await member('asha'), await member('ravi')];
    await asha.write('From Asha');
    await ravi.write('From Ravi');
    const { body } = await api.get('/api/posts?username=ravi').expect(200);
    assert.deepEqual(
      body.posts.map((post) => post.text),
      ['From Ravi'],
    );
    await api.get('/api/posts?sort=random').expect(400);
    await api.get('/api/posts?cursor=abc').expect(400);
    await api.get('/api/posts?sort=liked&cursor=5').expect(400);
  });
});

describe('likes and comments', () => {
  test('saves usernames, and repeated or simultaneous likes count once', async () => {
    const [asha, ravi] = [await member('asha'), await member('ravi')];
    const post = await asha.write('Like me');
    const url = `/api/posts/${post.id}/like`;
    await Promise.all(Array.from({ length: 8 }, () => ravi.put(url).expect(200)));
    const liked = await asha.put(url).expect(200);
    assert.equal(liked.body.post.likesCount, 2);
    assert.equal(liked.body.post.likedByMe, true);
    const likes = await api.get(`/api/posts/${post.id}/likes`).expect(200);
    assert.deepEqual(likes.body, { usernames: ['asha', 'ravi'], total: 2 });

    await Promise.all(Array.from({ length: 4 }, () => ravi.delete(url).expect(200)));
    const after = await ravi.get(`/api/posts/${post.id}`).expect(200);
    assert.equal(after.body.post.likesCount, 1);
    assert.equal(after.body.post.likedByMe, false);
  });

  test('adds comments and pages back through older ones', async () => {
    const [asha, ravi] = [await member('asha'), await member('ravi')];
    const post = await asha.write('Talk to me');
    const url = `/api/posts/${post.id}/comments`;
    for (let i = 1; i <= 5; i += 1) {
      const { body } = await ravi
        .post(url)
        .send({ text: `Comment ${i}` })
        .expect(201);
      assert.equal(body.commentsCount, i);
      assert.equal(body.comment.username, 'ravi');
    }
    const newest = await api.get(`${url}?limit=3`).expect(200);
    assert.deepEqual(
      newest.body.comments.map((c) => c.text),
      ['Comment 3', 'Comment 4', 'Comment 5'],
    );
    const older = await api.get(`${url}?limit=3&before=${newest.body.nextCursor}`).expect(200);
    assert.deepEqual(
      older.body.comments.map((c) => c.text),
      ['Comment 1', 'Comment 2'],
    );
    assert.equal(older.body.nextCursor, null);
    await ravi.post(url).send({ text: '  ' }).expect(400);
    await api.post(url).send({ text: 'Guest' }).expect(401);
  });

  test('a comment can be deleted by its writer or the post author, and nobody else', async () => {
    const [asha, ravi, zoya] = [await member('asha'), await member('ravi'), await member('zoya')];
    const post = await asha.write('Moderated');
    const url = `/api/posts/${post.id}/comments`;
    const add = async () => (await ravi.post(url).send({ text: 'Hi' }).expect(201)).body.comment.id;
    const [first, second] = [await add(), await add()];
    await zoya.delete(`${url}/${first}`).expect(404);
    await ravi.delete(`${url}/${first}`).expect(200);
    const { body } = await asha.delete(`${url}/${second}`).expect(200);
    assert.equal(body.commentsCount, 0);
  });
});

test('CORS and headers let the deployed frontend read data and show images', async () => {
  const res = await api.get('/api/health').set('Origin', 'https://app.example.com').expect(200);
  assert.equal(res.headers['access-control-allow-origin'], 'https://app.example.com');
  assert.equal(res.headers['cross-origin-resource-policy'], 'cross-origin');
});

test('the database holds only two collections: users and posts', async () => {
  const collections = await mongoose.connection.db.listCollections().toArray();
  assert.deepEqual(collections.map((c) => c.name).sort(), ['posts', 'users']);
});
