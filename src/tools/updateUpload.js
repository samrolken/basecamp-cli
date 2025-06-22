import { BaseTool } from '../BaseTool.js';

export default class UpdateUploadTool extends BaseTool {
  static metadata = {
    name: 'updateUpload',
    description: 'Update upload description/name'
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
        description: {
          type: 'string',
          description: 'Optional HTML description of the upload'
        },
        baseName: {
          type: 'string',
          description: 'Optional new file name for the upload (without extension)'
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
      required: ['projectId', 'uploadId']
    };
  }

  getDefaultFields() {
    return [
      'id',
      'status',
      'filename',
      'byte_size',
      'content_type',
      'description',
      'base_name',
      'created_at',
      'updated_at',
      'creator',
      'parent',
      'url',
      'download_url'
    ];
  }

  async execute(args, basecampRequest) {
    if (!args?.projectId || !args?.uploadId) {
      throw new Error('projectId and uploadId are required');
    }
    
    const body = {};
    
    // Add optional parameters if provided
    if (args.description !== undefined) body.description = args.description;
    if (args.baseName !== undefined) body.base_name = args.baseName;
    
    // At least one field must be provided for update
    if (Object.keys(body).length === 0) {
      throw new Error('At least one field (description or baseName) must be provided for update');
    }
    
    const upload = await basecampRequest(
      `/buckets/${args.projectId}/uploads/${args.uploadId}.json`,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      }
    );
    
    return { upload: this.formatResponse(upload, args) };
  }
}