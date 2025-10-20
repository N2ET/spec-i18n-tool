/**
 * Represents a mapping from translation keys to their values
 */
export interface TranslationMap {
  /**
   * A mapping from translation keys (e.g., "welcome.message") to their values
   */
  keys: Map<string, string>;

  /**
   * List of YML files used to build this translation map
   */
  sourceFiles: string[];

  /**
   * When this map was last updated
   */
  lastUpdated: Date;
}

/**
 * Factory function to create a TranslationMap instance
 */
export function createTranslationMap(params?: {
  keys?: Map<string, string>;
  sourceFiles?: string[];
  lastUpdated?: Date;
}): TranslationMap {
  return {
    keys: params?.keys || new Map<string, string>(),
    sourceFiles: params?.sourceFiles || [],
    lastUpdated: params?.lastUpdated || new Date()
  };
}