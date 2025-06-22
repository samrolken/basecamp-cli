import { BaseTool } from '../BaseTool.js';

export default class CreateTodoListTool extends BaseTool {
  static metadata = {
    name: 'createTodoList',
    description: 'Creates a new todo list in a project'
  };

  static getInputSchema() {
    return {
      type: 'object',
      properties: {
        projectId: {
          type: 'string',
          description: 'The ID of the project'
        },
        todoSetId: {
          type: 'string',
          description: 'The ID of the todo set'
        },
        name: {
          type: 'string',
          description: 'The name of the todo list'
        },
        description: {
          type: 'string',
          description: 'Optional description of the todo list'
        }
      },
      required: ['projectId', 'todoSetId', 'name']
    };
  }

  getDefaultFields() {
    return [];
  }

  async execute(args, basecampRequest) {
    if (!args?.projectId || !args?.todoSetId || !args?.name) {
      throw new Error('projectId, todoSetId, and name are required');
    }
    
    const body = {
      name: args.name
    };
    
    if (args.description) body.description = args.description;
    
    const todolist = await basecampRequest(
      `/buckets/${args.projectId}/todosets/${args.todoSetId}/todolists.json`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      }
    );
    
    return { todolist };
  }
}