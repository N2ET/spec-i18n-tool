# Implementation Plan: JS脚本文件词条替换工具

**Branch**: `001-js` | **Date**: 2025年10月20日 | **Spec**: [link]
**Input**: Feature specification from `/specs/[###-feature-name]/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

实现一个TypeScript命令行工具，用于替换指定文件中的词条（格式为$i(i18n_key)）并生成国际化文件副本。工具将从YML文件中读取翻译映射（支持'key': 'value'和key: 'value'两种格式），并在原位置生成[filename].i18n.[extension]格式的文件。支持从配置文件中读取多个搜索目录，自动跳过node_modules目录，并提供详细的日志输出用于调试。该工具遵循库优先原则，核心功能作为可导入的模块实现，同时提供CLI接口。

## Technical Context

**Language/Version**: TypeScript 5.0+ (with tsx support for direct execution)  
**Primary Dependencies**: yaml (for YML parsing), fs-extra (for enhanced file operations), minimist (for command-line argument parsing), chalk (for colorful console output)  
**Storage**: File-based (reading/writing local files)  
**Testing**: vitest (for unit tests)  
**Target Platform**: Node.js 18+ (cross-platform compatibility: Linux, macOS, Windows)
**Project Type**: Single command-line application  
**Performance Goals**: Process 10KB files in under 1 second, handle files up to 100MB with memory usage under 5x file size  
**Constraints**: <300ms processing time for files <100KB, <500MB memory usage, offline-capable (no network dependencies)  
**Scale/Scope**: Single file processing, support for 1000+ translation keys, recursive directory search capability

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Applied Constitution Principles:

1. **Library-First Principle**: The core functionality will be implemented as a standalone library with a clear API, then exposed via CLI
2. **CLI Interface Principle**: The tool will provide a command-line interface with text-based input/output protocol
3. **Test-First Principle**: All functionality will be developed with TDD approach, with tests written before implementation
4. **Observability Principle**: The implementation will include structured logging for debugging and monitoring

## Project Structure

### Documentation (this feature)

```
specs/001-js/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
│   └── cli-contract.md
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```
src/
├── models/
│   ├── TranslationKey.ts
│   ├── SourceFile.ts
│   ├── TranslationMap.ts
│   └── ProcessingResult.ts
├── services/
│   ├── TranslationService.ts
│   ├── FileProcessor.ts
│   └── YamlParser.ts
├── cli/
│   └── i18n-replace.ts
└── lib/
    ├── logger.ts
    └── utils.ts

tests/
├── contract/
├── integration/
└── unit/
    ├── TranslationService.test.ts
    ├── FileProcessor.test.ts
    └── YamlParser.test.ts
```

**Structure Decision**: Single project structure was selected as this is a command-line tool with a focused purpose. The architecture separates concerns with models for data structures, services for business logic, CLI for user interaction, and lib for utilities. This follows the Library-First principle by making core functionality available as importable modules while providing a CLI interface.

## Complexity Tracking

*Fill ONLY if Constitution Check has violations that must be justified*

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |