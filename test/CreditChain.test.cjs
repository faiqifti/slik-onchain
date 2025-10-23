const { expect } = require("chai");
const { ethers } = require("hardhat");
// import { expect } from "chai";
// import { ethers } from "hardhat";

describe("CreditChain System", function () {
  let creditChain, corporateCredit;
  let admin, bank, user;

  // beforeEach(async function () {
  //   [admin, bank, user] = await ethers.getSigners();

  //   // Deploy contracts
  //   const CreditChain = await ethers.getContractFactory("CreditChain");
  //   creditChain = await CreditChain.deploy();
    
  //   const CorporateCredit = await ethers.getContractFactory("CorporateCredit");
  //   corporateCredit = await CorporateCredit.deploy(creditChain.address);

  //   // Authorize bank
  //   await creditChain.addInstitution(bank.address);
  // });

beforeEach(async function () {
    [admin, bank, user] = await ethers.getSigners();

    // Deploy contracts
    const CreditChain = await ethers.getContractFactory("CreditChain");
    creditChain = await CreditChain.deploy();
    await creditChain.waitForDeployment();

    const CorporateCredit = await ethers.getContractFactory("CorporateCredit");
    
    // THE FIX IS HERE:
    corporateCredit = await CorporateCredit.deploy(creditChain.target); // <-- Use .target instead of .address
    
    await corporateCredit.waitForDeployment(); 

    // Authorize bank
    await creditChain.addInstitution(bank.address);
  });

  describe("CreditChain", function () {
    it("Should update and get credit score", async function () {
      await creditChain.connect(bank).updateCreditScore(
        user.address, 
        750, 
        "encrypted_data"
      );
      
      const score = await creditChain.getCreditScore(user.address);
      expect(score).to.equal(750);
    });

    it("Should prevent unauthorized score updates", async function () {
      await expect(
        creditChain.connect(user).updateCreditScore(
          user.address, 
          750, 
          "encrypted_data"
        )
      ).to.be.revertedWith("Not authorized");
    });
  });

  describe("CorporateCredit", function () {
    it("Should register company and calculate score", async function () {
      // First add user credit score
      await creditChain.connect(bank).updateCreditScore(
        user.address, 
        800, 
        "encrypted_data"
      );

      // Register company
      await corporateCredit.registerCompany(
        "01.123.456.7-891.000",
        "PT Test Company",
        [user.address]
      );

      // Calculate score
      await corporateCredit.calculateCorporateScore("01.123.456.7-891.000");
      
      const score = await corporateCredit.getCorporateScore("01.123.456.7-891.000");
      expect(score.overallScore).to.be.greaterThan(0);
    });
  });
});