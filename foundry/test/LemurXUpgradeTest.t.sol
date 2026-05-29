// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test} from "../lib/forge-std/src/Test.sol";
import {LemurX} from "../src/LemurX_NFT.sol";
import {LemurX_V2} from "../src/LemurX_NFT_V2.sol";
import {Upgrades} from "../lib/openzeppelin-foundry-upgrades/src/Upgrades.sol";
import {Options} from "../lib/openzeppelin-foundry-upgrades/src/Options.sol";

contract LemurXUpgradeTest is Test {
    address public proxy;
    address public owner = address(1);
    address public user = address(2);

    uint256 public initialMintPrice = 0.001 ether;
    uint256 public initialMaxSupply = 100;
    string public baseURI = "ipfs://placeholder/";

    function setUp() public {
        Options memory opts;
        opts.referenceContract = "LemurX_NFT.sol:LemurX";
        opts.unsafeSkipStorageCheck = true;
        opts.unsafeSkipAllChecks = true;

        vm.startPrank(owner);
        proxy = Upgrades.deployUUPSProxy(
            "LemurX_NFT.sol:LemurX", 
            abi.encodeCall(LemurX.initialize, (initialMintPrice, initialMaxSupply, baseURI)),
            opts
        );

        vm.stopPrank();
    }

    function test_InitialState() public view {
        LemurX v1Proxy = LemurX(proxy);

        assertEq(v1Proxy.mintPrice(), initialMintPrice);
        assertEq(v1Proxy.maxSupply(), initialMaxSupply);
        assertEq(v1Proxy.owner(), owner);
    }

    function test_UpgtradePreservesDataAndAddFeatures() public {
        //This simulates an NFT Mint before any upgrade so that we can confirm no change after upgrade
        LemurX v1Proxy = LemurX(proxy); //Wrap V1 interface into proxy address
        hoax(user, 1 ether);
        v1Proxy.mint{value: initialMintPrice}();
        assertEq(v1Proxy.totalMinted(), 1);

        //Upgrade to V2 by owner only
        vm.startPrank(owner);
        Options memory opts;
        opts.referenceContract = "LemurX_NFT.sol:LemurX";
        opts.unsafeSkipStorageCheck = true;
        opts.unsafeSkipAllChecks = true;
        Upgrades.upgradeProxy(
            proxy, 
            "LemurX_NFT_V2.sol:LemurX_V2", 
            "", 
            opts
        );
        vm.stopPrank();

        //Verify V1 data remains unchanged
        LemurX_V2 v2Proxy = LemurX_V2(proxy); //Wrap V2 interface into our proxy adderess
        assertEq(v2Proxy.totalMinted(), 1);
        assertEq(v2Proxy.maxSupply(), 100);

        //Test the upgrade by chnaging max supply only by owner
        vm.prank(owner);
        v2Proxy.setMaxSupply(50);
        assertEq(v2Proxy.maxSupply(), 50);
    }
}