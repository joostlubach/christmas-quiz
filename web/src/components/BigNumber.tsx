import { t } from '../texts';

// A numeric answer, with the right one below it if given.
export function BigNumber({ value, correct }: { value: number | string; correct?: number }) {
  return (
    <>
      <div className="countdown" style={{ borderRadius: 16, width: 'auto', height: 'auto', padding: '12px 28px' }}>
        {value}
      </div>
      {correct !== undefined && <p className="subtitle label">{t('host.reveal.correctWas', { answer: correct })}</p>}
    </>
  );
}
