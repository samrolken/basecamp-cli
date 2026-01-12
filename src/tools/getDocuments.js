import { BaseTool } from '../BaseTool.js';

export default class GetDocumentsTool extends BaseTool {
  static metadata = {
    name: 'getDocuments',
    description: 'Retrieves a paginated list of documents from a specific vault, providing access to stored documentation, articles, and written content. Use this to browse available documents, search for specific information, or build document indexes. Returns document metadata including titles, content, creation timestamps, and creator information. Supports pagination for vaults with many documents. Essential for content management, documentation discovery, and building document-based workflows. Useful for creating document libraries or finding specific project documentation.'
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
        vaultId: {
          type: 'string',
          description: 'ID of the vault to list documents from'
        },
        page: {
          type: 'number',
          description: 'Page number for pagination (optional, default: 1)'
        }
      },
      required: ['projectId', 'vaultId']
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
    const { projectId, vaultId, page } = args;
    
    let url = `buckets/${projectId}/vaults/${vaultId}/documents.json`;
    if (page) {
      url += `?page=${page}`;
    }
    
    const response = await basecampRequest(url);
    
    return { documents: this.formatResponse(response, args) };
  }
}