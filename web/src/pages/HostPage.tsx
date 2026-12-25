import { useCallback, useEffect, useRef, useState } from 'react'
import { api, isStaleSession } from '../api'
import { audio } from '../audio'
import { GameMode, gameMode } from '../gameMode'
import { useCreditsCue } from '../hooks/useCreditsCue'
import { preloadReactionSounds } from '../reactions'
import { MuteToggle } from '../components/MuteToggle'
import { JoinQrCorner } from '../components/JoinQrCode'
import { MusicNotes } from '../components/MusicNotes'
import { ReactionCallouts } from '../components/ReactionCallouts'
import { usePolling } from '../hooks/usePolling'
import { t } from '../texts'
import { FAIRY_PHOTO } from './host/FairyPhoto'
import { HostCategory } from './host/HostCategory'
import { HostFinal } from './host/HostFinal'
import { HostIntro } from './host/HostIntro'
import { HostJumpBox } from './host/HostJumpBox'
import { HostLobby } from './host/HostLobby'
import { HostQuestion } from './host/HostQuestion'
import { HostReveal } from './host/HostReveal'
import { HostSetup } from './host/HostSetup'
import { HostStory } from './host/HostStory'
import { HostTopFive } from './host/HostTopFive'
import { SlideNumber } from './host/SlideNumber'

interface Session {
  hostToken: string;
}

// Where the session and the restart flag are kept.
const STORAGE_KEY = 'xmas_host';
const RESTART_KEY = 'xmas_host_restart';
const RUNTHROUGH = 'runthrough';
const LOBBY_MUSIC_VOLUME = 0.6;
// Kept well under the lobby music so it stays in the background.
const QUIZ_MUSIC_VOLUME = 0.2;
// The screens that belong to the current question's category (for its backdrop).
const IN_CATEGORY: string[] = ['category', 'story', 'intro', 'question', 'reveal'];

export function HostPage() {
  const [round, setRound] = useState(0);
  return <HostRoom key={round} onRestart={() => setRound((r) => r + 1)} />;
}

