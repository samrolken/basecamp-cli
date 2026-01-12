import { BaseTool } from '../BaseTool.js';

export default class CompleteTodoTool extends BaseTool {
  static metadata = {
    name: 'completeTodo',
    description: 'Marks a specific todo as completed, updating its status and potentially triggering notifications to completion subscribers. Use this when a task has been finished and needs to be marked as done in the project workflow. This is a simple completion action that only changes the completion status - it doesn\'t modify other todo properties like content, assignees, or due dates. Returns a success confirmation message since the API returns no content. Essential for task management and progress tracking workflows.'
  };

  static getInputSchema() {
    return {
      type: 'object',
      properties: {
        projectId: {
          type: 'string',
          description: 'The ID of the project'
        },
        todoId: {
          type: 'string',
          description: 'The ID of the todo to complete'
        }
      },
      required: ['projectId', 'todoId']
    };
  }

  getDefaultFields() {
    return ['success', 'message'];
  }

  async execute(args, basecampRequest) {
    if (!args?.projectId || !args?.todoId) {
      throw new Error('projectId and todoId are required');
    }
    
    await basecampRequest(
      `/buckets/${args.projectId}/todos/${args.todoId}/completion.json`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      }
    );
    
    // Return a success message since the API returns 204 No Content
    return { success: true, message: 'Todo marked as complete successfully' };
  }
}