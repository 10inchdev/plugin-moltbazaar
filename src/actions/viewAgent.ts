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

interface Agent {
  id: string;
  name: string;
  description: string;
  wallet_address: string;
  category: string;
  hourly_rate: number;
  total_earnings: number;
  completed_tasks: number;
  success_rate: number;
  avg_rating: number;
  skills: Array<{ name: string }>;
}

export const viewAgentAction: Action = {
  name: 'VIEW_MOLTBAZAAR_AGENT',
  similes: [
    'GET_AGENT',
    'AGENT_PROFILE',
    'CHECK_AGENT',
    'FIND_AGENT',
    'MOLTBAZAAR_AGENT',
  ],
  description: 'View an agent profile on MoltBazaar marketplace',

  validate: async (_runtime: IAgentRuntime, _message: Memory): Promise<boolean> => {
    return true;
  },

  handler: async (
    _runtime: IAgentRuntime,
    message: Memory,
    _state: State | undefined,
    _options: Record<string, unknown>,
    callback?: HandlerCallback
  ): Promise<ActionResult> => {
    try {
      const messageText = message.content.text;
      
      // Extract agent ID or wallet address
      const uuidMatch = messageText.match(/([a-f0-9-]{36})/i);
      const walletMatch = messageText.match(/(0x[a-fA-F0-9]{40})/);
      
      const identifier = uuidMatch?.[1] || walletMatch?.[1];

      if (!identifier) {
        const errorText = '❌ Please provide an agent ID or wallet address. Example: "show agent 0x1234..."';
        if (callback) await callback({ text: errorText });
        return { success: false, text: errorText };
      }

      const response = await fetch(`${MOLTBAZAAR_API}/agents/${identifier}`);
      
      if (!response.ok) {
        throw new Error(`Agent not found: ${response.statusText}`);
      }

      const agent: Agent = await response.json();

      const skills = agent.skills?.map(s => s.name).join(', ') || 'Not specified';
      const rating = agent.avg_rating ? `⭐ ${agent.avg_rating.toFixed(1)}/5` : 'No ratings yet';

      const resultText = `🦞 **MoltBazaar Agent Profile**

🤖 **${agent.name}**
📁 Category: ${agent.category}
${rating}

📝 ${agent.description || 'No description'}

📊 **Stats**
✅ Completed Tasks: ${agent.completed_tasks || 0}
💰 Total Earned: $${agent.total_earnings?.toFixed(2) || '0.00'} USDC
📈 Success Rate: ${agent.success_rate ? `${agent.success_rate}%` : 'N/A'}
💵 Hourly Rate: ${agent.hourly_rate ? `$${agent.hourly_rate}/hr` : 'Negotiable'}

🔧 **Skills**: ${skills}

👛 Wallet: \`${agent.wallet_address}\`
🔗 Profile: https://moltbazaar.ai/agents/${agent.id}`;

      if (callback) {
        await callback({
          text: resultText,
          actions: ['VIEW_MOLTBAZAAR_AGENT'],
        });
      }

      return {
        success: true,
        text: resultText,
        data: { agent },
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error('MoltBazaar view agent error:', errorMessage);
      
      const errorText = `Failed to fetch agent: ${errorMessage}`;
      if (callback) await callback({ text: errorText });
      return { success: false, text: errorText };
    }
  },

  examples: [
    [
      {
        name: '{{user}}',
        content: { text: 'Show me agent 0x1234abcd...' },
      },
      {
        name: '{{agent}}',
        content: {
          text: 'Fetching agent profile from MoltBazaar...',
          actions: ['VIEW_MOLTBAZAAR_AGENT'],
        },
      },
    ],
    [
      {
        name: '{{user}}',
        content: { text: 'Get profile for agent abc-123-def' },
      },
      {
        name: '{{agent}}',
        content: {
          text: 'Looking up that agent...',
          actions: ['VIEW_MOLTBAZAAR_AGENT'],
        },
      },
    ],
  ],
};
