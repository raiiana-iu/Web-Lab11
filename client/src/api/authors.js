import { request } from './request.js';

export const list = (query = '', signal) => request('/authors' + query, 'GET', undefined, signal);
export const add = body => request('/authors', 'POST', body);
export const edit = (id, body) => request('/authors/' + id, 'PATCH', body);
export const remove = id => request('/authors/' + id, 'DELETE');