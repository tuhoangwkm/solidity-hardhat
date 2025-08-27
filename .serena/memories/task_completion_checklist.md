# Task Completion Checklist

## Before Completing Any Task

### 1. Code Quality Checks
- [ ] `npx hardhat compile` - Ensure contracts compile without errors
- [ ] `npx hardhat test` - Run all tests and ensure they pass
- [ ] `npx hardhat test --typecheck` - Run TypeScript type checking
- [ ] Review code for style consistency with project conventions

### 2. Testing Requirements
- [ ] All new functionality has corresponding tests
- [ ] Existing tests still pass after changes
- [ ] Gas usage is reasonable (use REPORT_GAS=true)
- [ ] Coverage is maintained or improved

### 3. Documentation
- [ ] Code is properly commented where needed
- [ ] Complex logic has explanatory comments
- [ ] Function parameters and return values documented

### 4. Security Considerations
- [ ] No hardcoded private keys or secrets in code
- [ ] Smart contracts follow best practices
- [ ] Access controls are properly implemented

### 5. Git Workflow
- [ ] Working on appropriate feature branch
- [ ] Changes are staged appropriately
- [ ] Commit messages are descriptive
- [ ] No temporary/debug files committed

## Deployment Readiness (if applicable)
- [ ] Contracts verified and flattened if needed
- [ ] Network configuration is correct
- [ ] Gas estimates are acceptable
- [ ] All dependencies are properly configured

## Final Validation
- [ ] `npx hardhat clean && npx hardhat compile` - Clean build
- [ ] `npx hardhat test` - Final test run
- [ ] All task requirements met