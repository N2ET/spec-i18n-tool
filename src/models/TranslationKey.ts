/**
 * Represents a translation key with its associated value and metadata
 */
export interface TranslationKey {
  /**
   * The unique identifier for a translation key (e.g., "welcome.message")
   */
  id: string;

  /**
   * The translated text value
   */
  value: string;

  /**
   * The source YML file where this key was found
   */
  source: string;

  /**
   * Whether the original format was 'key': 'value' or key: 'value'
   */
  format: 'quoted' | 'unquoted';
}

/**
 * Factory function to create a TranslationKey instance
 */
export function createTranslationKey(params: {
  id: string;
  value: string;
  source: string;
  format: 'quoted' | 'unquoted';
}): TranslationKey {
  return {
    id: params.id,
    value: params.value,
    source: params.source,
    format: params.format
  };
}