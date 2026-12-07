import { request } from './request.js';

export const list = (query = '', signal) => request('/books' + query, 'GET', undefined, signal);
export const add = body => request('/books', 'POST', body);
export const edit = (id, body) => request('/books/' + id, 'PATCH', body);
export const remove = id => request('/books/' + id, 'DELETE');
export const stats = () => request('/stats');