export const tool = {
  name: 'getVaults',
  description: 'Gets paginated list of vaults/folders from a parent vault',
  inputSchema: {
    type: 'object',
    properties: {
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
  },
  handler: async (args, basecampRequest) => {
    const { projectId, vaultId, page } = args;
    
    let url = `buckets/${projectId}/vaults/${vaultId}/vaults.json`;
    if (page) {
      url += `?page=${page}`;
    }
    
    const response = await basecampRequest(url);
    
    return { vaults: response };
  }
};