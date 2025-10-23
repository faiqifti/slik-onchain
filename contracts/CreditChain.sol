// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract CreditChain {
    struct CreditScore {
        uint256 score;
        uint256 lastUpdate;
        address updatedBy;
        string encryptedData; // Simulasi data SLIK terenkripsi
        bool exists;
    }
    
    // Mapping untuk simpan credit scores
    mapping(address => CreditScore) public creditScores;
    
    // Access control
    address public admin;
    mapping(address => bool) public authorizedInstitutions;
    
    // Events untuk tracking
    event ScoreUpdated(address indexed user, uint256 score, address institution);
    event InstitutionAdded(address institution);
    event InstitutionRemoved(address institution);
    
    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can perform this action");
        _;
    }
    
    modifier onlyAuthorized() {
        require(authorizedInstitutions[msg.sender] || msg.sender == admin, "Not authorized");
        _;
    }
    
    constructor() {
        admin = msg.sender;
        authorizedInstitutions[msg.sender] = true;
    }
    
    // Update credit score (untuk institusi terauthorisasi)
    function updateCreditScore(
        address user, 
        uint256 score, 
        string memory encryptedData
    ) external onlyAuthorized {
        require(score <= 1000, "Score must be <= 1000");
        
        creditScores[user] = CreditScore({
            score: score,
            lastUpdate: block.timestamp,
            updatedBy: msg.sender,
            encryptedData: encryptedData,
            exists: true
        });
        
        emit ScoreUpdated(user, score, msg.sender);
    }
    
    // Get credit score (bisa diakses oleh siapa saja dengan consent)
    function getCreditScore(address user) external view returns (uint256) {
        require(creditScores[user].exists, "No credit data found");
        return creditScores[user].score;
    }
    
    // User bisa lihat data sendiri
    function getMyCreditScore() external view returns (uint256, uint256, string memory) {
        require(creditScores[msg.sender].exists, "No credit data found");
        CreditScore memory myScore = creditScores[msg.sender];
        return (myScore.score, myScore.lastUpdate, myScore.encryptedData);
    }
    
    // Admin functions
    function addInstitution(address institution) external onlyAdmin {
        authorizedInstitutions[institution] = true;
        emit InstitutionAdded(institution);
    }
    
    function removeInstitution(address institution) external onlyAdmin {
        authorizedInstitutions[institution] = false;
        emit InstitutionRemoved(institution);
    }
    
    // Check if institution is authorized
    function isAuthorized(address institution) external view returns (bool) {
        return authorizedInstitutions[institution];
    }
}