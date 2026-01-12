import { BaseTool } from '../BaseTool.js';

export default class GetTodoListsTool extends BaseTool {
  static metadata = {
    name: 'getTodoLists',
    description: 'Retrieves all todo lists in a project, showing their titles, completion status, and progress ratios. Use this to discover available todo lists before creating or viewing individual todos. Essential first step for todo-related operations.'
  };

  static getInputSchema() {
    const baseSchema = super.getInputSchema();
    return {
      ...baseSchema,
      properties: {
        ...baseSchema.properties,
        projectId: {
          type: 'string',
          description: 'The ID of the project'
        },
        todoSetId: {
          type: 'string',
          description: 'The ID of the todo set (get from project dock)'
        },
        status: {
          type: 'string',
          description: 'Filter by status: archived, trashed, or active (default)',
          enum: ['active', 'archived', 'trashed']
        },
        includeCreator: {
          type: 'boolean',
          description: 'Include creator information (default: false)',
          default: false
        }
      },
      required: ['projectId', 'todoSetId']
    };
  }

  getDefaultFields() {
    return [
      'id',
      'title',
      'name',
      'status',
      'completed',
      'completed_ratio',
      'position'
    ];
  }

  async execute(args, basecampRequest) {
    if (!args?.projectId || !args?.todoSetId) {
      throw new Error('projectId and todoSetId are required');
    }
    
    let endpoint = `/buckets/${args.projectId}/todosets/${args.todoSetId}/todolists.json`;
    
    if (args.status && args.status !== 'active') {
      endpoint += `?status=${args.status}`;
    }
    
    const todolists = await basecampRequest(endpoint);
    
    // Note: includeCreator is handled by including 'creator' in fields if requested
    const finalArgs = { ...args };
    if (args.includeCreator && args.fields === undefined && !args.verbose) {
      // Add creator to default fields
      const fields = [...this.getDefaultFields(), 'creator'].join(',');
      finalArgs.fields = fields;
    }
    
    // Handle title/name normalization
    const formatted = this.formatResponse(todolists, finalArgs);
    if (Array.isArray(formatted)) {
      return {
        todolists: formatted.map(tl => {
          // Normalize title/name
          if (!tl.title && tl.name) {
            tl.title = tl.name;
            delete tl.name;
          }
          return tl;
        })
      };
    }
    
    return { todolists: formatted };
  }
}