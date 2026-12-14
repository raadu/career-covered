import { describe, it, expect } from 'vitest';
import { SHARE_ACTIONS } from '../utils/shareActions';
import { savePdf, saveImages } from '../utils/saveFiles';

describe('SHARE_ACTIONS', () => {
  it('saves a PDF only for the LinkedIn carousel, images otherwise', () => {
    SHARE_ACTIONS.forEach((action) =>
      expect(action.save).toBe(
        action.id === 'linkedin-pdf' ? savePdf : saveImages,
      ),
    );
  });

  it('opens LinkedIn for both LinkedIn options', () => {
    expect(
      SHARE_ACTIONS.filter((action) => action.composer === 'linkedin').map(
        (action) => action.id,
      ),
    ).toEqual(['linkedin-pdf', 'linkedin-images']);
  });
});
