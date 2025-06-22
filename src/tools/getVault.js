import { BaseTool } from '../BaseTool.js';

export default class GetVaultTool extends BaseTool {
  static metadata = {
    name: 'getVault',
    description: 'Gets details of a specific vault/folder'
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
          description: 'ID of the vault to retrieve'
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
    const { projectId, vaultId } = args;
    
    const vault = await basecampRequest(`buckets/${projectId}/vaults/${vaultId}.json`);
    return { vault: this.formatResponse(vault, args) };
  }
}