export const tool = {
  name: 'updateMessage',
  description: 'Updates an existing message',
  inputSchema: {
    type: 'object',
    properties: {
      projectId: {
        type: 'string',
        description: 'ID of the project (bucket)'
      },
      messageId: {
        type: 'string',
        description: 'ID of the message to update'
      },
      subject: {
        type: 'string',
        description: 'New subject/title of the message (optional)'
      },
      content: {
        type: 'string',
        description: 'New content/body of the message (optional, supports HTML)'
      },
      categoryId: {
        type: 'string',
        description: 'New message type/category ID (optional)'
      }
    },
    required: ['projectId', 'messageId']
  },
  handler: async (args, basecampRequest) => {
    const { projectId, messageId, subject, content, categoryId } = args;
    
    const requestBody = {};
    
    if (subject) {
      requestBody.subject = subject;
    }
    
    if (content) {
      requestBody.content = content;
    }
    
    if (categoryId) {
      requestBody.category_id = categoryId;
    }
    
    const response = await basecampRequest(`/buckets/${projectId}/messages/${messageId}.json`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });
    
    return { message: response };
  }
};