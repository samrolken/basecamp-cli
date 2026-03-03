/**
 * PeopleResolver - Resolves person names to IDs for CLI convenience
 *
 * Supports:
 * - Direct ID lookup: "12345" or "id:12345"
 * - Name lookup: "John Smith" or "name:John"
 * - Partial matching: "John" matches "John Smith" if unique
 */
export class PeopleResolver {
  constructor(getPeopleFn) {
    // Function to get people for a project: (projectId) => Promise<people[]>
    this.getPeopleFn = getPeopleFn;
    this.cache = new Map(); // projectId -> people[]
  }

  /**
   * Resolve an array of assignee inputs (names or IDs) to IDs
   * @param {Array} inputs - Array of names or IDs
   * @param {string} projectId - Project ID to look up people in
   * @returns {Promise<{ resolvedIds: string[], errors: string[] }>}
   */
  async resolveAssignees(inputs, projectId) {
    if (!inputs || inputs.length === 0) {
      return { resolvedIds: [], errors: [] };
    }

    const people = await this.getProjectPeople(projectId);
    const resolvedIds = [];
    const errors = [];

    for (const input of inputs) {
      try {
        const person = this.resolveSingle(input, people);
        resolvedIds.push(String(person.id));
      } catch (error) {
        errors.push(error.message);
      }
    }

    return { resolvedIds, errors };
  }

  /**
   * Resolve a single input to a person
   * @param {string|number} input - Name or ID
   * @param {Array} people - List of people to search
   * @returns {Object} Person object with id
   */
  resolveSingle(input, people) {
    const inputStr = String(input).trim();

    // Check for explicit prefix: "id:12345" or "name:John"
    if (inputStr.startsWith('id:')) {
      const id = inputStr.slice(3);
      const person = people.find(p => String(p.id) === id);
      if (!person) {
        throw new Error(`Person ID "${id}" not found in project`);
      }
      return person;
    }

    if (inputStr.startsWith('name:')) {
      const name = inputStr.slice(5);
      return this.resolveByName(name, people);
    }

    // If purely numeric, try as ID first
    if (/^\d+$/.test(inputStr)) {
      const person = people.find(p => String(p.id) === inputStr);
      if (person) return person;
      // Fall through to name resolution (in case someone has a numeric name)
    }

    // Try name resolution
    return this.resolveByName(inputStr, people);
  }

  /**
   * Resolve by name with progressive matching:
   * 1. Exact match (case-insensitive)
   * 2. Starts-with match
   * 3. Contains match
   */
  resolveByName(name, people) {
    const nameLower = name.toLowerCase();

    // Try exact match
    const exact = people.filter(p =>
      p.name.toLowerCase() === nameLower
    );
    if (exact.length === 1) return exact[0];
    if (exact.length > 1) {
      throw this.multipleMatchesError(name, exact);
    }

    // Try starts-with match
    const startsWith = people.filter(p =>
      p.name.toLowerCase().startsWith(nameLower)
    );
    if (startsWith.length === 1) return startsWith[0];
    if (startsWith.length > 1) {
      throw this.multipleMatchesError(name, startsWith);
    }

    // Try contains match
    const contains = people.filter(p =>
      p.name.toLowerCase().includes(nameLower)
    );
    if (contains.length === 1) return contains[0];
    if (contains.length > 1) {
      throw this.multipleMatchesError(name, contains);
    }

    // No match found
    throw this.noMatchError(name, people);
  }

  /**
   * Create error for multiple matches
   */
  multipleMatchesError(name, matches) {
    const list = matches.map(p => `  - ${p.name} (id: ${p.id})`).join('\n');
    return new Error(
      `"${name}" matches multiple people:\n${list}\n` +
      `Please be more specific or use the ID directly.`
    );
  }

  /**
   * Create error for no match with suggestions
   */
  noMatchError(name, people) {
    const suggestions = people.slice(0, 5).map(p =>
      `  - ${p.name} (id: ${p.id})`
    ).join('\n');
    return new Error(
      `Could not find person "${name}" in project\n` +
      `Available people:\n${suggestions}` +
      (people.length > 5 ? `\n  ... and ${people.length - 5} more` : '') +
      `\nUse 'basecamp people project -p <projectId>' to see all.`
    );
  }

  /**
   * Get people for a project (with caching)
   */
  async getProjectPeople(projectId) {
    if (this.cache.has(projectId)) {
      return this.cache.get(projectId);
    }

    const result = await this.getPeopleFn(projectId);
    // Handle both { people: [...] } and direct array responses
    const people = result.people || result;
    this.cache.set(projectId, people);
    return people;
  }
}
