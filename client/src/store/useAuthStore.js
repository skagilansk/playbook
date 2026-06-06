/**
 * useAuthStore.js — Authentication state
 *
 * Persists the JWT token and user profile in localStorage so the session
 * survives page reloads. All other stores read `useAuthStore.getState().token`
 * via the api.js client automatically.
 */
import { create } from 'zustand';

const TOKEN_KEY = 'pb_token';
const USER_KEY  = 'pb_user';

function loadFromStorage() {
  try {
    return {
      token: localStorage.getItem(TOKEN_KEY) || null,
      user:  JSON.parse(localStorage.getItem(USER_KEY) || 'null'),
    };
  } catch {
    return { token: null, user: null };
  }
}

const useAuthStore = create((set) => ({
  ...loadFromStorage(),

  // Set user + token after login/register
  setAuth: ({ user, token }) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    set({ user, token });
  },

  // Clear everything on logout
  logout: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    set({ user: null, token: null });
  },

  // Helper
  isLoggedIn: () => {
    const { token } = loadFromStorage();
    return !!token;
  },
}));

export default useAuthStore;
