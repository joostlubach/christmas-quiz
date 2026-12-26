import { useCallback, useEffect, useRef, useState } from 'react'
import { api, isStaleSession } from '../api'
import { audio } from '../audio'
import { JoinQrCorner } from '../components/JoinQrCode'
import { MusicNotes } from '../components/MusicNotes'
import { MuteToggle } from '../components/MuteToggle'
import { ReactionCallouts } from '../components/ReactionCallouts'
import { GameMode, gameMode } from '../gameMode'
import { useCreditsCue } from '../hooks/useCreditsCue'
import { useLightsProgress } from '../hooks/useLightsProgress'
import { usePolling } from '../hooks/usePolling'
import { preloadImages } from '../preloadImages'
import { preloadReactionSounds } from '../reactions'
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
import { HostTaboo } from './host/HostTaboo'
import { HostTopFive } from './host/HostTopFive'
import { SlideNumber } from './host/SlideNumber'

interface Session {
  hostToken: string;
}

// Where the session and the restart flag are kept.
const STORAGE_KEY = 'xmas_host';
const RESTART_KEY = 'xmas_host_restart';
const LOBBY_MUSIC_VOLUME = 0.6;
const ENDING_MUSIC_VOLUME = 0.6;
// Kept well under the lobby music so it stays in the background.
const QUIZ_MUSIC_VOLUME = 0.15;
// The question music comes in louder, then slowly settles to that.
const QUIZ_MUSIC_START_VOLUME = 0.45;
// An act ends in silence; the next one's title brings the music back.
const ACT_FADE_OUT_MS = 6_000;
const ACT_FADE_IN_MS = 3_000;
// By then the screen should have followed; if not, Space works again.
const ADVANCE_TIMEOUT_MS = 3_000;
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
    document.documentElement.classList.add('host-mode');
    return () => document.documentElement.classList.remove('host-mode');
  }, []);

  useEffect(() => {
    audio.preloadMusic('background', 'quizMusic', 'storyMusic', 'ending', 'credits', 'angels', 'fairySpeech', 'fairySpell', 'fairyDream');
    preloadReactionSounds();
    preloadImages();
  }, []);
  useLightsProgress();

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
    if (view.slide?.imageUrl === FAIRY_PHOTO) audio.play('angels', 0.3);
    else audio.stop('angels');
  }, [view]);

  useEffect(() => {
    if (!view) return;
    const mode = gameMode(view.status, view.slide?.groupPhoto, view.deck[view.deckIndex]?.kind);
    if (mode === lastMode.current) return;
    const fadeInMs = lastMode.current === 'act-end' ? ACT_FADE_IN_MS : undefined;
    const fadeOutMs = mode === 'act-end' ? ACT_FADE_OUT_MS : undefined;
    lastMode.current = mode;
    if (mode === 'lobby') audio.loop('background', LOBBY_MUSIC_VOLUME);
    else audio.stop('background');
    if (mode === 'story') audio.loop('storyMusic', QUIZ_MUSIC_VOLUME, undefined, fadeInMs);
    else audio.stop('storyMusic', fadeOutMs);
    if (mode === 'questions') audio.loop('quizMusic', QUIZ_MUSIC_VOLUME, QUIZ_MUSIC_START_VOLUME);
    else audio.stop('quizMusic', fadeOutMs);
    if (mode === 'ending') audio.loop('ending', ENDING_MUSIC_VOLUME);
    else audio.stop('ending');
    if (mode === 'credits') audio.playOnce('credits', 1);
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
    host.createRoom(old ? JSON.parse(old).hostToken : '').then(
      ({ hostToken }) => handleCreated(hostToken),
      () => {},
    ).finally(() => setRestarting(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Not on a question that was answered before, which is closed until it's restarted.
  const answering = view?.status === 'question' && view.questionStartedAt !== null;

  // Starts over with a fresh room, which the flag says to create. Not by
  // reloading the page: the browser would block the music until a click.
  const reset = () => {
    if (!window.confirm(t('host.jump.confirmReset'))) return;
    sessionStorage.setItem(RESTART_KEY, '1');
    onRestart();
  };

  // J opens the Go To box.
  // Left and Right go a slide back or forward, a question counting as one.
  // Not while people are answering: then only J works, for Time's up.
  const onShortcut = useRef<(e: KeyboardEvent) => void>(() => {});
  onShortcut.current = (e) => {
    if (e.metaKey || e.shiftKey || e.altKey || e.ctrlKey || e.repeat) return;
    if (!session || jumping || e.target instanceof HTMLInputElement) return;
    const step = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : null;
    if (e.key === 'j') setJumping(true);
    else if (!step) return;
    else if (!answering) host.step(session.hostToken, step);
    e.preventDefault();
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => onShortcut.current(e);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const goTo = (index: number) => {
    if (session) host.goTo(session.hostToken, index).catch(() => {});
  };
  const creditsCued = useCreditsCue(view, goTo);

  const restartQuestion = () => {
    if (session && window.confirm(t('host.question.confirmRestart'))) host.restartQuestion(session.hostToken);
  };
  const start = () => session && host.startGame(session.hostToken);
  // The screen follows a moment after the press. Until then, another press would
  // skip the slide that's on its way.
  const advancingFrom = useRef<string | null>(null);
  const screen = view ? `${view.deckIndex} ${view.status}` : null;
  useEffect(() => {
    advancingFrom.current = null;
  }, [screen]);
  const advance = () => {
    if (!session || !view || advancingFrom.current === screen) return;
    advancingFrom.current = screen;
    const release = () => {
      if (advancingFrom.current === screen) advancingFrom.current = null;
    };
    window.setTimeout(release, ADVANCE_TIMEOUT_MS);
    return host.advance(session.hostToken, view.status).catch(release);
  };

  // Not while people are answering, so a stray press can't cut everyone off.
  const onSpace = useRef<() => void>(() => {});
  onSpace.current = () => {
    if (!view) return;
    if (view.status === 'lobby') {
      if (view.playerCount > 0) start();
    } else if (!answering) {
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
          {view.status === 'lobby' && <HostLobby view={view} hostToken={session.hostToken} onStart={start} />}
          {view.status === 'category' && <HostCategory view={view} />}
          {view.status === 'story' && <HostStory view={view} creditsCued={creditsCued} onCreditsDone={() => goTo(view.deckIndex + 1)} />}
          {view.status === 'intro' && <HostIntro view={view} />}
          {view.status === 'question' && (
            <HostQuestion view={view} onRestart={restartQuestion} />
          )}
          {view.status === 'reveal' && view.question?.type === 'top_five' && (
            <HostTopFive view={view} onRestart={restartQuestion} />
          )}
          {view.status === 'reveal' && view.question?.type === 'taboo' && (
            <HostTaboo view={view} onRestart={restartQuestion} />
          )}
          {view.status === 'reveal' && view.question?.type !== 'top_five' && view.question?.type !== 'taboo' && (
            <HostReveal
              view={view}
              loadAnswer={(playerId) => host.getPlayerAnswer(session!.hostToken, playerId)}
              onRestart={restartQuestion}
            />
          )}
          {view.status === 'ended' && <HostFinal view={view} />}
          <ReactionCallouts reactions={view.reactions ?? []} />
          {view.status !== 'lobby' && <SlideNumber index={view.deckIndex} status={view.status} />}
          {view.status !== 'lobby' && !over && <JoinQrCorner />}
          {jumping && session && (
            <HostJumpBox
              totalSlides={view.deck.length}
              current={view.deckIndex}
              loadDeck={() => host.getDeck(session.hostToken)}
              onJump={(index) => host.goTo(session.hostToken, index)}
              onTimeUp={answering ? advance : undefined}
              onReset={reset}
              onClose={() => setJumping(false)}
            />
          )}
        </>
      )}
    </>
  );
}
