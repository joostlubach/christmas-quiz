// A curl of orange peel: the zest, with the white pith along its inside.
export function OrangePeel() {
  return (
    <svg viewBox="0 0 60 60" aria-hidden fill="none" strokeLinecap="round">
      <path d={CURL} stroke="#e8740c" strokeWidth="13" />
      <path d={CURL} stroke="#ff9a2e" strokeWidth="9" />
      <path d={CURL} stroke="#fff1d6" strokeWidth="2.5" />
    </svg>
  );
}

const CURL = 'M12 14 C30 4 50 14 46 28 C42 41 20 36 24 26 C28 17 48 30 40 50';
