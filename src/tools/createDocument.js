export const tool = {
  name: 'createDocument',
  description: 'Creates a new document in a vault',
  inputSchema: {
    type: 'object',
    properties: {
      projectId: {
        type: 'string',
        description: 'ID of the project (bucket)'
      },
      vaultId: {
        type: 'string',
        description: 'ID of the vault to create the document in'
      },
      title: {
        type: 'string',
        description: 'Title of the document (required)'
      },
      content: {
        type: 'string',
        description: 'Content of the document (required, supports HTML)'
      },
      status: {
        type: 'string',
        enum: ['active'],
        description: 'Set to "active" to publish immediately. Omit this parameter to create a draft (only visible to creator)'
      }
    },
    required: ['projectId', 'vaultId', 'title', 'content']
  },
  handler: async (args, basecampRequest) => {
    const { projectId, vaultId, title, content, status } = args;
    
    // Build request body - only include status if explicitly provided
    const requestBody = { title, content };
    if (status !== undefined) {
      requestBody.status = status;
    }
    
    const response = await basecampRequest(`/buckets/${projectId}/vaults/${vaultId}/documents.json`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });
    
    return { document: response };
  }
};