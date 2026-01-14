import fetch from 'node-fetch';
import { ConfigManager } from './ConfigManager.js';

const TOKEN_REFRESH_BUFFER_MS = 5 * 60 * 1000; // Refresh 5 minutes before expiry
const TOKEN_LIFETIME_MS = 14 * 24 * 60 * 60 * 1000; // 14 days (Basecamp token lifetime)
const BASECAMP_TOKEN_URL = 'https://launchpad.37signals.com/authorization/token';

/**
 * Manages OAuth token lifecycle including expiry checks and automatic refresh
 */
export class TokenManager {
  constructor(configManager = null) {
    this.configManager = configManager || new ConfigManager();
  }

  /**
   * Check if a token is expired or will expire soon
   */
  isTokenExpired(account) {
    if (!account.token_expires_at) {
      // If no expiry recorded, assume it might be expired
      return true;
    }
    const expiresAt = new Date(account.token_expires_at).getTime();
    return Date.now() >= expiresAt - TOKEN_REFRESH_BUFFER_MS;
  }

  /**
   * Get time until token expires (in ms)
   */
  getTimeUntilExpiry(account) {
    if (!account.token_expires_at) return 0;
    return new Date(account.token_expires_at).getTime() - Date.now();
  }

  /**
   * Refresh the access token for an account
   */
  async refreshToken(slug) {
    const account = await this.configManager.getAccount(slug);

    if (!account) {
      throw new Error(`Account '${slug}' not found`);
    }

    if (!account.refresh_token || !account.client_id || !account.client_secret) {
      throw new Error(
        `Account '${slug}' is missing credentials required for token refresh. ` +
        `Please run 'basecamp auth login --name ${slug}' to re-authenticate.`
      );
    }

    const params = new URLSearchParams({
      type: 'refresh',
      refresh_token: account.refresh_token,
      client_id: account.client_id,
      client_secret: account.client_secret
    });

    let response;
    try {
      response = await fetch(BASECAMP_TOKEN_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params
      });
    } catch (error) {
      throw new Error(`Network error during token refresh: ${error.message}`);
    }

    if (!response.ok) {
      const errorText = await response.text();

      // Check for permanent failures
      if (errorText.includes('invalid_grant') || errorText.includes('revoked')) {
        throw new Error(
          `Token refresh failed for '${slug}': Your session has expired or been revoked. ` +
          `Please run 'basecamp auth login --name ${slug}' to re-authenticate.`
        );
      }

      throw new Error(`Token refresh failed (${response.status}): ${errorText}`);
    }

    const tokenData = await response.json();

    // Calculate new expiry (Basecamp tokens last 14 days)
    const expiresAt = new Date(Date.now() + TOKEN_LIFETIME_MS).toISOString();

    // Update tokens in config
    await this.configManager.updateTokens(
      slug,
      tokenData.access_token,
      tokenData.refresh_token, // May be rotated
      expiresAt
    );

    return tokenData.access_token;
  }

  /**
   * Get a valid token for an account, refreshing if necessary
   */
  async getValidToken(slug) {
    const account = await this.configManager.getAccount(slug);

    if (!account) {
      throw new Error(`Account '${slug}' not found`);
    }

    // Check if token needs refresh
    if (this.isTokenExpired(account)) {
      return await this.refreshToken(slug);
    }

    return account.access_token;
  }

  /**
   * Get token status information for display
   */
  async getTokenStatus(slug) {
    const account = await this.configManager.getAccount(slug);

    if (!account) {
      return { status: 'not_found' };
    }

    const expired = this.isTokenExpired(account);
    const timeUntilExpiry = this.getTimeUntilExpiry(account);

    if (expired) {
      return {
        status: 'expired',
        message: 'Token expired or expiring soon'
      };
    }

    const daysLeft = Math.floor(timeUntilExpiry / (1000 * 60 * 60 * 24));
    const hoursLeft = Math.floor((timeUntilExpiry % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

    return {
      status: 'valid',
      expiresAt: account.token_expires_at,
      daysLeft,
      hoursLeft,
      message: daysLeft > 0 ? `Expires in ${daysLeft} days` : `Expires in ${hoursLeft} hours`
    };
  }
}

// Export singleton instance
export const tokenManager = new TokenManager();
