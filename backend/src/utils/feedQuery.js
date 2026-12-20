import { HttpError } from './httpError.js';
import { toObjectId } from './validation.js';

const SORT_FIELDS = { latest: null, liked: 'likesCount', discussed: 'commentsCount' };

/**
 * Cursor (keyset) pagination.
 *
 * The cursor holds the sort values of the last post on the page, and the next page asks for
 * posts after it. Unlike skip/limit, MongoDB never walks over the earlier pages, and a new
 * post at the top does not push an already seen post onto the next page.
 *
 * Cursor format: "<id>" for latest, "<count>_<id>" for the two ranked tabs.
 */
export function buildFeedQuery({ sort = 'latest', cursor }) {
  if (!Object.hasOwn(SORT_FIELDS, sort)) throw new HttpError(400, 'Unknown sort');
  const field = SORT_FIELDS[sort];

  return {
    sort: field ? { [field]: -1, _id: -1 } : { _id: -1 },
    after: cursor ? afterCursor(field, String(cursor)) : {},
    cursorFor: (post) => (field ? `${post[field]}_${post.id}` : String(post.id)),
  };
}

function afterCursor(field, cursor) {
  if (!field) return { _id: { $lt: toObjectId(cursor, 'cursor') } };

  const [count, id] = cursor.split('_');
  if (!/^\d+$/.test(count)) throw new HttpError(400, 'Invalid cursor');
  return {
    $or: [
      { [field]: { $lt: Number(count) } },
      { [field]: Number(count), _id: { $lt: toObjectId(id, 'cursor') } },
    ],
  };
}

/**
 * Match posts by their text or username. Special characters are escaped, so people search for
 * exactly what they type and cannot send a slow regular expression.
 */
export function searchFilter(q) {
  const term = String(q ?? '')
    .trim()
    .slice(0, 50);
  if (!term) return {};
  const pattern = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  return { $or: [{ text: pattern }, { username: pattern }] };
}

/**
 * The shape of a post sent to the client. The image bytes and the full likes and comments
 * arrays stay in the database, so the size of a feed page does not grow with popularity.
 */
export function postView(viewerId) {
  return {
    $project: {
      _id: 0,
      id: '$_id',
      username: 1,
      text: 1,
      createdAt: 1,
      likesCount: 1,
      commentsCount: 1,
      likedBy: { $slice: ['$likes.username', -2] },
      likedByMe: viewerId ? { $in: [viewerId, '$likes.user'] } : { $literal: false },
      image: {
        $cond: [
          { $gt: ['$image.width', 0] },
          {
            url: { $concat: ['/api/posts/', { $toString: '$_id' }, '/image'] },
            width: '$image.width',
            height: '$image.height',
          },
          null,
        ],
      },
    },
  };
}
