import { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext.jsx';
import * as books from '../api/books.js';
import * as authors from '../api/authors.js';
import BookForm, { genres } from '../components/BookForm.jsx';

export default function BooksPage() {
  const { user, logout } = useAuth();
  const [items, setItems] = useState([]),
    [people, setPeople] = useState([]),
    [stats, setStats] = useState(null),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false),
    [loading, setLoading] = useState(true),
    [editing, setEditing] = useState(null),
    [authorEdit, setAuthorEdit] = useState(null),
    [version, setVersion] = useState(0),
    [total, setTotal] = useState(0),
    [filters, setFilters] = useState({
      q: '',
      genre: '',
      read: '',
      author: '',
      tag: '',
      sort: 'createdAt',
      order: 'desc',
      page: 1
    });

  useEffect(() => {
    const c = new AbortController();
    setLoading(true);

    const q = new URLSearchParams(
      Object.entries(filters).filter(([, v]) => v !== '')
    );

    Promise.all([
      books.list('?' + q, c.signal),
      authors.list('', c.signal),
      books.stats()
    ])
      .then(([b, a, s]) => {
        if (c.signal.aborted) return;

        setItems(b.data);
        setTotal(b.total);
        setPeople(a.data);
        setStats(s.data);
      })
      .catch(e => {
        if (!c.signal.aborted) setError(e.message);
      })
      .finally(() => {
        if (!c.signal.aborted) setLoading(false);
      });

    return () => c.abort();
  }, [filters, version]);

  async function change(action, done = () => {}) {
    setBusy(true);
    setError('');

    try {
      await action();
      done();
      setVersion(v => v + 1);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  function filter(k, v) {
    setFilters(f => ({
      ...f,
      [k]: v,
      page: k === 'page' ? v : 1
    }));
  }

  return (
    <main>
      <h1>Reading List</h1>

      <p>
        {user.email} ({user.role}){' '}
        <button onClick={() => logout()}>Log out</button>
      </p>

      <p role='alert'>{error}</p>

      <h2>Authors</h2>

      <form
        key={authorEdit?.id || 'new' + version}
        onSubmit={e => {
          e.preventDefault();

          const d = Object.fromEntries(new FormData(e.target));

          const body = {
            name: d.name,
            ...(d.born ? { born: Number(d.born) } : {})
          };

          change(
            () => authorEdit
              ? authors.edit(authorEdit.id, body)
              : authors.add(body),
            () => setAuthorEdit(null)
          );
        }}
      >
        <input
          name='name'
          defaultValue={authorEdit?.name}
          placeholder='Author name'
          required
        />

        <input
          name='born'
          type='number'
          defaultValue={authorEdit?.born}
          placeholder='Birth year'
        />

        <button disabled={busy}>
          {authorEdit ? 'Save author' : 'Add author'}
        </button>

        {authorEdit && (
          <button type='button' onClick={() => setAuthorEdit(null)}>
            Cancel
          </button>
        )}
      </form>

      <ul>
        {people.map(a => (
          <li key={a.id}>
            {a.name}{' '}
            {user.role === 'admin' && (
              <>
                <button
                  disabled={busy}
                  onClick={() => setAuthorEdit(a)}
                >
                  Edit
                </button>

                <button
                  disabled={busy}
                  onClick={() => change(() => authors.remove(a.id))}
                >
                  Delete
                </button>
              </>
            )}
          </li>
        ))}
      </ul>

      <h2>{editing ? 'Edit book' : 'Add book'}</h2>

      <BookForm
        key={editing?.id || 'new' + version}
        book={editing}
        authors={people}
        busy={busy}
        onCancel={() => setEditing(null)}
        onSave={d => change(
          () => editing
            ? books.edit(editing.id, d)
            : books.add(d),
          () => setEditing(null)
        )}
      />

      <h2>My books</h2>

      {stats && (
        <p>
          Total: {stats.totalBooks} | Read: {stats.readCount} | Unread: {stats.unreadCount} | Average: {stats.averageRating?.toFixed(1) ?? 'N/A'}
        </p>
      )}

      <input
        placeholder='Search title'
        value={filters.q}
        onChange={e => filter('q', e.target.value)}
      />

      <input
        placeholder='Tag'
        value={filters.tag}
        onChange={e => filter('tag', e.target.value)}
      />

      {Object.entries({
        genre: ['', ...genres],
        read: ['', 'true', 'false'],
        sort: ['createdAt', 'title', 'year', 'rating'],
        order: ['desc', 'asc']
      }).map(([k, opts]) => (
        <select
          aria-label={k}
          key={k}
          value={filters[k]}
          onChange={e => filter(k, e.target.value)}
        >
          {opts.map(o => (
            <option key={o} value={o}>
              {o || 'All ' + k}
            </option>
          ))}
        </select>
      ))}

      <select
        value={filters.author}
        onChange={e => filter('author', e.target.value)}
      >
        <option value=''>All authors</option>

        {people.map(a => (
          <option key={a.id} value={a.id}>
            {a.name}
          </option>
        ))}
      </select>

      {loading ? (
        <p>Loading...</p>
      ) : items.length === 0 ? (
        <p>No books found.</p>
      ) : (
        <ul>
          {items.map(b => (
            <li key={b.id}>
              <strong>{b.title}</strong> — {b.author?.name} ({b.year}) · {b.genre} · {b.read ? 'Read' : 'Unread'} · {b.rating ?? 'Not rated'} · {b.tags.join(', ')}{' '}

              <button
                disabled={busy}
                onClick={() => setEditing(b)}
              >
                Edit
              </button>

              <button
                disabled={busy}
                onClick={() => change(() => books.edit(b.id, {
                  read: !b.read,
                  rating: null
                }))}
              >
                Toggle read
              </button>

              <button
                disabled={busy}
                onClick={() => change(() => books.remove(b.id))}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}

      <button
        disabled={filters.page === 1}
        onClick={() => filter('page', filters.page - 1)}
      >
        Previous
      </button>

      {' '}Page {filters.page}{' '}

      <button
        disabled={filters.page * 10 >= total}
        onClick={() => filter('page', filters.page + 1)}
      >
        Next
      </button>
    </main>
  );
}