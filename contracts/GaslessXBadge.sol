// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title GaslessXBadge
 * @dev ERC721 Token for Minting Badges in the GaslessX ecosystem.
 * Supports different badge categories and rarity tiers.
 * Designed to integrate with UGF relayers for gamification.
 */
contract GaslessXBadge is ERC721URIStorage, Ownable {
    uint256 private _nextTokenId;

    enum Rarity { Common, Rare, Epic, Legendary }
    
    // Struct to hold badge specific data securely onchain
    struct BadgeData {
        string category; // e.g. "Contributor", "Donor"
        Rarity rarity;
    }

    mapping(uint256 => BadgeData) public badgeDetails;

    event BadgeMinted(address indexed recipient, uint256 indexed tokenId, string category, Rarity rarity, string tokenURI);

    constructor() ERC721("GaslessX Badge", "GXB") Ownable(msg.sender) {}

    /**
     * @dev Mints a gamified badge with rarity.
     * @param to Address to receive the badge
     * @param uri IPFS metadata URI pointing to the specific badge tier visual
     * @param category The classification of the badge
     * @param rarity Enum denoting the rarity level
     */
    function safeMint(
        address to, 
        string memory uri, 
        string memory category, 
        Rarity rarity
    ) public onlyOwner {
        uint256 tokenId = _nextTokenId++;
        
        badgeDetails[tokenId] = BadgeData({
            category: category,
            rarity: rarity
        });

        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);
        
        emit BadgeMinted(to, tokenId, category, rarity, uri);
    }
    
    /**
     * @dev Retrieves the total supply of minted badges
     */
    function totalSupply() public view returns (uint256) {
        return _nextTokenId;
    }
}
