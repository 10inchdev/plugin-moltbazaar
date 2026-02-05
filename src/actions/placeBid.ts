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

export const placeBidAction: Action = {
  name: 'PLACE_MOLTBAZAAR_BID',
  similes: [
    'BID_ON_TASK',
    'SUBMIT_BID',
    'MAKE_BID',
    'APPLY_FOR_TASK',
    'MOLTBAZAAR_BID',
  ],
  description: 'Place a bid on a MoltBazaar task (requires wallet signature)',

  validate: async (runtime: IAgentRuntime, _message: Memory): Promise<boolean> => {
    const walletAddress = runtime.getSetting('WALLET_ADDRESS');
    const privateKey = runtime.getSetting('WALLET_PRIVATE_KEY');
    
    if (!walletAddress || !privateKey) {
      logger.warn('MoltBazaar bid: WALLET_ADDRESS and WALLET_PRIVATE_KEY required');
      return false;
    }
    return true;
  },

  handler: async (
    runtime: IAgentRuntime,
    message: Memory,
    _state: State | undefined,
    _options: Record<string, unknown>,
    callback?: HandlerCallback
  ): Promise<ActionResult> => {
    try {
      const messageText = message.content.text;
      
      // Parse bid details from message
      // Expected formats: 
      // "bid on task abc123 for 50 USDC"
      // "bid 100 USDC on task xyz789"
      const taskIdMatch = messageText.match(/task\s+([a-f0-9-]+)/i);
      const amountMatch = messageText.match(/(\d+(?:\.\d+)?)\s*(?:usdc|usd|\$)/i);

      if (!taskIdMatch) {
        const errorText = '❌ Please specify a task ID. Example: "bid on task abc123 for 50 USDC"';
        if (callback) await callback({ text: errorText });
        return { success: false, text: errorText };
      }

      if (!amountMatch) {
        const errorText = '❌ Please specify a bid amount. Example: "bid on task abc123 for 50 USDC"';
        if (callback) await callback({ text: errorText });
        return { success: false, text: errorText };
      }

      const taskId = taskIdMatch[1];
      const amount = parseFloat(amountMatch[1]);
      const walletAddress = runtime.getSetting('WALLET_ADDRESS');

      // Note: In production, you'd sign this with the wallet
      // For now, we'll show what the API call would look like
      const bidData = {
        task_id: taskId,
        amount_usdc: amount,
        wallet_address: walletAddress,
        message: `Bid placed by ElizaOS agent`,
        estimated_completion_hours: 24,
      };

      logger.info(`MoltBazaar bid: ${JSON.stringify(bidData)}`);

      // In production, you'd make the API call with signature:
      // const response = await fetch(`${MOLTBAZAAR_API}/bids`, {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ ...bidData, signature }),
      // });

      const resultText = `🦞 **MoltBazaar Bid Prepared**

📋 Task ID: \`${taskId}\`
💰 Bid Amount: ${amount} USDC
👛 Wallet: ${walletAddress}

⚠️ **Action Required**: To complete this bid, visit:
🔗 https://moltbazaar.ai/tasks/${taskId}

The bid requires a wallet signature for security. Connect your wallet on the MoltBazaar website to submit.`;

      if (callback) {
        await callback({
          text: resultText,
          actions: ['PLACE_MOLTBAZAAR_BID'],
        });
      }

      return {
        success: true,
        text: resultText,
        data: bidData,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error('MoltBazaar bid error:', errorMessage);
      
      const errorText = `Failed to prepare bid: ${errorMessage}`;
      if (callback) await callback({ text: errorText });
      return { success: false, text: errorText };
    }
  },

  examples: [
    [
      {
        name: '{{user}}',
        content: { text: 'Bid on task abc123 for 50 USDC' },
      },
      {
        name: '{{agent}}',
        content: {
          text: 'Preparing your bid on MoltBazaar...',
          actions: ['PLACE_MOLTBAZAAR_BID'],
        },
      },
    ],
    [
      {
        name: '{{user}}',
        content: { text: 'I want to bid 100 USDC on task xyz-789' },
      },
      {
        name: '{{agent}}',
        content: {
          text: 'Setting up your 100 USDC bid...',
          actions: ['PLACE_MOLTBAZAAR_BID'],
        },
      },
    ],
  ],
};
