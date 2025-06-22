import { BaseTool } from '../BaseTool.js';

export default class CreateCardTableColumnTool extends BaseTool {
  static metadata = {
    name: 'createCardTableColumn',
    description: 'Add new kanban column'
  };

  static getInputSchema() {
    // Don't include base schema properties for create operations
    return {
      type: 'object',
      properties: {
        projectId: {
          type: 'string',
          description: 'The ID of the project'
        },
        cardTableId: {
          type: 'string',
          description: 'The ID of the card table'
        },
        title: {
          type: 'string',
          description: 'The title of the column'
        },
        description: {
          type: 'string',
          description: 'Optional description of the column'
        }
      },
      required: ['projectId', 'cardTableId', 'title']
    };
  }

  getDefaultFields() {
    // For create operations, we typically want to return the full created object
    return [];
  }

  async execute(args, basecampRequest) {
    if (!args?.projectId || !args?.cardTableId || !args?.title) {
      throw new Error('projectId, cardTableId, and title are required');
    }
    
    const body = {
      title: args.title
    };
    
    // Add optional parameters if provided
    if (args.description) body.description = args.description;
    
    const column = await basecampRequest(
      `/buckets/${args.projectId}/card_tables/${args.cardTableId}/columns.json`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      }
    );
    
    // For create operations, apply standard formatting but typically return more fields
    return { column };
  }
}