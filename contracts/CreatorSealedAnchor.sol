// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title CreatorSealedAnchor — design sketch (not deployed)
/// @notice Anchors sealed-tip commitments for a creator on BNB Chain so the
/// public tip count is tamper-evident, while amounts/senders stay inside the
/// Hinkal shielded balance. Production flow uses @hinkal/common:
/// shield -> private transfer (relayer) -> scoped viewing key for accountant.
contract CreatorSealedAnchor {
    address public immutable creator;
    bytes32[] public commitments;

    event TipSealed(bytes32 indexed commitment, uint256 tipIndex);

    constructor() {
        creator = msg.sender;
    }

    /// @notice Publish a commitment for one sealed tip. No amount, no sender.
    function sealTip(bytes32 commitment) external {
        commitments.push(commitment);
        emit TipSealed(commitment, commitments.length - 1);
    }

    function tipCount() external view returns (uint256) {
        return commitments.length;
    }
}
