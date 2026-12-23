import { Link } from 'react-router-dom';
import { t } from '../texts';

export function NotFoundPage() {
  return (
    <div className="page">
      <div className="not-found-code">404</div>
      <h1 className="title">{t('notFound.title')}</h1>
      <p className="subtitle">{t('notFound.subtitle')}</p>
      <Link className="btn btn-primary btn-lg" to="/">
        {t('notFound.home')}
      </Link>
    </div>
  );
}
