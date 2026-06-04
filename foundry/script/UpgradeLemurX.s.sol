// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Script} from "../lib/forge-std/src/Script.sol";
import {Upgrades} from "../lib/openzeppelin-foundry-upgrades/src/Upgrades.sol";
import {Options} from "../lib/openzeppelin-foundry-upgrades/src/Options.sol";

contract UpgradeLemurX is Script{
    function run() external{
        address proxyAddress = 0xab5E6489A2f3cF91F3c8157Fc3e306758DF3c477;

        vm.startBroadcast();

         // 2. Define options to skip the build-info validation step
        Options memory opts;
        opts.referenceContract = "LemurX_NFT.sol:LemurX";
        opts.unsafeSkipAllChecks = true;

        Upgrades.upgradeProxy(
            proxyAddress, 
            "LemurX_NFT_V2.sol:LemurX_V2", 
            "",
            opts
        );
        vm.stopBroadcast();

    }
}