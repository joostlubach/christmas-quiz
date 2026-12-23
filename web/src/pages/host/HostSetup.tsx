import { useState } from 'react';
import { t } from '../../texts';

export function HostSetup({
  createRoom,
  onCreated,
}: {
  // Resolves to the new room's host token.
  createRoom: () => Promise<string>;
  onCreated: (hostToken: string) => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const create = async () => {
    setLoading(true);
    setError(null);
    try {
      onCreated(await createRoom());
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <h1 className="title">{t('host.setup.title')}</h1>
      <div className="card">
        <button className="btn btn-primary btn-lg" disabled={loading} onClick={create}>
          {t('host.setup.createRoom')}
        </button>
        {error && <p className="error-text">{error}</p>}
      </div>
    </div>
  );
}
