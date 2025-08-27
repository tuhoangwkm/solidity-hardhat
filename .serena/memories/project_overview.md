# Solidity Hardhat Project Overview

## Purpose
This is a basic Hardhat project demonstrating Ethereum smart contract development. It includes:
- Sample smart contracts (Lock.sol, Token.sol)
- Test files for contract testing
- Deployment scripts
- Network configuration for Goerli testnet

## Tech Stack
- **Framework**: Hardhat v2.12.2
- **Language**: Solidity ^0.8.9 for contracts
- **Testing**: TypeScript with Mocha, Chai, and Hardhat network helpers
- **Tools**: @nomicfoundation/hardhat-toolbox package
- **Network**: Configured for Goerli testnet with Alchemy API

## Project Structure
```
├── contracts/          # Solidity smart contracts
│   ├── Lock.sol       # Time-locked withdrawal contract
│   └── Token.sol      # Basic ERC-20 like token
├── test/              # Test files
│   ├── Lock.ts        # Tests for Lock contract
│   ├── Token.ts       # Tests for Token contract
│   └── ExtraTests.ts  # Additional tests (staged)
├── scripts/           # Deployment and utility scripts
│   └── deploy.ts      # Contract deployment script
├── hardhat.config.ts  # Hardhat configuration
├── tsconfig.json      # TypeScript configuration
└── package.json       # Project dependencies
```

## Current State
- Basic Hardhat setup with minimal configuration
- Contains sample contracts and tests
- New test file (ExtraTests.ts) has been added but not committed
- Working on feature/add-extra-tests branch