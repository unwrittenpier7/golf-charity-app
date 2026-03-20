const TOKEN_KEY = "gcsp_token";
const USER_KEY = "gcsp_user";

type StoredUser = {
  id: string;
  role: "user" | "admin";
};

export const authStore = {
  getToken() {
    if (typeof window === "undefined") {
      return null;
    }

    return window.localStorage.getItem(TOKEN_KEY);
  },

  setToken(token: string) {
    if (typeof window === "undefined") {
      return;
    }

    window.localStorage.setItem(TOKEN_KEY, token);
  },

  getUser(): StoredUser | null {
    if (typeof window === "undefined") {
      return null;
    }

    const raw = window.localStorage.getItem(USER_KEY);
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as StoredUser;
    } catch {
      return null;
    }
  },

  setUser(user: StoredUser) {
    if (typeof window === "undefined") {
      return;
    }

    window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  },

  setSession(session: { token: string; user: StoredUser }) {
    this.setToken(session.token);
    this.setUser(session.user);
  },

  clearToken() {
    if (typeof window === "undefined") {
      return;
    }

    window.localStorage.removeItem(TOKEN_KEY);
  },

  clearUser() {
    if (typeof window === "undefined") {
      return;
    }

    window.localStorage.removeItem(USER_KEY);
  },

  clearSession() {
    this.clearToken();
    this.clearUser();
  },

  isAuthenticated() {
    return Boolean(this.getToken() && this.getUser());
  }
};
