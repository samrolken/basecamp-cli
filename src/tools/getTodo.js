import { BaseTool } from '../BaseTool.js';

export default class GetTodoTool extends BaseTool {
  static metadata = {
    name: 'getTodo',
    description: 'Gets a specific todo. Returns simplified data by default.'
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
        todoId: {
          type: 'string',
          description: 'The ID of the todo'
        },
        includeCreator: {
          type: 'boolean',
          description: 'Include creator information (default: false)',
          default: false
        }
      },
      required: ['projectId', 'todoId']
    };
  }

  getDefaultFields() {
    return [
      'id',
      'content',
      'completed',
      'due_on',
      'starts_on',
      'position',
      'assignees',
      'description'
    ];
  }

  async execute(args, basecampRequest) {
    if (!args?.projectId || !args?.todoId) {
      throw new Error('projectId and todoId are required');
    }
    
    const todo = await basecampRequest(`/buckets/${args.projectId}/todos/${args.todoId}.json`);
    
    // Note: includeCreator is handled by including 'creator' in fields if requested
    const finalArgs = { ...args };
    if (args.includeCreator && args.fields === undefined && !args.verbose) {
      // Add creator to default fields
      const fields = [...this.getDefaultFields(), 'creator'].join(',');
      finalArgs.fields = fields;
    }
    
    return { todo: this.formatResponse(todo, finalArgs) };
  }
}