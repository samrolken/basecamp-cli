import { BaseTool } from '../BaseTool.js';

export default class UpdateScheduleTool extends BaseTool {
  static metadata = {
    name: 'updateSchedule',
    description: 'Configure schedule settings'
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
        includeDueAssignments: {
          type: 'boolean',
          description: 'Whether the schedule should include due dates from to-dos, cards and steps'
        },
        verbose: {
          type: 'boolean',
          description: 'Return full API response with all fields (default: false)',
          default: false
        },
        fields: {
          type: 'string',
          description: 'Comma-separated list of fields to return (e.g., "id,name,status")'
        }
      },
      required: ['projectId', 'scheduleId', 'includeDueAssignments']
    };
  }

  getDefaultFields() {
    return [
      'id',
      'status',
      'name',
      'description',
      'include_due_assignments',
      'created_at',
      'updated_at',
      'creator',
      'parent',
      'url'
    ];
  }

  async execute(args, basecampRequest) {
    if (!args?.projectId || !args?.scheduleId || args?.includeDueAssignments === undefined) {
      throw new Error('projectId, scheduleId, and includeDueAssignments are required');
    }
    
    const body = {
      include_due_assignments: args.includeDueAssignments
    };
    
    const schedule = await basecampRequest(
      `/buckets/${args.projectId}/schedules/${args.scheduleId}.json`,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      }
    );
    
    return { schedule: this.formatResponse(schedule, args) };
  }
}