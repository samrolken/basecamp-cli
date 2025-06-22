import { BaseTool } from '../BaseTool.js';

export default class UpdateDocumentTool extends BaseTool {
  static metadata = {
    name: 'updateDocument',
    description: 'Updates an existing document'
  };

  static getInputSchema() {
    return {
      type: 'object',
      properties: {
        projectId: {
          type: 'string',
          description: 'ID of the project (bucket)'
        },
        documentId: {
          type: 'string',
          description: 'ID of the document to update'
        },
        title: {
          type: 'string',
          description: 'New title of the document (optional)'
        },
        content: {
          type: 'string',
          description: 'New content of the document (optional, supports HTML)'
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
      required: ['projectId', 'documentId']
    };
  }

  getDefaultFields() {
    return [
      'id',
      'status',
      'title',
      'content',
      'created_at',
      'updated_at',
      'creator',
      'parent',
      'url',
      'comments_count'
    ];
  }

  async execute(args, basecampRequest) {
    const { projectId, documentId, title, content } = args;
    
    const requestBody = {};
    
    if (title) {
      requestBody.title = title;
    }
    
    if (content) {
      requestBody.content = content;
    }
    
    const response = await basecampRequest(`/buckets/${projectId}/documents/${documentId}.json`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });
    
    return { document: this.formatResponse(response, args) };
  }
}