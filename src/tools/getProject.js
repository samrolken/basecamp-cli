import { BaseTool } from '../BaseTool.js';

export default class GetProjectTool extends BaseTool {
  static metadata = {
    name: 'getProject',
    description: 'Retrieves detailed information about a specific project including its description, status, available tools (message board, todos, campfire, etc.), and team members. Use this to understand what features are available in a project before performing operations.'
  };

  static getInputSchema() {
    const baseSchema = super.getInputSchema();
    return {
      ...baseSchema,
      properties: {
        ...baseSchema.properties,
        projectId: {
          type: 'string',
          description: 'The ID of the project to retrieve'
        },
        includeDock: {
          type: 'boolean',
          description: 'Include project tools/dock items (default: true)',
          default: true
        },
        includeMetrics: {
          type: 'boolean',
          description: 'Include project health metrics (default: false)',
          default: false
        }
      },
      required: ['projectId']
    };
  }

  getDefaultFields() {
    return [
      'id',
      'name',
      'description',
      'status',
      'created_at',
      'updated_at'
    ];
  }

  async execute(args, basecampRequest) {
    if (!args?.projectId) {
      throw new Error('projectId is required');
    }
    
    const project = await basecampRequest(`/projects/${args.projectId}.json`);
    
    // If includeDock or includeMetrics are requested, add those fields dynamically
    const finalArgs = { ...args };
    if (!args.verbose && args.fields === undefined) {
      const additionalFields = [];
      
      if (args.includeDock !== false) {
        additionalFields.push('dock');
      }
      
      if (args.includeMetrics) {
        additionalFields.push('color', 'last_needle_color', 'last_needle_position');
      }
      
      if (additionalFields.length > 0) {
        const fields = [...this.getDefaultFields(), ...additionalFields].join(',');
        finalArgs.fields = fields;
      }
    }
    
    let formatted = this.formatResponse(project, finalArgs);
    
    // Post-process dock items if included
    if (!args.verbose && args.fields === undefined && args.includeDock !== false && formatted.dock) {
      formatted.tools = formatted.dock
        .filter(item => item.enabled)
        .map(item => ({
          id: item.id,
          name: item.name,
          title: item.title,
          enabled: item.enabled,
          position: item.position
        }))
        .sort((a, b) => (a.position || 999) - (b.position || 999));
      delete formatted.dock;
    }
    
    // Post-process metrics if included
    if (!args.verbose && args.fields === undefined && args.includeMetrics) {
      if (formatted.color || formatted.last_needle_color || formatted.last_needle_position) {
        formatted.metrics = {
          color: formatted.color,
          needle_color: formatted.last_needle_color,
          needle_position: formatted.last_needle_position
        };
        delete formatted.color;
        delete formatted.last_needle_color;
        delete formatted.last_needle_position;
      }
    }
    
    return { project: formatted };
  }
}