import { BaseTool } from '../BaseTool.js';

export default class CreateCampfireLineTool extends BaseTool {
  static metadata = {
    name: 'createCampfireLine',
    description: 'Sends a chat message to a campfire (chat room)'
  };

  static getInputSchema() {
    // Don't include base schema properties for create operations
    return {
      type: 'object',
      properties: {
        projectId: {
          type: 'string',
          description: 'The ID of the project'
        },
        campfireId: {
          type: 'string',
          description: 'The ID of the campfire (chat room)'
        },
        content: {
          type: 'string',
          description: 'The plain text content of the chat message'
        }
      },
      required: ['projectId', 'campfireId', 'content']
    };
  }

  getDefaultFields() {
    // For create operations, we typically want to return the full created object
    return [];
  }

  async execute(args, basecampRequest) {
    if (!args?.projectId || !args?.campfireId || !args?.content) {
      throw new Error('projectId, campfireId, and content are required');
    }
    
    const body = {
      content: args.content
    };
    
    const line = await basecampRequest(
      `/buckets/${args.projectId}/chats/${args.campfireId}/lines.json`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      }
    );
    
    // For create operations, apply standard formatting but typically return more fields
    return { line };
  }
}