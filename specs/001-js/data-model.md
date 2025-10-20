# Data Model: JS脚本文件词条替换工具

## Entities

### TranslationKey
- **id**: string - The unique identifier for a translation key (e.g., "welcome.message")
- **value**: string - The translated text value
- **source**: string - The source YML file where this key was found
- **format**: 'quoted' | 'unquoted' - Whether the original format was 'key': 'value' or key: 'value'

### SourceFile
- **path**: string - The absolute path to the source file to be processed
- **content**: string - The content of the source file
- **encoding**: string - The text encoding of the file (default: 'utf8')
- **modified**: Date - The last modified date of the file

### TranslationMap
- **keys**: Map<string, string> - A mapping from translation keys (e.g., "welcome.message") to their values
- **sourceFiles**: string[] - List of YML files used to build this translation map
- **lastUpdated**: Date - When this map was last updated

### ProcessingResult
- **sourcePath**: string - Path to the original source file
- **outputPath**: string - Path to the generated [filename].i18n.[extension] file
- **processedCount**: number - Number of translation keys processed
- **errors**: ProcessingError[] - List of errors encountered during processing
- **warnings**: ProcessingWarning[] - List of warnings during processing
- **executionTime**: number - Time taken to process the file in milliseconds

### ProcessingError
- **type**: string - Type of error (e.g., "FILE_NOT_FOUND", "YAML_PARSE_ERROR")
- **message**: string - Human-readable error message
- **details**: any - Additional error details specific to the error type
- **file**: string - File where the error occurred (if applicable)

### ProcessingWarning
- **type**: string - Type of warning (e.g., "KEY_NOT_FOUND", "DUPLICATE_KEY")
- **message**: string - Human-readable warning message
- **details**: any - Additional warning details
- **file**: string - File where the warning occurred