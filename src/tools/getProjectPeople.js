import { BaseTool } from '../BaseTool.js';

export default class GetProjectPeopleTool extends BaseTool {
  static metadata = {
    name: 'getProjectPeople',
    description: 'Gets all active people who have access to a specific project, including their roles and permissions within that project context. Use this when you need to know who can access a particular project, check project membership, assign tasks to team members, or understand project-level permissions. Returns detailed user information including contact details, roles (admin, client, employee), project permissions (can_ping, can_manage_projects), and profile information like bio, location, and avatar. Essential for project management and team coordination tasks.'
  };

  static getInputSchema() {
    return {
      type: 'object',
      properties: {
        projectId: {
          type: 'string',
          description: 'The ID of the project'
        },
        ...BaseTool.getInputSchema().properties
      },
      required: ['projectId']
    };
  }

  getDefaultFields() {
    return ['id', 'attachable_sgid', 'name', 'email_address', 'personable_type',
            'title', 'bio', 'location', 'created_at', 'updated_at', 'admin',
            'owner', 'client', 'employee', 'time_zone', 'avatar_url', 'company',
            'can_ping', 'can_manage_projects', 'can_manage_people'];
  }

  async execute(args, basecampRequest) {
    const { projectId } = args;
    const people = await basecampRequest(`/projects/${projectId}/people.json`);
    return { people: people.map(person => this.formatResponse(person, args)) };
  }
}