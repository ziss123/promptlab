// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title Arc PromptLab Build Links
/// @notice Public registry of caller-made claims linking prompt brief hashes to apps.
/// @dev A link is only a claim made by the caller, not proof the app was generated
/// from the prompt. ownerVerified only proves that the app's owner() reported the
/// caller as owner at link time, when the app exposes it; that response is not
/// independently authenticated. Scores and hashes are self-reported and unverified.
/// Only a hash of the brief is recorded, never its text.
contract PromptLabBuildLinks {
    error ZeroPromptHash();
    error AppHasNoCode(address app);
    error InvalidScore(uint8 score);
    error InvalidMode(uint8 mode);
    error AlreadyLinked();

    mapping(bytes32 => bool) private linked;
    mapping(address => uint256) public countOf;
    uint256 public totalLinks;

    event AppLinked(
        address indexed author,
        bytes32 indexed promptHash,
        address indexed app,
        uint8 score,
        uint8 mode,
        bool ownerVerified,
        uint64 timestamp,
        uint256 index
    );

    /// @notice Claim that an app was built from a prompt brief identified by its hash.
    /// @dev Ownership probing is best-effort and does not establish prompt provenance.
    /// @param promptHash Nonzero, self-reported hash of the brief; never the text.
    /// @param app App contract on this chain, which must currently have code.
    /// @param score Unverified, self-reported score from 0 to 100 inclusive.
    /// @param mode 0 for a general prompt; 1 for an Arc Studio brief.
    function link(bytes32 promptHash, address app, uint8 score, uint8 mode) external {
        if (promptHash == bytes32(0)) revert ZeroPromptHash();
        if (app.code.length == 0) revert AppHasNoCode(app);
        if (score > 100) revert InvalidScore(score);
        if (mode > 1) revert InvalidMode(mode);

        bytes32 key = keccak256(abi.encode(msg.sender, promptHash, app));
        if (linked[key]) revert AlreadyLinked();
        linked[key] = true;
        uint256 index = ++countOf[msg.sender];
        ++totalLinks;

        bool ownerVerified = _ownerMatches(app);
        emit AppLinked(
            msg.sender, promptHash, app, score, mode, ownerVerified,
            uint64(block.timestamp), index
        );
    }

    /// @notice Whether this exact caller claim has already been recorded.
    function isLinked(address author, bytes32 promptHash, address app)
        external
        view
        returns (bool)
    {
        return linked[keccak256(abi.encode(author, promptHash, app))];
    }

    /// @dev Accept only an exact, canonical ABI address matching the caller.
    /// Uses scratch memory and copies at most 32 return bytes, even on revert.
    function _ownerMatches(address app) private view returns (bool matches) {
        assembly ("memory-safe") {
            mstore(0x00, shl(224, 0x8da5cb5b))
            mstore(0x20, 0)
            let success := staticcall(30000, app, 0x00, 4, 0x20, 32)
            matches := and(
                and(success, eq(returndatasize(), 32)),
                eq(mload(0x20), caller())
            )
        }
    }
}
