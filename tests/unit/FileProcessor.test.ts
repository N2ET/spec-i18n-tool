import { describe, it, expect, beforeEach, vi, Mocked } from 'vitest';
import * as fs from 'fs-extra';
import { FileProcessor } from '../../src/services/FileProcessor';
import { TranslationMap, createTranslationMap } from '../../src/models/TranslationMap';

// Mock the fs-extra module
vi.mock('fs-extra');

describe('FileProcessor Service', () => {
  let fileProcessor: FileProcessor;
  let mockFs: Mocked<typeof fs>;

  beforeEach(() => {
    fileProcessor = new FileProcessor();
    mockFs = fs as Mocked<typeof fs>;

    // Reset all mocks
    vi.resetAllMocks();
  });

  it('should read a source file correctly', async () => {
    const mockContent = 'console.log($i(hello_message));';
    const mockStats = {
      mtime: new Date()
    };

    mockFs.readFile.mockResolvedValue(mockContent);
    mockFs.stat.mockResolvedValue(mockStats as any);

    const sourceFile = await fileProcessor.readSourceFile('/path/to/file.js');

    expect(mockFs.readFile).toHaveBeenCalledWith('/path/to/file.js', 'utf8');
    expect(sourceFile.path).toBe('/path/to/file.js');
    expect(sourceFile.content).toBe(mockContent);
  });

  it('should replace tokens in content correctly', () => {
    const content = 'console.log($i(hello_message)); const msg = $i(goodbye_message);';
    const translationMap = createTranslationMap({
      keys: new Map([
        ['hello_message', 'Hello World'],
        ['goodbye_message', 'Goodbye World']
      ])
    });

    const result = fileProcessor.replaceTokens(content, translationMap);

    expect(result.content).toBe("console.log($ i('Hello World')); const msg = $ i('Goodbye World');");
    expect(result.processedCount).toBe(2);
    expect(result.warnings).toHaveLength(0);
  });

  it('should handle tokens with whitespace in the key', () => {
    const content = 'console.log($i( hello_key )); const msg = $i( goodbye_key );';
    const translationMap = createTranslationMap({
      keys: new Map([
        ['hello_key', 'Hello'],
        ['goodbye_key', 'Goodbye']
      ])
    });

    const result = fileProcessor.replaceTokens(content, translationMap);

    expect(result.content).toBe("console.log($ i('Hello')); const msg = $ i('Goodbye');");
    expect(result.processedCount).toBe(2);
  });

  it('should handle nested keys in tokens', () => {
    const content = 'console.log($i(user.profile.name));';
    const translationMap = createTranslationMap({
      keys: new Map([
        ['user.profile.name', 'User Name']
      ])
    });

    const result = fileProcessor.replaceTokens(content, translationMap);

    expect(result.content).toBe("console.log($ i('User Name'));");
    expect(result.processedCount).toBe(1);
  });

  it('should add warnings for keys not found in translation map', () => {
    const content = 'console.log($i(missing_key));';
    const translationMap = createTranslationMap({
      keys: new Map([
        ['existing_key', 'Existing Value']
      ])
    });

    const result = fileProcessor.replaceTokens(content, translationMap);

    expect(result.processedCount).toBe(0);
    expect(result.warnings).toHaveLength(1);
    expect(result.warnings[0].type).toBe('TOKEN_KEY_NOT_FOUND');
    expect(result.warnings[0].message).toContain('missing_key');
  });

  it('should detect tokens correctly', () => {
    const contentWithTokens = 'console.log($i(hello_message));';
    const contentWithoutTokens = 'console.log("hello");';

    expect(fileProcessor.hasTokens(contentWithTokens)).toBe(true);
    expect(fileProcessor.hasTokens(contentWithoutTokens)).toBe(false);
  });

  it('should process a file and write output correctly', async () => {
    const inputPath = '/input/file.js';
    const outputPath = '/output/file.i18n.js';
    const inputContent = 'console.log($i(hello_message));';
    const processedContent = "console.log($ i('Hello World'));";
    
    const mockStats = { mtime: new Date() };
    mockFs.stat.mockResolvedValue(mockStats as any);
    mockFs.readFile.mockResolvedValue(inputContent);
    mockFs.ensureDir.mockResolvedValue(undefined);
    mockFs.writeFile.mockResolvedValue(undefined);

    const translationMap = createTranslationMap({
      keys: new Map([
        ['hello_message', 'Hello World']
      ])
    });

    const result = await fileProcessor.processFile(inputPath, translationMap, outputPath);

    expect(mockFs.readFile).toHaveBeenCalledWith(inputPath, 'utf8');
    expect(mockFs.writeFile).toHaveBeenCalledWith(outputPath, processedContent, 'utf8');
    expect(result.success).toBe(true);
    expect(result.processedCount).toBe(1);
  });

  it('should generate output path if not provided', async () => {
    const inputPath = '/input/file.js';
    const expectedOutputPath = '/input/file.i18n.js';
    const inputContent = 'console.log($i(hello_message));';
    
    const mockStats = { mtime: new Date() };
    mockFs.stat.mockResolvedValue(mockStats as any);
    mockFs.readFile.mockResolvedValue(inputContent);
    mockFs.ensureDir.mockResolvedValue(undefined);
    mockFs.writeFile.mockResolvedValue(undefined);

    const translationMap = createTranslationMap({
      keys: new Map([
        ['hello_message', 'Hello World']
      ])
    });

    const result = await fileProcessor.processFile(inputPath, translationMap);

    expect(mockFs.writeFile).toHaveBeenCalledWith(expectedOutputPath, expect.any(String), 'utf8');
    expect(result.outputPath).toBe(expectedOutputPath);
  });

  it('should handle file reading errors', async () => {
    mockFs.stat.mockRejectedValue(new Error('File does not exist'));

    const translationMap = createTranslationMap();

    const result = await fileProcessor.processFile('/nonexistent/file.js', translationMap);

    expect(result.success).toBe(false);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0].type).toBe('FILE_PROCESSING_ERROR');
  });
});