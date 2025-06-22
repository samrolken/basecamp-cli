import { BaseTool } from '../BaseTool.js';

export default class CreateScheduleEntryTool extends BaseTool {
  static metadata = {
    name: 'createScheduleEntry',
    description: 'Create new calendar events'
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
        scheduleId: {
          type: 'string',
          description: 'The ID of the schedule'
        },
        summary: {
          type: 'string',
          description: 'What this schedule entry is about'
        },
        startsAt: {
          type: 'string',
          description: 'Date-time (ISO 8601) for when this schedule entry begins'
        },
        endsAt: {
          type: 'string',
          description: 'Date-time (ISO 8601) for when this schedule entry ends'
        },
        description: {
          type: 'string',
          description: 'Optional HTML description containing more information about the schedule entry'
        },
        participantIds: {
          type: 'array',
          items: { type: 'string' },
          description: 'Array of people IDs that will participate in this entry'
        },
        allDay: {
          type: 'boolean',
          description: 'When set to true, the schedule entry will not have a specific start or end time'
        },
        notify: {
          type: 'boolean',
          description: 'When set to true, will notify the participants about the entry'
        }
      },
      required: ['projectId', 'scheduleId', 'summary', 'startsAt', 'endsAt']
    };
  }

  getDefaultFields() {
    // For create operations, we typically want to return the full created object
    return [];
  }

  async execute(args, basecampRequest) {
    if (!args?.projectId || !args?.scheduleId || !args?.summary || !args?.startsAt || !args?.endsAt) {
      throw new Error('projectId, scheduleId, summary, startsAt, and endsAt are required');
    }
    
    const body = {
      summary: args.summary,
      starts_at: args.startsAt,
      ends_at: args.endsAt
    };
    
    // Add optional parameters if provided
    if (args.description) body.description = args.description;
    if (args.participantIds?.length > 0) body.participant_ids = args.participantIds;
    if (args.allDay !== undefined) body.all_day = args.allDay;
    if (args.notify !== undefined) body.notify = args.notify;
    
    const entry = await basecampRequest(
      `/buckets/${args.projectId}/schedules/${args.scheduleId}/entries.json`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      }
    );
    
    // For create operations, apply standard formatting but typically return more fields
    return { entry };
  }
}