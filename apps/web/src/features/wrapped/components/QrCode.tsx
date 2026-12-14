import { useMemo } from 'react';
import { qrMatrix } from '../utils/qrCode';

interface QrCodeProps {
  url: string;
  label: string;
}

// One module of quiet zone each side, like the original card art.
const QrCode = ({ url, label }: QrCodeProps) => {
  const { size, path } = useMemo(() => qrMatrix(url), [url]);

  return (
    <svg
      className="qr"
      viewBox={`-1 -1 ${size + 2} ${size + 2}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label={`QR code for ${label}`}
    >
      <path d={path} />
    </svg>
  );
};

export default QrCode;
