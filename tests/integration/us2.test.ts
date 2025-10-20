import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'fs-extra';
import * as path from 'path';
import { TranslationService } from '../../src/services/TranslationService';

describe('User Story 2 - Integration Tests', () => {
  const testDir = path.join(__dirname, 'temp-us2');
  const configPath = path.join(testDir, 'i18n.config.json');
  
  beforeEach(async () => {
    // Create test directory
    await fs.ensureDir(testDir);
    
    // Create a sample config file
    const configContent = {
      searchDirs: [path.join(testDir, 'translations')],
      excludePatterns: ['temp/**']
    };
    await fs.writeFile(configPath, JSON.stringify(configContent, null, 2));
    
    // Create a translations directory with YAML files
    const translationsDir = path.join(testDir, 'translations');
    await fs.ensureDir(translationsDir);
    
    // Create a YAML file with translations
    const translationContent = `
hello_message: 'Hello from config'
goodbye_message: 'Goodbye from config'
nested:
  key: 'Nested value'
`;
    await fs.writeFile(path.join(translationsDir, 'en.yml'), translationContent);
    
    // Create another YAML file
    const translationContent2 = `
welcome: 'Welcome from second file'
farewell: 'Farewell from second file'
`;
    await fs.writeFile(path.join(translationsDir, 'common.yml'), translationContent2);
  });

  afterEach(async () => {
    // Clean up test directory
    await fs.remove(testDir);
  });

  it('should process a file using configuration file to locate translation files', async () => {
    // Create an input file with tokens
    const inputFilePath = path.join(testDir, 'input.js');
    await fs.writeFile(inputFilePath, `
      console.log($i(hello_message));
      const greeting = $i(goodbye_message);
      const nestedVal = $i(nested.key);
      const welcomeMsg = $i(welcome);
    `);
    
    const service = new TranslationService();
    
    // Use the config file to determine search directories
    const result = await service.processFile(
      inputFilePath,
      undefined,
      {
        searchDirs: [path.join(testDir, 'translations')] // Simulate reading from config
      }
    );
    
    expect(result.success).toBe(true);
    expect(result.processedCount).toBe(4); // hello_message, goodbye_message, nested.key, welcome
    
    // Check the output file
    const outputExists = await fs.pathExists(path.join(testDir, 'input.i18n.js'));
    expect(outputExists).toBe(true);
    
    const outputContent = await fs.readFile(path.join(testDir, 'input.i18n.js'), 'utf8');
    expect(outputContent).toContain("$ i('Hello from config')");
    expect(outputContent).toContain("$ i('Goodbye from config')");
    expect(outputContent).toContain("$ i('Nested value')");
    expect(outputContent).toContain("$ i('Welcome from second file')");
  });

  it('should use multiple search directories from config', async () => {
    // Create additional translation directories
    const additionalTranslationsDir1 = path.join(testDir, 'more-translations');
    await fs.ensureDir(additionalTranslationsDir1);
    
    const additionalTranslationsDir2 = path.join(testDir, 'other-translations');
    await fs.ensureDir(additionalTranslationsDir2);
    
    // Create translation files in these directories
    await fs.writeFile(
      path.join(additionalTranslationsDir1, 'app.yml'),
      "app_title: 'App Title from first dir'"
    );
    
    await fs.writeFile(
      path.join(additionalTranslationsDir2, 'ui.yml'),
      "button_save: 'Save from other dir'"
    );
    
    // Create an input file with tokens
    const inputFilePath = path.join(testDir, 'multi-dir.js');
    await fs.writeFile(inputFilePath, `
      const title = $i(app_title);
      const saveBtn = $i(button_save);
    `);
    
    const service = new TranslationService();
    
    // Use multiple search directories
    const result = await service.processFile(
      inputFilePath,
      undefined,
      {
        searchDirs: [
          path.join(testDir, 'translations'),
          additionalTranslationsDir1,
          additionalTranslationsDir2
        ]
      }
    );
    
    expect(result.success).toBe(true);
    expect(result.processedCount).toBe(2); // app_title, button_save
    
    // Check the output file
    const outputExists = await fs.pathExists(path.join(testDir, 'multi-dir.i18n.js'));
    expect(outputExists).toBe(true);
    
    const outputContent = await fs.readFile(path.join(testDir, 'multi-dir.i18n.js'), 'utf8');
    expect(outputContent).toContain("$ i('App Title from first dir')");
    expect(outputContent).toContain("$ i('Save from other dir')");
  });

  it('should handle configuration file with custom exclude patterns', async () => {
    // Create a temporary directory that should be excluded
    const tempDir = path.join(testDir, 'temp');
    await fs.ensureDir(tempDir);
    
    // Create a translation file in the temp directory (should be excluded)
    await fs.writeFile(
      path.join(tempDir, 'excluded.yml'),
      "excluded_key: 'This should not be included'"
    );
    
    // Create an input file with tokens
    const inputFilePath = path.join(testDir, 'excluded-test.js');
    await fs.writeFile(inputFilePath, `
      const msg = $i(hello_message); // From the main translations dir
      const excluded = $i(excluded_key); // Should not be found
    `);
    
    const service = new TranslationService();
    
    // Use the config with exclude patterns
    const result = await service.processFile(
      inputFilePath,
      undefined,
      {
        searchDirs: [path.join(testDir, 'translations'), tempDir],
        excludePatterns: ['temp/**'] // Exclude the temp dir
      }
    );
    
    expect(result.success).toBe(true);
    expect(result.processedCount).toBe(1); // Only hello_message should be found
    expect(result.warnings).toHaveLength(1); // excluded_key should generate a warning
    
    // Check the output file
    const outputExists = await fs.pathExists(path.join(testDir, 'excluded-test.i18n.js'));
    expect(outputExists).toBe(true);
    
    const outputContent = await fs.readFile(path.join(testDir, 'excluded-test.i18n.js'), 'utf8');
    expect(outputContent).toContain("$ i('Hello from config')"); // Found from main dir
    expect(outputContent).toContain("$i(excluded_key)"); // Not found due to exclusion
  });
});