import { BaseTool } from '../BaseTool.js';

export default class TrashDocumentTool extends BaseTool {
  static metadata = {
    name: 'trashDocument',
    description: 'Moves a document to trash (soft delete)'
  };

  static getInputSchema() {
    return {
      type: 'object',
      properties: {
        projectId: {
          type: 'string',
          description: 'The ID of the project'
        },
        documentId: {
          type: 'string',
          description: 'The ID of the document to trash'
        }
      },
      required: ['projectId', 'documentId']
    };
  }

  getDefaultFields() {
    return ['success', 'message'];
  }

  async execute(args, basecampRequest) {
    const { projectId, documentId } = args;
    
    const response = await basecampRequest(`/buckets/${projectId}/recordings/${documentId}/status/trashed.json`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    return { success: true, message: 'Document moved to trash successfully' };
  }
}