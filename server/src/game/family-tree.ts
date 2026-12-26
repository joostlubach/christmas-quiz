import { Family } from './types';

// How many parts are right: per family each parent, the baby and the cord.
// `selection` is a flattened Placement.
export function countRightPlacements(selection: number[], families: Family[]): number {
  const right = correctSelection(families);
  return right.filter((value, i) => selection[i] === value).length;
}

export function correctSelection(families: Family[]): number[] {
  return flattenPlacement(correctPlacement(families));
}

export function correctPlacement(families: Family[]): Placement {
  const kids = sortedKids(families);
  const mothers = sortedMothers(families);
  return {
    babies: kids.map(({ family }) => families.indexOf(family)),
    cords: kids.map(({ family, birthMother }) =>
      mothers.findIndex((mother) => mother.family === family && mother.name === family.mothers[birthMother]),
    ),
    mothers: mothers.map(({ family }) => families.indexOf(family)),
  };
}

export function flattenPlacement({ babies, cords, mothers }: Placement): number[] {
  return [...babies, ...cords, ...mothers];
}

// Whether each baby's whole family is right: the parents, the baby and the cord.
export function rightFamilies(selection: number[], families: Family[]): boolean[] {
  const right = correctPlacement(families);
  const count = right.babies.length;
  return right.babies.map(
    (family, b) =>
      selection[b] === family &&
      selection[count + b] === right.cords[b] &&
      right.mothers.every((home, m) => home !== family || selection[count * 2 + m] === family),
  );
}

// What players get to see: names only, sorted so the order doesn't leak the answer.
export function familyNames(families: Family[]): { fathers: string[]; mothers: string[]; babies: string[] } {
  return {
    fathers: families.map(({ father }) => father),
    mothers: sortedMothers(families).map(({ name }) => name),
    babies: sortedKids(families).map(({ name }) => name),
  };
}

export interface Placement {
  // Per baby: the family it's in.
  babies: number[];
  // Per baby: the mother the cord goes to.
  cords: number[];
  // Per mother: the family she's in.
  mothers: number[];
}

function sortedKids(families: Family[]) {
  return families
    .flatMap((family) => family.kids.map((kid) => ({ ...kid, family })))
    .sort((a, b) => a.name.localeCompare(b.name));
}

function sortedMothers(families: Family[]) {
  return families
    .flatMap((family) => family.mothers.map((name) => ({ name, family })))
    .sort((a, b) => a.name.localeCompare(b.name));
}
