import { BaseTool } from '../BaseTool.js';

export default class GetScheduleTool extends BaseTool {
  static metadata = {
    name: 'getSchedule',
    description: 'Get project schedule/calendar details'
  };

  static getInputSchema() {
    return {
      type: 'object',
      properties: {
        projectId: {
          type: 'string',
          description: 'The ID of the project'
        },
        scheduleId: {
          type: 'string',
          description: 'The ID of the schedule'
        },
        ...BaseTool.getInputSchema().properties
      },
      required: ['projectId', 'scheduleId']
    };
  }

  getDefaultFields() {
    return ['id', 'status', 'visible_to_clients', 'title', 'inherits_status', 
            'type', 'url', 'app_url', 'bookmark_url', 'position', 
            'bucket', 'creator', 'created_at', 'updated_at', 
            'entries_count', 'entries_url', 'include_due_assignments'];
  }

  async execute(args, basecampRequest) {
    if (!args?.projectId || !args?.scheduleId) {
      throw new Error('projectId and scheduleId are required');
    }
    
    const schedule = await basecampRequest(`/buckets/${args.projectId}/schedules/${args.scheduleId}.json`);
    return { schedule: this.formatResponse(schedule, args) };
  }
}