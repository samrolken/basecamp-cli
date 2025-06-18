export const tool = {
  name: 'updateUpload',
  description: 'Update upload description/name',
  inputSchema: {
    type: 'object',
    properties: {
      projectId: {
        type: 'string',
        description: 'The ID of the project'
      },
      uploadId: {
        type: 'string',
        description: 'The ID of the upload'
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
    required: ['projectId', 'uploadId']
  },
  handler: async (args, basecampRequest) => {
    if (!args?.projectId || !args?.uploadId) {
      throw new Error('projectId and uploadId are required');
    }
    
    const body = {};
    
    // Add optional parameters if provided
    if (args.description !== undefined) body.description = args.description;
    if (args.baseName !== undefined) body.base_name = args.baseName;
    
    // At least one field must be provided for update
    if (Object.keys(body).length === 0) {
      throw new Error('At least one field (description or baseName) must be provided for update');
    }
    
    const upload = await basecampRequest(
      `/buckets/${args.projectId}/uploads/${args.uploadId}.json`,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      }
    );
    
    return { upload };
  }
};