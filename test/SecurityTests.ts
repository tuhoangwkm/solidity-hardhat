import { time, loadFixture } from "@nomicfoundation/hardhat-network-helpers";
import { expect } from "chai";
import { ethers } from "hardhat";

describe("Security-Focused Tests", function () {
  // Token contract fixture
  async function deployTokenFixture() {
    const Token = await ethers.getContractFactory("Token");
    const [owner, addr1] = await ethers.getSigners();
    const token = await Token.deploy();
    
    return { token, owner, addr1 };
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

  describe("Token Security Tests", function () {
    it("Should allow transfer to zero address (potential token burn)", async function () {
      const { token, owner } = await loadFixture(deployTokenFixture);
      
      // Transfer to zero address should work (demonstrates potential issue)
      await expect(token.transfer(ethers.constants.AddressZero, 100))
        .to.emit(token, "Transfer")
        .withArgs(owner.address, ethers.constants.AddressZero, 100);
      
      // Verify tokens are "burned" (sent to zero address)
      expect(await token.balanceOf(ethers.constants.AddressZero)).to.equal(100);
      expect(await token.balanceOf(owner.address)).to.equal(1000000 - 100);
    });

    it("Should handle large number transfers correctly", async function () {
      const { token, owner, addr1 } = await loadFixture(deployTokenFixture);
      
      // Transfer a very large number (within total supply)
      const largeAmount = ethers.BigNumber.from("999999");
      
      await expect(token.transfer(addr1.address, largeAmount))
        .to.emit(token, "Transfer")
        .withArgs(owner.address, addr1.address, largeAmount);
      
      expect(await token.balanceOf(addr1.address)).to.equal(largeAmount);
      expect(await token.balanceOf(owner.address)).to.equal(1000000 - 999999);
    });

    it("Should revert on transfer amount exceeding total supply", async function () {
      const { token, addr1 } = await loadFixture(deployTokenFixture);
      
      // Try to transfer more than total supply
      const excessiveAmount = ethers.BigNumber.from("1000001");
      
      await expect(token.transfer(addr1.address, excessiveAmount))
        .to.be.revertedWith("Not enough tokens");
    });
  });

  describe("Lock Security Tests", function () {
    it("Should handle deployment with very far future unlock time", async function () {
      const [owner] = await ethers.getSigners();
      
      // Set unlock time very far in the future (100 years)
      const farFutureTime = (await time.latest()) + (100 * 365 * 24 * 60 * 60);
      
      const Lock = await ethers.getContractFactory("Lock");
      const lock = await Lock.deploy(farFutureTime, { value: 1000 });
      
      expect(await lock.unlockTime()).to.equal(farFutureTime);
      expect(await lock.owner()).to.equal(owner.address);
      expect(await ethers.provider.getBalance(lock.address)).to.equal(1000);
    });

    it("Should emit Withdrawal event with exact parameters", async function () {
      const { lock, unlockTime, lockedAmount } = await loadFixture(deployLockFixture);
      
      await time.increaseTo(unlockTime);
      
      const tx = await lock.withdraw();
      const receipt = await tx.wait();
      
      // Verify exact event parameters
      const withdrawalEvent = receipt.events?.find(e => e.event === "Withdrawal");
      expect(withdrawalEvent).to.not.be.undefined;
      expect(withdrawalEvent?.args?.amount).to.equal(lockedAmount);
      expect(withdrawalEvent?.args?.when).to.be.closeTo(
        await time.latest(), 
        2 // Allow 2 second tolerance
      );
    });

    it("Should maintain contract state after failed withdrawal attempts", async function () {
      const { lock, unlockTime, lockedAmount, otherAccount } = await loadFixture(deployLockFixture);
      
      // Store initial state
      const initialBalance = await ethers.provider.getBalance(lock.address);
      const initialOwner = await lock.owner();
      const initialUnlockTime = await lock.unlockTime();
      
      // Attempt withdrawal too early (should fail)
      await expect(lock.withdraw()).to.be.revertedWith("You can't withdraw yet");
      
      // Move time forward and attempt withdrawal from non-owner (should fail)
      await time.increaseTo(unlockTime);
      await expect(lock.connect(otherAccount).withdraw()).to.be.revertedWith("You aren't the owner");
      
      // Verify state is unchanged after failed attempts
      expect(await ethers.provider.getBalance(lock.address)).to.equal(initialBalance);
      expect(await lock.owner()).to.equal(initialOwner);
      expect(await lock.unlockTime()).to.equal(initialUnlockTime);
    });
  });
});