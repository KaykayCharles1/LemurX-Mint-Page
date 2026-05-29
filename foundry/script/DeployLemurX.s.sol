// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Script} from "../lib/forge-std/src/Script.sol";
import {LemurX} from "../src/LemurX_NFT.sol";
import {Upgrades} from "../lib/openzeppelin-foundry-upgrades/src/Upgrades.sol";

contract DeployLemurX is Script {
    function run() external returns (LemurX) {
        uint256 mintPrice = 0.001 ether;
        uint256 maxSupply = 100;
        string memory baseTokenURI = "ipfs://your-placeholder-folder/";

        vm.startBroadcast();

        address proxy = Upgrades.deployUUPSProxy(
            "LemurX_NFT.sol:LemurX", 
            abi.encodeCall(LemurX.initialize, (mintPrice, maxSupply, baseTokenURI))
        );
        vm.stopBroadcast();

        return LemurX(proxy);
    }
}