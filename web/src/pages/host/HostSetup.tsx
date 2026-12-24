import { useEffect, useRef, useState } from 'react';
import { api, ApiError } from '../../api';
import { t } from '../../texts';

// There's deliberately no input: the password is typed blind, then Enter. The server
// checks it, so it isn't in the page's source.
export function HostSetup({ onClaimed }: { onClaimed: (hostToken: string) => void }) {
  const [error, setError] = useState<string | null>(null);
  const typed = useRef('');

  const onKey = useRef<(e: KeyboardEvent) => void>(() => {});
  onKey.current = (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key.length === 1) typed.current += e.key;
    if (e.key !== 'Enter' || !typed.current) return;
    const password = typed.current;
    typed.current = '';
    api.claimHost(password).then(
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
