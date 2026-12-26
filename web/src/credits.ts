import { parse } from 'yaml';
import raw from './credits.yaml?raw';

export const CREDITS: Credits = parse(raw);

interface Credits {
  title: string;
  subtitle: string;
  sections: {
    heading: string;
    cast?: { role: string; name: string }[];
    lines?: string[];
    logo?: string;
    players?: boolean;
  }[];
  bloopers: string[];
}
