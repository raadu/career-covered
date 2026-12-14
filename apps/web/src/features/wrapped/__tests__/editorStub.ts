import { vi } from 'vitest';
import type { CardEditor } from '../context/CardEditingContext';

export const editorStub = (
  overrides: Partial<CardEditor> = {},
): CardEditor => ({
  editText: vi.fn(),
  pickMonth: vi.fn(),
  editLinks: vi.fn(),
  hasPhoto: false,
  uploadPhoto: vi.fn(),
  removePhoto: vi.fn(),
  ...overrides,
});
