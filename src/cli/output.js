import Table from 'cli-table3';
import chalk from 'chalk';
import { processAttachments } from './utils/attachments.js';

/**
 * Format and output data based on options
 */
export function formatOutput(data, options = {}) {
  if (options.json) {
    // Parse bc-attachment tags into structured data for JSON output
    const processed = processAttachments(data);
    console.log(JSON.stringify(processed, null, 2));
    return;
  }

  // Handle null/undefined
  if (data === null || data === undefined) {
    console.log(chalk.dim('No data returned'));
    return;
  }

  // Handle string messages
  if (typeof data === 'string') {
    console.log(data);
    return;
  }

  // Handle arrays (list output)
  if (Array.isArray(data)) {
    if (data.length === 0) {
      console.log(chalk.yellow('No results found'));
      return;
    }
    printTable(data, options);
    return;
  }

  // Handle objects
  if (typeof data === 'object') {
    // Check for success messages
    if (data.success !== undefined) {
      if (data.success) {
        console.log(chalk.green(data.message || 'Success'));
      } else {
        console.log(chalk.red(data.message || 'Failed'));
      }
      return;
    }

    // Check for wrapped arrays (e.g., {projects: [...]} or {todos: [...]})
    const keys = Object.keys(data);
    if (keys.length === 1) {
      const value = data[keys[0]];
      if (Array.isArray(value)) {
        if (value.length === 0) {
          console.log(chalk.yellow('No results found'));
          return;
        }
        printTable(value, options);
        return;
      }
    }

    printKeyValue(data, options);
  }
}

/**
 * Print array data as a table
 */
function printTable(items, options = {}) {
  if (items.length === 0) return;

  // Determine columns from first item
  const firstItem = items[0];
  const allKeys = Object.keys(firstItem);

  // Prioritize certain columns
  const priorityKeys = ['id', 'name', 'title', 'content', 'status', 'completed', 'due_on', 'created_at'];
  const orderedKeys = [
    ...priorityKeys.filter(k => allKeys.includes(k)),
    ...allKeys.filter(k => !priorityKeys.includes(k))
  ];

  // Limit columns for readability (unless verbose)
  const columns = options.verbose ? orderedKeys : orderedKeys.slice(0, 6);

  // Calculate column widths
  const maxWidths = {};
  for (const key of columns) {
    maxWidths[key] = Math.min(
      50,
      Math.max(
        key.length,
        ...items.map(item => formatCellValue(item[key]).length)
      )
    );
  }

  // Create table
  const table = new Table({
    head: columns.map(c => chalk.cyan(formatColumnName(c))),
    style: {
      head: [],
      border: [],
      compact: true
    },
    colWidths: columns.map(c => Math.min(maxWidths[c] + 2, 52))
  });

  // Add rows
  for (const item of items) {
    const row = columns.map(col => truncate(formatCellValue(item[col]), 50));
    table.push(row);
  }

  console.log(table.toString());
  console.log(chalk.dim(`\n${items.length} item${items.length === 1 ? '' : 's'}`));
}

/**
 * Print single object as key-value pairs
 */
function printKeyValue(obj, options = {}) {
  const table = new Table({
    style: {
      head: [],
      border: [],
      compact: true
    }
  });

  for (const [key, value] of Object.entries(obj)) {
    const formattedKey = chalk.cyan(formatColumnName(key));
    const formattedValue = formatValue(value);
    table.push([formattedKey, formattedValue]);
  }

  console.log(table.toString());
}

/**
 * Format a column name for display
 */
function formatColumnName(name) {
  return name
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

/**
 * Format a cell value for table display
 */
function formatCellValue(value) {
  if (value === null || value === undefined) {
    return '';
  }

  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No';
  }

  if (typeof value === 'object') {
    // Handle nested objects (like creator, assignee)
    if (value.name) return value.name;
    if (value.title) return value.title;
    if (value.email_address) return value.email_address;
    if (Array.isArray(value)) {
      return value.map(v => v.name || v.title || v.id || v).join(', ');
    }
    return JSON.stringify(value);
  }

  // Format dates
  if (typeof value === 'string' && value.match(/^\d{4}-\d{2}-\d{2}/)) {
    return formatDate(value);
  }

  return String(value);
}

/**
 * Format a value with syntax highlighting
 */
function formatValue(value) {
  if (value === null || value === undefined) {
    return chalk.dim('null');
  }

  if (typeof value === 'string') {
    // Check if it's a date
    if (value.match(/^\d{4}-\d{2}-\d{2}/)) {
      return chalk.yellow(formatDate(value));
    }
    // Check if it's HTML
    if (value.includes('<') && value.includes('>')) {
      return stripHtml(value);
    }
    return value;
  }

  if (typeof value === 'number') {
    return chalk.yellow(String(value));
  }

  if (typeof value === 'boolean') {
    return value ? chalk.green('Yes') : chalk.red('No');
  }

  if (Array.isArray(value)) {
    if (value.length === 0) return chalk.dim('[]');
    return value.map(v => {
      if (typeof v === 'object' && v !== null) {
        return v.name || v.title || v.id || JSON.stringify(v);
      }
      return String(v);
    }).join(', ');
  }

  if (typeof value === 'object') {
    // Handle nested objects nicely
    if (value.name) return value.name;
    if (value.title) return value.title;
    return JSON.stringify(value, null, 2);
  }

  return String(value);
}

/**
 * Format a date string for display
 */
function formatDate(dateStr) {
  try {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now - date;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    // If today/yesterday/future, show relative
    if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays === -1) {
      return 'Tomorrow';
    } else if (diffDays < 0) {
      return `In ${-diffDays} days`;
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    }

    // Otherwise show date
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    });
  } catch {
    return dateStr;
  }
}

/**
 * Strip HTML tags from content
 */
function stripHtml(html) {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Truncate string to max length
 */
function truncate(str, maxLength) {
  if (!str) return '';
  const s = String(str);
  if (s.length <= maxLength) return s;
  return s.substring(0, maxLength - 3) + '...';
}

/**
 * Print a success message
 */
export function printSuccess(message) {
  console.log(chalk.green(`\u2713 ${message}`));
}

/**
 * Print an error message
 */
export function printError(message) {
  console.error(chalk.red(`\u2717 ${message}`));
}

/**
 * Print an info message
 */
export function printInfo(message) {
  console.log(chalk.blue(`\u2139 ${message}`));
}

/**
 * Print a warning message
 */
export function printWarning(message) {
  console.log(chalk.yellow(`\u26A0 ${message}`));
}
