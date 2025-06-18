export const tool = {
  name: 'getVault',
  description: 'Gets details of a specific vault/folder',
  inputSchema: {
    type: 'object',
    properties: {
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
  },
  handler: async (args, basecampRequest) => {
    const { projectId, vaultId } = args;
    
    const response = await basecampRequest(`buckets/${projectId}/vaults/${vaultId}.json`);
    
    return { vault: response };
  }
};