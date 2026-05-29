// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {LemurX} from "./LemurX_NFT.sol";
import {Strings} from "../lib/openzeppelin-contracts-upgradeable/lib/openzeppelin-contracts/contracts/utils/Strings.sol";

/// @custom:oz-upgrades-from LemurX
contract LemurX_V2 is LemurX {
    using Strings for uint256;

    function setMaxSupply(uint256 newMaxSupply) external onlyOwner {
        require(newMaxSupply >= totalMinted, "Cannot set below total mints");
        maxSupply = newMaxSupply;
    }

    /**
     * @dev Explicitly override tokenURI to append ".json" to the end of your IPFS metadata links.
     */
    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        //This ensures that the token already exist by using OZ internal tracking
        _requireOwned(tokenId);

        string memory baseURI = _baseURI();

        return bytes(baseURI).length > 0
        ? string(abi.encodePacked(baseURI, tokenId.toString(), ".json"))
        : "";
    }
    
}