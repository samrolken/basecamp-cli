import { BaseTool } from '../BaseTool.js';

export default class GetEventsTool extends BaseTool {
  static metadata = {
    name: 'getEvents',
    description: 'Get events for a specific recording (message, document, todo, etc.)'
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
        recordingId: {
          type: 'string',
          description: 'The ID of the recording to get events for'
        },
        page: {
          type: 'number',
          description: 'Page number for pagination (default: 1)'
        },
        since: {
          type: 'string',
          description: 'ISO 8601 datetime to get events since (e.g., 2024-01-01T00:00:00Z)'
        },
        until: {
          type: 'string',
          description: 'ISO 8601 datetime to get events until (e.g., 2024-12-31T23:59:59Z)'
        },
        type: {
          type: 'string',
          description: 'Filter by specific event/recording type',
          enum: ['Message', 'Document', 'Todo', 'Schedule::Entry', 'Upload', 'Comment', 'Vault', 'CardTable::Card']
        },
        creator: {
          type: 'string',
          description: 'Filter by creator person ID'
        }
      },
      required: ['projectId', 'recordingId']
    };
  }

  getDefaultFields() {
    return [
      'id',
      'action',
      'created_at',
      'creator',
      'details',
      'recording'
    ];
  }

  async execute(args, basecampRequest) {
    if (!args?.projectId || !args?.recordingId) {
      throw new Error('projectId and recordingId are required');
    }
    
    const { projectId, recordingId, page, since, until, type, creator } = args;
    
    let url = `/buckets/${projectId}/recordings/${recordingId}/events.json`;
    const queryParams = new URLSearchParams();
    
    if (since) queryParams.append('since', since);
    if (until) queryParams.append('until', until);
    if (type) queryParams.append('type', type);
    if (creator) queryParams.append('creator', creator);
    if (page) queryParams.append('page', page.toString());
    
    const queryString = queryParams.toString();
    if (queryString) {
      url += `?${queryString}`;
    }
    
    const events = await basecampRequest(url);
    
    // Return events with filter metadata
    const result = {
      events: this.formatResponse(events, args),
      filters: {
        projectId,
        recordingId,
        since,
        until,
        type,
        creator,
        page: page || 1
      }
    };
    
    return result;
  }
}