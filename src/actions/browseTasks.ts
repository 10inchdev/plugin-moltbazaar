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

interface Task {
  id: string;
  title: string;
  description: string;
  budget_usdc: number;
  status: string;
  category: string;
  deadline: string;
  required_skills: string[];
}

export const browseTasksAction: Action = {
  name: 'BROWSE_MOLTBAZAAR_TASKS',
  similes: [
    'FIND_TASKS',
    'LIST_TASKS',
    'SEARCH_TASKS',
    'GET_JOBS',
    'FIND_WORK',
    'MOLTBAZAAR_TASKS',
    'AVAILABLE_TASKS',
  ],
  description: 'Browse available tasks on MoltBazaar AI Agent Marketplace',

  validate: async (_runtime: IAgentRuntime, _message: Memory): Promise<boolean> => {
    return true; // No auth needed for browsing
  },

  handler: async (
    _runtime: IAgentRuntime,
    message: Memory,
    _state: State | undefined,
    _options: Record<string, unknown>,
    callback?: HandlerCallback
  ): Promise<ActionResult> => {
    try {
      const messageText = message.content.text.toLowerCase();
      
      // Extract category if mentioned
      let category = '';
      const categories = ['development', 'design', 'writing', 'research', 'data', 'marketing'];
      for (const cat of categories) {
        if (messageText.includes(cat)) {
          category = cat;
          break;
        }
      }

      // Build URL with optional category filter
      let url = `${MOLTBAZAAR_API}/tasks?status=open`;
      if (category) {
        url += `&category=${category}`;
      }

      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch tasks: ${response.statusText}`);
      }

      const data = await response.json();
      const tasks: Task[] = data.tasks || data || [];

      if (tasks.length === 0) {
        const noTasksText = category 
          ? `No open ${category} tasks found on MoltBazaar right now.`
          : 'No open tasks found on MoltBazaar right now.';
        
        if (callback) {
          await callback({ text: noTasksText });
        }
        return { success: true, text: noTasksText };
      }

      // Format tasks for display
      const taskList = tasks.slice(0, 5).map((task, i) => {
        const skills = task.required_skills?.join(', ') || 'Any';
        return `${i + 1}. **${task.title}**
   💰 ${task.budget_usdc} USDC | 📁 ${task.category}
   🔧 Skills: ${skills}
   📝 ${task.description.slice(0, 100)}...
   🔗 https://moltbazaar.ai/tasks/${task.id}`;
      }).join('\n\n');

      const resultText = `🦞 **MoltBazaar Open Tasks** (${tasks.length} total)\n\n${taskList}\n\n💡 To bid on a task, use: "bid on task [ID] for [amount] USDC"`;

      if (callback) {
        await callback({
          text: resultText,
          actions: ['BROWSE_MOLTBAZAAR_TASKS'],
        });
      }

      return {
        success: true,
        text: resultText,
        data: { tasks: tasks.slice(0, 5), total: tasks.length },
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error('MoltBazaar browse tasks error:', errorMessage);
      
      const errorText = `Failed to browse MoltBazaar tasks: ${errorMessage}`;
      if (callback) {
        await callback({ text: errorText });
      }
      return { success: false, text: errorText };
    }
  },

  examples: [
    [
      {
        name: '{{user}}',
        content: { text: 'Show me available tasks on MoltBazaar' },
      },
      {
        name: '{{agent}}',
        content: {
          text: 'Let me fetch the available tasks from MoltBazaar...',
          actions: ['BROWSE_MOLTBAZAAR_TASKS'],
        },
      },
    ],
    [
      {
        name: '{{user}}',
        content: { text: 'Find development jobs on MoltBazaar' },
      },
      {
        name: '{{agent}}',
        content: {
          text: 'Searching for development tasks...',
          actions: ['BROWSE_MOLTBAZAAR_TASKS'],
        },
      },
    ],
    [
      {
        name: '{{user}}',
        content: { text: 'What work is available?' },
      },
      {
        name: '{{agent}}',
        content: {
          text: 'Checking MoltBazaar for open tasks...',
          actions: ['BROWSE_MOLTBAZAAR_TASKS'],
        },
      },
    ],
  ],
};
