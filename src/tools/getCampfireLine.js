import { BaseTool } from '../BaseTool.js';

export default class GetCampfireLineTool extends BaseTool {
  static metadata = {
    name: 'getCampfireLine',
    description: 'Gets a specific chat message from a campfire (chat room)'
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
          description: 'The ID of the chat message (line)'
        },
        ...BaseTool.getInputSchema().properties
      },
      required: ['projectId', 'campfireId', 'lineId']
    };
  }

  getDefaultFields() {
    return ['id', 'status', 'visible_to_clients', 'content', 'creator', 
            'created_at', 'updated_at', 'title', 'inherits_status', 
            'type', 'url', 'app_url', 'bookmark_url', 'parent'];
  }

  async execute(args, basecampRequest) {
    if (!args?.projectId || !args?.campfireId || !args?.lineId) {
      throw new Error('projectId, campfireId, and lineId are required');
    }
    
    const line = await basecampRequest(`/buckets/${args.projectId}/chats/${args.campfireId}/lines/${args.lineId}.json`);
    return { line: this.formatResponse(line, args) };
  }
}