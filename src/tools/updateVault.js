export const tool = {
  name: 'updateVault',
  description: 'Updates the title/name of a vault/folder',
  inputSchema: {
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
      }
    },
    required: ['projectId', 'vaultId', 'title']
  },
  handler: async (args, basecampRequest) => {
    const { projectId, vaultId, title } = args;
    
    const requestBody = { title };
    
    const response = await basecampRequest(`/buckets/${projectId}/vaults/${vaultId}.json`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });
    
    return { vault: response };
  }
};