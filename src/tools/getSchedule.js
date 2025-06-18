export const tool = {
  name: 'getSchedule',
  description: 'Get project schedule/calendar details',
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
      }
    },
    required: ['projectId', 'scheduleId']
  },
  handler: async (args, basecampRequest) => {
    if (!args?.projectId || !args?.scheduleId) {
      throw new Error('projectId and scheduleId are required');
    }
    
    const schedule = await basecampRequest(`/buckets/${args.projectId}/schedules/${args.scheduleId}.json`);
    return { schedule };
  }
};