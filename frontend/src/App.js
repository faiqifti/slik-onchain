import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import './App.css';

// Contract addresses dari environment variables
const CONTRACT_ADDRESSES = {
  creditChain: process.env.REACT_APP_DEV_CREDIT_CHAIN_ADDRESS,
  corporateCredit: process.env.REACT_APP_DEV_CORPORATE_CREDIT_ADDRESS
};

// Contract ABIs (simplified version)
const CREDIT_CHAIN_ABI = [
  "function getCreditScore(address user) external view returns (uint256)",
  "function getMyCreditScore() external view returns (uint256, uint256, string memory)",
  "function updateCreditScore(address user, uint256 score, string memory encryptedData) external",
  "function addInstitution(address institution) external",
  "function isAuthorized(address institution) external view returns (bool)",
  "event ScoreUpdated(address indexed user, uint256 score, address institution)"
];

const CORPORATE_CREDIT_ABI = [
  "function getCorporateScore(string memory npwp) external view returns (tuple(uint256 overallScore, uint256 financialHealth, uint256 stakeholderStrength, uint256 paymentHistory, uint256 lastUpdate))",
  "function calculateCorporateScore(string memory npwp) external returns (uint256)",
  "function registerCompany(string memory npwp, string memory name, address[] memory stakeholders) external",
  "event CompanyRegistered(string npwp, string name, address[] stakeholders)",
  "event CorporateScoreUpdated(string npwp, uint256 score)"
];

function App() {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [account, setAccount] = useState('');
  const [creditScore, setCreditScore] = useState(0);
  const [corporateScore, setCorporateScore] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    initializeProvider();
  }, []);

  const initializeProvider = async () => {
    if (window.ethereum) {
      // ETHER v6 - Web3Provider
      const web3Provider = new ethers.BrowserProvider(window.ethereum);
      setProvider(web3Provider);
      
      // Get signer async
      const signer = await web3Provider.getSigner();
      setSigner(signer);
    } else {
      console.error('MetaMask not detected');
      // Fallback ke Sepolia RPC - ETHER v6: JsonRpcProvider
      const sepoliaProvider = new ethers.JsonRpcProvider(
        process.env.REACT_APP_SEPOLIA_RPC_URL
      );
      setProvider(sepoliaProvider);
    }
  };

  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        await window.ethereum.request({ method: 'eth_requestAccounts' });
        
        // ETHER v6 - Get accounts differently
        const accounts = await provider.send("eth_accounts", []);
        setAccount(accounts[0]);
        
        // Update signer
        const signer = await provider.getSigner();
        setSigner(signer);
      } catch (error) {
        console.error('Error connecting wallet:', error);
      }
    }
  };

  const getMyCreditScore = async () => {
    if (!signer || !CONTRACT_ADDRESSES.creditChain) return;
    
    setLoading(true);
    try {
      const creditChain = new ethers.Contract(
        CONTRACT_ADDRESSES.creditChain,
        CREDIT_CHAIN_ABI,
        signer
      );
      
      // ETHER v6 - call function
      const score = await creditChain.getMyCreditScore();
      setCreditScore(Number(score[0])); // Convert BigInt to Number
    } catch (error) {
      console.error('Error getting credit score:', error);
      alert('Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const getCorporateScore = async () => {
    if (!provider || !CONTRACT_ADDRESSES.corporateCredit) return;
    
    setLoading(true);
    try {
      const corporateCredit = new ethers.Contract(
        CONTRACT_ADDRESSES.corporateCredit,
        CORPORATE_CREDIT_ABI,
        provider
      );
      
      // Example NPWP
      const npwp = "01.123.456.7-891.000";
      const score = await corporateCredit.getCorporateScore(npwp);
      
      setCorporateScore({
        overall: Number(score[0]), // Convert BigInt
        financialHealth: Number(score[1]),
        stakeholderStrength: Number(score[2]),
        paymentHistory: Number(score[3]),
        lastUpdate: new Date(Number(score[4]) * 1000).toLocaleString()
      });
    } catch (error) {
      console.error('Error getting corporate score:', error);
      alert('Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const updateCreditScore = async () => {
    if (!signer || !CONTRACT_ADDRESSES.creditChain) return;
    
    setLoading(true);
    try {
      const creditChain = new ethers.Contract(
        CONTRACT_ADDRESSES.creditChain,
        CREDIT_CHAIN_ABI,
        signer
      );
      
      const userAddress = account;
      const newScore = 750;
      const encryptedData = "encrypted_example_data";
      
      const tx = await creditChain.updateCreditScore(userAddress, newScore, encryptedData);
      await tx.wait();
      
      alert('Credit score updated successfully!');
      await getMyCreditScore();
    } catch (error) {
      console.error('Error updating credit score:', error);
      alert('Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <h1>🚀 CreditChain Demo</h1>
      
      {/* Contract Address Info */}
      <div style={{ fontSize: '12px', color: 'gray', marginBottom: '20px' }}>
        <div>CreditChain: {CONTRACT_ADDRESSES.creditChain || 'Not set'}</div>
        <div>CorporateCredit: {CONTRACT_ADDRESSES.corporateCredit || 'Not set'}</div>
      </div>

      {!account ? (
        <div>
          <button onClick={connectWallet} disabled={!window.ethereum}>
            Connect Wallet
          </button>
          {!window.ethereum && <p>Please install MetaMask</p>}
        </div>
      ) : (
        <div>
          <p>Connected: {account}</p>
          
          <div style={{ margin: '20px 0' }}>
            <h3>Individual Credit</h3>
            <button onClick={getMyCreditScore} disabled={loading}>
              {loading ? 'Loading...' : 'Get My Credit Score'}
            </button>
            {creditScore > 0 && <p>Your Credit Score: {creditScore}</p>}
            
            <button onClick={updateCreditScore} disabled={loading} style={{ marginLeft: '10px' }}>
              Update Score (Demo)
            </button>
          </div>

          <div style={{ margin: '20px 0' }}>
            <h3>Corporate Credit</h3>
            <button onClick={getCorporateScore} disabled={loading}>
              {loading ? 'Loading...' : 'Get Corporate Score'}
            </button>
            
            {corporateScore && (
              <div style={{ textAlign: 'left', marginTop: '10px' }}>
                <p><strong>Overall Score:</strong> {corporateScore.overall}</p>
                <p><strong>Financial Health:</strong> {corporateScore.financialHealth}</p>
                <p><strong>Stakeholder Strength:</strong> {corporateScore.stakeholderStrength}</p>
                <p><strong>Payment History:</strong> {corporateScore.paymentHistory}</p>
                <p><strong>Last Updated:</strong> {corporateScore.lastUpdate}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {loading && <div className="loading">Processing...</div>}
    </div>
  );
}

export default App;