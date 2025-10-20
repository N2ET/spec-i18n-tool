# Actionable Tasks: JS脚本文件词条替换工具

**Feature Branch**: `001-js`  
**Generated**: 2025年10月20日  
**Input**: Implementation plan, feature specification, data model, contracts, research summary

## Implementation Strategy

This feature will be implemented using an incremental, user-story-driven approach following the Library-First principle. The core functionality will be built as reusable modules first, then exposed through a CLI interface. Each user story represents a complete, independently testable increment.

**MVP Scope**: User Story 1 (P1) - Basic file processing with translation replacement and output to [filename].i18n.[extension] format

## Dependencies

User stories are designed to be independent but with the following dependencies:
- US1 (P1) - Core functionality that other stories build on
- US2 (P2) - Depends on US1 for basic file processing functionality
- US3 (P3) - Depends on US1 for basic file processing functionality

## Parallel Execution Examples

- [P] flags indicate tasks that can run in parallel (affecting different files)
- Within each user story, model and service implementations can often run in parallel
- Unit tests can be developed in parallel with the functionality they test

---

## Phase 1: Setup

Initial project setup and dependency installation.

- [ ] T001 Initialize project with package.json containing TypeScript, yaml, fs-extra, minimist, chalk, and vitest dependencies
- [ ] T002 Create project directory structure: src/{models,services,cli,lib}, tests/unit
- [ ] T003 Configure TypeScript with tsconfig.json for direct execution with tsx
- [ ] T004 Set up basic configuration files for development (e.g., .gitignore, .npmignore)

## Phase 2: Foundational

Core infrastructure and reusable components that support all user stories.

- [ ] T005 Create logger utility in src/lib/logger.ts with support for different log levels and chalk colors
- [ ] T006 Create utility functions in src/lib/utils.ts for file path manipulation and pattern matching
- [ ] T007 Implement TranslationKey model in src/models/TranslationKey.ts
- [ ] T008 Implement SourceFile model in src/models/SourceFile.ts
- [ ] T009 Implement TranslationMap model in src/models/TranslationMap.ts
- [ ] T010 Implement ProcessingResult model in src/models/ProcessingResult.ts
- [ ] T011 Implement ProcessingError and ProcessingWarning types in src/models/ProcessingResult.ts
- [ ] T012 [P] Create unit tests for all models in tests/unit/models/
- [ ] T013 Implement YamlParser service in src/services/YamlParser.ts to handle both 'key': 'value' and key: 'value' formats
- [ ] T014 [P] Create unit tests for YamlParser service in tests/unit/YamlParser.test.ts

## Phase 3: User Story 1 - 执行词条替换并生成国际化文件 (Priority: P1)

用户需要一个工具，能够读取指定的源文件，找到其中的待替换词条，并根据某种映射规则替换这些词条，然后在原文件位置生成一个新的国际化版本文件（以[原文件名].i18n.[原文件后缀]命名）。

**Independent Test**: 可以用一个简单的文本文件测试，其中包含预定义的词条（如"hello"、"world"），运行脚本后验证在原位置生成了正确命名的.i18n文件，且其中的词条已被替换。

- [ ] T015 [US1] Create FileProcessor service in src/services/FileProcessor.ts for reading source files and performing token replacement
- [ ] T016 [US1] Implement token pattern matching in FileProcessor to find $i(i18n_key) patterns
- [ ] T017 [US1] Implement file writing logic to create [filename].i18n.[extension] output files
- [ ] T018 [US1] [P] Create unit tests for FileProcessor in tests/unit/FileProcessor.test.ts
- [ ] T019 [US1] Create TranslationService in src/services/TranslationService.ts that integrates with YamlParser and FileProcessor
- [ ] T020 [US1] [P] Create unit tests for TranslationService in tests/unit/TranslationService.test.ts
- [ ] T021 [US1] Implement basic CLI entry point in src/cli/i18n-replace.ts to handle file path argument
- [ ] T022 [US1] Implement the main processing flow that reads a file, replaces tokens, and writes the result
- [ ] T023 [US1] [P] Test User Story 1 acceptance criteria with a simple test file containing known tokens
- [ ] T024 [US1] Handle case where source file has no tokens to replace (copy file with .i18n extension)
- [ ] T025 [US1] Handle case where source file doesn't exist (error reporting)
- [ ] T026 [US1] [P] Add integration tests for the complete US1 flow in tests/integration/

## Phase 4: User Story 2 - 自定义词条替换规则 (Priority: P2)

用户希望能够自定义词条替换的具体规则，可能通过外部配置文件（如JSON）或命令行参数来指定从源词条到目标词条的映射。

**Independent Test**: 创建一个包含自定义替换规则的JSON配置文件，运行脚本并验证替换结果是否与配置文件中的映射规则一致。

- [ ] T027 [US2] Enhance CLI to accept configuration file option (-c, --config)
- [ ] T028 [US2] Create configuration parsing logic to read search directories and other settings
- [ ] T029 [US2] Update TranslationService to use search directories from configuration
- [ ] T030 [US2] Enhance CLI to accept search directory options (-d, --search-dir)
- [ ] T031 [US2] Implement directory traversal with recursive search capability
- [ ] T032 [US2] Implement node_modules exclusion logic during directory traversal
- [ ] T033 [US2] [P] Create unit tests for configuration parsing and directory traversal
- [ ] T034 [US2] Test configuration file functionality with sample .json config
- [ ] T035 [US2] [P] Add integration tests for US2 functionality in tests/integration/
- [ ] T036 [US2] Handle invalid configuration file format (error reporting)

## Phase 5: User Story 3 - 处理多种文件格式 (Priority: P3)

用户可能需要处理不同类型的文件（如.txt、.js、.md等），工具应能处理这些不同格式的文本文件中的词条替换。

**Independent Test**: 使用不同后缀的文本文件（如.txt、.js、.md）进行测试，验证工具能够正确读取并处理这些文件中的词条替换。

- [ ] T037 [US3] Enhance FileProcessor to identify and handle different text-based file formats
- [ ] T038 [US3] Preserve encoding and formatting when processing different file types
- [ ] T039 [US3] [P] Create test files for different formats (.txt, .js, .md) with tokens to test
- [ ] T040 [US3] Test processing of .js files with token replacement
- [ ] T041 [US3] Test processing of .md files with token replacement
- [ ] T042 [US3] Test processing of .txt files with token replacement
- [ ] T043 [US3] [P] Add format-specific tests to test suite
- [ ] T044 [US3] [P] Add integration tests for US3 functionality in tests/integration/
- [ ] T045 [US3] Handle invalid file formats or binary files (error reporting)

## Phase 6: Polish & Cross-Cutting Concerns

Final touches, error handling, and cross-cutting functionality.

- [ ] T046 Implement comprehensive error handling based on specification requirements
- [ ] T047 Add verbose logging option (-v, --verbose) for debugging
- [ ] T048 Implement quiet mode (-q, --quiet) that suppresses output except errors
- [ ] T049 Add dry-run option (--dry-run) for testing without writing output
- [ ] T050 Implement proper exit codes as specified in the CLI contract
- [ ] T051 Add command-line option for custom output path (-o, --output)
- [ ] T052 [P] Create contract tests for CLI interface in tests/contract/
- [ ] T053 Implement performance monitoring to meet memory and time requirements
- [ ] T054 Update documentation to reflect final implementation
- [ ] T055 Run complete test suite to verify all functionality works together
- [ ] T056 Performance testing with 10KB+ files to verify requirements are met
- [ ] T057 Final integration testing of all user stories together