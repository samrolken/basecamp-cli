import { promises as fs } from 'fs';
import { dirname } from 'path';
import { SessionManager } from '../auth/SessionManager.js';
import { ConfigManager } from '../auth/ConfigManager.js';
import { processAttachments } from './parser.js';

/**
 * Processes API responses to automatically download inline attachments
 * and add local file paths when session credentials are configured.
 */
export class AttachmentProcessor {
  /**
   * @param {string|null} accountId - Basecamp account ID (for MCP mode)
   * @param {string|null} accountSlug - Account slug (for CLI mode, takes precedence)
   */
  constructor(accountId = null, accountSlug = null) {
    this.accountId = accountId;
    this.accountSlug = accountSlug;
    this.sessionManager = new SessionManager();
    this.configManager = new ConfigManager();
    this.cacheDir = '/tmp/basecamp-attachments';
    this._resolvedSlug = null;
  }

  /**
   * Main entry point - process API response and download attachments
   * @param {Object|Array} data - Raw API response
   * @returns {Promise<Object|Array>} Processed response with local_path fields
   */
  async processResponse(data) {
    // First, parse attachments from HTML using existing logic
    const processed = processAttachments(data);

    // Resolve account slug (needed for SessionManager)
    const slug = await this.getAccountSlug();
    if (!slug) {
      // No account configured - return parsed data without downloading
      return processed;
    }

    // Check if session is configured
    const hasSession = await this.sessionManager.hasSession(slug);
    if (!hasSession) {
      // No session - return parsed data without downloading
      return processed;
    }

    // Download attachments and add local paths
    await this.downloadAttachmentsRecursive(processed, slug);

    return processed;
  }

  /**
   * Resolve account slug from accountId or return provided slug
   */
  async getAccountSlug() {
    // If slug was provided directly (CLI mode), use it
    if (this.accountSlug) {
      return this.accountSlug;
    }

    // If already resolved, return cached value
    if (this._resolvedSlug !== null) {
      return this._resolvedSlug;
    }

    // If no accountId, can't resolve
    if (!this.accountId) {
      this._resolvedSlug = '';
      return null;
    }

    // Look up slug from config by accountId
    try {
      const config = await this.configManager.load();
      for (const [slug, account] of Object.entries(config.accounts || {})) {
        if (account.account_id === this.accountId) {
          this._resolvedSlug = slug;
          return slug;
        }
      }
    } catch {
      // Config not found or invalid
    }

    this._resolvedSlug = '';
    return null;
  }

  /**
   * Recursively find and download attachments in data structure
   */
  async downloadAttachmentsRecursive(data, accountSlug) {
    if (!data || typeof data !== 'object') return;

    if (Array.isArray(data)) {
      for (const item of data) {
        await this.downloadAttachmentsRecursive(item, accountSlug);
      }
      return;
    }

    // Check for attachments array in this object
    if (Array.isArray(data.attachments)) {
      for (const attachment of data.attachments) {
        if (attachment.requires_browser_auth && attachment.download_url) {
          try {
            const localPath = await this.downloadToCache(attachment, accountSlug);
            if (localPath) {
              attachment.local_path = localPath;
            }
          } catch (error) {
            // Log error but continue - don't fail the whole response
            console.error(`Failed to download attachment ${attachment.filename}: ${error.message}`);
          }
        }
      }
    }

    // Recurse into nested objects
    for (const value of Object.values(data)) {
      if (value && typeof value === 'object') {
        await this.downloadAttachmentsRecursive(value, accountSlug);
      }
    }
  }

  /**
   * Download attachment to cache directory
   * @returns {Promise<string|null>} Local file path or null if download failed
   */
  async downloadToCache(attachment, accountSlug) {
    const cachePath = this.getCachePath(attachment);

    // Check if already cached
    try {
      await fs.access(cachePath);
      return cachePath; // File exists, return cached path
    } catch {
      // File doesn't exist, need to download
    }

    // Ensure cache directory exists
    await fs.mkdir(dirname(cachePath), { recursive: true });

    // Download using session cookies
    const response = await this.sessionManager.downloadWithSession(
      attachment.download_url,
      accountSlug
    );

    // Save to file
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    await fs.writeFile(cachePath, buffer);

    return cachePath;
  }

  /**
   * Generate cache path for an attachment
   * Format: /tmp/basecamp-attachments/{safeSgid}_{filename}
   */
  getCachePath(attachment) {
    // Sanitize SGID for filesystem (keep first 20 alphanumeric chars)
    const safeSgid = (attachment.sgid || 'unknown')
      .replace(/[^a-zA-Z0-9]/g, '')
      .slice(0, 20);

    // Sanitize filename (remove dangerous chars, keep extension)
    const safeFilename = (attachment.filename || 'attachment')
      .replace(/[^a-zA-Z0-9._-]/g, '_')
      .slice(0, 100);

    return `${this.cacheDir}/${safeSgid}_${safeFilename}`;
  }
}
