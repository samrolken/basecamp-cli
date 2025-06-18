export const tool = {
  name: 'updateCardTableCard',
  description: 'Edit cards and move between columns',
  inputSchema: {
    type: 'object',
    properties: {
      projectId: {
        type: 'string',
        description: 'The ID of the project'
      },
      cardId: {
        type: 'string',
        description: 'The ID of the card to update'
      },
      title: {
        type: 'string',
        description: 'The title of the card'
      },
      content: {
        type: 'string',
        description: 'Content/description of the card (HTML allowed)'
      },
      dueOn: {
        type: 'string',
        description: 'Due date in YYYY-MM-DD format'
      },
      assigneeIds: {
        type: 'array',
        items: { type: 'string' },
        description: 'Array of person IDs to assign to the card'
      },
      columnId: {
        type: 'string',
        description: 'Column ID to move the card to (if moving between columns)'
      }
    },
    required: ['projectId', 'cardId']
  },
  handler: async (args, basecampRequest) => {
    if (!args?.projectId || !args?.cardId) {
      throw new Error('projectId and cardId are required');
    }
    
    // If moving to a different column, use the move endpoint first
    if (args.columnId) {
      await basecampRequest(
        `/buckets/${args.projectId}/card_tables/cards/${args.cardId}/moves.json`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ column_id: args.columnId })
        }
      );
    }
    
    // Build the update body with any provided parameters
    const body = {};
    if (args.title) body.title = args.title;
    if (args.content) body.content = args.content;
    if (args.dueOn) body.due_on = args.dueOn;
    if (args.assigneeIds?.length > 0) body.assignee_ids = args.assigneeIds;
    
    // Only make the update request if there are fields to update
    if (Object.keys(body).length > 0) {
      const card = await basecampRequest(
        `/buckets/${args.projectId}/card_tables/cards/${args.cardId}.json`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        }
      );
      return { card };
    } else if (args.columnId) {
      // If only moving (no other updates), get the updated card
      const card = await basecampRequest(`/buckets/${args.projectId}/card_tables/cards/${args.cardId}.json`);
      return { card };
    } else {
      throw new Error('At least one field to update must be provided');
    }
  }
};