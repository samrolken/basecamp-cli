export const tool = {
  name: 'pinMessage',
  description: 'Pins or unpins a message to highlight it',
  inputSchema: {
    type: 'object',
    properties: {
      projectId: {
        type: 'string',
        description: 'ID of the project (bucket)'
      },
      messageId: {
        type: 'string',
        description: 'ID of the message to pin/unpin'
      },
      pin: {
        type: 'boolean',
        description: 'True to pin the message, false to unpin it',
        default: true
      }
    },
    required: ['projectId', 'messageId']
  },
  handler: async (args, basecampRequest) => {
    const { projectId, messageId, pin = true } = args;
    
    const method = pin ? 'POST' : 'DELETE';
    
    await basecampRequest(`buckets/${projectId}/recordings/${messageId}/pin.json`, {
      method
    });
    
    const action = pin ? 'pinned' : 'unpinned';
    return { success: true, message: `Message ${action} successfully` };
  }
};