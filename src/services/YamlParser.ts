import { load, YAMLMap, YAMLSeq, Scalar } from 'yaml';
import * as fs from 'fs-extra';
import { TranslationMap, createTranslationMap } from '../models/TranslationMap';
import { TranslationKey, createTranslationKey } from '../models/TranslationKey';

export interface ParseOptions {
  /**
   * Whether to include the source file in the TranslationKey
   */
  includeSource?: boolean;
}

export class YamlParser {
  /**
   * Parse a YAML file and extract translation keys
   * @param filePath Path to the YAML file
   * @param options Parsing options
   * @returns TranslationMap with keys extracted from the YAML file
   */
  async parseFile(filePath: string, options?: ParseOptions): Promise<TranslationMap> {
    try {
      // Read the YAML file content
      const content = await fs.readFile(filePath, 'utf8');
      return this.parseContent(content, filePath, options);
    } catch (error) {
      throw new Error(`Failed to parse YAML file ${filePath}: ${error.message}`);
    }
  }

  /**
   * Parse YAML content directly
   * @param content YAML content as string
   * @param sourceFile Source file name for tracking (optional)
   * @param options Parsing options
   * @returns TranslationMap with keys extracted from the content
   */
  parseContent(content: string, sourceFile?: string, options?: ParseOptions): TranslationMap {
    try {
      // Parse the YAML content
      const parsed = load(content);
      const translationMap = createTranslationMap();

      if (parsed === null || typeof parsed !== 'object') {
        return translationMap;
      }

      // Extract translations from the parsed object
      const translations = this.extractTranslations(parsed, '', sourceFile, options);

      // Add extracted translations to the translation map
      for (const [key, value] of translations) {
        translationMap.keys.set(key, value.value);
      }

      if (sourceFile) {
        translationMap.sourceFiles.push(sourceFile);
      }

      translationMap.lastUpdated = new Date();
      return translationMap;
    } catch (error) {
      throw new Error(`Failed to parse YAML content: ${error.message}`);
    }
  }

  /**
   * Recursively extract translations from parsed YAML structure
   * @param obj The current object to extract from
   * @param prefix The key prefix for nested properties
   * @param sourceFile Source file name for tracking (optional)
   * @param options Parsing options
   * @returns Map of translation keys to TranslationKey objects
   */
  private extractTranslations(
    obj: any,
    prefix: string,
    sourceFile?: string,
    options?: ParseOptions
  ): Map<string, TranslationKey> {
    const translations = new Map<string, TranslationKey>();

    if (obj instanceof YAMLMap || obj instanceof Map) {
      // Handle mapping objects
      for (const [key, value] of obj.entries()) {
        const keyStr = this.getScalarValue(key);
        const fullKey = prefix ? `${prefix}.${keyStr}` : keyStr;

        if (value instanceof YAMLMap || value instanceof Map) {
          // If the value is another map, recurse deeper
          const nestedTranslations = this.extractTranslations(value, fullKey, sourceFile, options);
          for (const [nestedKey, nestedValue] of nestedTranslations) {
            translations.set(nestedKey, nestedValue);
          }
        } else if (value instanceof YAMLSeq || Array.isArray(value)) {
          // Handle sequences/arrays - treat each entry as a nested structure
          const nestedTranslations = this.extractTranslations(value, fullKey, sourceFile, options);
          for (const [nestedKey, nestedValue] of nestedTranslations) {
            translations.set(nestedKey, nestedValue);
          }
        } else {
          // This is a leaf node - the value is the translation
          const valueStr = this.getScalarValue(value);
          const format = this.isQuotedKey(key) ? 'quoted' : 'unquoted';
          
          translations.set(fullKey, createTranslationKey({
            id: fullKey,
            value: valueStr,
            source: sourceFile || '',
            format
          }));
        }
      }
    } else if (obj instanceof YAMLSeq || Array.isArray(obj)) {
      // Handle sequences/arrays
      for (let i = 0; i < obj.items?.length || obj.length; i++) {
        const item = obj.items ? obj.items[i] : obj[i];
        const fullKey = prefix ? `${prefix}[${i}]` : `[${i}]`;

        if (item instanceof YAMLMap || item instanceof Map) {
          // If the item is a map, recurse deeper
          const nestedTranslations = this.extractTranslations(item, fullKey, sourceFile, options);
          for (const [nestedKey, nestedValue] of nestedTranslations) {
            translations.set(nestedKey, nestedValue);
          }
        } else {
          // This is a leaf node - the value is the translation
          const valueStr = this.getScalarValue(item);
          translations.set(fullKey, createTranslationKey({
            id: fullKey,
            value: valueStr,
            source: sourceFile || '',
            format: 'unquoted'
          }));
        }
      }
    }

    return translations;
  }

  /**
   * Get the string value from a Scalar or return the value directly if it's already a string
   */
  private getScalarValue(value: any): string {
    if (value instanceof Scalar) {
      return String(value.value);
    }
    return String(value || '');
  }

  /**
   * Check if a key was originally quoted (e.g., 'key': 'value' vs key: 'value')
   */
  private isQuotedKey(key: any): boolean {
    if (key instanceof Scalar) {
      // Check if the scalar was explicitly quoted
      return key.style === 'QUOTE_SINGLE' || key.style === 'QUOTE_DOUBLE';
    }
    return false;
  }
}