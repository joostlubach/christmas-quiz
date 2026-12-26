import { useLayoutEffect, useRef, useState } from 'react';
import { CREDITS } from '../credits';
import { RoomPlayer } from '../types';
import { CreditsPlayers } from './CreditsPlayers';
import './CreditsRoll.css';

// The credits from credits.yaml, scrolling by once.
export function CreditsRoll({ players, onDone }: { players: RoomPlayer[]; onDone: () => void }) {
  const roll = useRef<HTMLDivElement>(null);
  const [seconds, setSeconds] = useState<number>();

  // The same speed however long the credits are.
  useLayoutEffect(() => {
    const screens = roll.current!.offsetHeight / window.innerHeight + 1;
    setSeconds(screens * SECONDS_PER_SCREEN);
  }, []);

  return (
    <div className="credits">
      <div
        ref={roll}
        className="credits-roll"
        style={{ animation: seconds ? `credits-roll ${seconds}s linear both` : 'none' }}
        onAnimationEnd={onDone}
      >
        <header className="credits-section">
          <h1>{CREDITS.title}</h1>
          <p className="credits-subtitle">{CREDITS.subtitle}</p>
        </header>
        {CREDITS.sections.map((section) => (
          <section key={section.heading} className="credits-section">
            <h2>{section.heading}</h2>
            {section.cast?.map(({ role, name }) => (
              <div key={role} className="credits-cast">
                <span>{role}</span>
                <span>{name}</span>
              </div>
            ))}
            {section.players && <CreditsPlayers players={players} />}
            {section.logo && <img className="credits-logo" src={section.logo} alt="" />}
            {section.lines?.map((line) => <p key={line}>{line}</p>)}
          </section>
        ))}
      </div>
    </div>
  );
}

const SECONDS_PER_SCREEN = 20;
