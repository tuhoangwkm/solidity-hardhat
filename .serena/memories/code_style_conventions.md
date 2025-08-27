# Code Style and Conventions

## Solidity Contracts
- **Version**: pragma solidity ^0.8.9
- **License**: SPDX-License-Identifier: UNLICENSED
- **Naming**: PascalCase for contracts (Lock, Token)
- **Variables**: camelCase for function names and variables
- **Visibility**: Explicit visibility modifiers (public, private, internal)
- **Comments**: Use // for single line, /** */ for multi-line documentation

## TypeScript/JavaScript Tests
- **Framework**: Mocha with Chai assertions
- **Style**: camelCase for variables and functions
- **Imports**: ES6 import syntax
- **Testing Pattern**: describe() blocks with it() test cases
- **Fixtures**: Use loadFixture for test setup reuse
- **Assertions**: expect() style with chai matchers

## Project Structure Conventions
- Contracts in `/contracts` directory
- Tests in `/test` directory with `.ts` extension  
- Scripts in `/scripts` directory
- Configuration in root directory

## TypeScript Configuration
- Target: es2020
- Module: commonjs
- Strict mode enabled
- ESModule interop enabled
- Force consistent casing in filenames

## Git Workflow
- Feature branches for development (current: feature/add-extra-tests)
- Main branch for stable code
- Stage files before committing