import { BaseTool } from '../BaseTool.js';

export default class GetMessagesTool extends BaseTool {
  static metadata = {
    name: 'getMessages',
    description: 'Gets messages from a message board. Returns simplified data by default.'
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
        messageBoardId: {
          type: 'string',
          description: 'ID of the message board'
        },
        page: {
          type: 'number',
          description: 'Page number for pagination (optional, default: 1)'
        }
      },
      required: ['projectId', 'messageBoardId']
    };
  }

  getDefaultFields() {
    return [
      'id',
      'subject',
      'content',
      'created_at',
      'creator'
    ];
  }

  async execute(args, basecampRequest) {
    const { projectId, messageBoardId, page } = args;
    
    let url = `buckets/${projectId}/message_boards/${messageBoardId}/messages.json`;
    if (page) {
      url += `?page=${page}`;
    }
    
    const messages = await basecampRequest(url);
    
    return { messages: this.formatResponse(messages, args) };
  }
}