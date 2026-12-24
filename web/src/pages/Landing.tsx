import { useNavigate } from 'react-router-dom';
import { Collage } from '../components/Collage';
import { t } from '../texts';

// The host doesn't start here, but at /host.

export function Landing() {
  const navigate = useNavigate();
  return (
    <div className="page">
      <Collage />
      <p className="subtitle">{t('landing.subtitle')}</p>
      <div className="btn-row">
        <button className="btn btn-primary btn-lg" onClick={() => navigate('/play')}>
          {t('landing.playButton')}
        </button>
      </div>
    </div>
  );
}
