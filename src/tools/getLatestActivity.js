import { BaseTool } from '../BaseTool.js';

export default class GetLatestActivityTool extends BaseTool {
  static metadata = {
    name: 'getLatestActivity',
    description: 'Get latest activity of all types across all projects or a specific project - unified activity feed'
  };

  static getInputSchema() {
    const baseSchema = super.getInputSchema();
    return {
      ...baseSchema,
      properties: {
        ...baseSchema.properties,
        projectId: {
          type: 'string',
          description: 'The ID of the project (optional - if omitted, returns from all projects)'
        },
        limit: {
          type: 'number',
          description: 'Maximum number of items to return (default: 50)',
          default: 50
        },
        status: {
          type: 'string',
          description: 'Filter by status',
          enum: ['active', 'archived', 'trashed'],
          default: 'active'
        }
      }
    };
  }

  getDefaultFields() {
    return [
      'id',
      'title',
      'type',
      'created_at',
      'updated_at',
      'creator',
      'parent',
      'bucket',
      'activity_type'
    ];
  }

  async execute(args, basecampRequest) {
    const activityTypes = [
      'Comment', 
      'Document', 
      'Message', 
      'Schedule::Entry', 
      'Todo', 
      'Todolist', 
      'Upload', 
      'Vault'
    ];
    
    const limit = args.limit || 50;
    const itemsPerType = Math.ceil(limit / activityTypes.length);
    
    try {
      // Make parallel requests for all activity types
      const requests = activityTypes.map(async (type) => {
        let url = '/projects/recordings.json';
        const queryParams = new URLSearchParams();
        
        queryParams.append('type', type);
        if (args.projectId) queryParams.append('bucket', args.projectId);
        if (args.status) queryParams.append('status', args.status);
        queryParams.append('sort', 'created_at');
        queryParams.append('direction', 'desc');
        
        const queryString = queryParams.toString();
        if (queryString) {
          url += `?${queryString}`;
        }
        
        try {
          const recordings = await basecampRequest(url);
          // Take only the most recent items per type to stay within limit
          return recordings.slice(0, itemsPerType).map(recording => ({
            ...recording,
            activity_type: type
          }));
        } catch (error) {
          console.error(`Error fetching ${type} recordings:`, error);
          return [];
        }
      });
      
      // Wait for all requests to complete
      const results = await Promise.all(requests);
      
      // Flatten and combine all results
      const allActivity = results.flat();
      
      // Sort by created_at timestamp (most recent first)
      allActivity.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      
      // Return the most recent items up to the limit
      const latestActivity = allActivity.slice(0, limit);
      
      return { 
        activity: this.formatResponse(latestActivity, args),
        total_items: latestActivity.length,
        project_scope: args.projectId ? 'single_project' : 'all_projects',
        types_requested: activityTypes
      };
      
    } catch (error) {
      throw new Error(`Failed to fetch latest activity: ${error.message}`);
    }
  }
}