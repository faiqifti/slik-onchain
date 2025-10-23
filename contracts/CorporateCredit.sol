// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "./CreditChain.sol";

contract CorporateCredit {
    CreditChain public creditChain;
    
    struct Company {
        string name;
        string npwp;
        address[] stakeholders;
        uint256 registrationDate;
        bool exists;
    }
    
    struct CorporateScore {
        uint256 overallScore;
        uint256 financialHealth;
        uint256 stakeholderStrength;
        uint256 paymentHistory;
        uint256 lastUpdate;
    }
    
    mapping(string => Company) public companies; // NPWP sebagai key
    mapping(string => CorporateScore) public corporateScores;
    mapping(string => address[]) public companyStakeholders;
    
    address public admin;
    
    event CompanyRegistered(string npwp, string name, address[] stakeholders);
    event CorporateScoreUpdated(string npwp, uint256 score);
    
    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin");
        _;
    }
    
    constructor(address _creditChainAddress) {
        admin = msg.sender;
        creditChain = CreditChain(_creditChainAddress);
    }
    
    // Registrasi perusahaan
    function registerCompany(
        string memory npwp,
        string memory name,
        address[] memory stakeholders
    ) external onlyAdmin {
        require(!companies[npwp].exists, "Company already registered");
        
        companies[npwp] = Company({
            name: name,
            npwp: npwp,
            stakeholders: stakeholders,
            registrationDate: block.timestamp,
            exists: true
        });
        
        companyStakeholders[npwp] = stakeholders;
        
        emit CompanyRegistered(npwp, name, stakeholders);
    }
    
    // Hitung corporate score
    function calculateCorporateScore(string memory npwp) external returns (uint256) {
        require(companies[npwp].exists, "Company not registered");
        
        Company memory company = companies[npwp];
        
        // 1. Hitung rata-rata SLIK score stakeholders
        uint256 totalStakeholderScore = 0;
        uint256 stakeholderCount = 0;
        
        for (uint i = 0; i < company.stakeholders.length; i++) {
            try creditChain.getCreditScore(company.stakeholders[i]) returns (uint256 score) {
                if (score > 0) {
                    totalStakeholderScore += score;
                    stakeholderCount++;
                }
            } catch {
                // Skip jika tidak ada data
                continue;
            }
        }
        
        uint256 stakeholderStrength = stakeholderCount > 0 ? totalStakeholderScore / stakeholderCount : 0;
        
        // 2. Simulasi data finansial (dalam real implementation, ini dari oracle)
        uint256 financialHealth = simulateFinancialHealth(npwp);
        uint256 paymentHistory = simulatePaymentHistory(npwp);
        
        // 3. Composite scoring
        uint256 overallScore = (stakeholderStrength * 40 / 100) +
                              (financialHealth * 35 / 100) + 
                              (paymentHistory * 25 / 100);
        
        corporateScores[npwp] = CorporateScore({
            overallScore: overallScore,
            financialHealth: financialHealth,
            stakeholderStrength: stakeholderStrength,
            paymentHistory: paymentHistory,
            lastUpdate: block.timestamp
        });
        
        emit CorporateScoreUpdated(npwp, overallScore);
        
        return overallScore;
    }
    
    // Get corporate score
    function getCorporateScore(string memory npwp) external view returns (CorporateScore memory) {
        require(corporateScores[npwp].lastUpdate > 0, "No score calculated");
        return corporateScores[npwp];
    }
    
    // Simulasi functions (dalam real implementation, ini dari data external)
    function simulateFinancialHealth(string memory npwp) internal pure returns (uint256) {
        // Simulasi berdasarkan NPWP (dalam real implementation, dari laporan keuangan)
        bytes memory npwpBytes = bytes(npwp);
        uint256 hash = uint256(keccak256(npwpBytes));
        return 400 + (hash % 600); // Return antara 400-1000
    }
    
    function simulatePaymentHistory(string memory npwp) internal pure returns (uint256) {
        // Simulasi berdasarkan NPWP
        bytes memory npwpBytes = bytes(npwp);
        uint256 hash = uint256(keccak256(npwpBytes));
        return 300 + (hash % 700); // Return antara 300-1000
    }
}