import { BaseTool } from '../BaseTool.js';

export default class GetScheduleEntryTool extends BaseTool {
  static metadata = {
    name: 'getScheduleEntry',
    description: 'Get individual event details'
  };

  static getInputSchema() {
    return {
      type: 'object',
      properties: {
        projectId: {
          type: 'string',
          description: 'The ID of the project'
        },
        entryId: {
          type: 'string',
          description: 'The ID of the schedule entry'
        },
        ...BaseTool.getInputSchema().properties
      },
      required: ['projectId', 'entryId']
    };
  }

  getDefaultFields() {
    return ['id', 'status', 'visible_to_clients', 'title', 'inherits_status', 
            'type', 'url', 'app_url', 'bookmark_url', 'position', 
            'parent', 'bucket', 'creator', 'created_at', 'updated_at',
            'summary', 'description', 'all_day', 'starts_at', 'ends_at',
            'participants', 'comments_count'];
  }

  async execute(args, basecampRequest) {
    if (!args?.projectId || !args?.entryId) {
      throw new Error('projectId and entryId are required');
    }
    
    const entry = await basecampRequest(`/buckets/${args.projectId}/schedule_entries/${args.entryId}.json`);
    return { entry: this.formatResponse(entry, args) };
  }
}