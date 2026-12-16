import { useCallback, useState } from 'react'
import { getAddress, isAddress, keccak256, parseEventLogs, toBytes, type Hex } from 'viem'
import { useAccount, useConfig, useSwitchChain, useWriteContract } from 'wagmi'
import { getPublicClient, waitForTransactionReceipt } from 'wagmi/actions'
import { ARC_CHAIN_ID } from '@/contracts/promptLabReceipts'
import { LINKS_ADDRESS, linksAbi } from '@/contracts/promptLabBuildLinks'
import type { EvaluationResult } from '@/lib/evaluation'
import type { LinkRecord } from './useLinks'

export type LinkState = 'idle' | 'checking' | 'switching' | 'wallet' | 'confirming' | 'linked' | 'error'

/** Hash that identifies a brief onchain. Same input always gives the same hash. */
export const briefHash = (brief: string) => keccak256(toBytes(brief))

/** Publishes a claim that an app was built from a brief. Gas only, no payment. */
export function useLinkApp(onLinked: (record: Omit<LinkRecord, 'id' | 'createdAt'>) => void) {
  const config = useConfig()
  const { address, chainId } = useAccount()
  const { switchChainAsync } = useSwitchChain()
  const { writeContractAsync } = useWriteContract()

  const [state, setState] = useState<LinkState>('idle')
  const [error, setError] = useState<unknown>()
  const [hash, setHash] = useState<Hex>()
  const [ownerVerified, setOwnerVerified] = useState<boolean | null>(null)

  const reset = useCallback(() => {
    setState('idle')
    setError(undefined)
    setHash(undefined)
    setOwnerVerified(null)
  }, [])

  const submit = useCallback(
    async (brief: string, appInput: string, result: EvaluationResult) => {
      if (!LINKS_ADDRESS || !address) return
      setError(undefined)
      setHash(undefined)
      setOwnerVerified(null)

      try {
        const candidate = appInput.trim()
        if (!isAddress(candidate)) throw new Error('Enter a valid app address that starts with 0x')
        const app = getAddress(candidate)
        if (app === LINKS_ADDRESS) throw new Error('That is the registry address so enter your own app address')

        setState('checking')
        const client = getPublicClient(config, { chainId: ARC_CHAIN_ID })
        const code = await client?.getCode({ address: app })
        if (!code || code === '0x') throw new Error('No contract found at that address on Arc Testnet')

        const promptHash = briefHash(brief)
        const already = await client?.readContract({
          address: LINKS_ADDRESS,
          abi: linksAbi,
          functionName: 'isLinked',
          args: [address, promptHash, app],
        })
        if (already) throw new Error('You already linked this app to this brief')

        if (chainId !== ARC_CHAIN_ID) {
          setState('switching')
          await switchChainAsync({ chainId: ARC_CHAIN_ID })
        }

        setState('wallet')
        const tx = await writeContractAsync({
          address: LINKS_ADDRESS,
          abi: linksAbi,
          functionName: 'link',
          args: [promptHash, app, result.total, result.mode === 'arc-build' ? 1 : 0],
          chainId: ARC_CHAIN_ID,
        })
        setHash(tx)

        setState('confirming')
        const receipt = await waitForTransactionReceipt(config, { pollingInterval: 500, hash: tx, chainId: ARC_CHAIN_ID })
        if (receipt.status !== 'success') throw new Error('The transaction failed onchain')

        // Read the verdict from the real event, never assume it.
        const [event] = parseEventLogs({ abi: linksAbi, eventName: 'AppLinked', logs: receipt.logs })
        const verified = event?.args.ownerVerified === true
        setOwnerVerified(verified)
        setState('linked')
        onLinked({ hash: promptHash, app, tx, ownerVerified: verified })
      } catch (caught) {
        setError(caught)
        setState('error')
      }
    },
    [address, chainId, config, onLinked, switchChainAsync, writeContractAsync],
  )

  return { state, error, hash, ownerVerified, submit, reset }
}
