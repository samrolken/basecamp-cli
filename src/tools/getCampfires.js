import { BaseTool } from '../BaseTool.js';

export default class GetCampfiresTool extends BaseTool {
  static metadata = {
    name: 'getCampfires',
    description: 'Lists all active chat rooms (campfires) visible to the current user'
  };

  static getInputSchema() {
    return {
      type: 'object',
      properties: {
        page: {
          type: 'number',
          description: 'Page number for pagination (default: 1)'
        },
        ...BaseTool.getInputSchema().properties
      },
      required: []
    };
  }

  getDefaultFields() {
    return ['id', 'status', 'visible_to_clients', 'title', 'inherits_status', 
            'type', 'url', 'app_url', 'bookmark_url', 'position', 
            'bucket', 'creator', 'created_at', 'updated_at'];
  }

  async execute(args, basecampRequest) {
    let endpoint = '/chats.json';
    
    // Add pagination if specified
    if (args?.page && args.page > 1) {
      endpoint += `?page=${args.page}`;
    }
    
    const campfires = await basecampRequest(endpoint);
    return { campfires: campfires.map(campfire => this.formatResponse(campfire, args)) };
  }
}