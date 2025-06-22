import { BaseTool } from '../BaseTool.js';

export default class UpdateCommentTool extends BaseTool {
  static metadata = {
    name: 'updateComment',
    description: 'Updates an existing comment'
  };

  static getInputSchema() {
    return {
      type: 'object',
      properties: {
        projectId: {
          type: 'string',
          description: 'ID of the project (bucket)'
        },
        commentId: {
          type: 'string',
          description: 'ID of the comment to update'
        },
        content: {
          type: 'string',
          description: 'New content of the comment (required, supports HTML)'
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
      required: ['projectId', 'commentId', 'content']
    };
  }

  getDefaultFields() {
    return [
      'id',
      'status',
      'content',
      'created_at',
      'updated_at',
      'creator',
      'parent',
      'url'
    ];
  }

  async execute(args, basecampRequest) {
    const { projectId, commentId, content } = args;
    
    const requestBody = { content };
    
    const response = await basecampRequest(`/buckets/${projectId}/comments/${commentId}.json`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });
    
    return { comment: this.formatResponse(response, args) };
  }
}