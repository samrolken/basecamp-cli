import { BaseTool } from '../BaseTool.js';

export default class GetMessageBoardTool extends BaseTool {
  static metadata = {
    name: 'getMessageBoard',
    description: 'Gets the message board for a specific project'
  };

  static getInputSchema() {
    return {
      type: 'object',
      properties: {
        projectId: {
          type: 'string',
          description: 'ID of the project (bucket)'
        },
        messageBoardId: {
          type: 'string',
          description: 'ID of the message board'
        },
        ...BaseTool.getInputSchema().properties
      },
      required: ['projectId', 'messageBoardId']
    };
  }

  getDefaultFields() {
    return ['id', 'status', 'visible_to_clients', 'title', 'inherits_status', 
            'type', 'url', 'app_url', 'bookmark_url', 'position', 
            'bucket', 'creator', 'created_at', 'updated_at', 'messages_count', 
            'messages_url'];
  }

  async execute(args, basecampRequest) {
    const { projectId, messageBoardId } = args;
    
    const response = await basecampRequest(`buckets/${projectId}/message_boards/${messageBoardId}.json`);
    
    return { messageBoard: this.formatResponse(response, args) };
  }
}