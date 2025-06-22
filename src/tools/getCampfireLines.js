import { BaseTool } from '../BaseTool.js';

export default class GetCampfireLinesTool extends BaseTool {
  static metadata = {
    name: 'getCampfireLines',
    description: 'Gets chat messages/history from a specific campfire (chat room). Note: Large chat histories may exceed response limits - use pagination'
  };

  static getInputSchema() {
    const baseSchema = super.getInputSchema();
    return {
      ...baseSchema,
      properties: {
        ...baseSchema.properties,
        projectId: {
          type: 'string',
          description: 'The ID of the project'
        },
        campfireId: {
          type: 'string',
          description: 'The ID of the campfire (chat room)'
        },
        page: {
          type: 'number',
          description: 'Page number for pagination (default: 1)'
        }
      },
      required: ['projectId', 'campfireId']
    };
  }

  getDefaultFields() {
    return [
      'id',
      'content',
      'created_at',
      'creator'
    ];
  }

  async execute(args, basecampRequest) {
    if (!args?.projectId || !args?.campfireId) {
      throw new Error('projectId and campfireId are required');
    }
    
    let endpoint = `/buckets/${args.projectId}/chats/${args.campfireId}/lines.json`;
    
    // Add pagination if specified
    if (args.page && args.page > 1) {
      endpoint += `?page=${args.page}`;
    }
    
    const lines = await basecampRequest(endpoint);
    
    return { lines: this.formatResponse(lines, args) };
  }
}