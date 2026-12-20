import { useMemo } from 'react';
import Svg, { Path, Rect } from 'react-native-svg';

import { qrMatrix, qrPath } from '@/lib/qr';

export function QrCode({ value, size = 200 }: { value: string; size?: number }) {
  const { path, dim } = useMemo(() => {
    const matrix = qrMatrix(value);
    const margin = 2;
    return { path: qrPath(matrix, margin), dim: matrix.length + margin * 2 };
  }, [value]);
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${dim} ${dim}`}>
      <Rect width={dim} height={dim} fill="#fff" />
      <Path d={path} fill="#000" />
    </Svg>
  );
}
