import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { deleteLink, listLinks } from '../api';
import { ApiError, type GoLink } from '../types';
import { LinkForm } from '../components/LinkForm';
import { LinkList } from '../components/LinkList';

export function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [links, setLinks] = useState<GoLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const prefillSlug = searchParams.get('create') ?? '';

  const refresh = useCallback(async (q: string) => {
    setLoading(true);
    setLoadError(null);
    try {
      const { links } = await listLinks(q);
      setLinks(links);
    } catch (err) {
      setLoadError(err instanceof ApiError ? err.message : 'Failed to load shortcuts.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => refresh(query), 200);
    return () => clearTimeout(timeout);
  }, [query, refresh]);

  async function handleDelete(slug: string) {
    if (!confirm(`Delete go/${slug}? This can't be undone.`)) return;
    try {
      await deleteLink(slug);
      setLinks((prev) => prev.filter((l) => l.slug !== slug));
    } catch (err) {
      alert(err instanceof ApiError ? err.message : 'Failed to delete shortcut.');
    }
  }

  return (
    <main className="page">
      <header className="page-header">
        <h1>go-links</h1>
        <p>Create short, memorable internal links your team can type from anywhere.</p>
      </header>

      <section aria-labelledby="create-heading">
        <h2 id="create-heading">Create a shortcut</h2>
        <LinkForm
          initialSlug={prefillSlug}
          onCreated={(link) => {
            setLinks((prev) => [link, ...prev]);
            if (prefillSlug) setSearchParams({});
          }}
        />
      </section>

      <section aria-labelledby="list-heading">
        <div className="list-header">
          <h2 id="list-heading">Existing shortcuts</h2>
          <input
            type="search"
            aria-label="Search shortcuts"
            placeholder="Search by slug, URL, or description"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        {loadError && <p className="form-error" role="alert">{loadError}</p>}
        <LinkList links={links} loading={loading} onDelete={handleDelete} />
      </section>
    </main>
  );
}
