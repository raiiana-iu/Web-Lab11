import { request } from './request.js';

export const login = body => request('/auth/login', 'POST', body);
export const register = body => request('/auth/register', 'POST', body);
export const me = () => request('/me');