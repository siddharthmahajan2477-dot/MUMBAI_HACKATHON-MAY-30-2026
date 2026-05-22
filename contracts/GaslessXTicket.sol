// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title GaslessXTicket
 * @dev ERC721 Token for Event Ticketing.
 * Supports seat assignments and event IDs.
 * Transferrable by default allowing secondary markets.
 */
contract GaslessXTicket is ERC721URIStorage, Ownable {
    uint256 private _nextTokenId;

    struct TicketData {
        string eventId;
        string seatMetadata; // e.g. "Row A, Seat 12", can map to QR metadata
    }

    mapping(uint256 => TicketData) public ticketDetails;

    event TicketMinted(address indexed recipient, uint256 indexed tokenId, string eventId, string seatMetadata, string tokenURI);

    constructor() ERC721("GaslessX Ticket", "GXT") Ownable(msg.sender) {}

    /**
     * @dev Mints an event ticket.
     * @param to Address to receive the ticket
     * @param uri IPFS metadata URI containing QR and visual data
     * @param eventId The specific event identifier
     * @param seatMetadata The seating position or tier
     */
    function safeMint(
        address to, 
        string memory uri,
        string memory eventId,
        string memory seatMetadata
    ) public onlyOwner {
        uint256 tokenId = _nextTokenId++;
        
        ticketDetails[tokenId] = TicketData({
            eventId: eventId,
            seatMetadata: seatMetadata
        });

        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);
        
        emit TicketMinted(to, tokenId, eventId, seatMetadata, uri);
    }
    
    /**
     * @dev Retrieves the total supply of minted tickets
     */
    function totalSupply() public view returns (uint256) {
        return _nextTokenId;
    }
}
