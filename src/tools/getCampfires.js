import { BaseTool } from '../BaseTool.js';

export default class GetCampfiresTool extends BaseTool {
  static metadata = {
    name: 'getCampfires',
    description: 'Lists all active chat rooms (campfires) accessible to the current user across all projects and teams. Use this to discover available chat rooms, check team communication channels, or build chat interfaces. Campfires provide real-time messaging for project teams, departments, or specific topics. Returns chat room details including titles, project associations, visibility settings, creation info, and access URLs. Supports pagination for accounts with many chat rooms. Essential for team communication, finding the right chat channel, or building chat-based workflows and integrations.'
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