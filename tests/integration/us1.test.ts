import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'fs-extra';
import * as path from 'path';
import { TranslationService } from '../../src/services/TranslationService';
import { YamlParser } from '../../src/services/YamlParser';
import { FileProcessor } from '../../src/services/FileProcessor';

describe('User Story 1 - Integration Tests', () => {
  const testDir = path.join(__dirname, 'temp-us1');
  const inputFilePath = path.join(testDir, 'input.js');
  const translationFilePath = path.join(testDir, 'translations.yml');
  const expectedOutputPath = path.join(testDir, 'input.i18n.js');
  
  beforeEach(async () => {
    // Create test directory
    await fs.ensureDir(testDir);
    
    // Create a sample input file with tokens
    const inputFileContent = `
      console.log($i(hello_message));
      const greeting = $i(goodbye_message);
      const nested = $i(user.profile.name);
    `;
    await fs.writeFile(inputFilePath, inputFileContent);
    
    // Create a sample translation file
    const translationFileContent = `
hello_message: 'Hello World'
goodbye_message: 'Goodbye World'
user:
  profile:
    name: 'User Name'
`;
    await fs.writeFile(translationFilePath, translationFileContent);
  });

  afterEach(async () => {
    // Clean up test directory
    await fs.remove(testDir);
  });

  it('should process a file with translation tokens and generate an i18n file', async () => {
    const service = new TranslationService();
    
    const result = await service.processFile(
      inputFilePath,
      undefined, // Let it generate the output path
      {
        searchDirs: [testDir],
        excludePatterns: [] // Don't exclude anything for this test
      }
    );
    
    // Verify the result
    expect(result.success).toBe(true);
    expect(result.processedCount).toBe(3); // hello_message, goodbye_message, user.profile.name
    
    // Check if the output file was created
    const outputExists = await fs.pathExists(expectedOutputPath);
    expect(outputExists).toBe(true);
    
    // Check the content of the output file
    const outputContent = await fs.readFile(expectedOutputPath, 'utf8');
    expect(outputContent).toContain("$ i('Hello World')");
    expect(outputContent).toContain("$ i('Goodbye World')");
    expect(outputContent).toContain("$ i('User Name')");
  });

  it('should handle a file with no tokens to replace', async () => {
    // Create a file without tokens
    const noTokenFilePath = path.join(testDir, 'no_tokens.js');
    await fs.writeFile(noTokenFilePath, 'console.log("Hello World");');
    
    const service = new TranslationService();
    
    const result = await service.processFile(
      noTokenFilePath,
      undefined,
      {
        searchDirs: [testDir],
        excludePatterns: []
      }
    );
    
    // Verify the result
    expect(result.success).toBe(true);
    expect(result.processedCount).toBe(0);
    
    // Check if the output file was created with the same content
    const expectedNoTokenOutputPath = path.join(testDir, 'no_tokens.i18n.js');
    const outputExists = await fs.pathExists(expectedNoTokenOutputPath);
    expect(outputExists).toBe(true);
    
    const outputContent = await fs.readFile(expectedNoTokenOutputPath, 'utf8');
    expect(outputContent).toBe('console.log("Hello World");');
  });

  it('should handle a file with some tokens not found in translations', async () => {
    // Create an input file with both found and not-found tokens
    const partialFilePath = path.join(testDir, 'partial.js');
    await fs.writeFile(partialFilePath, 'console.log($i(hello_message)); console.log($i(missing_token));');
    
    const service = new TranslationService();
    
    const result = await service.processFile(
      partialFilePath,
      undefined,
      {
        searchDirs: [testDir],
        excludePatterns: []
      }
    );
    
    // Verify the result
    expect(result.success).toBe(true);
    expect(result.processedCount).toBe(1); // Only hello_message was found
    expect(result.warnings).toHaveLength(1); // missing_token should generate a warning
    
    // Check if the output file was created
    const expectedPartialOutputPath = path.join(testDir, 'partial.i18n.js');
    const outputExists = await fs.pathExists(expectedPartialOutputPath);
    expect(outputExists).toBe(true);
    
    const outputContent = await fs.readFile(expectedPartialOutputPath, 'utf8');
    expect(outputContent).toContain("$ i('Hello World')"); // Found token was replaced
    expect(outputContent).toContain("$i(missing_token)"); // Missing token was left as is
  });

  it('should properly integrate all components (FileProcessor, YamlParser, TranslationService)', async () => {
    // This test verifies that all components work together correctly
    const fileProcessor = new FileProcessor();
    const yamlParser = new YamlParser();
    
    // Parse the translation file directly
    const translationMap = await yamlParser.parseFile(translationFilePath);
    expect(translationMap.keys.size).toBe(3);
    
    // Process the file using the FileProcessor directly
    const result = await fileProcessor.processFile(
      inputFilePath,
      translationMap,
      path.join(testDir, 'direct.i18n.js')
    );
    
    expect(result.success).toBe(true);
    expect(result.processedCount).toBe(3);
    
    // Verify the output
    const outputExists = await fs.pathExists(path.join(testDir, 'direct.i18n.js'));
    expect(outputExists).toBe(true);
    
    const outputContent = await fs.readFile(path.join(testDir, 'direct.i18n.js'), 'utf8');
    expect(outputContent).toContain("$ i('Hello World')");
    expect(outputContent).toContain("$ i('Goodbye World')");
    expect(outputContent).toContain("$ i('User Name')");
  });
});