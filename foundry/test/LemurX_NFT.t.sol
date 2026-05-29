// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test} from "../lib/forge-std/src/Test.sol";
import "../lib/forge-std/src/console.sol";
import {LemurX} from "../src/LemurX_NFT.sol";

contract LemurX_Test is Test{
    LemurX nft;

    address deployer_add = address(this);
    address alice = address(0x1);
    address bob = address(0xA11ce);

    uint256 constant mintPrice = 0.01 ether;
    uint256 constant maxSupply = 3;
    string constant base_uri = "ipfs://example-folder/";

    function setUp() public {
        nft = new LemurX();
        vm.deal(alice, 10 ether);
        vm.deal(bob, 10 ether);

    }

    function test_InitialValuesAreSetCorrectly() public view {
        assertEq(nft.mintPrice(), mintPrice);
        assertEq(nft.maxSupply(), maxSupply);
        assertEq(nft.totalMinted(), 0);
    }

    function test_MintWorksWhenEnoughEthIsSent() public {
        vm.prank(alice);
        nft.mint{value: mintPrice}();

        console.log("Total Mints", nft.totalMinted());
        assertEq(nft.totalMinted(), 1);
        assertEq(nft.ownerOf(1), alice);

    }

    function testMintRevertsWhenNotEnoughEthIsSent() public {
        vm.prank(alice);
        vm.expectRevert();
        nft.mint{value: 0.001 ether}();

        assertEq(address(nft).balance, 0);
    }

    function testMintRevertsWhenMaxSupplyIsReached() public {
        vm.startPrank(alice);
        nft.mint{value: mintPrice}();
        nft.mint{value: mintPrice}();
        nft.mint{value: mintPrice}();
        vm.stopPrank();

        
        vm.expectRevert(LemurX.LemurX__MaxSupplyReached.selector);
        vm.prank(bob);
        nft.mint{value: mintPrice}();

        console.log("Total NFTs minted:", nft.totalMinted());
        assertEq(nft.totalMinted(), maxSupply);
    }

    function testOnlyOwnerCanWithdraw(uint256 amount) public {
        vm.prank(alice);
        nft.mint{value: mintPrice}();

        vm.prank(alice);
        vm.expectRevert();
        nft.withdraw(amount);

        console.log("Contract Balance:", address(nft).balance);
        uint256 contract_balance = address(nft).balance;
        assertEq(contract_balance, nft.mintPrice());
    }

    function testWithdrawTransfersBalanceToOwner(uint256 amount) public {
        vm.prank(alice);
        nft.mint{value: mintPrice}();

        uint256 ownerBalanceBefore = address(this).balance;
        uint256 contractBalanceBefore = address(nft).balance;
        console.log("Owner Balance Before", ownerBalanceBefore);
        console.log("Contract Balance Before", contractBalanceBefore);

        nft.withdraw(amount);

        uint256 ownerBalanceAfter = address(this).balance;
        uint256 contractBalanceAfter = address(nft).balance;
        console.log("Owner Balance After", ownerBalanceAfter);
        console.log("Contract Balance After", contractBalanceAfter);

        assertEq(contractBalanceBefore, mintPrice);
        assertEq(contractBalanceAfter, 0);
        assertEq(ownerBalanceAfter, ownerBalanceBefore + mintPrice);
    }

    function testOwnerCanUpdateBaseURI() public {
    string memory newBaseURI = "ipfs://new-folder/";
    nft.setBaseURI(newBaseURI);
    }

    function testNonOwnerCannotSetBaseURI() public {
    vm.prank(alice);
    vm.expectRevert();
    nft.setBaseURI("ipfs://hacked-folder/");
    }

    receive() external payable {} 
}