import { BaseTool } from '../BaseTool.js';

export default class GetMessagesTool extends BaseTool {
  static metadata = {
    name: 'getMessages',
    description: 'Retrieves messages (announcements, discussions, updates) from a project\'s message board. Use this to read team communications, project updates, and announcements. Messages are returned in chronological order with creator info and content.'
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