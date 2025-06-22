import { BaseTool } from '../BaseTool.js';

export default class GetUploadsTool extends BaseTool {
  static metadata = {
    name: 'getUploads',
    description: 'Get paginated list of uploads from a vault'
  };

  static getInputSchema() {
    const baseSchema = super.getInputSchema();
    return {
      ...baseSchema,
      properties: {
        ...baseSchema.properties,
        projectId: {
          type: 'string',
          description: 'The ID of the project'
        },
        vaultId: {
          type: 'string',
          description: 'The ID of the vault'
        },
        page: {
          type: 'number',
          description: 'Page number for pagination (default: 1)'
        }
      },
      required: ['projectId', 'vaultId']
    };
  }

  getDefaultFields() {
    return [
      'id',
      'title',
      'description',
      'filename',
      'file_size',
      'content_type',
      'created_at',
      'creator'
    ];
  }

  async execute(args, basecampRequest) {
    if (!args?.projectId || !args?.vaultId) {
      throw new Error('projectId and vaultId are required');
    }
    
    let url = `/buckets/${args.projectId}/vaults/${args.vaultId}/uploads.json`;
    if (args.page) {
      url += `?page=${args.page}`;
    }
    
    const uploads = await basecampRequest(url);
    
    return { uploads: this.formatResponse(uploads, args) };
  }
}