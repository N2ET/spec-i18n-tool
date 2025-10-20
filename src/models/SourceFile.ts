/**
 * Represents a source file to be processed
 */
export interface SourceFile {
  /**
   * The absolute path to the source file to be processed
   */
  path: string;

  /**
   * The content of the source file
   */
  content: string;

  /**
   * The text encoding of the file (default: 'utf8')
   */
  encoding: string;

  /**
   * The last modified date of the file
   */
  modified: Date;
}

/**
 * Factory function to create a SourceFile instance
 */
export function createSourceFile(params: {
  path: string;
  content: string;
  encoding?: string;
  modified?: Date;
}): SourceFile {
  return {
    path: params.path,
    content: params.content,
    encoding: params.encoding || 'utf8',
    modified: params.modified || new Date()
  };
}