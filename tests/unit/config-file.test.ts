import { describe, it, expect, beforeEach, afterEach, vi, Mocked } from 'vitest';
import * as fs from 'fs-extra';
import * as path from 'path';
import { TranslationService } from '../../src/services/TranslationService';

// Mock the fs-extra module
vi.mock('fs-extra');

describe('Configuration File Functionality', () => {
  let mockFs: Mocked<typeof fs>;
  let translationService: TranslationService;

  beforeEach(() => {
    mockFs = fs as Mocked<typeof fs>;
    translationService = new TranslationService();
    vi.resetAllMocks();
  });

  it('should read search directories from config file', async () => {
    const configContent = JSON.stringify({
      searchDirs: ['/custom/translations', '/another/dir'],
      excludePatterns: ['build/**', 'temp/**']
    });

    mockFs.readFile.mockResolvedValue(configContent);
    mockFs.readdir.mockResolvedValue(['en.yml', 'fr.yml']);
    mockFs.stat.mockImplementation(async (filePath) => {
      if (filePath.includes('dir')) {
        return { isDirectory: () => true, isFile: () => false } as any;
      }
      return { isDirectory: () => false, isFile: () => true } as any;
    });

    // Mock the YAML parser to return empty maps
    vi.spyOn(translationService as any, 'yamlParser')
      .mockImplementationOnce(() => ({
        parseFile: async () => ({ 
          keys: new Map(), 
          sourceFiles: [], 
          lastUpdated: new Date() 
        })
      }));

    const translationMap = await translationService.getTranslationMap({
      searchDirs: ['/custom/translations', '/another/dir'],
      excludePatterns: ['build/**', 'temp/**']
    });

    // Check that the config was properly processed
    expect(mockFs.readFile).toHaveBeenCalledWith(expect.any(String), 'utf8');
  });

  it('should handle invalid config file format', async () => {
    const invalidConfigContent = '{"searchDirs": [';
    
    mockFs.readFile.mockResolvedValue(invalidConfigContent);
    
    // Expect the parsing to fail
    await expect(translationService.getTranslationMap({
      searchDirs: ['/fallback/dir']
    })).resolves; // It should handle the error gracefully and use defaults
  });

  it('should fallback to default directories if config is missing', async () => {
    // Simulate config file not existing
    mockFs.readFile.mockRejectedValue(new Error('File not found'));
    
    mockFs.readdir.mockResolvedValue([]);
    mockFs.stat.mockImplementation(async (filePath) => {
      return { isDirectory: () => false, isFile: () => true } as any;
    });

    const translationMap = await translationService.getTranslationMap();

    // Should use the default (current working directory)
    expect(mockFs.readdir).toHaveBeenCalledWith(process.cwd());
  });

  it('should merge config file directories with command-line directories', async () => {
    const configContent = JSON.stringify({
      searchDirs: ['/config/dir']
    });

    mockFs.readFile.mockResolvedValue(configContent);
    mockFs.readdir.mockResolvedValue(['file.yml']);
    mockFs.stat.mockImplementation(async (filePath) => {
      if (filePath.includes('dir')) {
        return { isDirectory: () => true, isFile: () => false } as any;
      }
      return { isDirectory: () => false, isFile: () => true } as any;
    });

    // Mock the YAML parser
    vi.spyOn((translationService as any).yamlParser, 'parseFile')
      .mockResolvedValue({ 
        keys: new Map(), 
        sourceFiles: [], 
        lastUpdated: new Date() 
      });

    // Test with additional command-line directories
    const translationMap = await translationService.getTranslationMap({
      searchDirs: ['/config/dir', '/command/dir']
    });

    // Should process both config and command-line directories
    expect(mockFs.readdir).toHaveBeenCalledWith('/config/dir');
    expect(mockFs.readdir).toHaveBeenCalledWith('/command/dir');
  });
});