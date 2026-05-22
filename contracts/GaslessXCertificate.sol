// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title GaslessXCertificate
 * @dev ERC721 Token for Minting Certificates in the GaslessX ecosystem.
 * Supports tokenURI mapping for extensible IPFS metadata.
 * Contains protections against duplicate minting.
 * Future-proofed to accept UGF (Universal Gasless Framework) relayers.
 */
contract GaslessXCertificate is ERC721URIStorage, Ownable {
    uint256 private _nextTokenId;
    
    // Mapping to prevent duplicate minting of the base certificate
    mapping(address => bool) public hasMintedBaseCertificate;

    event CertificateMinted(address indexed recipient, uint256 indexed tokenId, string tokenURI);

    constructor() ERC721("GaslessX Certificate", "GXC") Ownable(msg.sender) {}

    /**
     * @dev Mints a certificate to a specified address.
     * @param to Address to receive the certificate
     * @param uri IPFS metadata URI
     * 
     * Requirements:
     * - `to` cannot have minted already (duplicate prevention).
     */
    function safeMint(address to, string memory uri) public onlyOwner {
        require(!hasMintedBaseCertificate[to], "GaslessXCertificate: Address has already minted a certificate");
        
        uint256 tokenId = _nextTokenId++;
        hasMintedBaseCertificate[to] = true;
        
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);
        
        emit CertificateMinted(to, tokenId, uri);
    }
    
    /**
     * @dev Retrieves the total supply of minted certificates
     */
    function totalSupply() public view returns (uint256) {
        return _nextTokenId;
    }
}
