import qrcode from 'qrcode-generator';

export interface QrMatrix {
  size: number;
  path: string;
}

// Scanners only open a link when it has a scheme, so a bare
// "linkedin.com/in/ada" is encoded as https://linkedin.com/in/ada.
export const qrTarget = (url: string) => {
  const trimmed = url.trim();
  return /^[a-z][a-z\d+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`;
};

// The library keeps only the low byte of each character, so hand it UTF-8
// bytes one per character to keep non-ASCII links scannable.
const toByteString = (text: string) =>
  String.fromCharCode(...new TextEncoder().encode(text));

// One path of unit squares, so the code renders as plain SVG (no HTML strings).
export const qrMatrix = (url: string): QrMatrix => {
  const qr = qrcode(0, 'M');
  qr.addData(toByteString(qrTarget(url)));
  qr.make();

  const size = qr.getModuleCount();
  let path = '';
  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      if (qr.isDark(row, col)) path += `M${col} ${row}h1v1h-1z`;
    }
  }
  return { size, path };
};
