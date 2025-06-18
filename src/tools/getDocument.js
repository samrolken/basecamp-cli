export const tool = {
  name: 'getDocument',
  description: 'Gets a specific document by ID',
  inputSchema: {
    type: 'object',
    properties: {
      projectId: {
        type: 'string',
        description: 'ID of the project (bucket)'
      },
      documentId: {
        type: 'string',
        description: 'ID of the specific document'
      }
    },
    required: ['projectId', 'documentId']
  },
  handler: async (args, basecampRequest) => {
    const { projectId, documentId } = args;
    
    const response = await basecampRequest(`buckets/${projectId}/documents/${documentId}.json`);
    
    return { document: response };
  }
};