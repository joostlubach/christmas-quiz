import { useEffect, useRef, useState } from 'react';
import { api, ApiError } from '../../api';
import { t } from '../../texts';

// There's deliberately no input: the password is typed blind. The server
// checks it, so it isn't in the page's source.
export function HostSetup({ onClaimed }: { onClaimed: (hostToken: string) => void }) {
  const [error, setError] = useState<string | null>(null);
  const typed = useRef('');

  const onKey = useRef<(e: KeyboardEvent) => void>(() => {});
  onKey.current = (e) => {
    if (e.key.length !== 1 || e.metaKey || e.ctrlKey || e.altKey) return;
    typed.current = (typed.current + e.key.toLowerCase()).slice(-PASSWORD_LENGTH);
    if (typed.current.length < PASSWORD_LENGTH) return;
    api.claimHost(typed.current).then(
      ({ hostToken }) => onClaimed(hostToken),
      (err: Error) => setError(err instanceof ApiError && err.status === 403 ? null : err.message),
    );
  };
  useEffect(() => {
    const listener = (e: KeyboardEvent) => onKey.current(e);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);

  return (
    <div className="page">
      <h1 className="title">{t('host.setup.title')}</h1>
      {error && <p className="error-text">{error}</p>}
    </div>
  );
}

// Matches HOST_PASSWORD on the server.
const PASSWORD_LENGTH = 9;
