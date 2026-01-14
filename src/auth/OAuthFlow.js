import http from 'http';
import { URL } from 'url';
import fetch from 'node-fetch';
import open from 'open';
import readline from 'readline';

const REDIRECT_URI = 'http://localhost:8888/callback';
const AUTH_URL = 'https://launchpad.37signals.com/authorization/new';
const TOKEN_URL = 'https://launchpad.37signals.com/authorization/token';
const TOKEN_LIFETIME_MS = 14 * 24 * 60 * 60 * 1000; // 14 days

/**
 * Handles the OAuth browser flow for Basecamp authentication
 */
export class OAuthFlow {
  constructor() {
    this.rl = null;
  }

  /**
   * Prompt user for input
   */
  async prompt(message) {
    if (!this.rl) {
      this.rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
      });
    }
    return new Promise(resolve => this.rl.question(message, resolve));
  }

  /**
   * Close readline interface
   */
  close() {
    if (this.rl) {
      this.rl.close();
      this.rl = null;
    }
  }

  /**
   * Run the full OAuth authentication flow
   * Returns the account data ready to be saved to config
   */
  async authenticate(options = {}) {
    const { clientId: providedClientId, clientSecret: providedClientSecret } = options;

    try {
      // Get credentials (from options or prompt)
      let clientId = providedClientId;
      let clientSecret = providedClientSecret;

      if (!clientId || !clientSecret) {
        console.log('\nBasecamp OAuth Authentication');
        console.log('=============================');
        console.log('\nYou need OAuth app credentials from:');
        console.log('https://launchpad.37signals.com/integrations\n');

        if (!clientId) {
          clientId = await this.prompt('Enter your Client ID: ');
        }
        if (!clientSecret) {
          clientSecret = await this.prompt('Enter your Client Secret: ');
        }
      }

      // Start local server to catch redirect
      const authCode = await this.waitForAuthCode(clientId);

      console.log('Got authorization code!');

      // Exchange code for token
      console.log('Exchanging code for access token...');
      const tokenData = await this.exchangeCodeForToken(clientId, clientSecret, authCode);

      // Get account info and identity
      console.log('Fetching account information...');
      const authInfo = await this.fetchAuthorizationInfo(tokenData.access_token);

      if (!authInfo.accounts || authInfo.accounts.length === 0) {
        throw new Error('No Basecamp accounts found for this user');
      }

      // If multiple accounts, let user choose
      let selectedAccount = authInfo.accounts[0];
      if (authInfo.accounts.length > 1) {
        console.log('\nMultiple Basecamp accounts found:');
        authInfo.accounts.forEach((acc, i) => {
          console.log(`  ${i + 1}. ${acc.name} (ID: ${acc.id})`);
        });
        const choice = await this.prompt(`\nSelect account (1-${authInfo.accounts.length}): `);
        const index = parseInt(choice, 10) - 1;
        if (index >= 0 && index < authInfo.accounts.length) {
          selectedAccount = authInfo.accounts[index];
        }
      }

      // Calculate expiry
      const expiresAt = new Date(Date.now() + TOKEN_LIFETIME_MS).toISOString();

      // Test the connection
      console.log('Testing connection...');
      await this.testConnection(tokenData.access_token, selectedAccount.id);
      console.log('Connection successful!');

      return {
        account_id: String(selectedAccount.id),
        access_token: tokenData.access_token,
        refresh_token: tokenData.refresh_token,
        client_id: clientId,
        client_secret: clientSecret,
        token_expires_at: expiresAt,
        identity: {
          id: authInfo.identity.id,
          name: `${authInfo.identity.first_name} ${authInfo.identity.last_name}`,
          email_address: authInfo.identity.email_address
        },
        basecamp_account_name: selectedAccount.name
      };
    } finally {
      this.close();
    }
  }

  /**
   * Start local server and wait for OAuth callback
   */
  async waitForAuthCode(clientId) {
    return new Promise((resolve, reject) => {
      let authCode = null;

      const server = http.createServer((req, res) => {
        const url = new URL(req.url, `http://${req.headers.host}`);

        if (url.pathname === '/callback') {
          authCode = url.searchParams.get('code');
          const error = url.searchParams.get('error');

          if (error) {
            res.writeHead(400, { 'Content-Type': 'text/html' });
            res.end(`
              <html>
                <body style="font-family: sans-serif; padding: 40px;">
                  <h1>Authorization Failed</h1>
                  <p>Error: ${error}</p>
                  <p>You can close this window.</p>
                </body>
              </html>
            `);
            server.close();
            reject(new Error(`OAuth error: ${error}`));
            return;
          }

          res.writeHead(200, { 'Content-Type': 'text/html' });
          res.end(`
            <html>
              <body style="font-family: sans-serif; padding: 40px;">
                <h1>Authorization Received!</h1>
                <p>You can close this window and return to the terminal.</p>
              </body>
            </html>
          `);
          server.close();
        }
      });

      server.on('error', (err) => {
        if (err.code === 'EADDRINUSE') {
          reject(new Error('Port 8888 is already in use. Please close other applications using this port.'));
        } else {
          reject(err);
        }
      });

      server.listen(8888, async () => {
        const authUrl = `${AUTH_URL}?type=web_server&client_id=${clientId}&redirect_uri=${encodeURIComponent(REDIRECT_URI)}`;

        console.log('\nOpening browser for authorization...');
        console.log('If browser does not open, visit:');
        console.log(authUrl);

        try {
          await open(authUrl);
        } catch (e) {
          // Browser didn't open, user can use URL manually
        }

        console.log('\nWaiting for authorization...');
      });

      // Poll for auth code
      const checkInterval = setInterval(() => {
        if (authCode) {
          clearInterval(checkInterval);
          resolve(authCode);
        }
      }, 100);

      // Timeout after 5 minutes
      setTimeout(() => {
        clearInterval(checkInterval);
        server.close();
        reject(new Error('Authorization timed out after 5 minutes'));
      }, 5 * 60 * 1000);
    });
  }

  /**
   * Exchange authorization code for tokens
   */
  async exchangeCodeForToken(clientId, clientSecret, authCode) {
    const response = await fetch(TOKEN_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        type: 'web_server',
        client_id: clientId,
        redirect_uri: REDIRECT_URI,
        client_secret: clientSecret,
        code: authCode
      })
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Token exchange failed: ${error}`);
    }

    return response.json();
  }

  /**
   * Fetch user identity and available accounts
   */
  async fetchAuthorizationInfo(accessToken) {
    const response = await fetch('https://launchpad.37signals.com/authorization.json', {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'User-Agent': 'Basecamp CLI'
      }
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Failed to fetch authorization info: ${error}`);
    }

    return response.json();
  }

  /**
   * Run OAuth and return all accounts (for bulk add)
   * Returns credentials + list of all accessible accounts
   */
  async authenticateAll(options = {}) {
    const { clientId: providedClientId, clientSecret: providedClientSecret } = options;

    try {
      let clientId = providedClientId;
      let clientSecret = providedClientSecret;

      if (!clientId || !clientSecret) {
        console.log('\nBasecamp OAuth Authentication');
        console.log('=============================');
        console.log('\nYou need OAuth app credentials from:');
        console.log('https://launchpad.37signals.com/integrations\n');

        if (!clientId) {
          clientId = await this.prompt('Enter your Client ID: ');
        }
        if (!clientSecret) {
          clientSecret = await this.prompt('Enter your Client Secret: ');
        }
      }

      const authCode = await this.waitForAuthCode(clientId);
      console.log('Got authorization code!');

      console.log('Exchanging code for access token...');
      const tokenData = await this.exchangeCodeForToken(clientId, clientSecret, authCode);

      console.log('Fetching account information...');
      const authInfo = await this.fetchAuthorizationInfo(tokenData.access_token);

      if (!authInfo.accounts || authInfo.accounts.length === 0) {
        throw new Error('No Basecamp accounts found for this user');
      }

      const expiresAt = new Date(Date.now() + TOKEN_LIFETIME_MS).toISOString();

      return {
        accounts: authInfo.accounts,
        access_token: tokenData.access_token,
        refresh_token: tokenData.refresh_token,
        client_id: clientId,
        client_secret: clientSecret,
        token_expires_at: expiresAt,
        identity: {
          id: authInfo.identity.id,
          name: `${authInfo.identity.first_name} ${authInfo.identity.last_name}`,
          email_address: authInfo.identity.email_address
        }
      };
    } finally {
      this.close();
    }
  }

  /**
   * Test the connection to Basecamp API
   */
  async testConnection(accessToken, accountId) {
    const response = await fetch(`https://3.basecampapi.com/${accountId}/projects.json`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'User-Agent': 'Basecamp CLI'
      }
    });

    if (!response.ok) {
      throw new Error(`Connection test failed: HTTP ${response.status}`);
    }

    const projects = await response.json();
    console.log(`Found ${projects.length} projects`);
    return projects;
  }
}

// Export singleton
export const oauthFlow = new OAuthFlow();
