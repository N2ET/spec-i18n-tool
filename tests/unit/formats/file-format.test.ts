import { describe, it, expect, beforeEach, afterEach, vi, Mocked } from 'vitest';
import * as fs from 'fs-extra';
import * as path from 'path';
import { FileProcessor } from '../../../src/services/FileProcessor';
import { TranslationMap, createTranslationMap } from '../../../src/models/TranslationMap';

// Mock the fs-extra module
vi.mock('fs-extra');

describe('File Format Tests', () => {
  let fileProcessor: FileProcessor;
  let mockFs: Mocked<typeof fs>;
  const testDir = path.join(__dirname, 'temp-formats');

  beforeEach(() => {
    fileProcessor = new FileProcessor();
    mockFs = fs as Mocked<typeof fs>;
    vi.resetAllMocks();
  });

  afterEach(async () => {
    // Clean up test directory if it was created
    try {
      await fs.remove(testDir);
    } catch (e) {
      // Ignore cleanup errors
    }
  });

  it('should process JS files with tokens correctly', async () => {
    const jsContent = 'console.log($i(hello_message)); const msg = $i(goodbye_message);';
    const jsOutput = "console.log($ i('Hello')); const msg = $ i('Goodbye');";
    const inputPath = path.join(testDir, 'test.js');
    const outputPath = path.join(testDir, 'test.i18n.js');
    
    const translationMap = createTranslationMap({
      keys: new Map([
        ['hello_message', 'Hello'],
        ['goodbye_message', 'Goodbye']
      ])
    });
    
    mockFs.stat.mockResolvedValue({ mtime: new Date() } as any);
    mockFs.readFile.mockResolvedValue(jsContent);
    mockFs.ensureDir.mockResolvedValue(undefined);
    mockFs.writeFile.mockResolvedValue(undefined);

    const result = await fileProcessor.processFile(inputPath, translationMap, outputPath);

    expect(result.success).toBe(true);
    expect(result.processedCount).toBe(2);
    expect(mockFs.writeFile).toHaveBeenCalledWith(outputPath, jsOutput, 'utf8');
  });

  it('should process MD files with tokens correctly', async () => {
    const mdContent = '# $i(title)\n\nWelcome to $i(description)';
    const mdOutput = "# $ i('Sample Title')\n\nWelcome to $ i('A description')";
    const inputPath = path.join(testDir, 'test.md');
    const outputPath = path.join(testDir, 'test.i18n.md');
    
    const translationMap = createTranslationMap({
      keys: new Map([
        ['title', 'Sample Title'],
        ['description', 'A description']
      ])
    });
    
    mockFs.stat.mockResolvedValue({ mtime: new Date() } as any);
    mockFs.readFile.mockResolvedValue(mdContent);
    mockFs.ensureDir.mockResolvedValue(undefined);
    mockFs.writeFile.mockResolvedValue(undefined);

    const result = await fileProcessor.processFile(inputPath, translationMap, outputPath);

    expect(result.success).toBe(true);
    expect(result.processedCount).toBe(2);
    expect(mockFs.writeFile).toHaveBeenCalledWith(outputPath, mdOutput, 'utf8');
  });

  it('should process TXT files with tokens correctly', async () => {
    const txtContent = 'Hello $i(greeting), how are you?';
    const txtOutput = "Hello $ i('Hi'), how are you?";
    const inputPath = path.join(testDir, 'test.txt');
    const outputPath = path.join(testDir, 'test.i18n.txt');
    
    const translationMap = createTranslationMap({
      keys: new Map([
        ['greeting', 'Hi']
      ])
    });
    
    mockFs.stat.mockResolvedValue({ mtime: new Date() } as any);
    mockFs.readFile.mockResolvedValue(txtContent);
    mockFs.ensureDir.mockResolvedValue(undefined);
    mockFs.writeFile.mockResolvedValue(undefined);

    const result = await fileProcessor.processFile(inputPath, translationMap, outputPath);

    expect(result.success).toBe(true);
    expect(result.processedCount).toBe(1);
    expect(mockFs.writeFile).toHaveBeenCalledWith(outputPath, txtOutput, 'utf8');
  });

  it('should handle files without extensions', async () => {
    const content = 'Hello $i(greeting)';
    const output = "Hello $ i('Hi')";
    const inputPath = path.join(testDir, 'file');
    const outputPath = path.join(testDir, 'file.i18n');
    
    const translationMap = createTranslationMap({
      keys: new Map([
        ['greeting', 'Hi']
      ])
    });
    
    mockFs.stat.mockResolvedValue({ mtime: new Date() } as any);
    mockFs.readFile.mockResolvedValue(content);
    mockFs.ensureDir.mockResolvedValue(undefined);
    mockFs.writeFile.mockResolvedValue(undefined);

    const result = await fileProcessor.processFile(inputPath, translationMap, outputPath);

    expect(result.success).toBe(true);
    expect(result.processedCount).toBe(1);
    expect(mockFs.writeFile).toHaveBeenCalledWith(outputPath, output, 'utf8');
  });

  it('should handle files with uncommon extensions', async () => {
    const content = 'Message: $i(message)';
    const output = "Message: $ i('Test message')";
    const inputPath = path.join(testDir, 'template.html');
    const outputPath = path.join(testDir, 'template.i18n.html');
    
    const translationMap = createTranslationMap({
      keys: new Map([
        ['message', 'Test message']
      ])
    });
    
    mockFs.stat.mockResolvedValue({ mtime: new Date() } as any);
    mockFs.readFile.mockResolvedValue(content);
    mockFs.ensureDir.mockResolvedValue(undefined);
    mockFs.writeFile.mockResolvedValue(undefined);

    const result = await fileProcessor.processFile(inputPath, translationMap, outputPath);

    expect(result.success).toBe(true);
    expect(result.processedCount).toBe(1);
    expect(mockFs.writeFile).toHaveBeenCalledWith(outputPath, output, 'utf8');
  });
});