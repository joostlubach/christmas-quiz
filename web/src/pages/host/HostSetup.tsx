import { useEffect, useRef, useState } from 'react';
import { api, ApiError } from '../../api';
import { t } from '../../texts';

// There's deliberately no input: the password is typed blind and sent after a
// short pause (or Enter), which also clears typos. The server
// checks it, so it isn't in the page's source. On localhost it lets anyone in.
export function HostSetup({ onClaimed }: { onClaimed: (hostToken: string) => void }) {
  const [error, setError] = useState<string | null>(null);
  const typed = useRef('');
  const pause = useRef<number>();

  const onKey = useRef<(e: KeyboardEvent) => void>(() => {});
  onKey.current = (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key.length === 1) typed.current += e.key;
    else if (e.key !== 'Enter') return;
    window.clearTimeout(pause.current);
    if (e.key === 'Enter') submit();
    else pause.current = window.setTimeout(submit, PAUSE_MS);
  };
  const submit = () => {
    const password = typed.current;
    typed.current = '';
    if (password) claim(password);
  };
  const claim = (password: string) => {
    api.claimHost(password).then(
      ({ hostToken }) => onClaimed(hostToken),
      (err: Error) => setError(err instanceof ApiError && err.status === 403 ? null : err.message),
    );
  };
  // Once, or StrictMode's double effect run could create two rooms.
  const claimed = useRef(false);
  useEffect(() => {
    if (window.location.hostname !== 'localhost' || claimed.current) return;
    claimed.current = true;
    claim('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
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

const PAUSE_MS = 800;
