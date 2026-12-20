/**
 * Fills the database with sample people and posts, so a new deployment is not an empty page.
 * Run: npm run seed
 * Safe to run again: it only replaces posts written by the sample accounts below.
 */
import { readFile } from 'node:fs/promises';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDb } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { readImage } from '../src/middleware/upload.js';
import { Post } from '../src/models/Post.js';
import { User } from '../src/models/User.js';

const PASSWORD = 'demo12345';
const USERNAMES = ['demo', 'ananya', 'rohit_k', 'meera', 'kabir', 'zoya', 'dev_patel'];

// Oldest first. `likes` is how many of the sample people like the post.
const POSTS = [
  { by: 'kabir', hoursAgo: 190, text: 'Finished my first 5k without stopping. Slow, but done.', likes: 4 },
  {
    by: 'meera',
    hoursAgo: 171,
    text: "Small thing that helped me: write tomorrow's first task on paper before closing the laptop. Mornings got a lot easier.",
    likes: 5,
    comments: [['zoya', 'Trying this tonight']],
  },
  {
    by: 'rohit_k',
    hoursAgo: 150,
    text: 'Anyone else learning MongoDB? Looking for a study partner, one hour every evening.',
    likes: 2,
    comments: [
      ['dev_patel', 'I am in. Started with aggregation last week.'],
      ['ananya', 'Same here, add me too'],
      ['rohit_k', 'Great, making a group now'],
    ],
  },
  {
    by: 'zoya',
    hoursAgo: 127,
    text: 'What is one app you open every day that is not social media?',
    likes: 3,
    comments: [
      ['kabir', 'A step counter'],
      ['meera', 'Notes. Everything goes in there.'],
      ['ananya', 'The train timetable, sadly'],
      ['dev_patel', 'Calculator'],
      ['rohit_k', 'A dictionary app'],
    ],
  },
  {
    by: 'dev_patel',
    hoursAgo: 101,
    text: 'New desk, same bugs.',
    image: 'desk.jpg',
    likes: 6,
    comments: [
      ['ananya', 'The window view though'],
      ['kabir', 'Coffee placement is risky'],
    ],
  },
  {
    by: 'ananya',
    hoursAgo: 80,
    text: 'Reminder that resting is part of the plan, not a break from it.',
    likes: 5,
  },
  {
    by: 'meera',
    hoursAgo: 62,
    text: 'Read 12 books this year. The goal was 20, and I am still happy with it.',
    likes: 3,
    comments: [['zoya', 'Which one should I start with?']],
  },
  {
    by: 'kabir',
    hoursAgo: 47,
    text: '',
    image: 'hills.jpg',
    likes: 6,
    comments: [
      ['zoya', 'Where is this?'],
      ['kabir', 'On the way to Lonavala, around six'],
    ],
  },
  {
    by: 'rohit_k',
    hoursAgo: 29,
    text: 'Fixed a bug that took four hours. It was a missing await.',
    likes: 4,
    comments: [
      ['dev_patel', 'It is always a missing await'],
      ['meera', 'Four hours is a good time for that one'],
    ],
  },
  {
    by: 'zoya',
    hoursAgo: 20,
    text: 'Street food ranking, no arguments:\n1. Pani puri\n2. Vada pav\n3. Dabeli',
    likes: 4,
    comments: [
      ['ananya', 'Vada pav at two? Arguments.'],
      ['kabir', 'Dabeli deserves better'],
      ['rohit_k', 'Correct list'],
      ['dev_patel', 'Where is misal?'],
    ],
  },
  {
    by: 'dev_patel',
    hoursAgo: 9,
    text: 'If you are preparing for interviews: explain your project out loud to a friend who does not code. You find the gaps very quickly.',
    likes: 3,
  },
  {
    by: 'ananya',
    hoursAgo: 3,
    text: 'Thirty days done. Arrays were easy, graphs were not.',
    image: 'streak.jpg',
    likes: 5,
    comments: [
      ['rohit_k', 'Proud of you! What is next?'],
      ['ananya', 'Dynamic programming, wish me luck'],
    ],
  },
];

async function loadImage(name) {
  if (!name) return undefined;
  return readImage({ buffer: await readFile(new URL(`./seed-images/${name}`, import.meta.url)) });
}

await connectDb(env.mongoUri);

const passwordHash = await bcrypt.hash(PASSWORD, 10);
const people = {};
for (const username of USERNAMES) {
  people[username] = await User.findOneAndUpdate(
    { username },
    { $set: { passwordHash }, $setOnInsert: { email: `${username}@example.com` } },
    { upsert: true, returnDocument: 'after' },
  );
}

await Post.deleteMany({ author: { $in: Object.values(people).map((person) => person._id) } });

for (const { by, hoursAgo, text, image, likes, comments = [] } of POSTS) {
  const createdAt = new Date(Date.now() - hoursAgo * 3_600_000);
  const fans = USERNAMES.filter((name) => name !== by && name !== 'demo').slice(0, likes);
  await Post.create({
    // The id is built from the date, because the feed is sorted by id.
    _id: mongoose.Types.ObjectId.createFromTime(Math.floor(createdAt / 1000)),
    author: people[by]._id,
    username: by,
    text,
    image: await loadImage(image),
    likes: fans.map((username) => ({ user: people[username]._id, username })),
    likesCount: fans.length,
    comments: comments.map(([username, comment], index) => ({
      user: people[username]._id,
      username,
      text: comment,
      createdAt: new Date(createdAt.getTime() + (index + 1) * 11 * 60_000),
    })),
    commentsCount: comments.length,
    createdAt,
  });
}

console.log(`Added ${USERNAMES.length} people and ${POSTS.length} posts.`);
console.log(`Log in with demo@example.com and ${PASSWORD}`);
await mongoose.disconnect();
