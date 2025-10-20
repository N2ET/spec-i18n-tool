import * as path from 'path';
import * as fs from 'fs';

/**
 * Generate the output file path with .i18n extension
 * @param inputPath Path to the original file
 * @returns Path to the i18n version of the file
 */
export function generateOutputPath(inputPath: string): string {
  const { dir, name, ext } = path.parse(inputPath);
  return path.join(dir, `${name}.i18n${ext}`);
}

/**
 * Check if a path matches any of the exclude patterns
 * @param filePath The file path to check
 * @param excludePatterns Array of glob patterns to exclude
 * @returns true if the path matches an exclude pattern
 */
export function matchesExcludePattern(filePath: string, excludePatterns: string[]): boolean {
  // For now, implement basic pattern matching. A full glob implementation would be more complex.
  return excludePatterns.some(pattern => {
    // Simple implementation: check if the pattern matches as a substring
    // For more sophisticated glob matching, we'd need to use a library like 'picomatch'
    if (pattern.includes('**')) {
      // Handle recursive patterns like 'node_modules/**'
      const [basePattern] = pattern.split('**');
      return filePath.includes(basePattern);
    } else if (pattern.startsWith('**/')) {
      // Handle patterns like '**/node_modules'
      const endPattern = pattern.substring(3);
      return filePath.includes(endPattern);
    } else {
      return filePath.includes(pattern);
    }
  });
}

/**
 * Get all files in a directory recursively, excluding specified patterns
 * @param dirPath Directory to search in
 * @param excludePatterns Patterns to exclude
 * @param fileExtensions File extensions to include (optional, if not provided, includes all files)
 * @returns Array of file paths
 */
export async function getFilesRecursively(
  dirPath: string,
  excludePatterns: string[] = [],
  fileExtensions?: string[]
): Promise<string[]> {
  const results: string[] = [];

  try {
    const items = await fs.promises.readdir(dirPath, { withFileTypes: true });

    for (const item of items) {
      const fullPath = path.resolve(dirPath, item.name);
      
      // Skip if matches exclude pattern
      if (matchesExcludePattern(fullPath, excludePatterns)) {
        continue;
      }

      if (item.isDirectory()) {
        // Recursively get files from subdirectory
        const subDirFiles = await getFilesRecursively(fullPath, excludePatterns, fileExtensions);
        results.push(...subDirFiles);
      } else if (item.isFile()) {
        // Check if we should filter by file extension
        if (!fileExtensions || fileExtensions.includes(path.extname(item.name))) {
          results.push(fullPath);
        }
      }
    }
  } catch (error) {
    console.error(`Error reading directory ${dirPath}:`, error);
    throw error;
  }

  return results;
}

/**
 * Normalize file path for consistent comparison
 * @param filePath The file path to normalize
 * @returns Normalized file path
 */
export function normalizePath(filePath: string): string {
  return path.resolve(filePath).replace(/\\/g, '/');
}