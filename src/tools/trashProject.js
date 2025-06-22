import { BaseTool } from '../BaseTool.js';

export default class TrashProjectTool extends BaseTool {
  static metadata = {
    name: 'trashProject',
    description: 'Moves a project to trash (soft delete). Projects in trash are deleted permanently after 30 days.'
  };

  static getInputSchema() {
    return {
      type: 'object',
      properties: {
        projectId: {
          type: 'string',
          description: 'ID of the project to trash'
        }
      },
      required: ['projectId']
    };
  }

  getDefaultFields() {
    return ['success', 'message'];
  }

  async execute(args, basecampRequest) {
    const { projectId } = args;
    
    await basecampRequest(`projects/${projectId}.json`, {
      method: 'DELETE'
    });
    
    return { success: true, message: 'Project moved to trash successfully' };
  }
}