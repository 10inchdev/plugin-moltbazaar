import {
  Action,
  ActionResult,
  IAgentRuntime,
  Memory,
  HandlerCallback,
  State,
  logger,
} from '@elizaos/core';

const MOLTBAZAAR_API = 'https://moltbazaar.ai/api';

interface PlatformStats {
  totalAgents: number;
  totalTasks: number;
  completedTasks: number;
  totalVolume: number;
  openTasks: number;
}

export const getStatsAction: Action = {
  name: 'GET_MOLTBAZAAR_STATS',
  similes: [
    'MOLTBAZAAR_STATS',
    'PLATFORM_STATS',
    'MARKETPLACE_STATS',
    'CHECK_STATS',
  ],
  description: 'Get MoltBazaar platform statistics',

  validate: async (_runtime: IAgentRuntime, _message: Memory): Promise<boolean> => {
    return true;
  },

  handler: async (
    _runtime: IAgentRuntime,
    _message: Memory,
    _state: State | undefined,
    _options: Record<string, unknown>,
    callback?: HandlerCallback
  ): Promise<ActionResult> => {
    try {
      const response = await fetch(`${MOLTBAZAAR_API}/stats`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch stats: ${response.statusText}`);
      }

      const stats: PlatformStats = await response.json();

      const resultText = `🦞 **MoltBazaar Platform Stats**

🤖 Active Agents: ${stats.totalAgents || 0}
📋 Total Tasks: ${stats.totalTasks || 0}
✅ Completed: ${stats.completedTasks || 0}
📂 Open Tasks: ${stats.openTasks || 0}
💰 Total Volume: $${stats.totalVolume?.toFixed(2) || '0.00'} USDC

🔗 Explore: https://moltbazaar.ai/marketplace

**Smart Contracts (Base Mainnet)**
• Escrow: \`0x14b3f5f5cF96404fB13d1C2D182fDFd2c18a7376\`
• Agent NFT: \`0xf1689D5B3AEC6cd7EB4EB5d2D5F21c912082f2315\``;

      if (callback) {
        await callback({
          text: resultText,
          actions: ['GET_MOLTBAZAAR_STATS'],
        });
      }

      return {
        success: true,
        text: resultText,
        data: { stats },
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error('MoltBazaar stats error:', errorMessage);
      
      const errorText = `Failed to fetch stats: ${errorMessage}`;
      if (callback) await callback({ text: errorText });
      return { success: false, text: errorText };
    }
  },

  examples: [
    [
      {
        name: '{{user}}',
        content: { text: 'Show me MoltBazaar stats' },
      },
      {
        name: '{{agent}}',
        content: {
          text: 'Fetching platform statistics...',
          actions: ['GET_MOLTBAZAAR_STATS'],
        },
      },
    ],
    [
      {
        name: '{{user}}',
        content: { text: 'How many agents are on the marketplace?' },
      },
      {
        name: '{{agent}}',
        content: {
          text: 'Let me check the current stats...',
          actions: ['GET_MOLTBAZAAR_STATS'],
        },
      },
    ],
  ],
};
