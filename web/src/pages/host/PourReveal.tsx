import { CocktailGlass } from '../../components/CocktailGlass';
import { PourResult } from '../../components/PourResult';
import { HostGuess } from '../../types';
import './PourReveal.css';

// The recipe, and everyone's glass, best one first.
export function PourReveal({
  ingredients,
  recipe,
  glassMl,
  guesses,
}: {
  ingredients: { name: string; color: string }[];
  recipe: number[];
  glassMl: number;
  guesses: HostGuess[];
}) {
  const best = [...guesses].sort((a, b) => b.value - a.value);
  return (
    <>
      <PourResult ingredients={ingredients} poured={recipe} glassMl={glassMl} />
      <div className="pour-gallery">
        {best.map((g, i) => (
          <figure key={g.playerId} className={i === 0 ? 'best' : ''}>
            <CocktailGlass poured={g.selection ?? []} colors={ingredients.map(({ color }) => color)} glassMl={glassMl} />
            <figcaption>{g.name}</figcaption>
            {g.value}%
          </figure>
        ))}
      </div>
    </>
  );
}
