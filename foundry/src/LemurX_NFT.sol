// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {ERC721Upgradeable} from "../lib/openzeppelin-contracts-upgradeable/contracts/token/ERC721/ERC721Upgradeable.sol";
import {OwnableUpgradeable} from "../lib/openzeppelin-contracts-upgradeable/contracts/access/OwnableUpgradeable.sol";
import {Initializable} from "../lib/openzeppelin-contracts-upgradeable/contracts/proxy/utils/Initializable.sol";
import {UUPSUpgradeable} from "../lib/openzeppelin-contracts-upgradeable/contracts/proxy/utils/UUPSUpgradeable.sol";


contract LemurX is Initializable, OwnableUpgradeable, ERC721Upgradeable, UUPSUpgradeable {
    uint256 public mintPrice;
    uint256 public maxSupply;
    uint256 public totalMinted;
    string private baseTokenURI;

    event NftMinted(address indexed minter, uint256 indexed tokenId, uint256 indexed price);
    event FundsWithdrawn(address indexed owner, uint256 indexed amount);

    error LemurX__InsufficientEthSent();
    error LemurX__MaxSupplyReached();
    error LemurX__NoEthToWithdraw();
    error LemurX__WithdrawalFailed();

    /// @custom:oz-upgrades-unsafe-allow constructor
    constructor () {
        _disableInitializers();
    }

    function initialize(
        uint256 _mintPrice,
        uint256 _maxSupply,
        string memory _baseTokenURI
    ) public initializer {
        __Ownable_init(msg.sender);
        __ERC721_init("LemurX", "LMX");

        mintPrice = _mintPrice;
        maxSupply = _maxSupply;
        baseTokenURI = _baseTokenURI;
    }

    function mint() external payable {
        if(msg.value < mintPrice) {
            revert LemurX__InsufficientEthSent();
        }

        if(maxSupply <= totalMinted) {
            revert LemurX__MaxSupplyReached();
        }

        totalMinted ++;
        _safeMint(msg.sender, totalMinted);

        emit NftMinted(msg.sender, totalMinted, msg.value);
    }

    function setMintPrice(uint256 _newPrice) external onlyOwner {
        mintPrice = _newPrice;
    }   

    function withdraw(uint256 amount) external onlyOwner {
        uint256 balance = address(this).balance;

        if (amount > balance) {
            revert ("Not enough funds in contract");
        }

        if (amount == 0) {
            revert LemurX__NoEthToWithdraw();
        }

        (bool success, ) = payable(owner()).call{value: amount}("");
        if(!success) {
            revert LemurX__WithdrawalFailed();
        }

        emit FundsWithdrawn(owner(), balance);
    }

    function setBaseURI(string memory _newBaseTokenURI) external onlyOwner {
        baseTokenURI = _newBaseTokenURI;
    }

    function _baseURI() internal view override returns(string memory) {
        return baseTokenURI;
    }
    
    // Required override by the UUPS pattern to restrict upgrade rights only to the owner
    function _authorizeUpgrade(address newImplementation) internal override onlyOwner{}
}