import { BaseTool } from '../BaseTool.js';

export default class UpdateVaultTool extends BaseTool {
  static metadata = {
    name: 'updateVault',
    description: 'Updates the title/name of a vault/folder'
  };

  static getInputSchema() {
    return {
      type: 'object',
      properties: {
        projectId: {
          type: 'string',
          description: 'ID of the project (bucket)'
        },
        vaultId: {
          type: 'string',
          description: 'ID of the vault to update'
        },
        title: {
          type: 'string',
          description: 'New name/title for the vault (required)'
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
      required: ['projectId', 'vaultId', 'title']
    };
  }

  getDefaultFields() {
    return [
      'id',
      'status',
      'title',
      'created_at',
      'updated_at',
      'creator',
      'parent',
      'url',
      'position',
      'documents_count',
      'uploads_count',
      'vaults_count'
    ];
  }

  async execute(args, basecampRequest) {
    const { projectId, vaultId, title } = args;
    
    const requestBody = { title };
    
    const response = await basecampRequest(`/buckets/${projectId}/vaults/${vaultId}.json`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });
    
    return { vault: this.formatResponse(response, args) };
  }
}