import { useState, type FormEvent } from 'react';
import { ApiError } from '../types';
import { createLink } from '../api';
import type { GoLink } from '../types';

interface Props {
  initialSlug?: string;
  onCreated: (link: GoLink) => void;
}

export function LinkForm({ initialSlug = '', onCreated }: Props) {
  const [slug, setSlug] = useState(initialSlug);
  const [destinationUrl, setDestinationUrl] = useState('');
  const [description, setDescription] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});
    setSubmitting(true);
    try {
      const { link } = await createLink({
        slug: slug.trim(),
        destination_url: destinationUrl.trim(),
        description: description.trim() || undefined,
      });
      onCreated(link);
      setSlug('');
      setDestinationUrl('');
      setDescription('');
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fieldErrors.length > 0) {
          const map: Record<string, string> = {};
          for (const fe of err.fieldErrors) map[fe.path] = fe.message;
          setFieldErrors(map);
        } else {
          setFormError(err.message);
        }
      } else {
        setFormError('Something went wrong. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="link-form" onSubmit={handleSubmit} noValidate aria-label="Create a shortcut">
      <div className="field">
        <label htmlFor="slug">Shortcut</label>
        <div className="slug-input">
          <span className="slug-prefix">go/</span>
          <input
            id="slug"
            name="slug"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="oncall"
            aria-invalid={!!fieldErrors.slug}
            aria-describedby={fieldErrors.slug ? 'slug-error' : undefined}
            required
          />
        </div>
        {fieldErrors.slug && (
          <p id="slug-error" className="field-error" role="alert">
            {fieldErrors.slug}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="destination_url">Destination URL</label>
        <input
          id="destination_url"
          name="destination_url"
          type="url"
          value={destinationUrl}
          onChange={(e) => setDestinationUrl(e.target.value)}
          placeholder="https://example.com/runbooks/oncall"
          aria-invalid={!!fieldErrors.destination_url}
          aria-describedby={fieldErrors.destination_url ? 'url-error' : undefined}
          required
        />
        {fieldErrors.destination_url && (
          <p id="url-error" className="field-error" role="alert">
            {fieldErrors.destination_url}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="description">Description (optional)</label>
        <input
          id="description"
          name="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What is this link for?"
        />
      </div>

      {formError && (
        <p className="form-error" role="alert">
          {formError}
        </p>
      )}

      <button type="submit" disabled={submitting}>
        {submitting ? 'Creating…' : 'Create shortcut'}
      </button>
    </form>
  );
}
