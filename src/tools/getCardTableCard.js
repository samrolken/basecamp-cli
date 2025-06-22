import { BaseTool } from '../BaseTool.js';

export default class GetCardTableCardTool extends BaseTool {
  static metadata = {
    name: 'getCardTableCard',
    description: 'Get individual card details'
  };

  static getInputSchema() {
    return {
      type: 'object',
      properties: {
        projectId: {
          type: 'string',
          description: 'The ID of the project'
        },
        cardId: {
          type: 'string',
          description: 'The ID of the card'
        },
        ...BaseTool.getInputSchema().properties
      },
      required: ['projectId', 'cardId']
    };
  }

  getDefaultFields() {
    return ['id', 'status', 'visible_to_clients', 'title', 'inherits_status', 
            'type', 'url', 'app_url', 'bookmark_url', 'content', 'due_on',
            'assignees', 'completion_subscribers', 'completed', 'comments_count',
            'position', 'parent', 'bucket', 'creator', 'created_at', 'updated_at'];
  }

  async execute(args, basecampRequest) {
    if (!args?.projectId || !args?.cardId) {
      throw new Error('projectId and cardId are required');
    }
    
    const card = await basecampRequest(`/buckets/${args.projectId}/card_tables/cards/${args.cardId}.json`);
    return { card: this.formatResponse(card, args) };
  }
}