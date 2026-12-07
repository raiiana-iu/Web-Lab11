export const genres = ['fiction', 'non-fiction', 'fantasy', 'science', 'history', 'mystery', 'other'];

export default function BookForm({ book, authors, onSave, busy, onCancel }) {
  return (
    <form onSubmit={e => {
      e.preventDefault();

      const d = Object.fromEntries(new FormData(e.target));

      onSave({
        ...d,
        year: Number(d.year),
        read: d.read === 'on',
        rating: d.read === 'on' && d.rating ? Number(d.rating) : null,
        tags: d.tags.split(',').map(t => t.trim()).filter(Boolean)
      });
    }}>
      <input
        name='title'
        placeholder='Title'
        defaultValue={book?.title}
        required
        maxLength={100}
      />

      <select name='author' defaultValue={book?.author?.id} required>
        <option value=''>Choose author</option>

        {authors.map(a => (
          <option key={a.id} value={a.id}>
            {a.name}
          </option>
        ))}
      </select>

      <input
        name='year'
        type='number'
        min='1000'
        max={new Date().getFullYear()}
        defaultValue={book?.year}
        required
        placeholder='Year'
      />

      <select name='genre' defaultValue={book?.genre || 'other'}>
        {genres.map(g => (
          <option key={g}>{g}</option>
        ))}
      </select>

      <label>
        <input
          type='checkbox'
          name='read'
          defaultChecked={book?.read}
        />
        Read
      </label>

      <input
        name='rating'
        type='number'
        min='1'
        max='5'
        defaultValue={book?.rating ?? ''}
        placeholder='Rating'
      />

      <input
        name='tags'
        defaultValue={book?.tags?.join(',')}
        placeholder='Tags, comma separated'
      />

      <button disabled={busy}>Save book</button>
      {book && (
        <button type='button' onClick={onCancel}>
          Cancel
        </button>
      )}
    </form>
  );
}