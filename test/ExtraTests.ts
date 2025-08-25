import { time, loadFixture } from "@nomicfoundation/hardhat-network-helpers";
import { anyValue } from "@nomicfoundation/hardhat-chai-matchers/withArgs";
import { expect } from "chai";
import { ethers } from "hardhat";

describe("Extra Tests for Token and Lock Contracts", function () {
  // Token contract fixture
  async function deployTokenFixture() {
    const Token = await ethers.getContractFactory("Token");
    const [owner, addr1, addr2] = await ethers.getSigners();
    const token = await Token.deploy();
    
    return { token, owner, addr1, addr2 };
  }

  // Lock contract fixture
  async function deployLockFixture() {
    const ONE_YEAR_IN_SECS = 365 * 24 * 60 * 60;
    const ONE_GWEI = 1_000_000_000;

    const lockedAmount = ONE_GWEI;
    const unlockTime = (await time.latest()) + ONE_YEAR_IN_SECS;

    const [owner, otherAccount] = await ethers.getSigners();

    const Lock = await ethers.getContractFactory("Lock");
    const lock = await Lock.deploy(unlockTime, { value: lockedAmount });

    return { lock, unlockTime, lockedAmount, owner, otherAccount };
  }

  describe("Token Contract Edge Cases", function () {
    it("Should transfer zero tokens successfully and emit Transfer event", async function () {
      const { token, owner, addr1 } = await loadFixture(deployTokenFixture);
      
      // Get initial balances
      const ownerInitialBalance = await token.balanceOf(owner.address);
      const addr1InitialBalance = await token.balanceOf(addr1.address);
      
      // Transfer 0 tokens from owner to addr1
      await expect(token.transfer(addr1.address, 0))
        .to.emit(token, "Transfer")
        .withArgs(owner.address, addr1.address, 0);
      
      // Verify balances are unchanged
      expect(await token.balanceOf(owner.address)).to.equal(ownerInitialBalance);
      expect(await token.balanceOf(addr1.address)).to.equal(addr1InitialBalance);
    });

    it("Should transfer to self successfully and emit Transfer event", async function () {
      const { token, owner } = await loadFixture(deployTokenFixture);
      
      // Get initial balance
      const initialBalance = await token.balanceOf(owner.address);
      
      // Transfer 100 tokens from owner to owner (self)
      await expect(token.transfer(owner.address, 100))
        .to.emit(token, "Transfer")
        .withArgs(owner.address, owner.address, 100);
      
      // Balance should remain the same (net zero change)
      expect(await token.balanceOf(owner.address)).to.equal(initialBalance);
    });

    it("Should transfer entire balance from owner to another account", async function () {
      const { token, owner, addr1 } = await loadFixture(deployTokenFixture);
      
      // Get owner's entire balance (total supply)
      const ownerBalance = await token.balanceOf(owner.address);
      const totalSupply = await token.totalSupply();
      
      // Verify owner has all tokens initially
      expect(ownerBalance).to.equal(totalSupply);
      
      // Transfer entire balance
      await expect(token.transfer(addr1.address, ownerBalance))
        .to.emit(token, "Transfer")
        .withArgs(owner.address, addr1.address, ownerBalance)
        .and.to.changeTokenBalances(token, [owner, addr1], [-ownerBalance, ownerBalance]);
      
      // Verify final balances
      expect(await token.balanceOf(owner.address)).to.equal(0);
      expect(await token.balanceOf(addr1.address)).to.equal(totalSupply);
    });
  });

  describe("Lock Contract Edge Cases", function () {
    it("Should have zero contract balance after owner withdrawal", async function () {
      const { lock, unlockTime, lockedAmount, owner } = await loadFixture(deployLockFixture);
      
      // Move time to after unlock
      await time.increaseTo(unlockTime);
      
      // Verify contract has funds before withdrawal
      expect(await ethers.provider.getBalance(lock.address)).to.equal(lockedAmount);
      
      // Owner withdraws
      await lock.withdraw();
      
      // Verify contract balance is now zero
      expect(await ethers.provider.getBalance(lock.address)).to.equal(0);
    });

    it("Should revert when non-owner attempts to withdraw after unlockTime", async function () {
      const { lock, unlockTime, otherAccount } = await loadFixture(deployLockFixture);
      
      // Move time to after unlock
      await time.increaseTo(unlockTime);
      
      // Non-owner attempts to withdraw
      await expect(lock.connect(otherAccount).withdraw())
        .to.be.revertedWith("You aren't the owner");
    });

    it("Should handle multiple withdrawals - second withdrawal emits event with 0 amount", async function () {
      const { lock, unlockTime, lockedAmount } = await loadFixture(deployLockFixture);
      
      // Move time to after unlock
      await time.increaseTo(unlockTime);
      
      // First withdrawal - should succeed with full amount
      await expect(lock.withdraw())
        .to.emit(lock, "Withdrawal")
        .withArgs(lockedAmount, anyValue);
      
      // Verify contract balance is now zero
      expect(await ethers.provider.getBalance(lock.address)).to.equal(0);
      
      // Second withdrawal - should succeed but emit event with 0 amount
      await expect(lock.withdraw())
        .to.emit(lock, "Withdrawal")
        .withArgs(0, anyValue);
      
      // Contract balance should still be zero
      expect(await ethers.provider.getBalance(lock.address)).to.equal(0);
    });
  });
});