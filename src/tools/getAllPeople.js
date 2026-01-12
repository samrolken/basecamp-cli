import { BaseTool } from '../BaseTool.js';

export default class GetAllPeopleTool extends BaseTool {
  static metadata = {
    name: 'getAllPeople',
    description: 'Lists all people visible to the current user across all projects and account-level. Use this to get a comprehensive directory of all team members, clients, and administrators in the Basecamp account. Returns essential contact information including names, email addresses, roles (admin, owner, client, employee), and company affiliations. Useful for understanding team structure, finding contact details, or populating user selection interfaces.'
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