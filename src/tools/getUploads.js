export const tool = {
  name: 'getUploads',
  description: 'Get paginated list of uploads from a vault',
  inputSchema: {
    type: 'object',
    properties: {
      projectId: {
        type: 'string',
        description: 'The ID of the project'
      },
      vaultId: {
        type: 'string',
        description: 'The ID of the vault'
      },
      page: {
        type: 'number',
        description: 'Page number for pagination (default: 1)'
      }
    },
    required: ['projectId', 'vaultId']
  },
  handler: async (args, basecampRequest) => {
    if (!args?.projectId || !args?.vaultId) {
      throw new Error('projectId and vaultId are required');
    }
    
    let url = `/buckets/${args.projectId}/vaults/${args.vaultId}/uploads.json`;
    
    // Add pagination parameter if provided
    if (args.page) {
      url += `?page=${args.page}`;
    }
    
    const uploads = await basecampRequest(url);
    return { uploads };
  }
};