import { Family } from './types';

// Mirrors server/src/game/family-tree.ts.
export function countRightTies(ties: number[], families: Family[]): number {
  return correctTies(families).reduce((count, right, b) => {
    const mark = markTie(ties[b] ?? NO_TIE, right);
    return count + (mark.family ? 1 : 0) + (mark.cord ? 1 : 0);
  }, 0);
}

export function correctTies(families: Family[]): number[] {
  return babyNames(families).map((name) => {
    const f = families.findIndex((family) => family.kids.some((kid) => kid.name === name));
    return tie(f, families[f].kids.find((kid) => kid.name === name)!.birthMother);
  });
}

export function babyNames(families: Family[]): string[] {
  return families.flatMap((family) => family.kids.map((kid) => kid.name)).sort();
}

export function markTie(given: number, right: number): TieMark {
  const family = given >= 0 && familyOf(given) === familyOf(right);
  return { family, cord: family && given === right };
}

export function tie(family: number, mother: number | null): number {
  return family * CORDS_PER_FAMILY + (mother === null ? 0 : mother + 1);
}

export function familyOf(tie: number): number {
  return Math.floor(tie / CORDS_PER_FAMILY);
}

export function motherOf(tie: number): number | null {
  const cord = tie < 0 ? 0 : tie % CORDS_PER_FAMILY;
  return cord === 0 ? null : cord - 1;
}

export interface TieMark {
  family: boolean;
  cord: boolean;
}

export const NO_TIE = -1;
const CORDS_PER_FAMILY = 10;
