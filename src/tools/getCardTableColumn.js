import { BaseTool } from '../BaseTool.js';

export default class GetCardTableColumnTool extends BaseTool {
  static metadata = {
    name: 'getCardTableColumn',
    description: 'Get column details'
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
          description: 'The ID of the column'
        },
        ...BaseTool.getInputSchema().properties
      },
      required: ['projectId', 'columnId']
    };
  }

  getDefaultFields() {
    return ['id', 'status', 'visible_to_clients', 'title', 'inherits_status', 
            'type', 'url', 'app_url', 'bookmark_url', 'description', 'color',
            'cards_count', 'position', 'parent', 'bucket', 'creator', 
            'created_at', 'updated_at'];
  }

  async execute(args, basecampRequest) {
    if (!args?.projectId || !args?.columnId) {
      throw new Error('projectId and columnId are required');
    }
    
    const column = await basecampRequest(`/buckets/${args.projectId}/card_tables/columns/${args.columnId}.json`);
    return { column: this.formatResponse(column, args) };
  }
}