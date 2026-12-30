const API_BASE =
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost/luckyCorp_backend";

export const API_BASE_URL = API_BASE;
export const ADMIN_API = `${API_BASE}/admin`;
export const AUTH_API = `${API_BASE}/auth`;
export const IMAGE_BASE_URL = `${API_BASE}/`;