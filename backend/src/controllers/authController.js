import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { HttpError } from '../utils/httpError.js';
import { signToken } from '../utils/token.js';
import { loginSchema, signupSchema } from '../utils/validation.js';

const publicUser = (user) => ({ id: user._id, username: user.username, email: user.email });
const session = (user) => ({ token: signToken(user), user: publicUser(user) });

// Compared against when the email is unknown, so both kinds of failed login take the same time.
const DUMMY_HASH = bcrypt.hashSync('no-such-user', 10);

export async function signup(req, res) {
  const { username, email, password } = signupSchema.parse(req.body ?? {});
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ username, email, passwordHash });
  res.status(201).json(session(user));
}

export async function login(req, res) {
  const { email, password } = loginSchema.parse(req.body ?? {});
  const user = await User.findOne({ email }).select('+passwordHash');
  const matches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !matches) throw new HttpError(401, 'Wrong email or password');
  res.json(session(user));
}

export async function me(req, res) {
  const user = await User.findById(req.user.id);
  if (!user) throw new HttpError(401, 'This account no longer exists');
  res.json({ user: publicUser(user) });
}
