import { BaseTool } from '../BaseTool.js';

export default class GetDocumentsTool extends BaseTool {
  static metadata = {
    name: 'getDocuments',
    description: 'Gets paginated list of documents from a vault'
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
        vaultId: {
          type: 'string',
          description: 'ID of the vault to list documents from'
        },
        page: {
          type: 'number',
          description: 'Page number for pagination (optional, default: 1)'
        }
      },
      required: ['projectId', 'vaultId']
    };
  }

  getDefaultFields() {
    return [
      'id',
      'title',
      'content',
      'created_at',
      'updated_at',
      'creator'
    ];
  }

  async execute(args, basecampRequest) {
    const { projectId, vaultId, page } = args;
    
    let url = `buckets/${projectId}/vaults/${vaultId}/documents.json`;
    if (page) {
      url += `?page=${page}`;
    }
    
    const response = await basecampRequest(url);
    
    return { documents: this.formatResponse(response, args) };
  }
}