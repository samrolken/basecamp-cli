import { BaseTool } from '../BaseTool.js';

export default class GetRecordingsTool extends BaseTool {
  static metadata = {
    name: 'getRecordings',
    description: 'Universal interface to get all types of resources (messages, documents, todos, etc.) from a project'
  };

  static getInputSchema() {
    return {
      type: 'object',
      properties: {
        projectId: {
          type: 'string',
          description: 'The ID of the project (optional - if omitted, returns from all projects)'
        },
        type: {
          type: 'string',
          description: 'Filter by recording type (required)',
          enum: ['Comment', 'Document', 'Message', 'Question::Answer', 'Schedule::Entry', 'Todo', 'Todolist', 'Upload', 'Vault']
        },
        bucket: {
          type: 'string',
          description: 'Filter by bucket type (e.g., Message::Board, Todoset, Document, Schedule)',
          enum: ['Message::Board', 'Todoset', 'Document', 'Schedule', 'Vault', 'CardTable']
        },
        status: {
          type: 'string',
          description: 'Filter by status',
          enum: ['active', 'archived', 'trashed']
        },
        page: {
          type: 'number',
          description: 'Page number for pagination (default: 1)'
        },
        ...BaseTool.getInputSchema().properties
      },
      required: ['type']
    };
  }

  getDefaultFields() {
    return ['id', 'status', 'visible_to_clients', 'title', 'inherits_status', 
            'type', 'url', 'app_url', 'bookmark_url', 'position', 
            'parent', 'bucket', 'creator', 'created_at', 'updated_at',
            'content', 'description', 'comments_count'];
  }

  async execute(args, basecampRequest) {
    let url = `/projects/recordings.json`;
    const queryParams = new URLSearchParams();
    
    // Add required and optional query parameters
    if (args.type) queryParams.append('type', args.type);
    if (args.projectId) queryParams.append('bucket', args.projectId); // Only add bucket if projectId provided
    if (args.status) queryParams.append('status', args.status);
    if (args.page) queryParams.append('page', args.page.toString());
    
    // Append query parameters if any exist
    const queryString = queryParams.toString();
    if (queryString) {
      url += `?${queryString}`;
    }
    
    const recordings = await basecampRequest(url);
    return { recordings: recordings.map(recording => this.formatResponse(recording, args)) };
  }
}