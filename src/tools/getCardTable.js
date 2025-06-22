import { BaseTool } from '../BaseTool.js';

export default class GetCardTableTool extends BaseTool {
  static metadata = {
    name: 'getCardTable',
    description: 'Get kanban board layout and columns'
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
            'type', 'url', 'app_url', 'bookmark_url', 'position', 
            'bucket', 'creator', 'created_at', 'updated_at'];
  }

  async execute(args, basecampRequest) {
    if (!args?.projectId || !args?.cardTableId) {
      throw new Error('projectId and cardTableId are required');
    }
    
    const cardTable = await basecampRequest(`/buckets/${args.projectId}/card_tables/${args.cardTableId}.json`);
    return { cardTable: this.formatResponse(cardTable, args) };
  }
}