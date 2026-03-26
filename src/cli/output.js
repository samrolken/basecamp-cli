import Table from 'cli-table3';
import chalk from 'chalk';
import { htmlToText, htmlToPlain } from './htmlToText.js';

// --- Field classification ---

const TITLE_KEYS = ['title', 'subject', 'name', 'summary'];
const IDENTITY_KEYS = ['id', 'type', 'status'];
const STATUS_KEYS = ['completed', 'visible_to_clients', 'pinned', 'inherits_status'];
const PEOPLE_KEYS = ['assignees', 'creator', 'participants', 'completion_subscribers'];
const DATE_KEYS = ['created_at', 'updated_at', 'due_on', 'starts_on', 'starts_at', 'ends_at'];
const COUNT_KEYS = ['comments_count', 'position', 'todos_count', 'completed_count'];
const REF_KEYS = ['parent', 'bucket', 'category', 'column', 'group'];
const URL_KEYS = ['url', 'app_url'];
const CONTENT_KEYS = ['content', 'description'];

function isHtml(value) {
  return typeof value === 'string' && /<[a-z][\s\S]*>/i.test(value);
}

function isLongContent(key, value) {
  if (CONTENT_KEYS.includes(key)) return true;
  if (typeof value === 'string' && isHtml(value) && value.length > 200) return true;
  return false;
}

// --- Date formatting ---

function formatDate(dateStr) {
  try {
    const date = new Date(dateStr);
    const now = new Date();
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    });
  } catch {
    return dateStr;
  }
}

function formatDateValue(value) {
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) {
    return formatDate(value);
  }
  return value;
}

// --- Value formatting for text mode ---

function formatPersonOrPeople(value) {
  if (Array.isArray(value)) {
    if (value.length === 0) return 'None';
    return value.map(v => v.name || v.title || v.id || String(v)).join(', ');
  }
  if (value && typeof value === 'object') {
    return value.name || value.title || value.email_address || JSON.stringify(value);
  }
  return String(value);
}

function formatRefValue(value) {
  if (value && typeof value === 'object') {
    return value.title || value.name || value.id || JSON.stringify(value);
  }
  return String(value ?? '');
}

function formatSimpleValue(value) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) return formatDate(value);
  if (typeof value === 'string' && isHtml(value)) return htmlToPlain(value);
  if (Array.isArray(value)) {
    if (value.length === 0) return 'None';
    return value.map(v => {
      if (v && typeof v === 'object') return v.name || v.title || v.id || JSON.stringify(v);
      return String(v);
    }).join(', ');
  }
  if (typeof value === 'object') {
    return value.name || value.title || value.id || JSON.stringify(value);
  }
  return String(value);
}

// --- Column name formatting ---

