export const tool = {
  name: 'updateProject',
  description: 'Updates an existing project in Basecamp',
  inputSchema: {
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
      }
    },
    required: ['projectId', 'name']
  },
  handler: async (args, basecampRequest) => {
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
    
    return { project: response };
  }
};