export const tool = {
  name: 'getScheduleEntries',
  description: 'List calendar events/entries',
  inputSchema: {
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
      page: {
        type: 'number',
        description: 'Page number for pagination (default: 1)'
      },
      status: {
        type: 'string',
        enum: ['active', 'archived', 'trashed'],
        description: 'Filter by status: archived, trashed, or active (default)'
      }
    },
    required: ['projectId', 'scheduleId']
  },
  handler: async (args, basecampRequest) => {
    if (!args?.projectId || !args?.scheduleId) {
      throw new Error('projectId and scheduleId are required');
    }
    
    let url = `/buckets/${args.projectId}/schedules/${args.scheduleId}/entries.json`;
    const params = [];
    
    if (args.page) {
      params.push(`page=${args.page}`);
    }
    
    if (args.status) {
      params.push(`status=${args.status}`);
    }
    
    if (params.length > 0) {
      url += `?${params.join('&')}`;
    }
    
    const entries = await basecampRequest(url);
    return { entries };
  }
};