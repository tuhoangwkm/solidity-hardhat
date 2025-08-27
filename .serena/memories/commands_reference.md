# Essential Commands Reference

## Core Development Commands

### Testing
- `npx hardhat test` - Run all tests
- `npx hardhat test --typecheck` - Run tests with TypeScript type checking
- `REPORT_GAS=true npx hardhat test` - Run tests with gas usage reporting
- `npx hardhat coverage` - Generate code coverage report

### Compilation & Building  
- `npx hardhat compile` - Compile all contracts
- `npx hardhat clean` - Clear cache and artifacts
- `npx hardhat check` - General project validation
- `npx hardhat typechain` - Generate TypeScript bindings

### Development & Deployment
- `npx hardhat node` - Start local Hardhat network
- `npx hardhat console` - Open interactive console
- `npx hardhat run scripts/deploy.ts` - Deploy contracts locally
- `npx hardhat run scripts/deploy.ts --network goerli` - Deploy to Goerli

### Verification & Analysis
- `npx hardhat verify` - Verify contracts on Etherscan
- `npx hardhat flatten` - Flatten contracts for verification
- `npx hardhat help [task]` - Get help for specific task

### System Commands (Linux)
- `git status` - Check repository status
- `git branch` - View current branch
- `ls -la` - List files with details
- `grep -r "pattern" .` - Search for patterns in files
- `find . -name "*.sol"` - Find Solidity files