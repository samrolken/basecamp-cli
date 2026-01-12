import { BaseTool } from '../BaseTool.js';

export default class ListProjectsTool extends BaseTool {
  static metadata = {
    name: 'listProjects',
    description: 'Retrieves all projects accessible to the current user. Essential for discovering available projects before performing other operations. Use status parameter to filter active, archived, or trashed projects. Returns project names, IDs, descriptions, and available tools by default.'
  };

  static getInputSchema() {
    const baseSchema = super.getInputSchema();
    return {
      ...baseSchema,
      properties: {
        ...baseSchema.properties,
        status: {
          type: 'string',
          description: 'Filter by status: archived, trashed, or all (default: all active projects)',
          enum: ['archived', 'trashed', 'all']
        },
        includeDock: {
          type: 'boolean',
          description: 'Include project tools/dock items (default: true)',
          default: true
        },
        includeMetrics: {
          type: 'boolean',
          description: 'Include project health metrics (needle color/position) (default: false)',
          default: false
        }
      }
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
    let url = '/projects.json';
    
    if (args.status === 'archived') {
      url = '/projects/archived.json';
    } else if (args.status === 'trashed') {
      url = '/projects/trashed.json';
    }
    
    const projects = await basecampRequest(url);
    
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
    
    let formatted = this.formatResponse(projects, finalArgs);
    
    // Post-process dock items if included
    if (!args.verbose && args.fields === undefined && args.includeDock !== false && Array.isArray(formatted)) {
      formatted = formatted.map(project => {
        if (project.dock) {
          project.tools = project.dock
            .filter(item => item.enabled)
            .map(item => ({
              id: item.id,
              name: item.name,
              title: item.title,
              enabled: item.enabled,
              position: item.position
            }))
            .sort((a, b) => (a.position || 999) - (b.position || 999));
          delete project.dock;
        }
        return project;
      });
    }
    
    // Post-process metrics if included
    if (!args.verbose && args.fields === undefined && args.includeMetrics && Array.isArray(formatted)) {
      formatted = formatted.map(project => {
        if (project.color || project.last_needle_color || project.last_needle_position) {
          project.metrics = {
            color: project.color,
            needle_color: project.last_needle_color,
            needle_position: project.last_needle_position
          };
          delete project.color;
          delete project.last_needle_color;
          delete project.last_needle_position;
        }
        return project;
      });
    }
    
    return { projects: formatted };
  }
}