export const tool = {
  name: 'getScheduleEntry',
  description: 'Get individual event details',
  inputSchema: {
    type: 'object',
    properties: {
      projectId: {
        type: 'string',
        description: 'The ID of the project'
      },
      entryId: {
        type: 'string',
        description: 'The ID of the schedule entry'
      }
    },
    required: ['projectId', 'entryId']
  },
  handler: async (args, basecampRequest) => {
    if (!args?.projectId || !args?.entryId) {
      throw new Error('projectId and entryId are required');
    }
    
    const entry = await basecampRequest(`/buckets/${args.projectId}/schedule_entries/${args.entryId}.json`);
    return { entry };
  }
};