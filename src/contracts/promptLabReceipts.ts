import { isAddress, parseAbi, type Address } from 'viem'
import { arcTestnet } from 'viem/chains'

export const ARC_CHAIN_ID = arcTestnet.id

const configured = import.meta.env.VITE_PROMPTLAB_RECEIPTS_ADDRESS as string | undefined

/** Address of the deployed PromptLabReceipts contract, or null until it is configured. */
export const RECEIPTS_ADDRESS: Address | null = configured && isAddress(configured) ? configured : null

export const receiptsAbi = parseAbi([
  'function record(bytes32 promptHash, uint8 score, uint8 mode)',
  'function countOf(address user) view returns (uint256)',
  'event EvaluationRecorded(address indexed user, bytes32 indexed promptHash, uint8 score, uint8 mode, uint64 timestamp, uint256 index)',
])
