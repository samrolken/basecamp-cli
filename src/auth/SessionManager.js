import fetch from 'node-fetch';
import { ConfigManager } from './ConfigManager.js';

/**
 * Manages browser session authentication for accessing inline attachments.
 * Uses username/password to obtain session cookies from Basecamp.
 */
export class SessionManager {
  constructor() {
    this.configManager = new ConfigManager();
  }

  /**
   * Login with email/password and store session cookies
   */
  async login(email, password, accountSlug) {
    const config = await this.configManager.load();
    const account = config.accounts?.[accountSlug];

    if (!account) {
      throw new Error(`Account '${accountSlug}' not found`);
    }

    const accountId = account.account_id;
    const cookies = {};

    // Helper to capture cookies from response
    const captureCookies = (resp) => {
      const setCookies = resp.headers.raw()['set-cookie'] || [];
      setCookies.forEach(c => {
        const [pair] = c.split(';');
        const idx = pair.indexOf('=');
        const name = pair.substring(0, idx);
        const value = pair.substring(idx + 1);
        cookies[name] = value;
      });
    };

    // Helper to get cookie header string
    const getCookieHeader = () => {
      return Object.entries(cookies).map(([k, v]) => `${k}=${v}`).join('; ');
    };

    // Step 1: Get login page and CSRF token (fresh session)
    let resp = await fetch('https://launchpad.37signals.com/signin', {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    captureCookies(resp);

    const html = await resp.text();
    const csrfMatch = html.match(/name="authenticity_token" value="([^"]+)"/);
    if (!csrfMatch) {
      throw new Error('Failed to get CSRF token from login page');
    }
    const csrf = csrfMatch[1];

    // Step 2: POST login credentials
    const formData = new URLSearchParams();
    formData.append('utf8', '✓');
    formData.append('authenticity_token', csrf);
    formData.append('username', email);
    formData.append('password', password);

    resp = await fetch('https://launchpad.37signals.com/session', {
      method: 'POST',
      redirect: 'manual',
      headers: {
        'User-Agent': 'Mozilla/5.0',
        'Content-Type': 'application/x-www-form-urlencoded',
        'Cookie': getCookieHeader()
      },
      body: formData.toString()
    });
    captureCookies(resp);

    // Check for login failure (stays on signin page or error)
    if (resp.status !== 302) {
      throw new Error('Login failed: Invalid credentials');
    }

    // Step 3: Navigate to BC3 account to get BC3 session cookies
    resp = await fetch(`https://3.basecamp.com/${accountId}`, {
      redirect: 'manual',
      headers: {
        'User-Agent': 'Mozilla/5.0',
        'Cookie': getCookieHeader()
      }
    });
    captureCookies(resp);

    // Follow redirects to complete session establishment
    // Send ALL cookies to all requests - this is required for proper auth chain
    let location = resp.headers.get('location');
    let hops = 0;
    while (location && hops < 10) {
      hops++;
      resp = await fetch(location, {
        redirect: 'manual',
        headers: {
          'User-Agent': 'Mozilla/5.0',
          'Cookie': getCookieHeader()
        }
      });
      captureCookies(resp);
      location = resp.headers.get('location');
    }

    // Verify we got essential BC3 session cookies
    if (!cookies._bc3_session) {
      throw new Error('Failed to establish BC3 session');
    }

    return cookies;
  }

  /**
   * Store session data for an account
   */
  async saveSession(accountSlug, { email, password, storePassword, cookies }) {
    const config = await this.configManager.load();

    if (!config.accounts?.[accountSlug]) {
      throw new Error(`Account '${accountSlug}' not found`);
    }

    config.accounts[accountSlug].session = {
      email,
      password_stored: storePassword,
      password: storePassword ? password : undefined,
      cookies,
      last_login: new Date().toISOString()
    };

    await this.configManager.save(config);
  }

  /**
   * Check if an account has session credentials configured
   */
  async hasSession(accountSlug) {
    const config = await this.configManager.load();
    const account = config.accounts?.[accountSlug];
    return !!(account?.session?.cookies);
  }

  /**
   * Check if password is stored for auto-refresh
   */
  async hasStoredPassword(accountSlug) {
    const config = await this.configManager.load();
    const account = config.accounts?.[accountSlug];
    return !!(account?.session?.password_stored && account?.session?.password);
  }

  /**
   * Get stored cookies for an account
   */
  async getCookies(accountSlug) {
    const config = await this.configManager.load();
    const account = config.accounts?.[accountSlug];
    return account?.session?.cookies || {};
  }

  /**
   * Get session info for display
   */
  async getSessionInfo(accountSlug) {
    const config = await this.configManager.load();
    const account = config.accounts?.[accountSlug];
    const session = account?.session;

    if (!session) {
      return null;
    }

    return {
      email: session.email,
      passwordStored: session.password_stored,
      lastLogin: session.last_login,
      hasCookies: !!(session.cookies && Object.keys(session.cookies).length > 0)
    };
  }

  /**
   * Refresh session using stored credentials
   */
  async refreshSession(accountSlug) {
    const config = await this.configManager.load();
    const account = config.accounts?.[accountSlug];
    const session = account?.session;

    if (!session?.password_stored || !session?.password) {
      throw new Error('No stored password for auto-refresh');
    }

    const cookies = await this.login(session.email, session.password, accountSlug);

    // Update stored cookies
    await this.saveSession(accountSlug, {
      email: session.email,
      password: session.password,
      storePassword: true,
      cookies
    });

    return cookies;
  }

  /**
   * Clear session data for an account
   */
  async clearSession(accountSlug) {
    const config = await this.configManager.load();

    if (config.accounts?.[accountSlug]) {
      delete config.accounts[accountSlug].session;
      await this.configManager.save(config);
    }
  }

  /**
   * Download a file using session cookies
   * Returns the response with the file data, or throws on error
   */
  async downloadWithSession(url, accountSlug) {
    let cookies = await this.getCookies(accountSlug);

    if (!cookies || Object.keys(cookies).length === 0) {
      throw new Error('No session cookies available');
    }

    const cookieHeader = Object.entries(cookies)
      .map(([k, v]) => `${k}=${v}`)
      .join('; ');

    let resp = await fetch(url, {
      redirect: 'manual',
      headers: {
        'User-Agent': 'Mozilla/5.0',
        'Cookie': cookieHeader
      }
    });

    // Check for signin redirect (session expired)
    if (resp.status === 302) {
      const location = resp.headers.get('location');

      if (location?.includes('/signin')) {
        // Session expired - try to refresh
        if (await this.hasStoredPassword(accountSlug)) {
          cookies = await this.refreshSession(accountSlug);

          const newCookieHeader = Object.entries(cookies)
            .map(([k, v]) => `${k}=${v}`)
            .join('; ');

          resp = await fetch(url, {
            redirect: 'manual',
            headers: {
              'User-Agent': 'Mozilla/5.0',
              'Cookie': newCookieHeader
            }
          });

          // Check again
          if (resp.status === 302 && resp.headers.get('location')?.includes('/signin')) {
            throw new Error('Session refresh failed. Run: basecamp auth session-login');
          }
        } else {
          throw new Error('Session expired. Run: basecamp auth session-login');
        }
      }

      // Follow redirect to S3 signed URL
      if (resp.status === 302) {
        const s3Url = resp.headers.get('location');
        resp = await fetch(s3Url);
      }
    }

    if (!resp.ok) {
      throw new Error(`Download failed: ${resp.status} ${resp.statusText}`);
    }

    return resp;
  }
}
