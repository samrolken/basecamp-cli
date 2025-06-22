import { BaseTool } from '../BaseTool.js';

export default class GetCommentsTool extends BaseTool {
  static metadata = {
    name: 'getComments',
    description: 'Gets paginated list of comments from any recording (message, document, todo, etc.)'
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
        recordingId: {
          type: 'string',
          description: 'ID of the recording (message, document, todo, etc.) to get comments from'
        },
        page: {
          type: 'number',
          description: 'Page number for pagination (optional, default: 1)'
        }
      },
      required: ['projectId', 'recordingId']
    };
  }

  getDefaultFields() {
    return [
      'id',
      'content',
      'created_at',
      'creator'
    ];
  }

  async execute(args, basecampRequest) {
    const { projectId, recordingId, page } = args;
    
    let url = `buckets/${projectId}/recordings/${recordingId}/comments.json`;
    if (page) {
      url += `?page=${page}`;
    }
    
    const comments = await basecampRequest(url);
    
    return { comments: this.formatResponse(comments, args) };
  }
}