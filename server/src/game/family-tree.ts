import { Family } from './types';

// How many ties are right: per baby, one for the family and one for the birth
// mother. `ties` holds one number per baby (see tie), in babyNames order.
export function countRightTies(ties: number[], families: Family[]): number {
  return correctTies(families).reduce((count, right, b) => {
    const tie = ties[b] ?? NO_TIE;
    if (tie < 0 || familyOf(tie) !== familyOf(right)) return count;
    return count + (tie === right ? 2 : 1);
  }, 0);
}

export function correctTies(families: Family[]): number[] {
  return babyNames(families).map((name) => {
    const f = families.findIndex((family) => family.kids.some((kid) => kid.name === name));
    return tie(f, families[f].kids.find((kid) => kid.name === name)!.birthMother);
  });
}

// Alphabetical, so the order doesn't leak the answer.
export function babyNames(families: Family[]): string[] {
  return families.flatMap((family) => family.kids.map((kid) => kid.name)).sort();
}

// A baby's family and who the cord goes to, in one number. `mother` is null without a cord.
export function tie(family: number, mother: number | null): number {
  return family * CORDS_PER_FAMILY + (mother === null ? 0 : mother + 1);
}

function familyOf(tie: number): number {
  return Math.floor(tie / CORDS_PER_FAMILY);
}

export const NO_TIE = -1;
const CORDS_PER_FAMILY = 10;
