import { Family } from './types';

// The first part mirrors server/src/game/family-tree.ts.
export function countRightPlacements(selection: number[], families: Family[]): number {
  return correctSelection(families).filter((value, i) => selection[i] === value).length;
}

export function correctSelection(families: Family[]): number[] {
  const kids = sortedKids(families);
  const mothers = sortedMothers(families);
  return flattenPlacement({
    babies: kids.map(({ family }) => families.indexOf(family)),
    cords: kids.map(({ family, birthMother }) =>
      mothers.findIndex((mother) => mother.family === family && mother.name === family.mothers[birthMother]),
    ),
    mothers: mothers.map(({ family }) => families.indexOf(family)),
  });
}

export function familyNames(families: Family[]): FamilyNames {
  return {
    fathers: families.map(({ father }) => father),
    mothers: sortedMothers(families).map(({ name }) => name),
    babies: sortedKids(families).map(({ name }) => name),
  };
}

export function flattenPlacement({ babies, cords, mothers }: Placement): number[] {
  return [...babies, ...cords, ...mothers];
}

export function toPlacement(selection: number[], { babies, mothers }: FamilyNames): Placement {
  const at = (i: number) => selection[i] ?? NOWHERE;
  return {
    babies: babies.map((_, b) => at(b)),
    cords: babies.map((_, b) => at(babies.length + b)),
    mothers: mothers.map((_, m) => at(babies.length * 2 + m)),
  };
}

export function markPlacement(given: Placement, right: Placement): PlacementMarks {
  const compare = (key: keyof Placement) => given[key].map((value, i) => value === right[key][i]);
  return { babies: compare('babies'), cords: compare('cords'), mothers: compare('mothers') };
}

// One baby per family: whoever was there goes where this one came from.
export function placeBaby(placement: Placement, baby: number, family: number): Placement {
  const from = placement.babies[baby];
  return cutCords({
    ...placement,
    babies: placement.babies.map((old, b) => (b === baby ? family : family !== NOWHERE && old === family ? from : old)),
  });
}

// `swapWith`, if any, goes where she came from.
export function placeMother(placement: Placement, mother: number, family: number, swapWith?: number): Placement {
  const from = placement.mothers[mother];
  return cutCords({
    ...placement,
    mothers: placement.mothers.map((old, m) => (m === mother ? family : m === swapWith ? from : old)),
  });
}

export function placeCord(placement: Placement, baby: number, cord: number): Placement {
  return { ...placement, cords: placement.cords.map((old, b) => (b === baby ? cord : old)) };
}

export function mothersIn(placement: Placement, family: number): number[] {
  if (family === NOWHERE) return [];
  return placement.mothers.flatMap((home, m) => (home === family ? [m] : []));
}

export interface FamilyNames {
  fathers: string[];
  mothers: string[];
  babies: string[];
}

export interface Placement {
  // Per baby: the family it's in.
  babies: number[];
  // Per baby: the mother the cord goes to.
  cords: number[];
  // Per mother: the family she's in.
  mothers: number[];
}

export type PlacementMarks = Record<keyof Placement, boolean[]>;

export const NOWHERE = -1;

// A cord only holds while the baby and the mother are in the same family.
function cutCords(placement: Placement): Placement {
  return {
    ...placement,
    cords: placement.cords.map((cord, b) => (mothersIn(placement, placement.babies[b]).includes(cord) ? cord : NOWHERE)),
  };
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
