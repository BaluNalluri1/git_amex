import { Link, useSearchParams } from 'react-router-dom';

export function NotFoundPage() {
  const [searchParams] = useSearchParams();
  const slug = searchParams.get('slug') ?? '';

  return (
    <main className="page not-found">
      <h1>go/{slug} doesn't exist yet</h1>
      <p>Nobody has created that shortcut. Want to be the first?</p>
      <Link className="cta" to={slug ? `/?create=${encodeURIComponent(slug)}` : '/'}>
        Create go/{slug || '…'}
      </Link>
    </main>
  );
}
