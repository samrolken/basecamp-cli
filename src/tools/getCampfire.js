import { BaseTool } from '../BaseTool.js';

export default class GetCampfireTool extends BaseTool {
  static metadata = {
    name: 'getCampfire',
    description: 'Gets detailed information about a specific chat room (campfire)'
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
        ...BaseTool.getInputSchema().properties
      },
      required: ['projectId', 'campfireId']
    };
  }

  getDefaultFields() {
    return ['id', 'status', 'visible_to_clients', 'title', 'inherits_status', 
            'type', 'url', 'app_url', 'bookmark_url', 'position', 
            'bucket', 'creator', 'created_at', 'updated_at'];
  }

  async execute(args, basecampRequest) {
    if (!args?.projectId || !args?.campfireId) {
      throw new Error('projectId and campfireId are required');
    }
    
    const campfire = await basecampRequest(`/buckets/${args.projectId}/chats/${args.campfireId}.json`);
    return { campfire: this.formatResponse(campfire, args) };
  }
}