function formatColumnName(name) {
  return name
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

// --- Text mode: single item ---

function printSingleItem(obj) {
  const lines = [];

  // Find title
  let titleKey = null;
  let titleValue = null;
  for (const key of TITLE_KEYS) {
    if (obj[key] !== undefined && obj[key] !== null) {
      const val = String(obj[key]);
      // Only use as title if it's short (not long HTML content)
      if (!isHtml(val) || val.length < 200) {
        titleKey = key;
        titleValue = isHtml(val) ? htmlToPlain(val) : val;
        break;
      }
    }
  }

  // For todos, 'content' is the title (short text), 'description' is the body
  if (!titleKey && obj.content && typeof obj.content === 'string' && !isHtml(obj.content)) {
    titleKey = 'content';
    titleValue = obj.content;
  }

  if (titleValue) {
    lines.push(`# ${titleValue}`);
    lines.push('');
  }

  // Classify remaining fields
  const identityParts = [];
  const statusParts = [];
  const peopleParts = [];
  const dateParts = [];
  const countParts = [];
  const refParts = [];
  const urlParts = [];
  const contentBlocks = [];
  const otherParts = [];

  const processedKeys = new Set(titleKey ? [titleKey] : []);

  for (const [key, value] of Object.entries(obj)) {
    if (processedKeys.has(key)) continue;
    if (value === null || value === undefined) continue;

    if (IDENTITY_KEYS.includes(key)) {
      identityParts.push(`${formatColumnName(key)}: ${formatSimpleValue(value)}`);
    } else if (STATUS_KEYS.includes(key)) {
      statusParts.push(`${formatColumnName(key)}: ${typeof value === 'boolean' ? (value ? 'Yes' : 'No') : value}`);
    } else if (PEOPLE_KEYS.includes(key)) {
      peopleParts.push(`${formatColumnName(key)}: ${formatPersonOrPeople(value)}`);
    } else if (DATE_KEYS.includes(key)) {
      dateParts.push(`${formatColumnName(key)}: ${formatDateValue(value)}`);
    } else if (COUNT_KEYS.includes(key)) {
      countParts.push(`${formatColumnName(key)}: ${value}`);
    } else if (REF_KEYS.includes(key)) {
      refParts.push(`${formatColumnName(key)}: ${formatRefValue(value)}`);
    } else if (URL_KEYS.includes(key)) {
      urlParts.push(`${formatColumnName(key)}: ${value}`);
    } else if (isLongContent(key, value)) {
      const converted = typeof value === 'string' && isHtml(value) ? htmlToText(value) : String(value);
      if (converted.trim()) {
        contentBlocks.push({ key, text: converted.trim() });
      }
    } else if (typeof value === 'object' && !Array.isArray(value)) {
      // Complex nested object — show as sub-section
      otherParts.push({ key, value });
    } else if (Array.isArray(value) && value.length > 0 && typeof value[0] === 'object') {
      otherParts.push({ key, value });
    } else {
      // Simple scalar or short string
      const display = formatSimpleValue(value);
      if (display) {
        countParts.push(`${formatColumnName(key)}: ${display}`);
      }
    }
  }

  // Render metadata lines
  if (identityParts.length > 0) lines.push(identityParts.join('  |  '));
  if (statusParts.length > 0) lines.push(statusParts.join('  |  '));
  if (peopleParts.length > 0) {
    for (const part of peopleParts) lines.push(part);
  }
  if (dateParts.length > 0) lines.push(dateParts.join('  |  '));
  if (countParts.length > 0) lines.push(countParts.join('  |  '));
  if (refParts.length > 0) lines.push(refParts.join('  |  '));
  if (urlParts.length > 0) {
    for (const part of urlParts) lines.push(part);
  }

  // Content blocks
  for (const block of contentBlocks) {
    lines.push('');
    // If the content already starts with a heading, don't add another
    if (!block.text.startsWith('#')) {
      lines.push(`## ${formatColumnName(block.key)}`);
    }
    lines.push(block.text);
  }

  // Other complex fields
  for (const { key, value } of otherParts) {
    lines.push('');
    lines.push(`## ${formatColumnName(key)}`);
    if (Array.isArray(value)) {
      for (const item of value) {
        if (typeof item === 'object' && item !== null) {
          const label = item.name || item.title || item.id || '';
          const extra = [];
          if (item.enabled !== undefined) extra.push(item.enabled ? 'enabled' : 'disabled');
          if (item.id) extra.push(`id: ${item.id}`);
          lines.push(`- ${label}${extra.length ? ' (' + extra.join(', ') + ')' : ''}`);
        } else {
          lines.push(`- ${item}`);
        }
      }
    } else {
      lines.push(formatSimpleValue(value));
    }
  }

  console.log(lines.join('\n'));
}

// --- Text mode: list of items ---

function printItemList(items, collectionName) {
  const label = collectionName || 'items';
  const lines = [];
  lines.push(`${items.length} ${label}`);
  lines.push('='.repeat(Math.min(40, label.length + String(items.length).length + 1)));
  lines.push('');

  for (const item of items) {
    // Line 1: [id] title
    const id = item.id || '';
    const title = pickTitle(item);
    lines.push(`[${id}] ${title}`);

    // Line 2: key metadata
    const meta = [];
    if (item.completed !== undefined) meta.push(`Completed: ${item.completed ? 'Yes' : 'No'}`);
    if (item.status && item.status !== 'active') meta.push(`Status: ${item.status}`);
    if (item.creator) meta.push(`By: ${formatPersonOrPeople(item.creator)}`);
    if (item.assignees && Array.isArray(item.assignees) && item.assignees.length > 0) {
      meta.push(`Assigned: ${formatPersonOrPeople(item.assignees)}`);
    }
    if (item.due_on) meta.push(`Due: ${formatDate(item.due_on)}`);
    if (item.created_at) meta.push(`Created: ${formatDate(item.created_at)}`);
    if (item.role) meta.push(`Role: ${item.role}`);
    if (item.admin) meta.push('Admin');
    if (item.email_address) meta.push(item.email_address);
    if (meta.length > 0) {
      lines.push(`  ${meta.join('  |  ')}`);
    }

    // Line 3: content preview
    const preview = pickContentPreview(item);
    if (preview) {
      lines.push(`  ${truncate(preview, 150)}`);
    }

    lines.push('');
  }

  console.log(lines.join('\n').trimEnd());
}

function pickTitle(item) {
  for (const key of TITLE_KEYS) {
    if (item[key]) {
      const val = String(item[key]);
      return isHtml(val) ? htmlToPlain(val) : val;
    }
  }
  // For todos, content is the title
  if (item.content && typeof item.content === 'string') {
    return isHtml(item.content) ? htmlToPlain(item.content) : item.content;
  }
  return '(untitled)';
}

function pickContentPreview(item) {
  // Look for description or content that wasn't used as title
  const titleKey = TITLE_KEYS.find(k => item[k]);
  for (const key of ['description', 'content']) {
    if (item[key] && key !== titleKey) {
      const val = String(item[key]);
      const plain = isHtml(val) ? htmlToPlain(val) : val;
      if (plain.length > 0) return plain;
    }
  }
  return null;
}

// --- Guess collection name from data shape ---

function guessCollectionName(items) {
  if (items.length === 0) return 'items';
  const first = items[0];
  if (first.type) {
    const typeName = String(first.type);
    // e.g. "Kanban::Card" → "cards", "Todo" → "todos"
    const base = typeName.includes('::') ? typeName.split('::').pop() : typeName;
    return base.toLowerCase() + 's';
  }
  if (first.email_address) return 'people';
  if (first.content && first.completed !== undefined) return 'todos';
  if (first.subject) return 'messages';
  return 'items';
}

// --- Main entry point ---

/**
 * Format and output data based on options
 */
export function formatOutput(data, options = {}) {
  const format = resolveFormat(options);

  if (format === 'json') {
    console.log(JSON.stringify(data, null, 2));
    return;
  }

  // Handle null/undefined
  if (data === null || data === undefined) {
    console.log('No data returned');
    return;
  }

  // Handle string messages
  if (typeof data === 'string') {
    console.log(data);
    return;
  }

  // Handle arrays
  if (Array.isArray(data)) {
    if (data.length === 0) {
      console.log('No results found');
      return;
    }
    if (format === 'table') {
      printTable(data, options);
    } else {
      printItemList(data, guessCollectionName(data));
    }
    return;
  }

  // Handle objects
  if (typeof data === 'object') {
    // Check for success messages
    if (data.success !== undefined) {
      console.log(data.success ? (data.message || 'Success') : (data.message || 'Failed'));
      return;
    }

    // Check for wrapped arrays (e.g., {projects: [...]} or {todos: [...]})
    const keys = Object.keys(data);
    if (keys.length === 1) {
      const key = keys[0];
      const value = data[key];
      if (Array.isArray(value)) {
        if (value.length === 0) {
          console.log('No results found');
          return;
        }
        if (format === 'table') {
          printTable(value, options);
        } else {
          printItemList(value, key);
        }
        return;
      }
      // Single wrapped object (e.g., {todo: {...}})
      if (typeof value === 'object' && value !== null) {
        if (format === 'table') {
          printKeyValue(value, options);
        } else {
          printSingleItem(value);
        }
        return;
      }
    }

    if (format === 'table') {
      printKeyValue(data, options);
    } else {
      printSingleItem(data);
    }
  }
}

function resolveFormat(options) {
  if (options.json || options.format === 'json') return 'json';
  if (options.format === 'table') return 'table';
  if (options.format === 'text' || !options.format) return 'text';
  return 'text';
}

// --- Legacy table mode ---

/**
 * Print array data as a table
 */
function printTable(items, options = {}) {
  if (items.length === 0) return;

  const firstItem = items[0];
  const allKeys = Object.keys(firstItem);

  const priorityKeys = ['id', 'name', 'title', 'content', 'status', 'completed', 'due_on', 'created_at'];
  const orderedKeys = [
    ...priorityKeys.filter(k => allKeys.includes(k)),
    ...allKeys.filter(k => !priorityKeys.includes(k))
  ];

  const columns = options.verbose ? orderedKeys : orderedKeys.slice(0, 6);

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

  const table = new Table({
    head: columns.map(c => chalk.cyan(formatColumnName(c))),
    style: { head: [], border: [], compact: true },
    colWidths: columns.map(c => Math.min(maxWidths[c] + 2, 52))
  });

  for (const item of items) {
    const row = columns.map(col => truncate(formatCellValue(item[col]), 50));
    table.push(row);
  }

  console.log(table.toString());
  console.log(chalk.dim(`\n${items.length} item${items.length === 1 ? '' : 's'}`));
}

/**
 * Print single object as key-value pairs (table mode)
 */
function printKeyValue(obj, options = {}) {
  const table = new Table({
    style: { head: [], border: [], compact: true }
  });

  for (const [key, value] of Object.entries(obj)) {
    const formattedKey = chalk.cyan(formatColumnName(key));
    const formattedValue = formatValue(value);
    table.push([formattedKey, formattedValue]);
  }

  console.log(table.toString());
}

/**
 * Format a cell value for table display
 */
function formatCellValue(value) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';

  if (typeof value === 'string') {
    if (/^\d{4}-\d{2}-\d{2}/.test(value)) return formatDate(value);
    if (isHtml(value)) return htmlToPlain(value);
    return value;
  }

  if (typeof value === 'object') {
    if (value.name) return value.name;
    if (value.title) return value.title;
    if (value.email_address) return value.email_address;
    if (Array.isArray(value)) {
      return value.map(v => v.name || v.title || v.id || (typeof v === 'object' ? JSON.stringify(v) : v)).join(', ');
    }
    // Avoid [object Object] — extract something meaningful
    const meaningful = value.id || value.description || value.content;
    if (meaningful) return truncate(String(meaningful), 50);
    return JSON.stringify(value);
  }

  return String(value);
}

/**
 * Format a value with syntax highlighting (table mode)
 */
function formatValue(value) {
  if (value === null || value === undefined) return chalk.dim('null');

  if (typeof value === 'string') {
    if (/^\d{4}-\d{2}-\d{2}/.test(value)) return chalk.yellow(formatDate(value));
    if (isHtml(value)) return htmlToPlain(value);
    return value;
  }

  if (typeof value === 'number') return chalk.yellow(String(value));
  if (typeof value === 'boolean') return value ? chalk.green('Yes') : chalk.red('No');

  if (Array.isArray(value)) {
    if (value.length === 0) return chalk.dim('[]');
    return value.map(v => {
      if (typeof v === 'object' && v !== null) return v.name || v.title || v.id || JSON.stringify(v);
      return String(v);
    }).join(', ');
  }

  if (typeof value === 'object') {
    if (value.name) return value.name;
    if (value.title) return value.title;
    return JSON.stringify(value, null, 2);
  }

  return String(value);
}

// --- Utilities ---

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
