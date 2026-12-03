// Stores the admin JWT in localStorage. For stricter security, move it to an httpOnly cookie set by the API.
const KEY = 'baigToursToken';
export const getToken = () => (typeof window === 'undefined' ? null : window.localStorage.getItem(KEY));
export const setToken = (t: string) => window.localStorage.setItem(KEY, t);
export const clearToken = () => window.localStorage.removeItem(KEY);
