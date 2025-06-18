export const tool = {
  name: 'createVault',
  description: 'Creates a new vault/folder under a parent vault',
  inputSchema: {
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
  },
  handler: async (args, basecampRequest) => {
    const { projectId, parentVaultId, title } = args;
    
    const requestBody = { title };
    
    const response = await basecampRequest(`/buckets/${projectId}/vaults/${parentVaultId}/vaults.json`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });
    
    return { vault: response };
  }
};