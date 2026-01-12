import { BaseTool } from '../BaseTool.js';

export default class CreateMessageTool extends BaseTool {
  static metadata = {
    name: 'createMessage',
    description: 'Posts a new message (announcement, update, or discussion topic) to a project\'s message board. Use this for team communications, project updates, or starting discussions. Supports HTML content, categories, and subscriber notifications. Can create drafts or publish immediately.'
  };

  static getInputSchema() {
    // Don't include base schema properties for create operations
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
        subject: {
          type: 'string',
          description: 'Subject/title of the message (required)'
        },
        content: {
          type: 'string',
          description: 'Content/body of the message (optional, supports HTML)'
        },
        categoryId: {
          type: 'string',
          description: 'Message type/category ID (optional)'
        },
        status: {
          type: 'string',
          enum: ['active'],
          description: 'Set to "active" to publish immediately. Omit this parameter to create a draft (only visible to creator)'
        },
        subscriptions: {
          type: 'array',
          items: { type: 'string' },
          description: 'Array of people IDs to notify and subscribe (optional)'
        }
      },
      required: ['projectId', 'messageBoardId', 'subject']
    };
  }

  getDefaultFields() {
    // For create operations, we typically want to return the full created object
    return [];
  }

  async execute(args, basecampRequest) {
    const { projectId, messageBoardId, subject, content, categoryId, status, subscriptions } = args;
    
    const requestBody = { subject };
    
    // Only include status if explicitly provided
    if (status !== undefined) {
      requestBody.status = status;
    }
    
    if (content) {
      requestBody.content = content;
    }
    
    if (categoryId) {
      requestBody.category_id = categoryId;
    }
    
    if (subscriptions) {
      requestBody.subscriptions = subscriptions;
    }
    
    const response = await basecampRequest(`/buckets/${projectId}/message_boards/${messageBoardId}/messages.json`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });
    
    // For create operations, apply standard formatting but typically return more fields
    return { message: this.formatResponse(response, args) };
  }
}