export const tool = {
  name: 'getEvents',
  description: 'Get events for a specific recording (message, document, todo, etc.)',
  inputSchema: {
    type: 'object',
    properties: {
      projectId: {
        type: 'string',
        description: 'The ID of the project'
      },
      recordingId: {
        type: 'string',
        description: 'The ID of the recording to get events for'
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
      },
      page: {
        type: 'number',
        description: 'Page number for pagination (default: 1)'
      }
    },
    required: ['projectId', 'recordingId']
  },
  handler: async (args, basecampRequest) => {
    if (!args?.projectId || !args?.recordingId) {
      throw new Error('projectId and recordingId are required');
    }
    
    let url = `/buckets/${args.projectId}/recordings/${args.recordingId}/events.json`;
    const queryParams = new URLSearchParams();
    
    // Add query parameters for activity filtering
    if (args.since) queryParams.append('since', args.since);
    if (args.until) queryParams.append('until', args.until);
    if (args.type) queryParams.append('type', args.type);
    if (args.creator) queryParams.append('creator', args.creator);
    if (args.page) queryParams.append('page', args.page.toString());
    
    // Append query parameters if any exist
    const queryString = queryParams.toString();
    if (queryString) {
      url += `?${queryString}`;
    }
    
    const events = await basecampRequest(url);
    
    // Return with metadata about the filtering applied
    return { 
      events,
      filters: {
        projectId: args.projectId,
        recordingId: args.recordingId,
        since: args.since,
        until: args.until,
        type: args.type,
        creator: args.creator,
        page: args.page || 1
      }
    };
  }
};