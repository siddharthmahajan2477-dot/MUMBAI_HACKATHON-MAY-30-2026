// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title Donation
 * @dev Contract to handle ETH/Native token donations for the GaslessX ecosystem.
 * Tracks causes, donation amounts, and prepares state for issuing badges via UGF.
 */
contract Donation is Ownable {
    // Treasury wallet where funds are forwarded
    address payable public treasury;

    struct DonationRecord {
        address donor;
        uint256 amount;
        string cause;
        uint256 timestamp;
    }

    // Array of all donations
    DonationRecord[] public donationHistory;
    
    // Mapping to track total amount donated by an address
    mapping(address => uint256) public totalDonatedByAddress;

    event DonationReceived(address indexed donor, uint256 amount, string cause, uint256 timestamp);
    event TreasuryUpdated(address indexed oldTreasury, address indexed newTreasury);

    /**
     * @dev Sets the initial treasury address where funds are routed.
     */
    constructor(address payable _treasury) Ownable(msg.sender) {
        require(_treasury != address(0), "Donation: Treasury cannot be zero address");
        treasury = _treasury;
    }

    /**
     * @dev Primary function to accept donations.
     * @param cause The string identifier for the cause being donated to.
     * 
     * Requirements:
     * - `msg.value` must be greater than 0.
     * - Immediately forwards funds to the treasury to prevent contract risk.
     */
    function donate(string memory cause) public payable {
        require(msg.value > 0, "Donation: Must donate a positive amount");

        // Record the donation
        donationHistory.push(DonationRecord({
            donor: msg.sender,
            amount: msg.value,
            cause: cause,
            timestamp: block.timestamp
        }));

        totalDonatedByAddress[msg.sender] += msg.value;

        // Forward funds safely
        (bool success, ) = treasury.call{value: msg.value}("");
        require(success, "Donation: Failed to forward funds to treasury");

        emit DonationReceived(msg.sender, msg.value, cause, block.timestamp);
    }

    /**
     * @dev Allows the owner to update the treasury address.
     * @param newTreasury The new address to receive donations.
     */
    function setTreasury(address payable newTreasury) public onlyOwner {
        require(newTreasury != address(0), "Donation: Treasury cannot be zero address");
        address oldTreasury = treasury;
        treasury = newTreasury;
        emit TreasuryUpdated(oldTreasury, newTreasury);
    }

    /**
     * @dev Retrieves the total number of donations made.
     */
    function getDonationCount() public view returns (uint256) {
        return donationHistory.length;
    }
}
