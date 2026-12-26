import { CREDITS } from '../credits';
import { RoomPlayer } from '../types';
import { CreditsPlayers } from './CreditsPlayers';
import './CreditsRoll.css';

// The credits from credits.yaml, scrolling by once.
export function CreditsRoll({ players, onDone }: { players: RoomPlayer[]; onDone: () => void }) {
  return (
    <div className="credits">
      <div
        className="credits-roll"
        style={{ animation: `credits-roll ${ROLL_S}s linear both` }}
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

// The group photo grows back when this is over, right as the band comes in after
// "youuuu", 49.4 s after the singing starts.
const ROLL_S = 49;
