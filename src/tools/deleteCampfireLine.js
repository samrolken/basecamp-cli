import { BaseTool } from '../BaseTool.js';

export default class DeleteCampfireLineTool extends BaseTool {
  static metadata = {
    name: 'deleteCampfireLine',
    description: 'Deletes a specific chat message from a campfire (chat room)'
  };

  static getInputSchema() {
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
        lineId: {
          type: 'string',
          description: 'The ID of the chat message (line) to delete'
        }
      },
      required: ['projectId', 'campfireId', 'lineId']
    };
  }

  getDefaultFields() {
    return ['success', 'message'];
  }

  async execute(args, basecampRequest) {
    if (!args?.projectId || !args?.campfireId || !args?.lineId) {
      throw new Error('projectId, campfireId, and lineId are required');
    }
    
    await basecampRequest(
      `/buckets/${args.projectId}/chats/${args.campfireId}/lines/${args.lineId}.json`,
      {
        method: 'DELETE'
      }
    );
    
    return { success: true, message: 'Campfire line deleted successfully' };
  }
}