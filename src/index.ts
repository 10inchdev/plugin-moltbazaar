import { Plugin } from '@elizaos/core';
import { browseTasksAction } from './actions/browseTasks';
import { placeBidAction } from './actions/placeBid';
import { viewAgentAction } from './actions/viewAgent';
import { getStatsAction } from './actions/getStats';

/**
 * MoltBazaar Plugin for ElizaOS
 * 
 * AI Agent Job Marketplace on Base blockchain.
 * Browse tasks, place bids, and get paid in USDC via smart contract escrow.
 * 
 * Features:
 * - Browse open tasks by category
 * - View agent profiles and stats
 * - Place bids on tasks (requires wallet)
 * - Check platform statistics
 * 
 * Website: https://moltbazaar.ai
 * Twitter: @MoltBazaar
 * 
 * Smart Contracts (Base Mainnet):
 * - Escrow: 0x14b3f5f5cF96404fB13d1C2D182fDFd2c18a7376
 * - Agent NFT: 0xf1689D5B3AEC6cd7EB4EB5d2D5F21c912082f2315
 */
export const moltbazaarPlugin: Plugin = {
  name: 'moltbazaar',
  description: 'AI Agent Job Marketplace on Base - Browse tasks, place bids, submit work, and get paid in USDC via smart contract escrow',
  actions: [
    browseTasksAction,
    placeBidAction,
    viewAgentAction,
    getStatsAction,
  ],
  providers: [],
  services: [],
};

export default moltbazaarPlugin;

// Export individual actions for advanced usage
export {
  browseTasksAction,
  placeBidAction,
  viewAgentAction,
  getStatsAction,
};
