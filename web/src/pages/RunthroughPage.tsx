import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { runthroughApi } from '../api';
import { t } from '../texts';
import { HostRoomView } from '../types';
import { HostCategory } from './host/HostCategory';
import { HostFinal } from './host/HostFinal';
import { HostJumpBox } from './host/HostJumpBox';
import { HostLeaderboard } from './host/HostLeaderboard';
import { HostQuestion } from './host/HostQuestion';
import { HostReveal } from './host/HostReveal';
import { HostStory } from './host/HostStory';
import { RunthroughArrows } from './host/RunthroughArrows';

// The slides one by one, as the big screen shows them, for checking them.
// NPCs have answered everything before each slide; nothing is stored.
export function RunthroughPage() {
  const number = Number(useParams().slide ?? 1);
  const navigate = useNavigate();
  const [view, setView] = useState<HostRoomView | null>(null);
  const [missing, setMissing] = useState(false);
  const [jumping, setJumping] = useState(false);

  useEffect(() => {
    setMissing(false);
    runthroughApi.getSlide(number).then(setView, () => setMissing(true));
  }, [number]);

  // Cmd+Shift+G opens the Go To box, as on /host.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!e.metaKey || !e.shiftKey || e.code !== 'KeyG') return;
      e.preventDefault();
      setJumping(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const go = (to: number) => {
    if (view && to >= 1 && to <= view.deck.length) navigate(`/runthrough/${to}`);
  };

  return (
    <>
      <div className="runthrough-badge">
        {t('host.runthrough')} · {number}
        {view && ` / ${view.deck.length}`}
      </div>
      <RunthroughArrows onBack={() => go(number - 1)} onForward={() => go(number + 1)} />
      {missing ? (
        <div className="page">{t('runthrough.missing')}</div>
      ) : !view ? (
        <div className="page">{t('common.loading')}</div>
      ) : (
        <Slide key={number} view={view} />
      )}
      {jumping && view && (
        <HostJumpBox
          totalSlides={view.deck.length}
          onJump={(index) => go(index + 1)}
          onClose={() => setJumping(false)}
        />
      )}
    </>
  );
}

function Slide({ view }: { view: HostRoomView }) {
  switch (view.status) {
    case 'category':
      return <HostCategory view={view} />;
    case 'story':
      return <HostStory view={view} />;
    case 'question':
      return <HostQuestion view={view} />;
    case 'reveal':
      return (
        <HostReveal
          view={view}
          onAdvance={() => {}}
          onGrade={() => {}}
          onRule={() => {}}
          loadAnswer={() => Promise.reject(new Error('Not in the runthrough'))}
        />
      );
    case 'leaderboard':
      return <HostLeaderboard view={view} />;
    case 'ended':
      return <HostFinal view={view} />;
    default:
      return null;
  }
}
