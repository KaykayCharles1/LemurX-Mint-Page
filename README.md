# 🚀 LemurX Mint Page & NFT Marketplace

A full-stack Web3 application featuring an NFT Minting Page and Marketplace frontend powered by Next.js, integrated seamlessly with secure smart contracts built using Foundry.

## 🛠️ Tech Stack

- **Frontend:** Next.js, React, Tailwind CSS
- **Web3 Integration:** Wagmi, Viem, WalletConnect
- **Smart Contracts:** Solidity, Foundry (Forge)
- **Libraries:** OpenZeppelin Contracts (Upgradeable)
- **Storage:** IPFS (via Pinata)

## 📁 Repository Structure

```text
├── assets/             # Project design assets and images
├── foundry/            # Smart contract development environment
│   ├── src/            # Core Solidity contracts (LemurX_NFT.sol)
│   ├── script/         # Deployment and upgrade scripts
│   └── test/           # Unit and integration tests
└── frontend/           # Next.js web application
    └── src/app/        # Web pages, Wagmi configuration, and layout
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- Foundry (Forge)

### 1. Smart Contract Setup (Foundry)
```bash
cd foundry
forge build
forge test
```

### 2. Frontend Setup (Next.js)
```bash
cd ../frontend
npm install
npm run dev
```
Open [http://localhost:3000] with your browser to see the result.

## 🔒 Security & Environment Variables
This project utilizes a strict `.gitignore` configuration to ensure private keys, RPC URLs, and local broadcast data never leak to GitHub. To run locally, ensure you set up your own `.env` files based on standard configuration requirements.

---
Built by Kaykay