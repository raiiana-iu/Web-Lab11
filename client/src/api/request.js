let token = JSON.parse(localStorage.getItem('session') || 'null')?.token;
let unauthorized = () => {};
export function configure(value, handler) {
  token = value;
  unauthorized = handler;
}

export async function request(path, method = 'GET', body, signal) {
  const sent = token;
  const res = await fetch(import.meta.env.VITE_API_URL + path, {
    method,
    signal,
    headers: {
      ...(sent ? { Authorization: 'Bearer ' + sent } : {}),
      ...(body ? { 'Content-Type': 'application/json' } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });
  if (res.status === 401 && sent && sent === token)
    unauthorized();
  if (res.status === 204)
    return null;

  const data = await res.json();
  if (!res.ok)
    throw new Error(data.error + (data.details ? ' — ' + data.details : ''));

  return {
    data,
    total: Number(res.headers.get('X-Total-Count'))
  };
}