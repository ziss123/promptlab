import { isAddress, parseAbi, type Address } from 'viem'

const configured = import.meta.env.VITE_PROMPTLAB_LINKS_ADDRESS as string | undefined

/** Address of the deployed PromptLabBuildLinks contract on Arc Testnet, or null until it is configured. */
export const LINKS_ADDRESS: Address | null = configured && isAddress(configured) ? configured : null

export const linksAbi = parseAbi([
  'function link(bytes32 promptHash, address app, uint8 score, uint8 mode)',
  'function isLinked(address author, bytes32 promptHash, address app) view returns (bool)',
  'function countOf(address author) view returns (uint256)',
  'function totalLinks() view returns (uint256)',
  'event AppLinked(address indexed author, bytes32 indexed promptHash, address indexed app, uint8 score, uint8 mode, bool ownerVerified, uint64 timestamp, uint256 index)',
])
