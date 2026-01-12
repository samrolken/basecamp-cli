import { BaseTool } from '../BaseTool.js';

export default class CreateCommentTool extends BaseTool {
  static metadata = {
    name: 'createComment',
    description: 'Creates a new comment on any Basecamp recording (messages, documents, todos, schedule entries, etc.), enabling threaded discussions and feedback. Use this to provide feedback, ask questions, share updates, or continue conversations on specific items. Supports HTML formatting for rich comments with links, formatting, and embedded content. Comments create a conversation thread that keeps discussions organized and contextual. Essential for collaborative workflows, code reviews, document feedback, and project communication. Returns the created comment with metadata and threading information.'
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
        recordingId: {
          type: 'string',
          description: 'ID of the recording (message, document, todo, etc.) to comment on'
        },
        content: {
          type: 'string',
          description: 'Content of the comment (required, supports HTML)'
        }
      },
      required: ['projectId', 'recordingId', 'content']
    };
  }

  getDefaultFields() {
    // For create operations, we typically want to return the full created object
    return [];
  }

  async execute(args, basecampRequest) {
    const { projectId, recordingId, content } = args;
    
    const requestBody = { content };
    
    const response = await basecampRequest(`/buckets/${projectId}/recordings/${recordingId}/comments.json`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });
    
    // For create operations, apply standard formatting but typically return more fields
    return { comment: this.formatResponse(response, args) };
  }
}