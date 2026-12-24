import { t } from '../texts';

// The teaser collage (tools/make-collage.py); the quiz's title is part of the picture.
export function Collage() {
  return (
    <h1 className="collage">
      <img src="/images/collage.jpg" alt={t('landing.title')} />
    </h1>
  );
}
