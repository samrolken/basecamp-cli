import { BaseTool } from '../BaseTool.js';

export default class TrashCommentTool extends BaseTool {
  static metadata = {
    name: 'trashComment',
    description: 'Moves a comment to trash (soft delete)'
  };

  static getInputSchema() {
    return {
      type: 'object',
      properties: {
        projectId: {
          type: 'string',
          description: 'The ID of the project'
        },
        commentId: {
          type: 'string',
          description: 'The ID of the comment to trash'
        }
      },
      required: ['projectId', 'commentId']
    };
  }

  getDefaultFields() {
    return ['success', 'message'];
  }

  async execute(args, basecampRequest) {
    const { projectId, commentId } = args;
    
    const response = await basecampRequest(`/buckets/${projectId}/recordings/${commentId}/status/trashed.json`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    return { success: true, message: 'Comment moved to trash successfully' };
  }
}