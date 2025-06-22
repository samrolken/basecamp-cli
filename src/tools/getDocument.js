import { BaseTool } from '../BaseTool.js';

export default class GetDocumentTool extends BaseTool {
  static metadata = {
    name: 'getDocument',
    description: 'Gets a specific document by ID'
  };

  static getInputSchema() {
    const baseSchema = super.getInputSchema();
    return {
      ...baseSchema,
      properties: {
        ...baseSchema.properties,
        projectId: {
          type: 'string',
          description: 'ID of the project (bucket)'
        },
        documentId: {
          type: 'string',
          description: 'ID of the specific document'
        }
      },
      required: ['projectId', 'documentId']
    };
  }

  getDefaultFields() {
    return [
      'id',
      'title',
      'content',
      'created_at',
      'updated_at',
      'creator'
    ];
  }

  async execute(args, basecampRequest) {
    const { projectId, documentId } = args;
    
    const document = await basecampRequest(`buckets/${projectId}/documents/${documentId}.json`);
    
    return { document: this.formatResponse(document, args) };
  }
}