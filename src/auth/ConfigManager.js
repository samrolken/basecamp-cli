import { promises as fs } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

const CONFIG_DIR = join(homedir(), '.basecamp');
const CONFIG_FILE = join(CONFIG_DIR, 'config.json');
const CONFIG_VERSION = 1;

/**
 * Manages the ~/.basecamp/config.json configuration file
 * Handles multi-account storage, defaults, and credential management
 */
export class ConfigManager {
  constructor() {
    this.configDir = CONFIG_DIR;
    this.configPath = CONFIG_FILE;
  }

  /**
   * Ensure the config directory exists with secure permissions
   */
  async ensureConfigDir() {
    await fs.mkdir(this.configDir, { mode: 0o700, recursive: true });
  }

  /**
   * Load the config file, returning empty config if it doesn't exist
   */
  async load() {
    try {
      const data = await fs.readFile(this.configPath, 'utf8');
      return JSON.parse(data);
    } catch (err) {
      if (err.code === 'ENOENT') {
        return this.getEmptyConfig();
      }
      throw new Error(`Failed to load config: ${err.message}`);
    }
  }

  /**
   * Save config atomically via temp file
   */
  async save(config) {
    await this.ensureConfigDir();
    const data = JSON.stringify(config, null, 2);
    const tempPath = `${this.configPath}.tmp`;
    await fs.writeFile(tempPath, data, { mode: 0o600 });
    await fs.rename(tempPath, this.configPath);
  }

  /**
   * Get empty config structure
   */
  getEmptyConfig() {
    return {
      version: CONFIG_VERSION,
      default_account: null,
      accounts: {}
    };
  }

  /**
   * Add a new account to the config
   */
  async addAccount(slug, accountData) {
    const config = await this.load();

    if (config.accounts[slug]) {
      throw new Error(`Account '${slug}' already exists. Use a different name or remove it first.`);
    }

    config.accounts[slug] = {
      ...accountData,
      created_at: new Date().toISOString(),
      last_used_at: new Date().toISOString()
    };

    // Set as default if it's the first account
    if (!config.default_account) {
      config.default_account = slug;
    }

    await this.save(config);
    return config;
  }

  /**
   * Update an existing account
   */
  async updateAccount(slug, updates) {
    const config = await this.load();

    if (!config.accounts[slug]) {
      throw new Error(`Account '${slug}' not found`);
    }

    config.accounts[slug] = {
      ...config.accounts[slug],
      ...updates
    };

    await this.save(config);
    return config;
  }

  /**
   * Remove an account from the config
   */
  async removeAccount(slug) {
    const config = await this.load();

    if (!config.accounts[slug]) {
      throw new Error(`Account '${slug}' not found`);
    }

    delete config.accounts[slug];

    // Clear default if we removed it
    if (config.default_account === slug) {
      const remaining = Object.keys(config.accounts);
      config.default_account = remaining[0] || null;
    }

    await this.save(config);
    return config;
  }

  /**
   * Set the default account
   */
  async setDefault(slug) {
    const config = await this.load();

    if (!config.accounts[slug]) {
      throw new Error(`Account '${slug}' not found`);
    }

    config.default_account = slug;
    await this.save(config);
    return config;
  }

  /**
   * Update the last_used_at timestamp for an account
   */
  async updateLastUsed(slug) {
    const config = await this.load();

    if (config.accounts[slug]) {
      config.accounts[slug].last_used_at = new Date().toISOString();
      await this.save(config);
    }
  }

  /**
   * Update tokens for an account
   */
  async updateTokens(slug, accessToken, refreshToken, expiresAt) {
    const config = await this.load();

    if (!config.accounts[slug]) {
      throw new Error(`Account '${slug}' not found`);
    }

    config.accounts[slug].access_token = accessToken;
    if (refreshToken) {
      config.accounts[slug].refresh_token = refreshToken;
    }
    if (expiresAt) {
      config.accounts[slug].token_expires_at = expiresAt;
    }

    await this.save(config);
  }

  /**
   * Get a specific account by slug
   */
  async getAccount(slug) {
    const config = await this.load();
    return config.accounts[slug] || null;
  }

  /**
   * Get all accounts
   */
  async getAllAccounts() {
    const config = await this.load();
    return config.accounts;
  }

  /**
   * Get the default account slug
   */
  async getDefaultSlug() {
    const config = await this.load();
    return config.default_account;
  }

  /**
   * Check if any accounts are configured
   */
  async hasAccounts() {
    const config = await this.load();
    return Object.keys(config.accounts).length > 0;
  }
}

// Export singleton instance for convenience
export const configManager = new ConfigManager();
