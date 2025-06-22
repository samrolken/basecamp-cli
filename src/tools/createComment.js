import { BaseTool } from '../BaseTool.js';

export default class CreateCommentTool extends BaseTool {
  static metadata = {
    name: 'createComment',
    description: 'Creates a new comment on any recording (message, document, todo, etc.)'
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