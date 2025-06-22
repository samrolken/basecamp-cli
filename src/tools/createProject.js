import { BaseTool } from '../BaseTool.js';

export default class CreateProjectTool extends BaseTool {
  static metadata = {
    name: 'createProject',
    description: 'Creates a new project in Basecamp'
  };

  static getInputSchema() {
    // Don't include base schema properties for create operations
    return {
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
    };
  }

  getDefaultFields() {
    // For create operations, we typically want to return the full created object
    return [];
  }

  async execute(args, basecampRequest) {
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
    
    // For create operations, apply standard formatting but typically return more fields
    return { project: this.formatResponse(response, args) };
  }
}