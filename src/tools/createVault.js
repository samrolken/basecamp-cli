import { BaseTool } from '../BaseTool.js';

export default class CreateVaultTool extends BaseTool {
  static metadata = {
    name: 'createVault',
    description: 'Creates a new vault/folder under a parent vault'
  };

  static getInputSchema() {
    // Don't include base schema properties for create operations
    return {
      type: 'object',
      properties: {
        projectId: {
          type: 'string',
          description: 'ID of the project (bucket)'
        },
        parentVaultId: {
          type: 'string',
          description: 'ID of the parent vault to create the new vault under'
        },
        title: {
          type: 'string',
          description: 'Name/title of the new vault (required)'
        }
      },
      required: ['projectId', 'parentVaultId', 'title']
    };
  }

  getDefaultFields() {
    // For create operations, we typically want to return the full created object
    return [];
  }

  async execute(args, basecampRequest) {
    const { projectId, parentVaultId, title } = args;
    
    const requestBody = { title };
    
    const response = await basecampRequest(`/buckets/${projectId}/vaults/${parentVaultId}/vaults.json`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });
    
    // For create operations, apply standard formatting but typically return more fields
    return { vault: this.formatResponse(response, args) };
  }
}