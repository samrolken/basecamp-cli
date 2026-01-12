import { BaseTool } from '../BaseTool.js';

export default class UpdateProjectTool extends BaseTool {
  static metadata = {
    name: 'updateProject',
    description: 'Updates an existing project in Basecamp'
  };

  static getInputSchema() {
    return {
      type: 'object',
      properties: {
        projectId: {
          type: 'string',
          description: 'ID of the project to update'
        },
        name: {
          type: 'string',
          description: 'New name for the project (required)'
        },
        description: {
          type: 'string',
          description: 'New description for the project (optional)'
        },
        admissions: {
          type: 'string',
          enum: ['invite', 'employee', 'team'],
          description: 'Access policy: invite (only invited), employee (anyone in account), team (anyone except clients)'
        },
        scheduleStartDate: {
          type: 'string',
          format: 'date',
          description: 'Project start date (ISO 8601 format, requires end date)'
        },
        scheduleEndDate: {
          type: 'string', 
          format: 'date',
          description: 'Project end date (ISO 8601 format, requires start date)'
        },
        verbose: {
          type: 'boolean',
          description: 'Return full API response with all fields (default: false)',
          default: false
        },
        fields: {
          type: 'string',
          description: 'Comma-separated list of fields to return (e.g., "id,name,status")'
        }
      },
      required: ['projectId', 'name']
    };
  }

  getDefaultFields() {
    return [
      'id',
      'name',
      'description',
      'status',
      'created_at',
      'updated_at',
      'url',
      'admissions',
      'schedule_attributes',
      'dock'
    ];
  }


  async execute(args, basecampRequest) {
    const { projectId, name, description, admissions, scheduleStartDate, scheduleEndDate } = args;
    
    const requestBody = { name };
    
    if (description) {
      requestBody.description = description;
    }
    
    if (admissions) {
      requestBody.admissions = admissions;
    }
    
    if (scheduleStartDate && scheduleEndDate) {
      requestBody.schedule_attributes = {
        start_date: scheduleStartDate,
        end_date: scheduleEndDate
      };
    }
    
    const response = await basecampRequest(`/projects/${projectId}.json`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });
    
    return { project: this.formatResponse(response, args) };
  }
}