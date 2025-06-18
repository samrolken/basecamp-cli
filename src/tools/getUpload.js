export const tool = {
  name: 'getUpload',
  description: 'Get a specific upload by ID',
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
      }
    },
    required: ['projectId', 'uploadId']
  },
  handler: async (args, basecampRequest) => {
    if (!args?.projectId || !args?.uploadId) {
      throw new Error('projectId and uploadId are required');
    }
    
    const upload = await basecampRequest(`/buckets/${args.projectId}/uploads/${args.uploadId}.json`);
    return { upload };
  }
};