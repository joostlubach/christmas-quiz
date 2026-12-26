import { CocktailGlass } from './CocktailGlass';
import './PourResult.css';

// A poured glass and what's in it, next to the recipe if given.
export function PourResult({
  ingredients,
  poured,
  recipe,
  glassMl,
}: {
  ingredients: { name: string; color: string }[];
  poured: number[];
  recipe?: number[];
  glassMl: number;
}) {
  return (
    <div className="pour-result">
      <CocktailGlass poured={poured} colors={ingredients.map(({ color }) => color)} glassMl={glassMl} />
      <ul>
        {ingredients.map(({ name, color }, i) => (
          <li key={name}>
            <i style={{ background: color }} />
            {name}
            <b>
              {poured[i] ?? 0}
              {recipe && ` / ${recipe[i]}`} ml
            </b>
          </li>
        ))}
      </ul>
    </div>
  );
}
