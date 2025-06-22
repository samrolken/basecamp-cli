import { BaseTool } from '../BaseTool.js';

export default class UpdateMessageTool extends BaseTool {
  static metadata = {
    name: 'updateMessage',
    description: 'Updates an existing message'
  };

  static getInputSchema() {
    return {
      type: 'object',
      properties: {
        projectId: {
          type: 'string',
          description: 'ID of the project (bucket)'
        },
        messageId: {
          type: 'string',
          description: 'ID of the message to update'
        },
        subject: {
          type: 'string',
          description: 'New subject/title of the message (optional)'
        },
        content: {
          type: 'string',
          description: 'New content/body of the message (optional, supports HTML)'
        },
        categoryId: {
          type: 'string',
          description: 'New message type/category ID (optional)'
        },
        verbose: {
          type: 'boolean',
          description: 'Return full API response with all fields (default: false)',
          default: false
        },
        fields: {
          type: 'string',
          description: 'Comma-separated list of fields to return (e.g., "id,name,status")'
        }
      },
      required: ['projectId', 'messageId']
    };
  }

  getDefaultFields() {
    return [
      'id',
      'status',
      'subject',
      'content',
      'category',
      'created_at',
      'updated_at',
      'creator',
      'parent',
      'url',
      'comments_count',
      'pinned'
    ];
  }

  async execute(args, basecampRequest) {
    const { projectId, messageId, subject, content, categoryId } = args;
    
    const requestBody = {};
    
    if (subject) {
      requestBody.subject = subject;
    }
    
    if (content) {
      requestBody.content = content;
    }
    
    if (categoryId) {
      requestBody.category_id = categoryId;
    }
    
    const response = await basecampRequest(`/buckets/${projectId}/messages/${messageId}.json`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });
    
    return { message: this.formatResponse(response, args) };
  }
}