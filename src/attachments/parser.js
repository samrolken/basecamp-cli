/**
 * Parse <bc-attachment> tags from HTML content
 * Returns { cleanContent, attachments }
 *
 * NOTE: Inline attachments (embedded in cards/messages/docs) use Basecamp's
 * blob storage (storage.3.basecamp.com) which requires browser session cookies.
 * OAuth tokens do NOT work for these URLs - only for vault uploads via the API.
 */
export function parseAttachments(html) {
  if (!html || typeof html !== 'string') {
    return { cleanContent: html, attachments: [] };
  }

  const attachments = [];
  // Match bc-attachment tags - they may contain figure/img content or be empty
  const regex = /<bc-attachment([^>]*)>[\s\S]*?<\/bc-attachment>/g;

  let match;
  while ((match = regex.exec(html)) !== null) {
    const attrs = parseAttributes(match[1]);
    const downloadUrl = attrs.href;
    const requiresBrowserAuth = downloadUrl && downloadUrl.includes('storage.3.basecamp.com');

    attachments.push({
      sgid: attrs.sgid,
      type: attrs['content-type'],
      filename: attrs.filename,
      filesize: attrs.filesize ? parseInt(attrs.filesize, 10) : null,
      width: attrs.width ? parseInt(attrs.width, 10) : null,
      height: attrs.height ? parseInt(attrs.height, 10) : null,
      preview_url: attrs.url,
      download_url: downloadUrl,
      previewable: attrs.previewable === 'true',
      requires_browser_auth: requiresBrowserAuth
    });
  }

  // Remove bc-attachment tags (including any inner content) from content
  const cleanContent = html
    .replace(/<bc-attachment[^>]*>[\s\S]*?<\/bc-attachment>/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  return { cleanContent, attachments };
}

/**
 * Parse HTML-style attributes from a string
 */
function parseAttributes(attrString) {
  const attrs = {};
  // Match attribute="value" patterns, handling multi-line
  const regex = /(\S+)="([^"]*)"/g;
  let match;
  while ((match = regex.exec(attrString)) !== null) {
    attrs[match[1]] = match[2];
  }
  return attrs;
}

/**
 * Recursively process an object, parsing attachments from content/description fields
 */
export function processAttachments(data) {
  if (!data || typeof data !== 'object') return data;

  if (Array.isArray(data)) {
    return data.map(processAttachments);
  }

  const result = { ...data };
  const allAttachments = [];

  // Check both 'content' and 'description' fields for bc-attachment tags
  // Basecamp returns attachments in 'description' (raw) but not in 'content' (stripped)
  for (const field of ['content', 'description']) {
    if (result[field] && typeof result[field] === 'string' &&
        result[field].includes('<bc-attachment')) {
      const { cleanContent, attachments } = parseAttachments(result[field]);
      result[field] = cleanContent;
      allAttachments.push(...attachments);
    }
  }

  // Add unique attachments (dedupe by sgid)
  if (allAttachments.length > 0) {
    const seen = new Set();
    result.attachments = allAttachments.filter(a => {
      if (seen.has(a.sgid)) return false;
      seen.add(a.sgid);
      return true;
    });
  }

  // Recurse into nested objects
  for (const [key, value] of Object.entries(result)) {
    if (value && typeof value === 'object') {
      result[key] = processAttachments(value);
    }
  }

  return result;
}
