import { describe, it, expect, beforeEach, vi, Mocked } from 'vitest';
import * as fs from 'fs-extra';
import { getFilesRecursively, matchesExcludePattern } from '../../src/lib/utils';

// Mock the fs-extra module
vi.mock('fs-extra');

describe('Configuration and Directory Traversal Tests', () => {
  let mockFs: Mocked<typeof fs>;

  beforeEach(() => {
    mockFs = fs as Mocked<typeof fs>;
    vi.resetAllMocks();
  });

  describe('matchesExcludePattern', () => {
    it('should return true for paths matching exclude patterns', () => {
      const excludePatterns = ['node_modules/**', 'dist/**', '**/temp'];
      
      expect(matchesExcludePattern('/project/node_modules/package/file.js', excludePatterns)).toBe(true);
      expect(matchesExcludePattern('/project/dist/bundle.js', excludePatterns)).toBe(true);
      expect(matchesExcludePattern('/project/src/temp/file.js', excludePatterns)).toBe(true);
    });

    it('should return false for paths not matching exclude patterns', () => {
      const excludePatterns = ['node_modules/**', 'dist/**'];
      
      expect(matchesExcludePattern('/project/src/file.js', excludePatterns)).toBe(false);
      expect(matchesExcludePattern('/project/assets/image.png', excludePatterns)).toBe(false);
    });

    it('should handle different pattern formats', () => {
      const excludePatterns = ['**/node_modules', 'build/*', '*.log'];
      
      expect(matchesExcludePattern('/project/node_modules/package/file.js', excludePatterns)).toBe(true);
      expect(matchesExcludePattern('/project/build/index.js', excludePatterns)).toBe(true);
      expect(matchesExcludePattern('/project/app.log', excludePatterns)).toBe(true);
    });
  });

  describe('getFilesRecursively', () => {
    it('should recursively get all files from a directory', async () => {
      // Mock directory structure
      mockFs.readdir.mockImplementation(async (path) => {
        if (path === '/project') {
          return ['src', 'tests', 'file1.txt'] as any;
        } else if (path === '/project/src') {
          return ['index.ts', 'utils.ts'] as any;
        } else if (path === '/project/tests') {
          return ['index.test.ts'] as any;
        }
        return [] as any;
      });

      mockFs.stat.mockImplementation(async (path) => {
        if (['/project/src', '/project/tests'].includes(path as string)) {
          return { isDirectory: () => true, isFile: () => false } as any;
        }
        return { isDirectory: () => false, isFile: () => true } as any;
      });

      const files = await getFilesRecursively('/project');

      expect(mockFs.readdir).toHaveBeenCalledTimes(3); // For /project, /project/src, /project/tests
      expect(files).toContain('/project/file1.txt');
      expect(files).toContain('/project/src/index.ts');
      expect(files).toContain('/project/src/utils.ts');
      expect(files).toContain('/project/tests/index.test.ts');
    });

    it('should exclude files matching exclude patterns', async () => {
      mockFs.readdir.mockImplementation(async (path) => {
        if (path === '/project') {
          return ['src', 'node_modules', 'file1.txt'] as any;
        } else if (path === '/project/src') {
          return ['index.ts'] as any;
        } else if (path === '/project/node_modules') {
          return ['package', 'dep.ts'] as any;
        }
        return [] as any;
      });

      mockFs.stat.mockImplementation(async (path) => {
        if (['/project/src', '/project/node_modules'].includes(path as string)) {
          return { isDirectory: () => true, isFile: () => false } as any;
        }
        return { isDirectory: () => false, isFile: () => true } as any;
      });

      const files = await getFilesRecursively('/project', ['node_modules/**']);

      expect(files).toContain('/project/file1.txt');
      expect(files).toContain('/project/src/index.ts');
      // Should not contain files from node_modules
      expect(files.some(f => f.includes('node_modules'))).toBe(false);
    });

    it('should filter by file extensions when specified', async () => {
      mockFs.readdir.mockImplementation(async (path) => {
        if (path === '/project') {
          return ['file.ts', 'file.js', 'file.txt', 'subdir'] as any;
        } else if (path === '/project/subdir') {
          return ['file2.ts', 'file2.js'] as any;
        }
        return [] as any;
      });

      mockFs.stat.mockImplementation(async (path) => {
        if (['/project/subdir'].includes(path as string)) {
          return { isDirectory: () => true, isFile: () => false } as any;
        }
        return { isDirectory: () => false, isFile: () => true } as any;
      });

      const tsFiles = await getFilesRecursively('/project', [], ['.ts']);

      expect(tsFiles).toContain('/project/file.ts');
      expect(tsFiles).toContain('/project/subdir/file2.ts');
      expect(tsFiles).not.toContain('/project/file.js');
      expect(tsFiles).not.toContain('/project/file.txt');
      expect(tsFiles).not.toContain('/project/subdir/file2.js');
    });

    it('should handle errors when reading directories', async () => {
      mockFs.readdir.mockRejectedValue(new Error('Permission denied'));

      await expect(getFilesRecursively('/restricted')).rejects.toThrow('Permission denied');
    });
  });
});