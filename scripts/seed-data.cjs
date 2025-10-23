const { ethers } = require("hardhat");

async function main() {
  // Load deployed contracts
  const deployment = require('../deployments/localhost.json');
  
  const CreditChain = await ethers.getContractFactory("CreditChain");
  const creditChain = await CreditChain.attach(deployment.creditChain);
  
  const CorporateCredit = await ethers.getContractFactory("CorporateCredit");
  const corporateCredit = await CorporateCredit.attach(deployment.corporateCredit);

  const [admin, bank1, bank2, user1, user2, user3] = await ethers.getSigners();

  console.log("🌱 Seeding test data...");

  // Authorize institutions
  console.log("Adding authorized institutions...");
  await creditChain.addInstitution(bank1.address);
  await creditChain.addInstitution(bank2.address);
  console.log("✅ Institutions authorized");

  // Add sample credit scores
  console.log("Adding sample credit scores...");
  await creditChain.connect(bank1).updateCreditScore(
    user1.address, 
    750, 
    "encrypted_data_user_1"
  );
  
  await creditChain.connect(bank1).updateCreditScore(
    user2.address, 
    680, 
    "encrypted_data_user_2"
  );
  
  await creditChain.connect(bank2).updateCreditScore(
    user3.address, 
    820, 
    "encrypted_data_user_3"
  );
  console.log("✅ Sample credit scores added");

  // Register sample companies
  console.log("Registering sample companies...");
  await corporateCredit.registerCompany(
    "01.123.456.7-891.000", // NPWP
    "PT Contoh Sejahtera",
    [user1.address, user2.address] // Stakeholders
  );
  
  await corporateCredit.registerCompany(
    "02.987.654.3-210.000", 
    "CV Maju Jaya",
    [user3.address] // Stakeholders
  );
  console.log("✅ Sample companies registered");

  // Calculate corporate scores
  console.log("Calculating corporate scores...");
  await corporateCredit.calculateCorporateScore("01.123.456.7-891.000");
  await corporateCredit.calculateCorporateScore("02.987.654.3-210.000");
  console.log("✅ Corporate scores calculated");

  console.log("🎉 Seed data completed!");
  console.log("Admin:", admin.address);
  console.log("Bank 1:", bank1.address);
  console.log("Bank 2:", bank2.address);
  console.log("User 1:", user1.address, "(Score: 750)");
  console.log("User 2:", user2.address, "(Score: 680)");
  console.log("User 3:", user3.address, "(Score: 820)");
}

main().catch(console.error);