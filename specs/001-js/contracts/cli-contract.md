# CLI Contract: JS脚本文件词条替换工具

## Command Structure

```
i18n-replace [options] <file-path>
```

## Arguments

### Required
- `<file-path>`: Path to the source file that needs translation key replacements

## Options

### Input Options
- `-c, --config <config-file>`: Path to the configuration file specifying search directories and other settings
- `-d, --search-dir <dir>`: Directory to search for YML translation files (can be used multiple times)
- `-m, --mapping-file <file>`: Specific YML file containing translation mappings

### Output Options
- `-o, --output <output-path>`: Specify custom output path (default: [input-filename].i18n.[input-extension])

### Behavior Options
- `-v, --verbose`: Enable verbose logging for debugging
- `-q, --quiet`: Suppress all output except errors
- `--dry-run`: Process the file without writing output (for testing)

## Exit Codes

- `0`: Success - file processed and output written
- `1`: General error - invalid arguments or processing error
- `2`: File error - input file not found or not readable
- `3`: YAML error - translation files could not be parsed

## Examples

```
# Process a file with default settings
i18n-replace src/components/App.jsx

# Process with specific search directory
i18n-replace src/components/App.jsx -d ./translations

# Process with multiple search directories
i18n-replace src/components/App.jsx -d ./translations -d ./common/i18n

# Process with verbose logging
i18n-replace src/components/App.jsx -v

# Process with config file
i18n-replace src/components/App.jsx -c ./i18n.config.json
```

## Standard Input/Output

### Input
- File path as argument
- Configuration via config file or command line options
- Translation key-value pairs from YML files

### Output (stdout)
- Processing status messages in normal mode
- JSON output when `--json` flag is provided

### Errors (stderr)
- Error messages when processing fails
- Validation errors for invalid arguments

## Configuration File Format (Optional)

```json
{
  "searchDirs": ["./translations", "./common/i18n"],
  "excludePatterns": ["node_modules/**", "dist/**"],
  "outputPattern": "[filename].i18n.[extension]"
}
```