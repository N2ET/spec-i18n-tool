import * as fs from 'fs-extra';
import { logger } from '../lib/logger';
import { SourceFile, createSourceFile } from '../models/SourceFile';
import { TranslationMap } from '../models/TranslationMap';
import { ProcessingResult, createProcessingResult, ProcessingError, ProcessingWarning } from '../models/ProcessingResult';
import { generateOutputPath } from '../lib/utils';

/**
 * Interface for FileProcessor options
 */
export interface FileProcessorOptions {
  /**
   * Whether to preserve the original file encoding
   * @default true
   */
  preserveEncoding?: boolean;

  /**
   * Whether to create the output directory if it doesn't exist
   * @default true
   */
  createOutputDir?: boolean;
}

/**
 * Service for reading source files and performing token replacement
 */
export class FileProcessor {
  /**
   * Process a file by replacing translation tokens and saving the result
   * @param inputPath Path to the input file
   * @param translationMap Map of translation keys to values
   * @param outputPath Path for the output file (optional, will be generated if not provided)
   * @param options Processing options
   * @returns ProcessingResult with details about the operation
   */
  async processFile(
    inputPath: string,
    translationMap: TranslationMap,
    outputPath?: string,
    options?: FileProcessorOptions
  ): Promise<ProcessingResult> {
    const startTime = Date.now();
    
    try {
      // Use provided output path or generate one
      const outputFilePath = outputPath || generateOutputPath(inputPath);
      
      // Ensure output directory exists if option is enabled
      if (options?.createOutputDir !== false) {
        const outputDir = require('path').dirname(outputFilePath);
        await fs.ensureDir(outputDir);
      }

      // Read the source file
      const sourceFile = await this.readSourceFile(inputPath);
      
      // Perform token replacement
      const { content: processedContent, processedCount, errors, warnings } = 
        this.replaceTokens(sourceFile.content, translationMap);

      // Write the processed content to the output file
      await fs.writeFile(outputFilePath, processedContent, sourceFile.encoding as BufferEncoding);

      // Calculate execution time
      const executionTime = Date.now() - startTime;

      return createProcessingResult({
        sourcePath: inputPath,
        outputPath: outputFilePath,
        processedCount,
        errors,
        warnings,
        executionTime,
        success: errors.length === 0
      });
    } catch (error) {
      const executionTime = Date.now() - startTime;
      
      const processingError: ProcessingError = {
        type: 'FILE_PROCESSING_ERROR',
        message: error.message,
        file: inputPath
      };

      return createProcessingResult({
        sourcePath: inputPath,
        outputPath: outputPath || generateOutputPath(inputPath),
        errors: [processingError],
        executionTime,
        success: false
      });
    }
  }

  /**
   * Read a source file and return a SourceFile object
   * @param filePath Path to the file to read
   * @returns SourceFile object with file contents
   */
  async readSourceFile(filePath: string): Promise<SourceFile> {
    try {
      const stats = await fs.stat(filePath);
      const content = await fs.readFile(filePath, 'utf8');
      
      return createSourceFile({
        path: filePath,
        content,
        encoding: 'utf8',
        modified: stats.mtime
      });
    } catch (error) {
      throw new Error(`Could not read file: ${error.message}`);
    }
  }

  /**
   * Replace tokens in content using the translation map
   * @param content The original content to process
   * @param translationMap Map of translation keys to values
   * @returns Object containing processed content, processed count, errors, and warnings
   */
  replaceTokens(content: string, translationMap: TranslationMap): {
    content: string;
    processedCount: number;
    errors: ProcessingError[];
    warnings: ProcessingWarning[];
  } {
    const errors: ProcessingError[] = [];
    const warnings: ProcessingWarning[] = [];
    let processedCount = 0;
    let resultContent = content;

    // Match $i(i18n_key) pattern
    const tokenRegex = /\$i\(\s*([a-zA-Z0-9_\-.[\]]+)\s*\)/g;
    let match;

    while ((match = tokenRegex.exec(content)) !== null) {
      const fullMatch = match[0];
      const key = match[1].trim(); // The key inside $i()

      // Check if the key exists in our translation map
      if (translationMap.keys.has(key)) {
        const translationValue = translationMap.keys.get(key);
        // Replace $i(key) with $ i('translation')
        const replacement = `$ i('${translationValue}')`;
        resultContent = resultContent.replace(fullMatch, replacement);
        processedCount++;
        logger.debug(`Replaced token ${key} with translation: ${translationValue}`);
      } else {
        // If key is not found, add a warning
        const warning: ProcessingWarning = {
          type: 'TOKEN_KEY_NOT_FOUND',
          message: `Translation key '${key}' not found in translation map`,
          details: { key },
          file: 'unknown' // We don't have file context here
        };
        warnings.push(warning);
        logger.warn(`Translation key '${key}' not found, leaving as is`);
      }
    }

    return {
      content: resultContent,
      processedCount,
      errors,
      warnings
    };
  }

  /**
   * Check if a file has any tokens that need to be replaced
   * @param content The file content to check
   * @returns true if tokens are found, false otherwise
   */
  hasTokens(content: string): boolean {
    const tokenRegex = /\$i\(\s*[a-zA-Z0-9_\-.[\]]+\s*\)/;
    return tokenRegex.test(content);
  }
}