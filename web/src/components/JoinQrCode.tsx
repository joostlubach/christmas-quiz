import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { joinUrl } from '../joinUrl';
import { t } from '../texts';

function useQrDataUrl(url: string): string | null {
  const [qr, setQr] = useState<string | null>(null);
  useEffect(() => {
    QRCode.toDataURL(url, { margin: 1, width: 220 })
      .then(setQr)
      .catch(() => setQr(null));
  }, [url]);
  return qr;
}

export function JoinQrCode() {
  const url = joinUrl();
  const qr = useQrDataUrl(url);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
      {qr && (
        <div className="qr-box">
          <img src={qr} alt={t('host.lobby.scanToJoin')} width={180} height={180} />
        </div>
      )}
      <div className="hint">{t('host.lobby.scanToJoin')}</div>
      <div className="join-url">
        <div className="hint">{t('host.lobby.orGoToUrl')}</div>
        <div className="join-url-text">{url.replace(/^https?:\/\//, '')}</div>
      </div>
    </div>
  );
}

// Small corner version for during the game, so latecomers can still join
// (they just start at zero points).
export function JoinQrCorner() {
  const qr = useQrDataUrl(joinUrl());
  if (!qr) return null;
  return (
    <div className="join-qr-corner">
      <img src={qr} alt={t('host.lobby.scanToJoin')} width={96} height={96} />
    </div>
  );
}
