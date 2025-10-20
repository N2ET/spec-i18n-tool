# Quickstart Guide: JS脚本文件词条替换工具

## Prerequisites

- Node.js 18 or higher
- npm or yarn package manager

## Installation

The tool is run directly as a TypeScript file using `tsx`:

```bash
# Install tsx globally to run TypeScript files directly
npm install -g tsx

# Clone or download this repository
git clone [repository-url]
cd [repository-name]
```

## Basic Usage

### Simple File Processing
```bash
# Process a file with default settings (looks for translations in current directory)
tsx i18n-replace.ts src/components/App.jsx
```

### With Custom Search Directory
```bash
# Process a file, searching for translations in a specific directory
tsx i18n-replace.ts src/components/App.jsx -d ./translations
```

### Multiple Search Directories
```bash
# Process with multiple translation directories
tsx i18n-replace.ts src/components/App.jsx -d ./translations -d ./common/i18n
```

## Configuration

### Using a Config File
Create an `i18n.config.json` file:

```json
{
  "searchDirs": ["./translations", "./common/i18n"],
  "excludePatterns": ["node_modules/**", "dist/**"]
}
```

Then run with:
```bash
tsx i18n-replace.ts src/components/App.jsx -c ./i18n.config.json
```

## Example Translation File (YML)

The tool looks for YML files containing translation keys in the following format:

```yaml
# translations.yml
welcome_message: 'Welcome to our application'
button_submit: 'Submit'
user_profile:
  title: 'User Profile'
  edit: 'Edit Profile'
```

## Example Source File Processing

If your source file contains:
```js
// Before
const message = $i(welcome_message);
const buttonLabel = $i(button_submit);
```

After processing, the output file will be:
```js
// After
const message = $ i('Welcome to our application');
const buttonLabel = $ i('Submit');
```

## Verbose Output for Debugging
```bash
# Enable verbose logging to see detailed processing information
tsx i18n-replace.ts src/components/App.jsx -v
```

## Error Handling

- If a translation key is not found, the original placeholder will remain unchanged
- If a YML file cannot be parsed, processing will stop and an error will be reported
- If the input file doesn't exist, the tool will return an error code