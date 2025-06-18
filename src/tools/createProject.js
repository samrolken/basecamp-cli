export const tool = {
  name: 'createProject',
  description: 'Creates a new project in Basecamp',
  inputSchema: {
    type: 'object',
    properties: {
      name: {
        type: 'string',
        description: 'Name of the project (required)'
      },
      description: {
        type: 'string', 
        description: 'Description of the project (optional)'
      }
    },
    required: ['name']
  },
  handler: async (args, basecampRequest) => {
    const { name, description } = args;
    
    const requestBody = { name };
    if (description) {
      requestBody.description = description;
    }
    
    const response = await basecampRequest(`/projects.json`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });
    
    return { project: response };
  }
};