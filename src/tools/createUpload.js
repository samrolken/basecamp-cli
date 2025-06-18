export const tool = {
  name: 'createUpload',
  description: 'Create a new upload in a vault',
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
      attachableSgid: {
        type: 'string',
        description: 'The attachable SGID for an uploaded attachment'
      },
      description: {
        type: 'string',
        description: 'Optional HTML description of the upload'
      },
      baseName: {
        type: 'string',
        description: 'Optional new file name for the upload (without extension)'
      }
    },
    required: ['projectId', 'vaultId', 'attachableSgid']
  },
  handler: async (args, basecampRequest) => {
    if (!args?.projectId || !args?.vaultId || !args?.attachableSgid) {
      throw new Error('projectId, vaultId, and attachableSgid are required');
    }
    
    const body = {
      attachable_sgid: args.attachableSgid
    };
    
    // Add optional parameters if provided
    if (args.description) body.description = args.description;
    if (args.baseName) body.base_name = args.baseName;
    
    const upload = await basecampRequest(
      `/buckets/${args.projectId}/vaults/${args.vaultId}/uploads.json`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      }
    );
    
    return { upload };
  }
};