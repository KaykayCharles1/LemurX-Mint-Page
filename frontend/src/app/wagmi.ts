import '@rainbow-me/rainbowkit/styles.css';
import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { sepolia } from 'wagmi/chains';
import { http } from 'viem';

const projectId=process.env.NEXT_PUBLIC_WALLET_CONNECT_ID!;
const rpcUrl = process.env.NEXT_PUBLIC_SEPOLIA_RPC_URL!;

export const config = getDefaultConfig({
    appName: "LemurX NFT Project",
    projectId: projectId,
    chains:[sepolia],
    transports: {
        [sepolia.id]: http(rpcUrl),
    },
    ssr: true,
});