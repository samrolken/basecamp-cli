import { BaseTool } from '../BaseTool.js';

export default class GetAllPeopleTool extends BaseTool {
  static metadata = {
    name: 'getAllPeople',
    description: 'Lists all people visible to the current user'
  };

  static getInputSchema() {
    const baseSchema = super.getInputSchema();
    return baseSchema; // No additional parameters needed
  }

  getDefaultFields() {
    return [
      'id',
      'name',
      'email_address',
      'title',
      'company',
      'admin',
      'owner',
      'client',
      'employee'
    ];
  }

  async execute(args, basecampRequest) {
    const people = await basecampRequest('/people.json');
    return { people: this.formatResponse(people, args) };
  }
}