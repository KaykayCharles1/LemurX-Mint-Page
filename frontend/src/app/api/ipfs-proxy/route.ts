import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const cid = req.nextUrl.searchParams.get("cid");

  if (!cid) {
    return new NextResponse("Missing cid", { status: 400 });
  }

  const decoded = decodeURIComponent(cid);
  const pinataUrl = `https://jade-ready-catshark-142.mypinata.cloud/ipfs/${decoded}`;
  console.log("Fetching from Pinata:", pinataUrl); // Add this to verify
  
  const response = await fetch(pinataUrl);

  if (!response.ok) {
    return new NextResponse("Failed to fetch from IPFS", { status: 502 });
  }

  const contentType = response.headers.get("content-type") || "image/png";
  const buffer = await response.arrayBuffer();

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}