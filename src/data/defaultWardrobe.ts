import { WardrobeItem } from '../types';

// Default wardrobe is empty so no sample/default clothes are ever loaded
export const DEFAULT_WARDROBE: WardrobeItem[] = [];

// List of legacy default sample IDs to scrub from any persisted storage
export const LEGACY_DEFAULT_IDS = new Set([
  'hollister-sweater-1',
  'denim-shorts-1',
  'top-1',
  'top-2',
  'bottom-2',
  'outer-1',
  'shoe-1',
  'acc-1',
]);



