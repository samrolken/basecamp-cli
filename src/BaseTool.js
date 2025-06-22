/**
 * Base class for all Basecamp MCP tools
 * Provides standardized response formatting with three modes:
 * 1. Default - returns only essential fields defined by each tool
 * 2. Custom - returns only fields specified in the fields parameter
 * 3. Verbose - returns entire API response unchanged
 */
export class BaseTool {
  constructor() {
    if (this.constructor === BaseTool) {
      throw new Error('BaseTool is an abstract class and cannot be instantiated directly');
    }
  }

  /**
   * Tool metadata - must be overridden by subclasses
   */
  static get metadata() {
    throw new Error('Subclass must define static metadata property with name and description');
  }

  /**
   * Get the default fields for this tool's response
   * Must be overridden by subclasses
   * @returns {string[]} Array of field names to include in default response
   */
  getDefaultFields() {
    throw new Error('Subclass must implement getDefaultFields()');
  }

  /**
   * Get the input schema for this tool
   * Can be overridden by subclasses to add custom parameters
   * @returns {Object} JSON Schema for tool input
   */
  static getInputSchema() {
    return {
      type: 'object',
      properties: {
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
      required: []
    };
  }

  /**
   * Execute the tool's main logic
   * Must be overridden by subclasses
   * @param {Object} args - Tool arguments
   * @param {Function} basecampRequest - Function to make API requests
   * @returns {Promise<Object>} Tool response
   */
  async execute(args, basecampRequest) {
    throw new Error('Subclass must implement execute()');
  }

  /**
   * Format the response based on the requested mode
   * @param {Object|Array} data - Raw API response data
   * @param {Object} args - Tool arguments including verbose and fields
   * @returns {Object|Array} Formatted response
   */
  formatResponse(data, args = {}) {
    // Verbose mode - return everything
    if (args.verbose === true || args.verbose === 'true') {
      return data;
    }

    let result;
    
    // Custom fields mode
    if (args.fields) {
      const fieldList = args.fields.split(',').map(f => f.trim());
      result = this.pickFields(data, fieldList);
    } else {
      // Default mode - use tool-defined fields
      result = this.pickFields(data, this.getDefaultFields());
    }
    
    // Simplify nested objects in non-verbose mode
    return this.simplifyNestedObjects(result);
  }

  /**
   * Pick specific fields from an object or array of objects
   * @param {Object|Array} data - Source data
   * @param {string[]} fields - Fields to extract
   * @returns {Object|Array} Data with only specified fields
   */
  pickFields(data, fields) {
    if (!data) return data;

    // Handle arrays
    if (Array.isArray(data)) {
      return data.map(item => this.pickFields(item, fields));
    }

    // Handle objects
    if (typeof data === 'object') {
      const result = {};
      
      for (const field of fields) {
        // Support nested field access with dot notation
        if (field.includes('.')) {
          const parts = field.split('.');
          let value = data;
          
          for (const part of parts) {
            value = value?.[part];
            if (value === undefined) break;
          }
          
          if (value !== undefined) {
            // Set nested value in result
            let target = result;
            for (let i = 0; i < parts.length - 1; i++) {
              target[parts[i]] = target[parts[i]] || {};
              target = target[parts[i]];
            }
            target[parts[parts.length - 1]] = value;
          }
        } else {
          // Simple field access
          if (data[field] !== undefined) {
            result[field] = data[field];
          }
        }
      }
      
      return result;
    }

    // Return primitive values unchanged
    return data;
  }

  /**
   * Simplify common nested objects to essential fields only
   * @param {Object|Array} data - Data that may contain nested objects
   * @returns {Object|Array} Data with simplified nested objects
   */
  simplifyNestedObjects(data) {
    if (!data) return data;
    
    // Handle arrays
    if (Array.isArray(data)) {
      return data.map(item => this.simplifyNestedObjects(item));
    }
    
    // Only process objects
    if (typeof data !== 'object') {
      return data;
    }
    
    const result = {};
    
    for (const [key, value] of Object.entries(data)) {
      if (value === null || value === undefined) {
        result[key] = value;
        continue;
      }
      
      // Check if this is a nested object that should be simplified
      if (typeof value === 'object' && !Array.isArray(value)) {
        // Person-like objects (creator, assignee, participant, etc.)
        if (value.name && value.id && (value.email_address !== undefined || value.personable_type)) {
          result[key] = {
            id: value.id,
            name: value.name
          };
          
          // Include useful fields if present
          if (value.email_address) result[key].email_address = value.email_address;
          if (value.title) result[key].title = value.title;
          if (value.company) {
            // Simplify company too
            result[key].company = typeof value.company === 'object' ? value.company.name : value.company;
          }
        }
        // Company objects
        else if (key === 'company' && value.name) {
          result[key] = {
            id: value.id,
            name: value.name
          };
        }
        // Category objects
        else if (key === 'category' && value.name) {
          result[key] = {
            id: value.id,
            name: value.name
          };
          if (value.color) result[key].color = value.color;
        }
        // Parent references
        else if (key === 'parent' && value.type) {
          result[key] = {
            id: value.id,
            type: value.type,
            title: value.title || value.name
          };
        }
        // Arrays of person objects (assignees, participants, etc.)
        else if (Array.isArray(value)) {
          result[key] = this.simplifyNestedObjects(value);
        }
        // Keep other objects as-is
        else {
          result[key] = value;
        }
      }
      // Arrays
      else if (Array.isArray(value)) {
        result[key] = this.simplifyNestedObjects(value);
      }
      // Primitive values
      else {
        result[key] = value;
      }
    }
    
    return result;
  }

  /**
   * Create a standard tool definition object for MCP
   * @returns {Object} Tool definition with name, description, inputSchema, and handler
   */
  static createToolDefinition() {
    const ToolClass = this;
    const metadata = ToolClass.metadata;
    const baseSchema = BaseTool.getInputSchema();
    const customSchema = ToolClass.getInputSchema();

    // Merge schemas - custom properties override base
    const mergedSchema = {
      ...baseSchema,
      properties: {
        ...baseSchema.properties,
        ...customSchema.properties
      },
      required: customSchema.required || []
    };

    return {
      name: metadata.name,
      description: metadata.description,
      inputSchema: mergedSchema,
      handler: async (args, basecampRequest) => {
        const instance = new ToolClass();
        return instance.execute(args, basecampRequest);
      }
    };
  }
}