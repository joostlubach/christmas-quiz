import { useCallback, useEffect, useRef, useState } from 'react'
import { api, isStaleSession, runthroughApi } from '../api'
import { audio } from '../audio'
import { preloadReactionSounds } from '../reactions'
import { MuteToggle } from '../components/MuteToggle'
import { JoinQrCorner } from '../components/JoinQrCode'
import { MusicNotes } from '../components/MusicNotes'
import { ReactionCallouts } from '../components/ReactionCallouts'
import { usePolling } from '../hooks/usePolling'
import { t } from '../texts'
import { HostCategory } from './host/HostCategory'
import { HostFinal } from './host/HostFinal'
import { HostFinale } from './host/HostFinale'
import { HostIntro } from './host/HostIntro'
import { HostJumpBox } from './host/HostJumpBox'
import { HostLeaderboard } from './host/HostLeaderboard'
import { HostLobby } from './host/HostLobby'
import { HostQuestion } from './host/HostQuestion'
import { HostReveal } from './host/HostReveal'
import { HostSetup } from './host/HostSetup'
import { HostStory } from './host/HostStory'

interface Session {
  hostToken: string;
}

// Where the session and the restart flag are kept, apart for the runthrough page.
const HOST_KEYS = { storage: 'xmas_host', restart: 'xmas_host_restart' };
const RUNTHROUGH_KEYS = { storage: 'xmas_runthrough', restart: 'xmas_runthrough_restart' };
const RUNTHROUGH = 'runthrough';
// The final-lap music announces the start of this many closing questions.
const FINAL_LAP_QUESTIONS = 1;
// Kept well under the lobby tarantella so it stays in the background.
const QUIZ_MUSIC_VOLUME = 0.2;
// The screens that belong to the current question's category (for its backdrop).
const IN_CATEGORY: string[] = ['category', 'story', 'intro', 'question', 'reveal'];

