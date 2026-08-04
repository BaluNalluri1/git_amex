import type { GoLink } from '../types';
import { goLinkUrl } from '../api';

interface Props {
  links: GoLink[];
  loading: boolean;
  onDelete: (slug: string) => void;
}

export function LinkList({ links, loading, onDelete }: Props) {
  if (loading) {
    return <p className="empty-state">Loading shortcuts…</p>;
  }

  if (links.length === 0) {
    return <p className="empty-state">No shortcuts yet. Create the first one above.</p>;
  }

  return (
    <table className="link-table">
      <caption className="sr-only">Existing go-links</caption>
      <thead>
        <tr>
          <th scope="col">Shortcut</th>
          <th scope="col">Destination</th>
          <th scope="col">Clicks</th>
          <th scope="col">Created</th>
          <th scope="col">
            <span className="sr-only">Actions</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {links.map((link) => (
          <tr key={link.slug}>
            <td>
              <a href={goLinkUrl(link.slug)} target="_blank" rel="noreferrer" className="slug-link">
                go/{link.slug}
              </a>
              {link.description && <div className="description">{link.description}</div>}
            </td>
            <td className="destination-cell" title={link.destination_url}>
              {link.destination_url}
            </td>
            <td>{link.click_count}</td>
            <td>{new Date(link.created_at).toLocaleDateString()}</td>
            <td>
              <button
                type="button"
                className="delete-button"
                onClick={() => onDelete(link.slug)}
                aria-label={`Delete go/${link.slug}`}
              >
                Delete
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
