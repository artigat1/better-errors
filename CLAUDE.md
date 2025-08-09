# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

- **Install dependencies**: `npm install`
- **Build the library**: `npm run build`
- **Development mode with watch**: `npm run dev`
- **Run tests**: `npm run test`
- **Type checking**: `npm run typecheck`
- **Release**: `npm run release`

## Architecture

This is a TypeScript library starter using modern tooling:

- **Build System**: Uses `tsdown` for bundling with platform-neutral output
- **Testing**: Vitest for unit testing
- **TypeScript**: Strict configuration with ESNext target and modern module resolution
- **Entry Point**: `src/index.ts` exports the main library functions
- **Output**: Built files go to `dist/` directory with both JS and TypeScript declarations

## Project Structure

- `src/` - Source code with main entry at `index.ts`
- `tests/` - Test files using Vitest
- `dist/` - Built output (generated)
- Configuration files:
  - `tsdown.config.ts` - Build configuration
  - `tsconfig.json` - TypeScript compiler settings
  - `vitest.config.ts` - Test configuration

## Key Patterns

- ES modules only (`"type": "module"`)
- Strict TypeScript configuration with unused locals checking
- Declaration files generated for TypeScript consumers
- Platform-neutral builds suitable for both Node.js and browsers