// With `runthrough`, the big screen of the runthrough room: NPCs play every
// avatar, and a fresh room starts right away, without a lobby.
export function HostPage({ runthrough = false }: { runthrough?: boolean }) {
  const host = runthrough ? runthroughApi : api;
  const keys = runthrough ? RUNTHROUGH_KEYS : HOST_KEYS;
  const [restarting, setRestarting] = useState(() => pendingRestart(keys, runthrough) !== null);
  const [session, setSession] = useState<Session | null>(() => {
    const raw = localStorage.getItem(keys.storage);
    return raw && !restarting ? JSON.parse(raw) : null;
  });
  const creating = useRef(false);
  const lastStatus = useRef<string | null>(null);
  const [jumping, setJumping] = useState(false);

  useEffect(() => {
    audio.preloadMusic('background', 'quizMusic', 'finalLap', 'standings');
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
    if (runthrough) {
      newRoom(true);
    } else {
      localStorage.removeItem(keys.storage);
      setSession(null);
    }
  }, [error]);

  useEffect(() => {
    if (!view || view.status === lastStatus.current) return;
    const previousStatus = lastStatus.current;
    lastStatus.current = view.status;
    if (view.status === 'lobby') audio.loop('background', 1);
    else audio.stop('background');
    const videoSplash = view.status === 'category' && Boolean(view.category?.videoUrl);
    if (view.status !== 'lobby' && view.status !== 'ended' && !videoSplash) {
      audio.loop('quizMusic', QUIZ_MUSIC_VOLUME);
    }
    else audio.stop('quizMusic');
    if (view.status === 'ended') audio.play('standings');
    else audio.stop('standings');
    // On the category splash if the question has one, else on its story or intro.
    const startsQuestion =
      view.status === 'category' ||
      (view.status === 'story' && previousStatus !== 'category' && previousStatus !== 'reveal') ||
      (view.status === 'intro' && previousStatus !== 'category' && previousStatus !== 'story');
    if (startsQuestion && view.currentQuestionIndex === view.totalQuestions - FINAL_LAP_QUESTIONS) {
      audio.play('finalLap');
    }
  }, [view]);

  const handleCreated = (hostToken: string) => {
    localStorage.setItem(keys.storage, JSON.stringify({ hostToken }));
    setSession({ hostToken });
  };

  useEffect(() => {
    // Guarded by a ref rather than `restarting`, so StrictMode's double
    // effect run doesn't create two rooms.
    const restart = pendingRestart(keys, runthrough);
    if (restart === null || creating.current) return;
    creating.current = true;
    sessionStorage.removeItem(keys.restart);
    createRoom(restart === RUNTHROUGH).then(
      (hostToken) => handleCreated(hostToken),
      () => {},
    ).finally(() => setRestarting(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The runthrough room starts right away.
  const createRoom = async (withNpcs: boolean) => {
    const { hostToken } = await host.createRoom(withNpcs);
    if (runthrough) await host.startGame(hostToken);
    return hostToken;
  };

  // Reloads into a fresh room; the flag tells the reloaded page to create it.
  const newRoom = (withNpcs: boolean) => {
    sessionStorage.setItem(keys.restart, withNpcs ? RUNTHROUGH : '1');
    localStorage.removeItem(keys.storage);
    window.location.reload();
  };

  // Cmd+Shift+G opens the Go To box: a question, a new room, the finale or the results.
  // Cmd+Shift+\ calls time on the question; whoever hasn't answered gets no points.
  const onShortcut = useRef<(e: KeyboardEvent) => void>(() => {});
  onShortcut.current = (e) => {
    if (!e.metaKey || !e.shiftKey) return;
    if (e.code === 'KeyG' && session) {
      e.preventDefault();
      setJumping(true);
    } else if (e.code === 'Backslash' && view?.status === 'question') {
      e.preventDefault();
      advance();
    }
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => onShortcut.current(e);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const start = () => session && host.startGame(session.hostToken);
  const advance = () => session && view && host.advance(session.hostToken, view.status);

  // Not during a real question, so a stray press can't cut everyone off.
  const onSpace = useRef<() => void>(() => {});
  onSpace.current = () => {
    if (!view) return;
    if (view.status === 'lobby') {
      if (view.playerCount > 0 || view.runthrough) start();
    } else if (view.status !== 'ended' && (view.status !== 'question' || view.runthrough)) {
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

  return (
    <>
      <MuteToggle />
      {restarting || (session && !view) ? (
        <div className="page">{t('common.loading')}</div>
      ) : !session || !view ? (
        <HostSetup createRoom={() => createRoom(false)} onCreated={handleCreated} />
      ) : (
        <>
          {view.category?.backdrop === 'music' && IN_CATEGORY.includes(view.status) && <MusicNotes />}
          {view.runthrough && <div className="runthrough-badge">{t('host.runthrough')}</div>}
          {view.status === 'lobby' && <HostLobby view={view} onStart={start} />}
          {view.status === 'category' && <HostCategory view={view} onNext={advance} />}
          {view.status === 'story' && <HostStory view={view} onNext={advance} />}
          {view.status === 'intro' && <HostIntro view={view} onStart={advance} />}
          {view.status === 'question' && <HostQuestion view={view} onSkip={advance} />}
          {view.status === 'reveal' && (
            <HostReveal
              view={view}
              onNext={advance}
              onGrade={(correctAnswer) => session && host.grade(session.hostToken, correctAnswer)}
              onRule={(pick) => session && host.rule(session.hostToken, pick)}
              loadAnswer={(playerId) => host.getPlayerAnswer(session!.hostToken, playerId)}
            />
          )}
          {view.status === 'leaderboard' && <HostLeaderboard view={view} onNext={advance} />}
          {view.status === 'finale' && <HostFinale onNext={advance} />}
          {view.status === 'ended' && <HostFinal view={view} />}
          <ReactionCallouts reactions={view.reactions ?? []} />
          {!runthrough && view.status !== 'lobby' && view.status !== 'finale' && view.status !== 'ended' && (
            <JoinQrCorner joinCode={view.joinCode} />
          )}
          {jumping && session && (
            <HostJumpBox
              totalQuestions={view.totalQuestions}
              onJump={(index) => host.goTo(session.hostToken, index)}
              inProgress={view.status !== 'lobby' && view.status !== 'ended'}
              onNewRoom={newRoom}
              onResume={() => host.resume(session.hostToken)}
              onFinale={() => host.finish(session.hostToken)}
              onResults={() => host.finish(session.hostToken, true)}
              onClose={() => setJumping(false)}
            />
          )}
        </>
      )}
    </>
  );
}

// The restart flag's value: the room to create on load, if any. The runthrough
// page also makes one when it has no room yet.
function pendingRestart(keys: typeof HOST_KEYS, runthrough: boolean): string | null {
  const flag = sessionStorage.getItem(keys.restart);
  if (flag !== null) return flag;
  return runthrough && !localStorage.getItem(keys.storage) ? RUNTHROUGH : null;
}
