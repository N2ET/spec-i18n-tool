import { YamlParser } from './YamlParser';
import { FileProcessor } from './FileProcessor';
import { TranslationMap, createTranslationMap } from '../models/TranslationMap';
import { ProcessingResult } from '../models/ProcessingResult';
import { getFilesRecursively } from '../lib/utils';
import * as fs from 'fs-extra';
import { logger } from '../lib/logger';

export interface TranslationServiceOptions {
  /**
   * Directories to search for YAML translation files
   * @default [current working directory]
   */
  searchDirs?: string[];

  /**
   * Glob patterns to exclude from search
   * @default ['node_modules/**']
   */
  excludePatterns?: string[];

  /**
   * Whether to recursively search in subdirectories
   * @default true
   */
  recursiveSearch?: boolean;
}

/**
 * Service for coordinating translation operations
 */
export class TranslationService {
  private yamlParser: YamlParser;
  private fileProcessor: FileProcessor;

  constructor() {
    this.yamlParser = new YamlParser();
    this.fileProcessor = new FileProcessor();
  }

  /**
   * Process a file with translation token replacement
   * @param inputPath Path to the input file
   * @param options Translation service options
   * @returns ProcessingResult with details about the operation
   */
  async processFile(
    inputPath: string,
    outputPath?: string,
    options?: TranslationServiceOptions
  ): Promise<ProcessingResult> {
    // Get translation map from YAML files
    const translationMap = await this.getTranslationMap(options);

    // Process the file with the translation map
    return await this.fileProcessor.processFile(inputPath, translationMap, outputPath);
  }

  /**
   * Get the translation map by parsing YAML files from configured directories
   * @param options Translation service options
   * @returns TranslationMap containing all translations
   */
  async getTranslationMap(options?: TranslationServiceOptions): Promise<TranslationMap> {
    const searchDirs = options?.searchDirs || [process.cwd()];
    const excludePatterns = options?.excludePatterns || ['node_modules/**'];
    const recursive = options?.recursiveSearch !== false; // Default to true
    
    // Initialize an empty translation map
    const translationMap = createTranslationMap({
      keys: new Map<string, string>(),
      sourceFiles: []
    });

    // Process each search directory
    for (const dir of searchDirs) {
      try {
        if (recursive) {
          // Get all YAML files recursively in the directory
          const yamlFiles = await getFilesRecursively(
            dir,
            excludePatterns,
            ['.yml', '.yaml']
          );

          // Parse each YAML file and merge into the translation map
          for (const yamlFile of yamlFiles) {
            try {
              const fileMap = await this.yamlParser.parseFile(yamlFile);
              
              // Merge the keys from this file into the main map
              for (const [key, value] of fileMap.keys) {
                translationMap.keys.set(key, value);
              }
              
              // Add the source file to the list
              translationMap.sourceFiles.push(yamlFile);
            } catch (error) {
              logger.error(`Failed to parse YAML file ${yamlFile}:`, error.message);
            }
          }
        } else {
          // Non-recursive: only check immediate directory for YAML files
          const dirContents = await fs.readdir(dir);
          const yamlFiles = dirContents.filter(file => 
            (file.endsWith('.yml') || file.endsWith('.yaml')) && 
            !excludePatterns.some(pattern => file.includes(pattern.split('/')[0]))
          ).map(file => `${dir}/${file}`);

          for (const yamlFile of yamlFiles) {
            try {
              const fileMap = await this.yamlParser.parseFile(yamlFile);
              
              // Merge the keys from this file into the main map
              for (const [key, value] of fileMap.keys) {
                translationMap.keys.set(key, value);
              }
              
              // Add the source file to the list
              translationMap.sourceFiles.push(yamlFile);
            } catch (error) {
              logger.error(`Failed to parse YAML file ${yamlFile}:`, error.message);
            }
          }
        }
      } catch (error) {
        logger.error(`Failed to process directory ${dir}:`, error.message);
      }
    }

    translationMap.lastUpdated = new Date();
    return translationMap;
  }

  /**
   * Update the search directories configuration
   * @param searchDirs New search directories
   */
  async setSearchDirectories(searchDirs: string[]): Promise<void> {
    logger.info(`Setting search directories: ${searchDirs.join(', ')}`);
  }

  /**
   * Parse a single YAML file and add its content to the translation map
   * @param yamlFilePath Path to the YAML file
   * @returns Promise resolving to updated TranslationMap
   */
  async addTranslationFile(yamlFilePath: string): Promise<TranslationMap> {
    try {
      const fileMap = await this.yamlParser.parseFile(yamlFilePath);
      
      // For this method, we'll return a new map with just the added translations
      return fileMap;
    } catch (error) {
      logger.error(`Failed to add translation file ${yamlFilePath}:`, error.message);
      throw error;
    }
  }
}