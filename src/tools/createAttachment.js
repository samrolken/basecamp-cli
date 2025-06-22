import { BaseTool } from '../BaseTool.js';

export default class CreateAttachmentTool extends BaseTool {
  static metadata = {
    name: 'createAttachment',
    description: 'Upload an attachment file for use in rich content (messages, documents, comments)'
  };

  static getInputSchema() {
    // Don't include base schema properties for create operations
    return {
      type: 'object',
      properties: {
        fileName: {
          type: 'string',
          description: 'Name of the file to upload'
        },
        fileData: {
          type: 'string',
          description: 'Base64 encoded file data or file path'
        },
        contentType: {
          type: 'string',
          description: 'MIME type of the file (e.g., image/jpeg, application/pdf)'
        }
      },
      required: ['fileName', 'fileData']
    };
  }

  getDefaultFields() {
    // For create operations, we typically want to return the full created object
    return [];
  }

  async execute(args, basecampRequest) {
    if (!args?.fileName || !args?.fileData) {
      throw new Error('fileName and fileData are required');
    }
    
    // Prepare form data for file upload
    const formData = new FormData();
    
    // Determine if fileData is a path or base64 data
    let fileBuffer;
    if (args.fileData.startsWith('/') || args.fileData.includes('\\')) {
      // Treat as file path - in a real implementation, you'd read the file
      throw new Error('File path upload not implemented - please provide base64 encoded file data');
    } else {
      // Treat as base64 data
      try {
        fileBuffer = Buffer.from(args.fileData, 'base64');
      } catch (error) {
        throw new Error('Invalid base64 file data provided');
      }
    }
    
    // Create blob from buffer
    const blob = new Blob([fileBuffer], { 
      type: args.contentType || 'application/octet-stream' 
    });
    
    formData.append('attachable', blob, args.fileName);
    
    const attachment = await basecampRequest('/attachments.json', {
      method: 'POST',
      body: formData
    });
    
    // For create operations, apply standard formatting but typically return more fields
    return { attachment };
  }
}