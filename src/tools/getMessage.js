import { BaseTool } from '../BaseTool.js';

export default class GetMessageTool extends BaseTool {
  static metadata = {
    name: 'getMessage',
    description: 'Gets a specific message by ID'
  };

  static getInputSchema() {
    const baseSchema = super.getInputSchema();
    return {
      ...baseSchema,
      properties: {
        ...baseSchema.properties,
        projectId: {
          type: 'string',
          description: 'ID of the project (bucket)'
        },
        messageId: {
          type: 'string',
          description: 'ID of the specific message'
        }
      },
      required: ['projectId', 'messageId']
    };
  }

  getDefaultFields() {
    return [
      'id',
      'subject',
      'content',
      'created_at',
      'updated_at',
      'creator',
      'category'
    ];
  }

  async execute(args, basecampRequest) {
    const { projectId, messageId } = args;
    
    const message = await basecampRequest(`buckets/${projectId}/messages/${messageId}.json`);
    return { message: this.formatResponse(message, args) };
  }
}