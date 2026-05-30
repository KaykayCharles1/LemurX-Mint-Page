"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useState, useEffect } from "react";
import { formatEther } from "viem";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { sepolia } from "wagmi/chains";
import { LEMURX_ABI, LEMURX_CONTRACT_ADDRESS } from "../app/lib/contracts";
import { ipfsToHttp, NftMetadata } from "../app/lib/ipfs";


export default function Home() {
  const { address, isConnected, chain } = useAccount();
  const [txError, setTxError] = useState<string>("");

  const {data: mintPrice, refetch: refetchMintPrice} = useReadContract({
    address: LEMURX_CONTRACT_ADDRESS,
    abi: LEMURX_ABI,
    functionName: "mintPrice",
  });

  const {data: maxSupply, refetch: refetchMaxSupply} = useReadContract({
    address: LEMURX_CONTRACT_ADDRESS,
    abi: LEMURX_ABI,
    functionName: "maxSupply",
  })

  const {data: totalMinted, refetch: refetchTotalMinted} = useReadContract({
    address: LEMURX_CONTRACT_ADDRESS,
    abi: LEMURX_ABI,
    functionName: "totalMinted",
  })

  const { data: tokenUri } = useReadContract({
    address: LEMURX_CONTRACT_ADDRESS,
    abi: LEMURX_ABI,
    functionName: "tokenURI",
    args: [1n],
  });

  const isWrongNetwork = isConnected && chain?.id !== sepolia.id ;

  const {
    data: hash,
    isPending: isMintPending,
    writeContract,
  } = useWriteContract()

  const {
    isLoading: isConfirming, 
    isSuccess: isConfirmed
  } = useWaitForTransactionReceipt({hash,});

  const isSoldOut = 
    totalMinted !== undefined &&
    maxSupply !== undefined &&
    totalMinted >= maxSupply;

  useEffect(() => {
    if(!isConfirmed) return;

    refetchMintPrice();
    refetchMaxSupply();
    refetchTotalMinted();
  }, [isConfirmed, refetchMintPrice, refetchMaxSupply, refetchTotalMinted]);

  //Declare state variables specifically for Metadata values
  const [metadata, setMetadata] = useState<NftMetadata | null>(null);
  const [metadataError, setMetadataError] = useState("");
  const [isMetadataLoading, setIsMetadataLoading] = useState(false);

  useEffect (()=> {
    async function loadMetadata() {
      if(!tokenUri) return;

      try {
        setIsMetadataLoading(true);
        setMetadataError("");

        const metadataUrl = ipfsToHttp(tokenUri);
        const response = await fetch(metadataUrl);

        if(!response.ok) {
          throw new Error("Failed to fetch Metadata from IPFS Gateway")
        }

        const data = (await response.json()) as NftMetadata;
        setMetadata(data);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Unable to load Metadata"
        setMetadataError(message);
      } finally {
        setIsMetadataLoading(false);
      }
    }

    loadMetadata();
  }, [tokenUri]);


  function handleMint() {
    if (!mintPrice) return;
    if(isWrongNetwork) return;

    setTxError("");

    writeContract(
      {
        address: LEMURX_CONTRACT_ADDRESS,
        abi: LEMURX_ABI,
        functionName: "mint",
        value: mintPrice,
      },
      {
        onError(error) {
          setTxError(error.message);
        }
      }
    )
  }

  return (
    <main className="min-h-screen bg-white text-black flex flex-col items-center justify-center gap-6 p-6">
      <h1 className="text-4xl font-bold">LemurX NFT Mint</h1>
      <p className="text-center max-w-lg">
        {isConnected ? "Wallet Connected" : `Connect your wallet to mint your LemurX NFT on Sepolia`}
      </p>
      <ConnectButton />

      {isConnected && (
        <section className="w-full max-w-2xl space-y-4 rounded-2xl border border-black/10 p-6 shadow-sm">
          <div>
            <p className="text-sm text-gray-500">Wallet</p>
            <p className="break-all font-medium">{address}</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Contract Address</p>
            <p className="break-all font-medium">{LEMURX_CONTRACT_ADDRESS}</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Current Network</p>
            <p className="font-medium">
              {chain?.id == sepolia.id ? "Sepolia" : `Wrong Network: Switch to Sepolia Network`}
            </p>
          </div>

          {isWrongNetwork && (
            <div className="rounded-xl bg-red-100 px-4 py-3 text-red-700">
              <p>Please switch your wallet to Sepolia</p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-black/10 p-4">
              <p className="text-sm text-gray-500">Mint Price</p>
              <p className="font-semibold">
                {mintPrice ? `${formatEther(mintPrice)} ETH` : "Loading..."}
              </p>
            </div>

            <div className="rounded-xl border border-black/10 p-4">
              <p className="text-sm text-gray-500">Total Minted</p>
              <p className="font-semibold">
                {totalMinted !== undefined ? totalMinted.toString() : "Loading..."}
              </p>
            </div>

            <div className="rounded-xl border border-black/10 p-4">
              <p className="text-sm text-gray-500">Max Supply</p>
              <p className="font-semibold">
                {maxSupply !== undefined ? maxSupply.toString() : "Loading..."}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={handleMint}
              disabled= {!mintPrice || isWrongNetwork || isMintPending || isConfirming || isSoldOut} 
              className="rounded-xl bg-black px-5 py-3 font-medium text-white disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              {isWrongNetwork 
                ? "Switch to Sepolia"
                : isSoldOut
                ? "Sold Out" 
                : isMintPending
                ? "Confirm in wallet..."
                : isConfirming
                ? "Minting..."
                : "Mint NFT" 
              }
            </button>
            
            {isConfirmed && (
              <div>
                <p className="text-green-700">Mint Successful. Your NFT is now on-chain</p>
                <a
                    href={`https://sepolia.etherscan.io/tx/${hash}`}
                    target="_blank"
                    rel="noreferrer"
                    className="break-all text-sm text-blue-600 underline"
                    > View transaction on Etherscan
                  </a>
              </div>
            )}

            {isSoldOut && (
              <p className="text-amber-700">
                All NFTs in this collection is minted out
              </p>
            )}

            {txError && <p className="text-red-700">{txError}</p>}


          </div>
        </section>
      )}
    </main>
  );
}

      

