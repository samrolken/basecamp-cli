export const tool = {
  name: 'getSubscriptions',
  description: 'Get notification subscription status for a specific recording/resource',
  inputSchema: {
    type: 'object',
    properties: {
      projectId: {
        type: 'string',
        description: 'The ID of the project'
      },
      recordingId: {
        type: 'string',
        description: 'The ID of the recording/resource to check subscription for'
      }
    },
    required: ['projectId', 'recordingId']
  },
  handler: async (args, basecampRequest) => {
    if (!args?.projectId || !args?.recordingId) {
      throw new Error('projectId and recordingId are required');
    }
    
    const subscription = await basecampRequest(
      `/buckets/${args.projectId}/recordings/${args.recordingId}/subscription.json`
    );
    
    return { subscription };
  }
};