import { avatarSrc } from '../avatar';
import { RoomPlayer } from '../types';
import './CreditsPlayers.css';

// Everyone who joined, alphabetically.
export function CreditsPlayers({ players }: { players: RoomPlayer[] }) {
  const sorted = [...players].sort((a, b) => a.name.localeCompare(b.name));
  return (
    <div className="credits-players">
      {sorted.map(({ id, avatar, name }) => (
        <figure key={id}>
          <img src={avatarSrc(avatar)} alt="" className="avatar-img" />
          <figcaption>{name}</figcaption>
        </figure>
      ))}
    </div>
  );
}
