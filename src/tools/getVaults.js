import { BaseTool } from '../BaseTool.js';

export default class GetVaultsTool extends BaseTool {
  static metadata = {
    name: 'getVaults',
    description: 'Gets paginated list of vaults/folders from a parent vault'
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
          description: 'ID of the parent vault to list subfolders from'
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
      'type',
      'created_at',
      'updated_at',
      'documents_count',
      'uploads_count',
      'vaults_count'
    ];
  }

  async execute(args, basecampRequest) {
    const { projectId, vaultId, page } = args;
    
    let url = `buckets/${projectId}/vaults/${vaultId}/vaults.json`;
    if (page) {
      url += `?page=${page}`;
    }
    
    const vaults = await basecampRequest(url);
    return { vaults: this.formatResponse(vaults, args) };
  }
}