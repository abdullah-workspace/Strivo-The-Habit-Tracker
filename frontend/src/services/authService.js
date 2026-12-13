import api, { TOKEN_STORAGE_KEY } from './api';

function persistSession(data) {
  window.localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
  return data.user;
}

const authService = {
  async login(credentials) {
    const { data } = await api.post('/auth/login', credentials);
    return persistSession(data);
  },

  async register(details) {
    const { data } = await api.post('/auth/register', details);
    return persistSession(data);
  },

  async getCurrentUser() {
    const { data } = await api.get('/auth/me');
    return data.user;
  },

  async logout() {
    try {
      const { data } = await api.post('/auth/logout', {});
      return data;
    } finally {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  },

  clearSession() {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
};

export default authService;
