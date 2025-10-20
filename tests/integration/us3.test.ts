import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'fs-extra';
import * as path from 'path';
import { TranslationService } from '../../src/services/TranslationService';

describe('User Story 3 - Integration Tests for Different File Formats', () => {
  const testDir = path.join(__dirname, 'temp-us3');
  const translationsDir = path.join(testDir, 'translations');
  
  beforeEach(async () => {
    // Create test directories
    await fs.ensureDir(testDir);
    await fs.ensureDir(translationsDir);
    
    // Create a translation file
    const translationContent = `
hello_message: 'Hello World'
goodbye_message: 'Goodbye World'
greeting: 'Greetings'
title: 'Sample Title'
description: 'A detailed description'
`;
    await fs.writeFile(path.join(translationsDir, 'en.yml'), translationContent);
  });

  afterEach(async () => {
    // Clean up test directory
    await fs.remove(testDir);
  });

  it('should process JS files with tokens correctly', async () => {
    // Create a JS file with tokens
    const jsFilePath = path.join(testDir, 'script.js');
    await fs.writeFile(jsFilePath, `
      console.log($i(hello_message));
      const msg = $i(goodbye_message);
      const greeting = $i(greeting);
    `);
    
    const service = new TranslationService();
    
    const result = await service.processFile(
      jsFilePath,
      undefined,
      {
        searchDirs: [translationsDir]
      }
    );
    
    expect(result.success).toBe(true);
    expect(result.processedCount).toBe(3);
    
    // Check the output file
    const outputExists = await fs.pathExists(path.join(testDir, 'script.i18n.js'));
    expect(outputExists).toBe(true);
    
    const outputContent = await fs.readFile(path.join(testDir, 'script.i18n.js'), 'utf8');
    expect(outputContent).toContain("$ i('Hello World')");
    expect(outputContent).toContain("$ i('Goodbye World')");
    expect(outputContent).toContain("$ i('Greetings')");
  });

  it('should process MD files with tokens correctly', async () => {
    // Create a markdown file with tokens
    const mdFilePath = path.join(testDir, 'readme.md');
    await fs.writeFile(mdFilePath, `
# $i(title)

$i(description)

- $i(greeting)
- $i(hello_message)
    `);
    
    const service = new TranslationService();
    
    const result = await service.processFile(
      mdFilePath,
      undefined,
      {
        searchDirs: [translationsDir]
      }
    );
    
    expect(result.success).toBe(true);
    expect(result.processedCount).toBe(3);
    
    // Check the output file
    const outputExists = await fs.pathExists(path.join(testDir, 'readme.i18n.md'));
    expect(outputExists).toBe(true);
    
    const outputContent = await fs.readFile(path.join(testDir, 'readme.i18n.md'), 'utf8');
    expect(outputContent).toContain("$ i('Sample Title')");
    expect(outputContent).toContain("$ i('A detailed description')");
    expect(outputContent).toContain("$ i('Greetings')");
  });

  it('should process TXT files with tokens correctly', async () => {
    // Create a text file with tokens
    const txtFilePath = path.join(testDir, 'document.txt');
    await fs.writeFile(txtFilePath, 'Hello $i(hello_message), $i(greeting)!');
    
    const service = new TranslationService();
    
    const result = await service.processFile(
      txtFilePath,
      undefined,
      {
        searchDirs: [translationsDir]
      }
    );
    
    expect(result.success).toBe(true);
    expect(result.processedCount).toBe(2);
    
    // Check the output file
    const outputExists = await fs.pathExists(path.join(testDir, 'document.i18n.txt'));
    expect(outputExists).toBe(true);
    
    const outputContent = await fs.readFile(path.join(testDir, 'document.i18n.txt'), 'utf8');
    expect(outputContent).toContain("$ i('Hello World')");
    expect(outputContent).toContain("$ i('Greetings')");
  });

  it('should handle multiple different file formats in one run', async () => {
    // Create files of different types
    const jsFilePath = path.join(testDir, 'app.js');
    await fs.writeFile(jsFilePath, "const msg = $i(hello_message);");
    
    const mdFilePath = path.join(testDir, 'guide.md');
    await fs.writeFile(mdFilePath, '# $i(title)');
    
    const txtFilePath = path.join(testDir, 'note.txt');
    await fs.writeFile(txtFilePath, "$i(greeting)");
    
    const service = new TranslationService();
    
    // Process each file individually
    const jsResult = await service.processFile(
      jsFilePath,
      undefined,
      { searchDirs: [translationsDir] }
    );
    
    const mdResult = await service.processFile(
      mdFilePath,
      undefined,
      { searchDirs: [translationsDir] }
    );
    
    const txtResult = await service.processFile(
      txtFilePath,
      undefined,
      { searchDirs: [translationsDir] }
    );
    
    // Verify all were successful
    expect(jsResult.success).toBe(true);
    expect(mdResult.success).toBe(true);
    expect(txtResult.success).toBe(true);
    
    // Check that all output files were created
    expect(await fs.pathExists(path.join(testDir, 'app.i18n.js'))).toBe(true);
    expect(await fs.pathExists(path.join(testDir, 'guide.i18n.md'))).toBe(true);
    expect(await fs.pathExists(path.join(testDir, 'note.i18n.txt'))).toBe(true);
    
    // Check content of one of the output files
    const jsOutput = await fs.readFile(path.join(testDir, 'app.i18n.js'), 'utf8');
    expect(jsOutput).toContain("$ i('Hello World')");
  });
});