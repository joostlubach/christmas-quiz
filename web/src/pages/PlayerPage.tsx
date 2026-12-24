import { useCallback, useEffect, useRef, useState } from 'react';
import { api, isStaleSession } from '../api';
import { keepAudioUnlocked } from '../audioSequencer';
import { preloadDragSounds } from '../components/DragCanvas';
import { HamLine, MultiSelectAnswer, SketchAnswer, TextAnswer, TextsAnswer, PinAnswer, TraceAnswer, FloorsAnswer } from '../types';
import { usePolling } from '../hooks/usePolling';
import { audio } from '../audio';
import { canReact } from '../reactions';
import { MuteToggle } from '../components/MuteToggle';
import { ReactionBar } from '../components/ReactionBar';
import { PlayerJoin } from './player/PlayerJoin';
import { PlayerLobby } from './player/PlayerLobby';
import { PlayerLookUp } from './player/PlayerLookUp';
import { PlayerReveal } from './player/PlayerReveal';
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
  const lastStatus = useRef<string | null>(null);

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
    preloadDragSounds();
    audio.preloadMusic('fidatidime', 'died');
    audio.preload('coin');
  }, []);

  useEffect(() => {
    if (isStaleSession(error)) {
      localStorage.removeItem(STORAGE_KEY);
      setSession(null);
    }
  }, [error]);

  useEffect(() => {
    if (!view || view.status === lastStatus.current) return;
    lastStatus.current = view.status;
    if (view.status === 'ended' && view.rank !== 1) audio.play('died');
  }, [view]);

  const handleJoined = (playerId: string, playerToken: string) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ playerId, playerToken }));
    setSession({ playerId, playerToken });
  };

  const answer = (value: number | string[][] | SketchAnswer | HamLine | MultiSelectAnswer | TraceAnswer | TextAnswer | TextsAnswer | PinAnswer | FloorsAnswer) => {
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
          ) : view.status === 'reveal' && view.revealedQuestion && !view.awaitingGrading ? (
            <PlayerReveal view={view} question={view.revealedQuestion} />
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
