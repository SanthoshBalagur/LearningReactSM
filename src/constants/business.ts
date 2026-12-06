import { TYPE_OF_BUSINESS } from '../assets/lang/en/json/constants.json';

export const ENTITY_TYPES_WITH_GST_LOCATIONS: ReadonlySet<string> = new Set([
  TYPE_OF_BUSINESS.GENERAL_PARTNERSHIP,
  TYPE_OF_BUSINESS.LIMITED_PARTNERSHIP,
  TYPE_OF_BUSINESS.SOLE_PROPRIETORSHIP,
  TYPE_OF_BUSINESS.SOLE_PROPRIETORSHIP_TRADER,
]);

const normalizedGstEntityTypes = new Set(
  [...ENTITY_TYPES_WITH_GST_LOCATIONS].map((entityType) => entityType.trim().toLowerCase())
);

export const hasGstLocations = (entityType: unknown): boolean =>
  typeof entityType === 'string' && normalizedGstEntityTypes.has(entityType.trim().toLowerCase());