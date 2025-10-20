#!/usr/bin/env node

import minimist from 'minimist';
import * as fs from 'fs-extra';
import { TranslationService } from '../src/services/TranslationService';
import { logger } from '../src/lib/logger';
import { FileProcessor } from '../src/services/FileProcessor';

// Parse command line arguments
const args = minimist(process.argv.slice(2), {
  string: ['config', 'search-dir', 'output'],
  boolean: ['verbose', 'quiet', 'dry-run'],
  alias: {
    'config': 'c',
    'search-dir': 'd',
    'output': 'o',
    'verbose': 'v',
    'quiet': 'q'
  },
  default: {
    verbose: false,
    quiet: false,
    'dry-run': false
  }
});

// Set up logging based on arguments
if (args.verbose) {
  logger.setLevel('debug');
} else if (args.quiet) {
  logger.setLevel('error');
}

async function run() {
  try {
    // Validate required arguments
    if (args._.length === 0) {
      logger.error('No input file specified. Usage: i18n-replace [options] <file-path>');
      process.exit(2); // File error exit code
    }

    const inputPath = args._[0] as string;
    
    // Check if input file exists
    try {
      await fs.access(inputPath);
    } catch (error) {
      logger.error(`Input file does not exist: ${inputPath}`);
      process.exit(2); // File error exit code
    }

    logger.info(`Processing file: ${inputPath}`);

    // Determine search directories
    let searchDirs: string[] = [];
    
    // If config file specified, read it for settings
    if (args.config) {
      try {
        const configContent = await fs.readFile(args.config, 'utf8');
        const config = JSON.parse(configContent);
        searchDirs = config.searchDirs || [];
      } catch (error) {
        logger.error(`Failed to read config file ${args.config}: ${error.message}`);
        process.exit(3); // Config error exit code
      }
    }

    // Add any explicitly specified search directories
    if (args['search-dir']) {
      const specifiedDirs = Array.isArray(args['search-dir']) 
        ? args['search-dir'] 
        : [args['search-dir']];
      searchDirs = [...searchDirs, ...specifiedDirs];
    }

    // Use current directory as fallback if no directories specified
    if (searchDirs.length === 0) {
      searchDirs = [process.cwd()];
    }

    logger.debug(`Using search directories: ${searchDirs.join(', ')}`);

    // Check dry-run mode
    if (args['dry-run']) {
      logger.info('Running in dry-run mode - no files will be written');
      
      // Create service and get translation map to validate configuration
      const service = new TranslationService();
      const translationMap = await service.getTranslationMap({
        searchDirs,
        excludePatterns: ['node_modules/**']
      });
      
      logger.info(`Found ${translationMap.keys.size} translation keys in ${translationMap.sourceFiles.length} files`);
      logger.info('Dry run completed - no files were actually processed');
      process.exit(0); // Success exit code
    }

    // Process the file normally
    const service = new TranslationService();
    const result = await service.processFile(
      inputPath,
      args.output,
      { 
        searchDirs,
        excludePatterns: ['node_modules/**'] // Exclude node_modules by default
      }
    );

    if (result.success) {
      logger.info(`Successfully processed file. Output: ${result.outputPath}`);
      logger.info(`Processed ${result.processedCount} translation tokens in ${result.executionTime}ms`);
      process.exit(0); // Success exit code
    } else {
      logger.error('Processing failed:');
      result.errors.forEach(error => {
        logger.error(`  - ${error.type}: ${error.message}`);
      });
      process.exit(1); // General error exit code
    }
  } catch (error) {
    logger.error(`Unexpected error: ${error.message}`);
    if (args.verbose) {
      logger.debug(error.stack);
    }
    process.exit(1); // General error exit code
  }
}

// Run the application
run();