import { BaseTool } from '../BaseTool.js';

export default class GetSubscriptionsTool extends BaseTool {
  static metadata = {
    name: 'getSubscriptions',
    description: 'Get notification subscription status for a specific recording/resource'
  };

  static getInputSchema() {
    return {
      type: 'object',
      properties: {
        projectId: {
          type: 'string',
          description: 'The ID of the project'
        },
        recordingId: {
          type: 'string',
          description: 'The ID of the recording/resource to check subscription for'
        },
        ...BaseTool.getInputSchema().properties
      },
      required: ['projectId', 'recordingId']
    };
  }

  getDefaultFields() {
    return ['id', 'subscribed', 'url', 'created_at', 'updated_at'];
  }

  async execute(args, basecampRequest) {
    if (!args?.projectId || !args?.recordingId) {
      throw new Error('projectId and recordingId are required');
    }
    
    const subscription = await basecampRequest(
      `/buckets/${args.projectId}/recordings/${args.recordingId}/subscription.json`
    );
    
    return { subscription: this.formatResponse(subscription, args) };
  }
}