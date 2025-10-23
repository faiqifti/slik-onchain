const { ethers } = require("hardhat");
const fs = require('fs');

async function main() {
  console.log("🚀 Deploying CreditChain System...");

  // Deploy CreditChain
  const CreditChain = await ethers.getContractFactory("CreditChain");
  const creditChain = await CreditChain.deploy();
  // await creditChain.deployed(); // <-- REMOVE THIS LINE
  console.log("✅ CreditChain deployed to:", creditChain.target); // <-- CHANGE TO .target

  // Deploy CorporateCredit
  const CorporateCredit = await ethers.getContractFactory("CorporateCredit");
  const corporateCredit = await CorporateCredit.deploy(creditChain.target); // <-- CHANGE TO .target
  // await corporateCredit.deployed(); // <-- REMOVE THIS LINE
  console.log("✅ CorporateCredit deployed to:", corporateCredit.target); // <-- CHANGE TO .target

  // Simpan deployment addresses
  const deploymentInfo = {
    creditChain: creditChain.target, // <-- CHANGE TO .target
    corporateCredit: corporateCredit.target, // <-- CHANGE TO .target
    network: "localhost",
    timestamp: new Date().toISOString()
  };

  // Create the /deployments directory if it doesn't exist
  if (!fs.existsSync('./deployments')) {
    fs.mkdirSync('./deployments');
  }

  fs.writeFileSync(
    './deployments/localhost.json', 
    JSON.stringify(deploymentInfo, null, 2)
  );

  console.log("📁 Deployment info saved to deployments/localhost.json");

  return {
    creditChain,
    corporateCredit
  };
}

// Jalankan deployment
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });