import { CREDITS } from '../credits';
import './CreditsPhotos.css';

// The bloopers on the cork board, left and right of the credits, fading in one by
// one. The top right is for the group photo (see HostGroupPhoto).
export function CreditsPhotos() {
  return (
    <div className="credits-photos">
      {CREDITS.bloopers.map((image, i) => (
        <img key={image} src={image} alt="" style={{ animationDelay: `${FIRST_AFTER_S + i * EVERY_S}s` }} />
      ))}
    </div>
  );
}

const FIRST_AFTER_S = 6;
const EVERY_S = 10;
