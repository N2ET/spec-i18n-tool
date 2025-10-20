import { describe, it, expect } from 'vitest';
import { createTranslationKey } from '../../src/models/TranslationKey';
import { createSourceFile } from '../../src/models/SourceFile';
import { createTranslationMap } from '../../src/models/TranslationMap';
import { createProcessingResult } from '../../src/models/ProcessingResult';

describe('TranslationKey Model', () => {
  it('should create a TranslationKey with correct properties', () => {
    const translationKey = createTranslationKey({
      id: 'welcome.message',
      value: 'Welcome',
      source: 'en.yml',
      format: 'quoted'
    });

    expect(translationKey.id).toBe('welcome.message');
    expect(translationKey.value).toBe('Welcome');
    expect(translationKey.source).toBe('en.yml');
    expect(translationKey.format).toBe('quoted');
  });
});

describe('SourceFile Model', () => {
  it('should create a SourceFile with correct properties', () => {
    const now = new Date();
    const sourceFile = createSourceFile({
      path: '/path/to/file.js',
      content: 'console.log("hello");',
      encoding: 'utf8',
      modified: now
    });

    expect(sourceFile.path).toBe('/path/to/file.js');
    expect(sourceFile.content).toBe('console.log("hello");');
    expect(sourceFile.encoding).toBe('utf8');
    expect(sourceFile.modified).toBe(now);
  });

  it('should use default values when optional parameters are not provided', () => {
    const sourceFile = createSourceFile({
      path: '/path/to/file.js',
      content: 'console.log("hello");'
    });

    expect(sourceFile.encoding).toBe('utf8');
    expect(sourceFile.modified).toBeInstanceOf(Date);
  });
});

describe('TranslationMap Model', () => {
  it('should create a TranslationMap with correct properties', () => {
    const translationMap = createTranslationMap({
      keys: new Map([['welcome.message', 'Welcome']]),
      sourceFiles: ['en.yml', 'fr.yml'],
      lastUpdated: new Date()
    });

    expect(translationMap.keys.get('welcome.message')).toBe('Welcome');
    expect(translationMap.sourceFiles).toEqual(['en.yml', 'fr.yml']);
  });

  it('should use default values when optional parameters are not provided', () => {
    const translationMap = createTranslationMap();

    expect(translationMap.keys).toBeInstanceOf(Map);
    expect(translationMap.keys.size).toBe(0);
    expect(translationMap.sourceFiles).toEqual([]);
    expect(translationMap.lastUpdated).toBeInstanceOf(Date);
  });
});

describe('ProcessingResult Model', () => {
  it('should create a ProcessingResult with correct properties', () => {
    const errors = [{ type: 'ERROR', message: 'Sample error' }];
    const warnings = [{ type: 'WARNING', message: 'Sample warning' }];
    
    const processingResult = createProcessingResult({
      sourcePath: '/input/file.js',
      outputPath: '/output/file.i18n.js',
      processedCount: 5,
      errors,
      warnings,
      executionTime: 100,
      success: true
    });

    expect(processingResult.sourcePath).toBe('/input/file.js');
    expect(processingResult.outputPath).toBe('/output/file.i18n.js');
    expect(processingResult.processedCount).toBe(5);
    expect(processingResult.errors).toBe(errors);
    expect(processingResult.warnings).toBe(warnings);
    expect(processingResult.executionTime).toBe(100);
    expect(processingResult.success).toBe(true);
  });

  it('should use default values when optional parameters are not provided', () => {
    const processingResult = createProcessingResult({
      sourcePath: '/input/file.js',
      outputPath: '/output/file.i18n.js'
    });

    expect(processingResult.processedCount).toBe(0);
    expect(processingResult.errors).toEqual([]);
    expect(processingResult.warnings).toEqual([]);
    expect(processingResult.executionTime).toBe(0);
    expect(processingResult.success).toBe(true);
  });
});