export const tool = {
  name: 'updateSchedule',
  description: 'Configure schedule settings',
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
      includeDueAssignments: {
        type: 'boolean',
        description: 'Whether the schedule should include due dates from to-dos, cards and steps'
      }
    },
    required: ['projectId', 'scheduleId', 'includeDueAssignments']
  },
  handler: async (args, basecampRequest) => {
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
    
    return { schedule };
  }
};