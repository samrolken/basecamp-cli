import { BaseTool } from '../BaseTool.js';

export default class CreateUploadTool extends BaseTool {
  static metadata = {
    name: 'createUpload',
    description: 'Create a new upload in a vault'
  };

  static getInputSchema() {
    // Don't include base schema properties for create operations
    return {
      type: 'object',
      properties: {
        projectId: {
          type: 'string',
          description: 'The ID of the project'
        },
        vaultId: {
          type: 'string',
          description: 'The ID of the vault'
        },
        attachableSgid: {
          type: 'string',
          description: 'The attachable SGID for an uploaded attachment'
        },
        description: {
          type: 'string',
          description: 'Optional HTML description of the upload'
        },
        baseName: {
          type: 'string',
          description: 'Optional new file name for the upload (without extension)'
        }
      },
      required: ['projectId', 'vaultId', 'attachableSgid']
    };
  }

  getDefaultFields() {
    // For create operations, we typically want to return the full created object
    return [];
  }

  async execute(args, basecampRequest) {
    if (!args?.projectId || !args?.vaultId || !args?.attachableSgid) {
      throw new Error('projectId, vaultId, and attachableSgid are required');
    }
    
    const body = {
      attachable_sgid: args.attachableSgid
    };
    
    // Add optional parameters if provided
    if (args.description) body.description = args.description;
    if (args.baseName) body.base_name = args.baseName;
    
    const upload = await basecampRequest(
      `/buckets/${args.projectId}/vaults/${args.vaultId}/uploads.json`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      }
    );
    
    // For create operations, apply standard formatting but typically return more fields
    return { upload };
  }
}