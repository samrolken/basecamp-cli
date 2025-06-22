import { BaseTool } from '../BaseTool.js';

export default class GetUploadTool extends BaseTool {
  static metadata = {
    name: 'getUpload',
    description: 'Get a specific upload by ID'
  };

  static getInputSchema() {
    return {
      type: 'object',
      properties: {
        projectId: {
          type: 'string',
          description: 'The ID of the project'
        },
        uploadId: {
          type: 'string',
          description: 'The ID of the upload'
        },
        ...BaseTool.getInputSchema().properties
      },
      required: ['projectId', 'uploadId']
    };
  }

  getDefaultFields() {
    return ['id', 'status', 'visible_to_clients', 'title', 'inherits_status', 
            'type', 'url', 'app_url', 'bookmark_url', 'position', 
            'parent', 'bucket', 'creator', 'created_at', 'updated_at',
            'description', 'comments_count', 'content_type', 'byte_size',
            'filename', 'download_url'];
  }

  async execute(args, basecampRequest) {
    if (!args?.projectId || !args?.uploadId) {
      throw new Error('projectId and uploadId are required');
    }
    
    const upload = await basecampRequest(`/buckets/${args.projectId}/uploads/${args.uploadId}.json`);
    return { upload: this.formatResponse(upload, args) };
  }
}