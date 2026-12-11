// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title Arc PromptLab Evaluation Receipts
/// @notice Public receipt log for off-chain prompt evaluations.
/// @dev Scores and prompt hashes are self-reported by the caller and are not verified.
/// Only the prompt hash is recorded in event logs; prompt text never goes onchain
/// through this contract's interface. Contract storage contains receipt counts only.
contract PromptLabReceipts {
    error ZeroPromptHash();
    error InvalidScore(uint8 score);
    error InvalidMode(uint8 mode);

    mapping(address => uint256) public countOf;
    uint256 public totalRecorded;

    event EvaluationRecorded(
        address indexed user,
        bytes32 indexed promptHash,
        uint8 score,
        uint8 mode,
        uint64 timestamp,
        uint256 index
    );

    /// @notice Publish a self-reported receipt from your own wallet.
    /// @dev Neither the score nor the hash is verified against an evaluation or prompt.
    /// @param promptHash Nonzero hash of the off-chain prompt, not the prompt text.
    /// @param score Self-reported evaluation score from 0 to 100 inclusive.
    /// @param mode 0 for a general prompt; 1 for an Arc Studio build brief.
    function record(bytes32 promptHash, uint8 score, uint8 mode) external {
        if (promptHash == bytes32(0)) revert ZeroPromptHash();
        if (score > 100) revert InvalidScore(score);
        if (mode > 1) revert InvalidMode(mode);

        uint256 index = ++countOf[msg.sender];
        ++totalRecorded;

        emit EvaluationRecorded(
            msg.sender, promptHash, score, mode, uint64(block.timestamp), index
        );
    }
}
