export const tool = {
  name: 'trashDocument',
  description: 'Moves a document to trash (soft delete)',
  inputSchema: {
    type: 'object',
    properties: {
      projectId: {
        type: 'string',
        description: 'The ID of the project'
      },
      documentId: {
        type: 'string',
        description: 'The ID of the document to trash'
      }
    },
    required: ['projectId', 'documentId']
  },
  handler: async (args, basecampRequest) => {
    const { projectId, documentId } = args;
    
    const response = await basecampRequest(`/buckets/${projectId}/recordings/${documentId}/status/trashed.json`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    return { success: true, message: 'Document moved to trash successfully' };
  }
};