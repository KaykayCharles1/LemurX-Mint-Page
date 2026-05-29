export const LEMURX_CONTRACT_ADDRESS = "0x71345D7CE5F508f669965651BCbb0CB25A4834E0" as const;
export const LEMURX_ABI = [
    {
        type: "function",
        name: "mintPrice",
        stateMutability: "view",
        inputs: [],
        outputs: [{name: "", type: "uint256"}],
    },
    {
        type: "function",
        name: "maxSupply",
        stateMutability: "view",
        inputs: [],
        outputs: [{name: "", type: "uint256"}],
    },
    {
        type: "function",
        name: "totalMinted",
        stateMutability: "view",
        inputs: [],
        outputs: [{name: "", type: "uint256"}],
    },
    {
        type: "function",
        name: "mint",
        stateMutability: "payable",
        inputs: [],
        outputs: [],
    },
    {
        type: "function",
        name: "tokenURI",
        stateMutability: "view",
        inputs: [{name: "tokenId", type: "uint256"}],
        outputs: [{name: "", type: "string"}],
    },
] as const;