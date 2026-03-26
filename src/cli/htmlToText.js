/**
 * Convert Basecamp HTML content to markdown-ish text.
 * Zero dependencies — handles the specific HTML elements Basecamp uses.
 */

const ENTITIES = {
  '&nbsp;': ' ',
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
  '&#x27;': "'",
  '&mdash;': '—',
  '&ndash;': '–',
  '&hellip;': '…',
  '&lsquo;': '\u2018',
  '&rsquo;': '\u2019',
  '&ldquo;': '\u201C',
  '&rdquo;': '\u201D',
};

function decodeEntities(str) {
  let result = str;
  for (const [entity, char] of Object.entries(ENTITIES)) {
    result = result.replaceAll(entity, char);
  }
  // Numeric entities
  result = result.replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)));
  result = result.replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
  return result;
}

/**
 * Convert HTML to markdown-ish readable text.
 */
export function htmlToText(html) {
  if (!html || typeof html !== 'string') return '';

  let text = html;

  // Normalize line endings
  text = text.replace(/\r\n/g, '\n');

  // Headings
  text = text.replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, '\n# $1\n');
  text = text.replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, '\n## $1\n');
  text = text.replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, '\n### $1\n');
  text = text.replace(/<h4[^>]*>([\s\S]*?)<\/h4>/gi, '\n#### $1\n');

  // Fenced code blocks (pre > code) — must come before inline code
  text = text.replace(/<pre[^>]*>\s*<code[^>]*>([\s\S]*?)<\/code>\s*<\/pre>/gi, (_, code) => {
    return '\n```\n' + decodeEntities(code.replace(/<[^>]*>/g, '')).trim() + '\n```\n';
  });

  // Inline code
  text = text.replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, (_, code) => {
    return '`' + code.replace(/<[^>]*>/g, '') + '`';
  });

  // Blockquote
  text = text.replace(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi, (_, content) => {
    const inner = content.replace(/<[^>]*>/g, '').trim();
    return '\n' + inner.split('\n').map(line => '> ' + line).join('\n') + '\n';
  });

  // Bold / strong
  text = text.replace(/<(?:strong|b)(?:\s[^>]*)?>([\s\S]*?)<\/(?:strong|b)>/gi, '**$1**');

  // Italic / em
  text = text.replace(/<(?:em|i)(?:\s[^>]*)?>([\s\S]*?)<\/(?:em|i)>/gi, '*$1*');

  // Links
  text = text.replace(/<a\s[^>]*href=["']([^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi, (_, url, label) => {
    const cleanLabel = label.replace(/<[^>]*>/g, '').trim();
    if (!cleanLabel || cleanLabel === url) return url;
    return `${cleanLabel} (${url})`;
  });

  // Ordered lists — number the items
  text = text.replace(/<ol[^>]*>([\s\S]*?)<\/ol>/gi, (_, inner) => {
    let counter = 0;
    const items = inner.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_, item) => {
      counter++;
      return `${counter}. ${item.replace(/<[^>]*>/g, '').trim()}\n`;
    });
    return '\n' + items.replace(/<[^>]*>/g, '') + '\n';
  });

  // Unordered lists
  text = text.replace(/<ul[^>]*>([\s\S]*?)<\/ul>/gi, (_, inner) => {
    const items = inner.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_, item) => {
      return `- ${item.replace(/<[^>]*>/g, '').trim()}\n`;
    });
    return '\n' + items.replace(/<[^>]*>/g, '') + '\n';
  });

  // Stray <li> outside lists
  text = text.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, '- $1\n');

  // <hr>
  text = text.replace(/<hr\s*\/?>/gi, '\n---\n');

  // <br>
  text = text.replace(/<br\s*\/?>/gi, '\n');

  // <p> — double newline
  text = text.replace(/<\/p>/gi, '\n\n');
  text = text.replace(/<p[^>]*>/gi, '');

  // <div> — newline
  text = text.replace(/<\/div>/gi, '\n');
  text = text.replace(/<div[^>]*>/gi, '');

  // bc-attachment — extract caption or strip
  text = text.replace(/<bc-attachment[^>]*>([\s\S]*?)<\/bc-attachment>/gi, (_, inner) => {
    const caption = inner.replace(/<[^>]*>/g, '').trim();
    return caption ? `[Attachment: ${caption}]` : '[Attachment]';
  });

  // Strip remaining tags
  text = text.replace(/<[^>]*>/g, '');

  // Decode entities
  text = decodeEntities(text);

  // Collapse 3+ consecutive newlines to 2
  text = text.replace(/\n{3,}/g, '\n\n');

  // Trim leading/trailing whitespace per line, but preserve blank lines
  text = text.split('\n').map(line => line.trimEnd()).join('\n');

  return text.trim();
}

/**
 * Strip all HTML to plain text — for compact list previews.
 */
export function htmlToPlain(html) {
  if (!html || typeof html !== 'string') return '';

  let text = html;
  // Add spaces where block elements end
  text = text.replace(/<\/(?:p|div|li|h[1-6]|br|blockquote|pre)[^>]*>/gi, ' ');
  text = text.replace(/<br\s*\/?>/gi, ' ');
  // Strip all tags
  text = text.replace(/<[^>]*>/g, '');
  // Decode entities
  text = decodeEntities(text);
  // Collapse whitespace
  text = text.replace(/\s+/g, ' ').trim();
  return text;
}
