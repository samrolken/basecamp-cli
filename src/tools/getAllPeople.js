export const tool = {
  name: 'getAllPeople',
  description: 'Lists all people visible to the current user',
  inputSchema: {
    type: 'object',
    properties: {},
    required: []
  },
  handler: async (args, basecampRequest) => {
    const people = await basecampRequest('/people.json');
    return { people };
  }
};