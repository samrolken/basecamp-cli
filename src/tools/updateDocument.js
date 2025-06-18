export const tool = {
  name: 'updateDocument',
  description: 'Updates an existing document',
  inputSchema: {
    type: 'object',
    properties: {
      projectId: {
        type: 'string',
        description: 'ID of the project (bucket)'
      },
      documentId: {
        type: 'string',
        description: 'ID of the document to update'
      },
      title: {
        type: 'string',
        description: 'New title of the document (optional)'
      },
      content: {
        type: 'string',
        description: 'New content of the document (optional, supports HTML)'
      }
    },
    required: ['projectId', 'documentId']
  },
  handler: async (args, basecampRequest) => {
    const { projectId, documentId, title, content } = args;
    
    const requestBody = {};
    
    if (title) {
      requestBody.title = title;
    }
    
    if (content) {
      requestBody.content = content;
    }
    
    const response = await basecampRequest(`/buckets/${projectId}/documents/${documentId}.json`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });
    
    return { document: response };
  }
};