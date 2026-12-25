import { useCallback, useEffect, useState } from 'react';
import { api, isStaleSession } from '../api';
import { keepAudioUnlocked } from '../audioUnlock';
import { usePolling } from '../hooks/usePolling';
import { canReact } from '../reactions';
import { MuteToggle } from '../components/MuteToggle';
import { ReactionBar } from '../components/ReactionBar';
import { PlayerJoin } from './player/PlayerJoin';
import { PlayerLobby } from './player/PlayerLobby';
import { PlayerFinal } from './player/PlayerFinal';
import { PlayerLookUp } from './player/PlayerLookUp';
import { PlayerReveal } from './player/PlayerReveal';
import { PlayerTopFive } from './player/PlayerTopFive';
import { PlayerQuestion } from './player/PlayerQuestion';
import { t } from '../texts';

interface Session {
  playerId: string;
  playerToken: string;
}

const STORAGE_KEY = 'xmas_player';

export function PlayerPage() {
  const [session, setSession] = useState<Session | null>(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  });

  const fetchView = useCallback(() => {
    if (!session) return Promise.reject(new Error('no session'));
    return api.getPlayerView(session.playerId, session.playerToken);
  }, [session]);

  const { data: view, error } = usePolling(fetchView, 1000, Boolean(session));

  useEffect(() => {
    document.documentElement.classList.add('player-mode');
    return () => document.documentElement.classList.remove('player-mode');
  }, []);

  useEffect(() => {
    keepAudioUnlocked();
  }, []);

  useEffect(() => {
    if (isStaleSession(error)) {
      localStorage.removeItem(STORAGE_KEY);
      setSession(null);
    }
  }, [error]);

  const handleJoined = (playerId: string, playerToken: string) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ playerId, playerToken }));
    setSession({ playerId, playerToken });
  };

  const answer = (value: number | number[]) => {
    if (!session) return;
    api.submitAnswer(session.playerId, session.playerToken, value).catch(() => {});
  };

  return (
    <>
      <MuteToggle />
      {session && !view ? (
        <div className="page">{t('common.loading')}</div>
      ) : !session || !view ? (
        <PlayerJoin onJoined={handleJoined} />
      ) : (
        <div className={canReact(view.status) ? 'with-reaction-bar' : undefined}>
          {view.status === 'lobby' ? (
            <PlayerLobby view={view} />
          ) : view.status === 'question' ? (
            <PlayerQuestion view={view} onAnswer={answer} />
          ) : view.status === 'reveal' && view.revealedQuestion?.type === 'top_five' ? (
            <PlayerTopFive view={view} />
          ) : view.status === 'reveal' && view.revealedQuestion ? (
            <PlayerReveal view={view} question={view.revealedQuestion} />
          ) : view.status === 'ended' ? (
            <PlayerFinal view={view} />
          ) : (
            <PlayerLookUp />
          )}
          <ReactionBar
            playerId={session.playerId}
            playerToken={session.playerToken}
            status={view.status}
          />
        </div>
      )}
    </>
  );
}
