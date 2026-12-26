import { CREDITS } from '../credits';
import './CreditsPhotos.css';

// The bloopers on the cork board, left and right of the credits, fading in one by
// one. The top left is for the group photo (see HostGroupPhoto).
export function CreditsPhotos() {
  return (
    <div className="credits-photos">
      {CREDITS.bloopers.map((image, i) => (
        <img key={image} src={image} alt="" style={{ animationDelay: `${FIRST_AFTER_S + i * EVERY_S}s` }} />
      ))}
    </div>
  );
}

// The last of the seven lands a few seconds before the end of CreditsRoll.
const FIRST_AFTER_S = 3;
const EVERY_S = 6;
