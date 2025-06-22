import { BaseTool } from '../BaseTool.js';

export default class GetAttachmentTool extends BaseTool {
  static metadata = {
    name: 'getAttachment',
    description: 'Download or access file attachments from Basecamp content'
  };

  static getInputSchema() {
    return {
      type: 'object',
      properties: {
        attachmentUrl: {
          type: 'string',
          description: 'The full URL of the attachment to download'
        },
        attachmentId: {
          type: 'string',
          description: 'The ID of the attachment (alternative to URL)'
        },
        projectId: {
          type: 'string',
          description: 'The ID of the project (required when using attachmentId)'
        },
        ...BaseTool.getInputSchema().properties
      },
      required: ['attachmentUrl']
    };
  }

  getDefaultFields() {
    return ['id', 'title', 'filename', 'byte_size', 'content_type', 
            'created_at', 'updated_at', 'url', 'app_url', 'download_url',
            'preview_url', 'creator'];
  }

  async execute(args, basecampRequest) {
    if (!args?.attachmentUrl && !args?.attachmentId) {
      throw new Error('Either attachmentUrl or attachmentId is required');
    }
    
    if (args.attachmentId && !args.projectId) {
      throw new Error('projectId is required when using attachmentId');
    }
    
    let url;
    if (args.attachmentUrl) {
      // Use the provided URL directly
      url = args.attachmentUrl;
    } else {
      // Construct URL from attachment ID and project ID
      url = `/buckets/${args.projectId}/attachments/${args.attachmentId}.json`;
    }
    
    // For external URLs, we might need to handle differently
    if (args.attachmentUrl && (args.attachmentUrl.startsWith('http://') || args.attachmentUrl.startsWith('https://'))) {
      // This is an external URL - return metadata instead of trying to download
      return {
        attachment: {
          url: args.attachmentUrl,
          message: 'External attachment URL provided. Use this URL to download the file directly.'
        }
      };
    }
    
    const attachment = await basecampRequest(url);
    return { attachment: this.formatResponse(attachment, args) };  }
}