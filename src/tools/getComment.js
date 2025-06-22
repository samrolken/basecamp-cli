import { BaseTool } from '../BaseTool.js';

export default class GetCommentTool extends BaseTool {
  static metadata = {
    name: 'getComment',
    description: 'Gets a specific comment by ID'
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
        commentId: {
          type: 'string',
          description: 'ID of the specific comment'
        }
      },
      required: ['projectId', 'commentId']
    };
  }

  getDefaultFields() {
    return [
      'id',
      'content',
      'created_at',
      'updated_at',
      'creator',
      'parent'
    ];
  }

  async execute(args, basecampRequest) {
    const { projectId, commentId } = args;
    
    const comment = await basecampRequest(`buckets/${projectId}/comments/${commentId}.json`);
    
    return { comment: this.formatResponse(comment, args) };
  }
}