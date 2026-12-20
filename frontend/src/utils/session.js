const KEY = 'orbit-session';

/** The saved login: { token, user }. Reads are guarded because some browsers block storage. */
export const session = {
  read() {
    try {
      return JSON.parse(localStorage.getItem(KEY));
    } catch {
      return null;
    }
  },
  save(value) {
    localStorage.setItem(KEY, JSON.stringify(value));
  },
  clear() {
    localStorage.removeItem(KEY);
  },
  /** Called when the server refuses the token. AuthContext listens and logs the user out. */
  expire() {
    window.dispatchEvent(new Event('session-expired'));
  },
};
