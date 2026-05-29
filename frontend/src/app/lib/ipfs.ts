    export type NftMetadata = {
        name: string;
        description: string;
        image: string;
        attributes?: Array<{
            trait_type: string;
            value: string;
        }>;
    };

export function ipfsToHttp(uri: string) {
    if(!uri.startsWith("ipfs://")) return uri;
    const path = uri.replace("ipfs://", "");
    return `https://ipfs.io/ipfs/${path}`;
}