"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useState, useEffect } from "react";
import { formatEther } from "viem";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { sepolia } from "wagmi/chains";
import { LEMURX_ABI, LEMURX_CONTRACT_ADDRESS } from "./lib/contracts";
import { ipfsToHttp, ipfsToProxy, NftMetadata } from "./lib/ipfs";
import Image from "next/image";


export default function Home() {
  const { address, isConnected, chain } = useAccount();
  const [txError, setTxError] = useState<string>("");

  //Declare state variables specifically for Metadata values
  const [metadata, setMetadata] = useState<NftMetadata | null>(null);
  const [metadataError, setMetadataError] = useState("");
  const [isMetadataLoading, setIsMetadataLoading] = useState(false);

  const [previewTokenId, setPreviewTokenId] = useState<bigint>(1n); // Starts at 1n as a fallback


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
    args: [previewTokenId],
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

  //This watches your transaction receipt. The moment a mint succeeds, it finds the Token ID!
  useEffect(() => {
    if (isConfirmed && hash && totalMinted !== undefined) {
      // Optional: You can temporarily hardcode this to 11n to test your theory instantly!
      setPreviewTokenId(totalMinted); 
    }
  }, [isConfirmed, hash, totalMinted]);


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


  useEffect (()=> {
    async function loadMetadata() {
      if(!tokenUri) return;

      try {
        setIsMetadataLoading(true);
        setMetadataError("");

        const metadataUrl = ipfsToHttp(tokenUri);
        console.log("The token Uri:", tokenUri)
        console.log("THE ACTUAL LINK IS:", metadataUrl);
        const response = await fetch(metadataUrl);

        if(!response.ok) {
          throw new Error("Failed to fetch Metadata from IPFS Gateway")
        }

        const data = (await response.json()) as NftMetadata;
        console.log("This is data:", data)
        console.log("This is image:", data.image)
        console.log("This is https image:", ipfsToHttp(data.image))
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

          <div className="flex items-center space-x-3 bg-gray-50 p-4 rounded-xl border border-black/5 max-w-2xl w-full mb-4">
            <label className="text-sm font-medium text-grey-600">Preview Token ID:</label>
            <input
              type="number"
              value={previewTokenId.toString()}
              onChange={(e) => {
                const val = BigInt(e.target.value || "1");
                setPreviewTokenId(val);
              }}
              className="w-20 px-3 py-1.5 rounded-lg border border-black/10 text-center font-semibold bg-white"
              min="1"
            />
          </div>

          
          <section className="w-full max-w-2xl space-y-4 rounded-2xl border border-black/10 p-6 shadow-sm">
            <h2 className="text-2xl font-semibold ">NFT Preview</h2>

            {isMetadataLoading && <p>Loading Metadata...</p>}
            {metadataError && <p className="text-red-700">{metadataError}</p>}
            
            {metadata && (
              <div className="space-y-4">
                <div className="w-full aspect-square overflow-hidden rounded-2xl border border-black/10 bg-gray-50 relative">
                  {metadata?.image ? (
                    <Image
                      src={ipfsToProxy(metadata.image)}
                      alt={metadata.name || "NFT Preview"}
                      fill
                      className="w-full h-full object-cover block"
                      unoptimized
                    />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-sm text-gray-400">
                        No image data found
                      </div>
                  )}
                </div>
                  
                <div>
                  <p className="text-2xl font-semibold">{metadata.name || "Unnamed NFT"}</p>
                  <p className="text-grey-600">{metadata.description || "No description provided"}</p>
                </div>

                {metadata.attributes && metadata.attributes.length > 0 && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {metadata.attributes.map((attribute) => (
                      <div
                        key={`${attribute.trait_type}-${attribute.value}`}
                        className="rounded-xl border border-black/10 p-3"
                      >
                        <p className="text-sm text-gray-500">{attribute.trait_type}</p>
                        <p className="font-medium">{attribute.value}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>
        </section>
      )}
    </main>
  );
  
}