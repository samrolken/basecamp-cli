import { ConfigManager } from './ConfigManager.js';
import { TokenManager } from './TokenManager.js';
import dotenv from 'dotenv';

// Load .env for legacy fallback
dotenv.config();

/**
 * Resolves which account to use based on priority order:
 * 1. CLI flag (--account)
 * 2. Environment variable (BASECAMP_ACCOUNT)
 * 3. Config file default
 * 4. First account in config
 * 5. Legacy .env fallback
 */
export class AccountResolver {
  constructor(configManager = null, tokenManager = null) {
    this.configManager = configManager || new ConfigManager();
    this.tokenManager = tokenManager || new TokenManager(this.configManager);
  }

  /**
   * Resolve which account slug to use
   * Returns { slug, source, isLegacy }
   */
  async resolve(options = {}) {
    const { accountFlag } = options;

    // 1. CLI flag
    if (accountFlag) {
      return { slug: accountFlag, source: 'cli-flag' };
    }

    // 2. Environment variable
    if (process.env.BASECAMP_ACCOUNT) {
      return { slug: process.env.BASECAMP_ACCOUNT, source: 'env-var' };
    }

    // 3 & 4. Config file
    const config = await this.configManager.load();

    if (config.default_account && config.accounts[config.default_account]) {
      return { slug: config.default_account, source: 'config-default' };
    }

    const accountSlugs = Object.keys(config.accounts);
    if (accountSlugs.length > 0) {
      return { slug: accountSlugs[0], source: 'config-first' };
    }

    // 5. Legacy .env fallback
    if (process.env.BASECAMP_ACCESS_TOKEN && process.env.BASECAMP_ACCOUNT_ID) {
      return { slug: null, source: 'legacy-env', isLegacy: true };
    }

    return { slug: null, source: 'none' };
  }

  /**
   * Get the full account configuration
   * Returns { slug, account, source }
   */
  async getAccount(options = {}) {
    const resolved = await this.resolve(options);

    // Handle legacy .env mode
    if (resolved.isLegacy) {
      return {
        slug: '_legacy',
        account: {
          name: 'Legacy Account (from .env)',
          account_id: process.env.BASECAMP_ACCOUNT_ID,
          access_token: process.env.BASECAMP_ACCESS_TOKEN,
          refresh_token: process.env.BASECAMP_REFRESH_TOKEN,
          client_id: process.env.BASECAMP_CLIENT_ID,
          client_secret: process.env.BASECAMP_CLIENT_SECRET,
          identity: null
        },
        source: 'legacy-env',
        isLegacy: true
      };
    }

    // No account found
    if (!resolved.slug) {
      throw new Error(
        'No Basecamp account configured.\n' +
        'Run "basecamp auth login" to add an account, or set up a .env file.'
      );
    }

    // Get account from config
    const account = await this.configManager.getAccount(resolved.slug);

    if (!account) {
      throw new Error(
        `Account '${resolved.slug}' not found in config.\n` +
        'Run "basecamp auth list" to see available accounts.'
      );
    }

    return {
      slug: resolved.slug,
      account,
      source: resolved.source,
      isLegacy: false
    };
  }

  /**
   * Get a valid access token for the resolved account, with auto-refresh
   */
  async getValidToken(options = {}) {
    const { slug, account, isLegacy } = await this.getAccount(options);

    // Legacy mode: just return the token (no auto-refresh)
    if (isLegacy) {
      return {
        token: account.access_token,
        accountId: account.account_id,
        slug: '_legacy',
        isLegacy: true
      };
    }

    // Get valid token (with auto-refresh)
    const token = await this.tokenManager.getValidToken(slug);

    // Update last used timestamp
    await this.configManager.updateLastUsed(slug);

    return {
      token,
      accountId: account.account_id,
      slug,
      isLegacy: false
    };
  }

  /**
   * Create basecampRequest for MCP server
   * Returns basecampRequest function along with accountId for tool registry
   * Uses same resolution priority as CLI with auto-refresh capability
   */
  async createBasecampRequestForMCP() {
    const basecampRequest = await this.createBasecampRequest();
    const { accountId, slug, isLegacy } = await this.getValidToken();

    return { basecampRequest, accountId, slug, isLegacy };
  }

  /**
   * Create a basecampRequest function configured for the resolved account
   */
  async createBasecampRequest(options = {}) {
    const { token, accountId, slug, isLegacy } = await this.getValidToken(options);

    const apiBase = `https://3.basecampapi.com/${accountId}`;
    const userAgent = 'Basecamp CLI (https://github.com/samrolken/basecamp-mcp)';
    const tokenManager = this.tokenManager;
    const configManager = this.configManager;

    /**
     * Make an authenticated request to the Basecamp API
     */
    async function basecampRequest(endpoint, requestOptions = {}) {
      const fetch = (await import('node-fetch')).default;

      const url = endpoint.startsWith('http') ? endpoint : `${apiBase}${endpoint}`;
      const method = requestOptions.method || 'GET';

      let currentToken = token;

      const makeRequest = async (accessToken) => {
        return fetch(url, {
          ...requestOptions,
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'User-Agent': userAgent,
            'Accept': 'application/json',
            ...requestOptions.headers
          }
        });
      };

      let response = await makeRequest(currentToken);

      // Handle 401 - attempt one refresh and retry (only for non-legacy accounts)
      if (response.status === 401 && !isLegacy) {
        try {
          currentToken = await tokenManager.refreshToken(slug);
          await configManager.updateLastUsed(slug);
          response = await makeRequest(currentToken);
        } catch (refreshError) {
          throw new Error(
            `Authentication failed and token refresh failed: ${refreshError.message}`
          );
        }
      }

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Basecamp API error (${method} ${endpoint}): ${response.status} - ${errorText}`
        );
      }

      // Handle 204 No Content responses
      if (response.status === 204) {
        return null;
      }

      return response.json();
    }

    return basecampRequest;
  }
}

// Export singleton instance
export const accountResolver = new AccountResolver();
