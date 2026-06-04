export type NftMetadata = {
    name: string;
    description: string;
    image: string;
    attributes?: Array<{
        trait_type: string;
        value: string;
    }>;
};


export function ipfsToHttp(uri: string): string {
  if (!uri) return "";
  if (uri.startsWith("ipfs://")) {
    return uri.replace("ipfs://", "https://jade-ready-catshark-142.mypinata.cloud/ipfs/");
  }
  return uri;
}

export function ipfsToProxy(uri: string): string {
  if (!uri) return "";
  const cid = uri
    .replace("ipfs://", "")
    .replace("https://jade-ready-catshark-142.mypinata.cloud/ipfs/", "");
  return `/api/ipfs-proxy?cid=${encodeURIComponent(cid)}`;
}