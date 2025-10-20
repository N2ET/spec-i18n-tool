import { describe, it, expect, beforeEach, vi, Mocked } from 'vitest';
import * as fs from 'fs-extra';
import { TranslationService } from '../../src/services/TranslationService';
import { TranslationMap, createTranslationMap } from '../../src/models/TranslationMap';
import { YamlParser } from '../../src/services/YamlParser';
import { FileProcessor } from '../../src/services/FileProcessor';
import { getFilesRecursively } from '../../src/lib/utils';

// Mock the required modules
vi.mock('fs-extra');
vi.mock('../../src/lib/utils', async () => {
  const actual = await vi.importActual('../../src/lib/utils');
  return {
    ...actual,
    getFilesRecursively: vi.fn()
  };
});

describe('TranslationService Service', () => {
  let translationService: TranslationService;
  let mockFs: Mocked<typeof fs>;
  let mockYamlParser: YamlParser;
  let mockFileProcessor: FileProcessor;
  let mockGetFilesRecursively: typeof getFilesRecursively;

  beforeEach(() => {
    translationService = new TranslationService();
    
    // Access the private properties to mock them
    mockYamlParser = (translationService as any).yamlParser;
    mockFileProcessor = (translationService as any).fileProcessor;
    
    mockFs = fs as Mocked<typeof fs>;
    mockGetFilesRecursively = getFilesRecursively as Mocked<typeof getFilesRecursively>;

    // Reset all mocks
    vi.resetAllMocks();
    
    // Set up default mocks
    vi.mocked(mockGetFilesRecursively).mockResolvedValue([]);
    mockFs.readdir.mockResolvedValue([]);
  });

  it('should process a file by getting translation map and using file processor', async () => {
    const inputPath = '/input/file.js';
    const outputPath = '/output/file.i18n.js';
    const mockTranslationMap = createTranslationMap({
      keys: new Map([['hello', 'Hello World']]),
      sourceFiles: ['/translations/en.yml']
    });
    
    const mockProcessingResult = {
      sourcePath: inputPath,
      outputPath,
      processedCount: 1,
      errors: [],
      warnings: [],
      executionTime: 10,
      success: true
    };

    // Mock the getTranslationMap method to return our mock map
    vi.spyOn(translationService, 'getTranslationMap').mockResolvedValue(mockTranslationMap);
    vi.spyOn(mockFileProcessor, 'processFile').mockResolvedValue(mockProcessingResult as any);

    const result = await translationService.processFile(inputPath, outputPath);

    expect(translationService.getTranslationMap).toHaveBeenCalled();
    expect(mockFileProcessor.processFile).toHaveBeenCalledWith(
      inputPath, 
      mockTranslationMap, 
      outputPath
    );
    expect(result).toEqual(mockProcessingResult);
  });

  it('should get translation map by parsing YAML files from search directories', async () => {
    const searchDir = '/translations';
    const mockYamlFiles = ['/translations/en.yml', '/translations/fr.yml'];
    const mockEnMap = createTranslationMap({
      keys: new Map([['hello', 'Hello']]),
      sourceFiles: ['/translations/en.yml']
    });
    const mockFrMap = createTranslationMap({
      keys: new Map([['goodbye', 'Goodbye']]),
      sourceFiles: ['/translations/fr.yml']
    });
    
    vi.mocked(mockGetFilesRecursively).mockResolvedValue(mockYamlFiles);
    vi.mocked(mockYamlParser.parseFile).mockImplementation(async (filePath: string) => {
      if (filePath === '/translations/en.yml') {
        return mockEnMap;
      } else {
        return mockFrMap;
      }
    });

    const result = await translationService.getTranslationMap({
      searchDirs: [searchDir]
    });

    expect(mockGetFilesRecursively).toHaveBeenCalledWith(
      searchDir,
      ['node_modules/**'],
      ['.yml', '.yaml']
    );
    expect(mockYamlParser.parseFile).toHaveBeenCalledTimes(2);
    expect(result.keys.size).toBe(2);
    expect(result.keys.get('hello')).toBe('Hello');
    expect(result.keys.get('goodbye')).toBe('Goodbye');
    expect(result.sourceFiles).toEqual(mockYamlFiles);
  });

  it('should handle errors when parsing YAML files', async () => {
    const searchDir = '/translations';
    const mockYamlFiles = ['/translations/en.yml', '/translations/fr.yml'];
    
    vi.mocked(mockGetFilesRecursively).mockResolvedValue(mockYamlFiles);
    vi.mocked(mockYamlParser.parseFile)
      .mockResolvedValueOnce(createTranslationMap({
        keys: new Map([['hello', 'Hello']]),
        sourceFiles: ['/translations/en.yml']
      }))
      .mockRejectedValueOnce(new Error('Invalid YAML'));

    const result = await translationService.getTranslationMap({
      searchDirs: [searchDir]
    });

    expect(mockYamlParser.parseFile).toHaveBeenCalledTimes(2);
    // Should still have the successful parse result
    expect(result.keys.get('hello')).toBe('Hello');
  });

  it('should use default search directory (current working directory) if not specified', async () => {
    const mockYamlFiles = ['/current/project.yml'];
    const mockMap = createTranslationMap({
      keys: new Map([['test', 'Test Value']]),
      sourceFiles: ['/current/project.yml']
    });
    
    vi.mocked(mockGetFilesRecursively).mockResolvedValue(mockYamlFiles);
    vi.mocked(mockYamlParser.parseFile).mockResolvedValue(mockMap);

    const result = await translationService.getTranslationMap();

    expect(mockGetFilesRecursively).toHaveBeenCalledWith(
      process.cwd(), // Default directory
      ['node_modules/**'],
      ['.yml', '.yaml']
    );
    expect(result.keys.get('test')).toBe('Test Value');
  });

  it('should add a single translation file to the map', async () => {
    const mockFilePath = '/translations/custom.yml';
    const mockMap = createTranslationMap({
      keys: new Map([['custom_key', 'Custom Value']]),
      sourceFiles: [mockFilePath]
    });

    vi.mocked(mockYamlParser.parseFile).mockResolvedValue(mockMap);

    const result = await translationService.addTranslationFile(mockFilePath);

    expect(mockYamlParser.parseFile).toHaveBeenCalledWith(mockFilePath);
    expect(result).toEqual(mockMap);
  });

  it('should handle error when adding invalid translation file', async () => {
    const mockFilePath = '/translations/invalid.yml';

    vi.mocked(mockYamlParser.parseFile).mockRejectedValue(new Error('Invalid YAML'));

    await expect(translationService.addTranslationFile(mockFilePath))
      .rejects.toThrow('Invalid YAML');
  });
});