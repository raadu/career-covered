import { useState, type RefObject } from 'react';
import { CARD_SIZE } from '../constants';
import type { CardFormat } from '../types';
import { captureCard, waitForPaint } from '../utils/captureCard';
import {
  imageName,
  type CardImage,
  type CardImageSets,
} from '../utils/exportFiles';

export interface ExportProgress {
  done: number;
  total: number;
}

// Draws every card on the export stage to an image, one format at a time.
// labels[i] names the file of the stage's i-th card.
export const useCardExport = (
  stageRef: RefObject<HTMLDivElement | null>,
  labels: string[],
) => {
  const [progress, setProgress] = useState<ExportProgress | null>(null);

  const captureFormat = async (
    stage: HTMLDivElement,
    format: CardFormat,
    onCaptured: () => void,
  ) => {
    const nodes = stage.querySelectorAll<HTMLElement>(
      `[data-format="${format}"] > .card`,
    );
    const images: CardImage[] = [];
    for (const [index, node] of [...nodes].entries()) {
      images.push({
        name: imageName(index + 1, labels[index] ?? ''),
        bytes: await captureCard(node, format),
        ...CARD_SIZE[format],
      });
      onCaptured();
    }
    return images;
  };

  const capture = async (formats: CardFormat[]) => {
    const stage = stageRef.current;
    if (!stage) throw new Error('The export stage is not mounted');

    const total = labels.length * formats.length;
    let done = 0;
    setProgress({ done, total });
    try {
      await waitForPaint();
      const sets: CardImageSets = {};
      for (const format of formats) {
        sets[format] = await captureFormat(stage, format, () => {
          done += 1;
          setProgress({ done, total });
        });
      }
      return sets;
    } finally {
      setProgress(null);
    }
  };

  return { progress, capture };
};
