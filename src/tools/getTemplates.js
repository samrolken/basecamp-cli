import { BaseTool } from '../BaseTool.js';

export default class GetTemplatesTool extends BaseTool {
  static metadata = {
    name: 'getTemplates',
    description: 'Get available project templates that can be used to create new projects'
  };

  static getInputSchema() {
    return {
      type: 'object',
      properties: {
        status: {
          type: 'string',
          description: 'Filter by template status',
          enum: ['active', 'archived', 'trashed']
        },
        ...BaseTool.getInputSchema().properties
      },
      required: []
    };
  }

  getDefaultFields() {
    return ['id', 'status', 'created_at', 'updated_at', 'name', 'description',
            'url', 'app_url'];
  }

  async execute(args, basecampRequest) {
    let url = '/templates.json';
    const queryParams = new URLSearchParams();
    
    // Add optional query parameters
    if (args?.status) queryParams.append('status', args.status);
    
    // Append query parameters if any exist
    const queryString = queryParams.toString();
    if (queryString) {
      url += `?${queryString}`;
    }
    
    const templates = await basecampRequest(url);
    return { templates: templates.map(template => this.formatResponse(template, args)) };
  }
}