export const tool = {
  name: 'getDocuments',
  description: 'Gets paginated list of documents from a vault',
  inputSchema: {
    type: 'object',
    properties: {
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
  },
  handler: async (args, basecampRequest) => {
    const { projectId, vaultId, page } = args;
    
    let url = `buckets/${projectId}/vaults/${vaultId}/documents.json`;
    if (page) {
      url += `?page=${page}`;
    }
    
    const response = await basecampRequest(url);
    
    return { documents: response };
  }
};