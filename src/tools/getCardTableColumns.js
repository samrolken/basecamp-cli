import { BaseTool } from '../BaseTool.js';

export default class GetCardTableColumnsTool extends BaseTool {
  static metadata = {
    name: 'getCardTableColumns',
    description: 'List kanban columns from a card table'
  };

  static getInputSchema() {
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
        ...BaseTool.getInputSchema().properties
      },
      required: ['projectId', 'cardTableId']
    };
  }

  getDefaultFields() {
    return ['id', 'status', 'visible_to_clients', 'title', 'inherits_status', 
            'type', 'url', 'app_url', 'bookmark_url', 'description', 'color',
            'cards_count', 'position', 'parent', 'bucket', 'creator', 
            'created_at', 'updated_at'];
  }

  async execute(args, basecampRequest) {
    if (!args?.projectId || !args?.cardTableId) {
      throw new Error('projectId and cardTableId are required');
    }
    
    // Get the card table which includes the lists (columns) array
    const cardTable = await basecampRequest(`/buckets/${args.projectId}/card_tables/${args.cardTableId}.json`);
    return { columns: (cardTable.lists || []).map(column => this.formatResponse(column, args)) };
  }
}