function HostRoom({ onRestart }: { onRestart: () => void }) {
  const host = api;
  const [restarting, setRestarting] = useState(() => sessionStorage.getItem(RESTART_KEY) !== null);
  const [session, setSession] = useState<Session | null>(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw && !restarting ? JSON.parse(raw) : null;
  });
  const creating = useRef(false);
  const lastMode = useRef<GameMode | null>(null);
  const [jumping, setJumping] = useState(false);

  useEffect(() => {
    audio.preloadMusic('background', 'quizMusic', 'storyMusic', 'ending', 'credits', 'angels');
    preloadReactionSounds();
  }, []);

  const fetchView = useCallback(() => {
    if (!session) return Promise.reject(new Error('no session'));
    return host.getHostView(session.hostToken);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  const { data: view, error } = usePolling(fetchView, 1200, Boolean(session));

  useEffect(() => {
    if (!isStaleSession(error)) return;
    localStorage.removeItem(STORAGE_KEY);
    setSession(null);
  }, [error]);

  const lastDeckIndex = useRef<number | null>(null);
  useEffect(() => {
    if (!view || view.deckIndex === lastDeckIndex.current) return;
    lastDeckIndex.current = view.deckIndex;
    if (view.slide?.imageUrl === FAIRY_PHOTO) audio.play('angels');
    else audio.stop('angels');
  }, [view]);

  useEffect(() => {
    if (!view) return;
    const mode = gameMode(view.status, view.slide?.groupPhoto);
    if (mode === lastMode.current) return;
    lastMode.current = mode;
    if (mode === 'lobby') audio.loop('background', LOBBY_MUSIC_VOLUME);
    else audio.stop('background');
    if (mode === 'story') audio.loop('storyMusic', QUIZ_MUSIC_VOLUME);
    else audio.stop('storyMusic');
    if (mode === 'questions') audio.loop('quizMusic', QUIZ_MUSIC_VOLUME);
    else audio.stop('quizMusic');
    if (mode === 'ending') audio.loop('ending', 1);
    else audio.stop('ending');
    if (mode === 'credits') audio.loop('credits', 1);
    else audio.stop('credits');
  }, [view]);

  const handleCreated = (hostToken: string) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ hostToken }));
    setSession({ hostToken });
  };

  useEffect(() => {
    // Guarded by a ref rather than `restarting`, so StrictMode's double
    // effect run doesn't create two rooms.
    const restart = sessionStorage.getItem(RESTART_KEY);
    if (restart === null || creating.current) return;
    creating.current = true;
    sessionStorage.removeItem(RESTART_KEY);
    const old = localStorage.getItem(STORAGE_KEY);
    localStorage.removeItem(STORAGE_KEY);
    host.createRoom(old ? JSON.parse(old).hostToken : '', restart === RUNTHROUGH).then(
      ({ hostToken }) => handleCreated(hostToken),
      () => {},
    ).finally(() => setRestarting(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Starts over with a fresh room, which the flag says to create. Not by
  // reloading the page: the browser would block the music until a click.
  const newRoom = (withNpcs: boolean) => {
    sessionStorage.setItem(RESTART_KEY, withNpcs ? RUNTHROUGH : '1');
    onRestart();
  };

  // Cmd+Shift+G opens the Go To box: a slide, a new room or the final standings.
  // Cmd+Shift+\ calls time on the question; whoever hasn't answered gets no points.
  // Cmd+Shift+Left and Right go a slide back or forward, except during a question.
  const onShortcut = useRef<(e: KeyboardEvent) => void>(() => {});
  onShortcut.current = (e) => {
    if (!e.metaKey || !e.shiftKey) return;
    if (e.code === 'KeyG' && session) {
      e.preventDefault();
      setJumping(true);
    } else if (e.code === 'Backslash' && view?.status === 'question') {
      e.preventDefault();
      advance();
    } else if ((e.code === 'ArrowLeft' || e.code === 'ArrowRight') && session && !(e.target instanceof HTMLInputElement)) {
      e.preventDefault();
      host.step(session.hostToken, e.code === 'ArrowLeft' ? -1 : 1);
    }
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => onShortcut.current(e);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const creditsCued = useCreditsCue(view, (index) => {
    if (session) host.goTo(session.hostToken, index).catch(() => {});
  });

  const start = () => session && host.startGame(session.hostToken);
  const advance = () => session && view && host.advance(session.hostToken, view.status);

  // Not during a question, so a stray press can't cut everyone off.
  const onSpace = useRef<() => void>(() => {});
  onSpace.current = () => {
    if (!view) return;
    if (view.status === 'lobby') {
      if (view.playerCount > 0 || view.runthrough) start();
    } else if (view.status !== 'question') {
      advance();
    }
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      onSpace.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Also true on the group photo and the credits, which come after the final standings.
  const over = Boolean(view?.deck.slice(0, view.deckIndex + 1).some((slide) => slide.kind === 'final'));

  return (
    <>
      <MuteToggle />
      {restarting || (session && !view) ? (
        <div className="page">{t('common.loading')}</div>
      ) : !session || !view ? (
        <HostSetup onClaimed={handleCreated} />
      ) : (
        <>
          {view.category?.backdrop === 'music' && IN_CATEGORY.includes(view.status) && <MusicNotes />}
          {view.runthrough && <div className="runthrough-badge">{t('host.runthrough')}</div>}
          {view.status === 'lobby' && <HostLobby view={view} hostToken={session.hostToken} onStart={start} />}
          {view.status === 'category' && <HostCategory view={view} onNext={advance} />}
          {view.status === 'story' && <HostStory view={view} creditsCued={creditsCued} onNext={advance} />}
          {view.status === 'intro' && <HostIntro view={view} onStart={advance} />}
          {view.status === 'question' && <HostQuestion view={view} />}
          {view.status === 'reveal' && view.question?.type === 'top_five' && <HostTopFive view={view} onNext={advance} />}
          {view.status === 'reveal' && view.question?.type !== 'top_five' && (
            <HostReveal
              view={view}
              onNext={advance}
              loadAnswer={(playerId) => host.getPlayerAnswer(session!.hostToken, playerId)}
            />
          )}
          {view.status === 'ended' && <HostFinal view={view} onNext={advance} />}
          <ReactionCallouts reactions={view.reactions ?? []} />
          {view.status !== 'lobby' && <SlideNumber index={view.deckIndex} />}
          {view.status !== 'lobby' && !over && <JoinQrCorner />}
          {jumping && session && (
            <HostJumpBox
              totalSlides={view.deck.length}
              onJump={(index) => host.goTo(session.hostToken, index)}
              inProgress={view.status !== 'lobby' && !over}
              onNewRoom={newRoom}
              onResume={() => host.resume(session.hostToken)}
              onFinish={() => host.finish(session.hostToken)}
              onClose={() => setJumping(false)}
            />
          )}
        </>
      )}
    </>
  );
}
