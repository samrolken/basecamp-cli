import { BaseTool } from '../BaseTool.js';

export default class CreateCardTableCardTool extends BaseTool {
  static metadata = {
    name: 'createCardTableCard',
    description: 'Create new kanban card'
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
        columnId: {
          type: 'string',
          description: 'The ID of the column/list to create the card in'
        },
        title: {
          type: 'string',
          description: 'The title of the card'
        },
        content: {
          type: 'string',
          description: 'Optional content/description of the card (HTML allowed)'
        },
        dueOn: {
          type: 'string',
          description: 'Due date in YYYY-MM-DD format'
        },
        notify: {
          type: 'boolean',
          description: 'Whether to notify assignees'
        },
        assigneeIds: {
          type: 'array',
          items: { type: 'string' },
          description: 'Array of person IDs to assign to the card'
        }
      },
      required: ['projectId', 'columnId', 'title']
    };
  }

  getDefaultFields() {
    // For create operations, we typically want to return the full created object
    return [];
  }

  async execute(args, basecampRequest) {
    if (!args?.projectId || !args?.columnId || !args?.title) {
      throw new Error('projectId, columnId, and title are required');
    }
    
    const body = {
      title: args.title
    };
    
    // Add optional parameters if provided
    if (args.content) body.content = args.content;
    if (args.dueOn) body.due_on = args.dueOn;
    if (args.notify !== undefined) body.notify = args.notify;
    if (args.assigneeIds?.length > 0) body.assignee_ids = args.assigneeIds;
    
    const card = await basecampRequest(
      `/buckets/${args.projectId}/card_tables/lists/${args.columnId}/cards.json`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      }
    );
    
    // For create operations, apply standard formatting but typically return more fields
    return { card };
  }
}