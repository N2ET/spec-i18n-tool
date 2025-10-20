/**
 * Type for errors encountered during processing
 */
export interface ProcessingError {
  /**
   * Type of error (e.g., "FILE_NOT_FOUND", "YAML_PARSE_ERROR")
   */
  type: string;

  /**
   * Human-readable error message
   */
  message: string;

  /**
   * Additional error details specific to the error type
   */
  details?: any;

  /**
   * File where the error occurred (if applicable)
   */
  file?: string;
}

/**
 * Type for warnings during processing
 */
export interface ProcessingWarning {
  /**
   * Type of warning (e.g., "KEY_NOT_FOUND", "DUPLICATE_KEY")
   */
  type: string;

  /**
   * Human-readable warning message
   */
  message: string;

  /**
   * Additional warning details
   */
  details?: any;

  /**
   * File where the warning occurred
   */
  file?: string;
}

/**
 * Represents the result of processing a file
 */
export interface ProcessingResult {
  /**
   * Path to the original source file
   */
  sourcePath: string;

  /**
   * Path to the generated [filename].i18n.[extension] file
   */
  outputPath: string;

  /**
   * Number of translation keys processed
   */
  processedCount: number;

  /**
   * List of errors encountered during processing
   */
  errors: ProcessingError[];

  /**
   * List of warnings during processing
   */
  warnings: ProcessingWarning[];

  /**
   * Time taken to process the file in milliseconds
   */
  executionTime: number;

  /**
   * Indicates whether the processing was successful
   */
  success: boolean;
}

/**
 * Factory function to create a ProcessingResult instance
 */
export function createProcessingResult(params: {
  sourcePath: string;
  outputPath: string;
  processedCount?: number;
  errors?: ProcessingError[];
  warnings?: ProcessingWarning[];
  executionTime?: number;
  success?: boolean;
}): ProcessingResult {
  return {
    sourcePath: params.sourcePath,
    outputPath: params.outputPath,
    processedCount: params.processedCount || 0,
    errors: params.errors || [],
    warnings: params.warnings || [],
    executionTime: params.executionTime || 0,
    success: params.success !== undefined ? params.success : true
  };
}