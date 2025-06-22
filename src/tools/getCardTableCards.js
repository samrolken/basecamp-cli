import { BaseTool } from '../BaseTool.js';

export default class GetCardTableCardsTool extends BaseTool {
  static metadata = {
    name: 'getCardTableCards',
    description: 'List cards in a kanban column'
  };

  static getInputSchema() {
    return {
      type: 'object',
      properties: {
        projectId: {
          type: 'string',
          description: 'The ID of the project'
        },
        columnId: {
          type: 'string',
          description: 'The ID of the column/list'
        },
        ...BaseTool.getInputSchema().properties
      },
      required: ['projectId', 'columnId']
    };
  }

  getDefaultFields() {
    return ['id', 'status', 'visible_to_clients', 'title', 'inherits_status', 
            'type', 'url', 'app_url', 'bookmark_url', 'content', 'due_on',
            'assignees', 'completion_subscribers', 'completed', 'comments_count',
            'position', 'parent', 'bucket', 'creator', 'created_at', 'updated_at'];
  }

  async execute(args, basecampRequest) {
    if (!args?.projectId || !args?.columnId) {
      throw new Error('projectId and columnId are required');
    }
    
    const cards = await basecampRequest(`/buckets/${args.projectId}/card_tables/lists/${args.columnId}/cards.json`);
    return { cards: cards.map(card => this.formatResponse(card, args)) };
  }
}