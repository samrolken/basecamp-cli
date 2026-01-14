import chalk from 'chalk';
import ora from 'ora';
import readline from 'readline';
import { ConfigManager } from '../../auth/ConfigManager.js';
import { TokenManager } from '../../auth/TokenManager.js';
import { OAuthFlow } from '../../auth/OAuthFlow.js';
import { SessionManager } from '../../auth/SessionManager.js';
import { printSuccess, printError, printInfo, printWarning } from '../output.js';

const configManager = new ConfigManager();
const tokenManager = new TokenManager(configManager);
const sessionManager = new SessionManager();

export const command = 'auth <command>';
export const describe = 'Manage Basecamp accounts';

export function builder(yargs) {
  return yargs
    // auth login
    .command(
      'login',
      'Add a new Basecamp account',
      (yargs) => yargs
        .option('name', {
          alias: 'n',
          type: 'string',
          description: 'Friendly name for this account'
        }),
      async (argv) => {
        await loginCommand(argv);
      }
    )

    // auth logout
    .command(
      'logout [name]',
      'Remove a Basecamp account',
      (yargs) => yargs
        .positional('name', {
          type: 'string',
          description: 'Account name to remove (default: current default)'
        })
        .option('force', {
          alias: 'f',
          type: 'boolean',
          description: 'Skip confirmation'
        }),
      async (argv) => {
        await logoutCommand(argv);
      }
    )

    // auth list
    .command(
      'list',
      'List all configured accounts',
      () => {},
      async (argv) => {
        await listCommand(argv);
      }
    )

    // auth switch
    .command(
      'switch <name>',
      'Set the default account',
      (yargs) => yargs
        .positional('name', {
          type: 'string',
          description: 'Account name to set as default',
          demandOption: true
        }),
      async (argv) => {
        await switchCommand(argv);
      }
    )

    // auth refresh
    .command(
      'refresh [name]',
      'Manually refresh access token',
      (yargs) => yargs
        .positional('name', {
          type: 'string',
          description: 'Account name (default: current default)'
        }),
      async (argv) => {
        await refreshCommand(argv);
      }
    )

    // auth status
    .command(
      'status',
      'Show current account status',
      () => {},
      async (argv) => {
        await statusCommand(argv);
      }
    )

    // auth accounts
    .command(
      'accounts',
      'List all Basecamp accounts you have access to',
      () => {},
      async (argv) => {
        await accountsCommand(argv);
      }
    )

    // auth add
    .command(
      'add <account-id>',
      'Add another Basecamp account (uses existing credentials)',
      (yargs) => yargs
        .positional('account-id', {
          type: 'string',
          description: 'Basecamp account ID (from "auth accounts")'
        })
        .option('name', {
          alias: 'n',
          type: 'string',
          description: 'Friendly name for this account'
        }),
      async (argv) => {
        await addCommand(argv);
      }
    )

    // auth migrate
    .command(
      'migrate',
      'Import credentials from .env file',
      (yargs) => yargs
        .option('name', {
          alias: 'n',
          type: 'string',
          description: 'Account name (default: "default")',
          default: 'default'
        }),
      async (argv) => {
        await migrateCommand(argv);
      }
    )

    // auth session-login
    .command(
      'session-login',
      'Setup browser session for inline attachments',
      (yargs) => yargs
        .option('email', {
          alias: 'e',
          type: 'string',
          description: 'Email address'
        })
        .option('no-store', {
          type: 'boolean',
          description: 'Don\'t store password (manual refresh only)'
        }),
      async (argv) => {
        await sessionLoginCommand(argv);
      }
    )

    // auth session-logout
    .command(
      'session-logout',
      'Clear browser session credentials',
      () => {},
      async (argv) => {
        await sessionLogoutCommand(argv);
      }
    )

    .demandCommand(1, 'Please specify an auth command')
    .strict();
}

export function handler() {
  // This is handled by subcommands
}

/**
 * Login - Add accounts via OAuth (adds all accessible accounts automatically)
 */
async function loginCommand(argv) {
  console.log(chalk.bold('\nBasecamp Account Setup\n'));

  const oauthFlow = new OAuthFlow();

  try {
    const result = await oauthFlow.authenticateAll();

    const config = await configManager.load();
    const existingIds = new Set(
      Object.values(config.accounts).map(acc => acc.account_id)
    );

    let addedCount = 0;
    let skippedCount = 0;
    const addedNames = [];

    for (const account of result.accounts) {
      // Skip if already configured
      if (existingIds.has(String(account.id))) {
        skippedCount++;
        continue;
      }

      const slug = slugify(account.name);

      // Skip if slug already exists (name collision)
      if (config.accounts[slug]) {
        skippedCount++;
        continue;
      }

      await configManager.addAccount(slug, {
        name: account.name,
        account_id: String(account.id),
        access_token: result.access_token,
        refresh_token: result.refresh_token,
        client_id: result.client_id,
        client_secret: result.client_secret,
        token_expires_at: result.token_expires_at,
        identity: result.identity
      });

      addedNames.push(slug);
      addedCount++;
    }

    console.log('');
    if (addedCount > 0) {
      printSuccess(`Added ${addedCount} account${addedCount > 1 ? 's' : ''}:`);
      addedNames.forEach(name => console.log(`  - ${name}`));
    }
    if (skippedCount > 0) {
      printInfo(`Skipped ${skippedCount} already configured.`);
    }

    console.log('');
    console.log(`User: ${result.identity.name}`);
    console.log(`Email: ${result.identity.email_address}`);
    console.log('');

    const updatedConfig = await configManager.load();
    printInfo(`Default account: ${updatedConfig.default_account}`);
    printInfo(`Use "basecamp auth list" to see all accounts.`);
  } catch (error) {
    printError(error.message);
    process.exit(1);
  }
}

/**
 * Logout - Remove an account
 */
async function logoutCommand(argv) {
  const { name, force } = argv;

  const config = await configManager.load();
  const accountName = name || config.default_account;

  if (!accountName) {
    printError('No account specified and no default account set.');
    process.exit(1);
  }

  const account = config.accounts[accountName];
  if (!account) {
    printError(`Account '${accountName}' not found.`);
    process.exit(1);
  }

  if (!force) {
    const readline = await import('readline');
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    const answer = await new Promise(resolve => {
      rl.question(`Remove account '${accountName}'? (y/N) `, resolve);
    });
    rl.close();

    if (answer.toLowerCase() !== 'y') {
      console.log('Cancelled.');
      return;
    }
  }

  await configManager.removeAccount(accountName);
  printSuccess(`Account '${accountName}' removed.`);
}

/**
 * List - Show all accounts
 */
async function listCommand(argv) {
  const config = await configManager.load();
  const accounts = Object.entries(config.accounts);

  if (accounts.length === 0) {
    printInfo('No accounts configured.');
    console.log('Run "basecamp auth login" to add an account.');
    return;
  }

  console.log(chalk.bold('\nConfigured Accounts:\n'));

  for (const [slug, account] of accounts) {
    const isDefault = slug === config.default_account;
    const defaultBadge = isDefault ? chalk.green(' (default)') : '';

    const tokenStatus = await tokenManager.getTokenStatus(slug);
    const statusBadge = tokenStatus.status === 'valid'
      ? chalk.green(`[${tokenStatus.message}]`)
      : chalk.red('[expired]');

    console.log(`  ${chalk.cyan(slug)}${defaultBadge} ${statusBadge}`);
    console.log(`    Name: ${account.name || slug}`);
    if (account.identity) {
      console.log(`    User: ${account.identity.name}`);
      console.log(`    Email: ${account.identity.email_address}`);
    }
    console.log(`    Account ID: ${account.account_id}`);
    if (account.last_used_at) {
      console.log(`    Last used: ${formatDate(account.last_used_at)}`);
    }
    console.log('');
  }
}

/**
 * Switch - Change default account
 */
async function switchCommand(argv) {
  const { name } = argv;

  const account = await configManager.getAccount(name);
  if (!account) {
    printError(`Account '${name}' not found.`);
    console.log('Run "basecamp auth list" to see available accounts.');
    process.exit(1);
  }

  await configManager.setDefault(name);
  printSuccess(`Default account set to '${name}'.`);
}

/**
 * Refresh - Manually refresh token
 */
async function refreshCommand(argv) {
  const { name } = argv;

  const config = await configManager.load();
  const accountName = name || config.default_account;

  if (!accountName) {
    printError('No account specified and no default account set.');
    process.exit(1);
  }

  const spinner = ora(`Refreshing token for '${accountName}'...`).start();

  try {
    await tokenManager.refreshToken(accountName);
    spinner.succeed(`Token refreshed for '${accountName}'.`);
  } catch (error) {
    spinner.fail(`Failed to refresh token: ${error.message}`);
    process.exit(1);
  }
}

/**
 * Status - Show current account info
 */
async function statusCommand(argv) {
  const config = await configManager.load();
  const accountName = argv.account || config.default_account;

  if (!accountName) {
    // Check for legacy .env
    if (process.env.BASECAMP_ACCESS_TOKEN) {
      console.log(chalk.bold('\nCurrent Account: Legacy (.env)\n'));
      console.log(`  Account ID: ${process.env.BASECAMP_ACCOUNT_ID || 'not set'}`);
      console.log(`  Token: ${process.env.BASECAMP_ACCESS_TOKEN ? 'set' : 'not set'}`);
      printWarning('Using legacy .env configuration. Run "basecamp auth migrate" to upgrade.');
      return;
    }

    printError('No account configured.');
    console.log('Run "basecamp auth login" to add an account.');
    process.exit(1);
  }

  const account = config.accounts[accountName];
  if (!account) {
    printError(`Account '${accountName}' not found.`);
    process.exit(1);
  }

  const tokenStatus = await tokenManager.getTokenStatus(accountName);

  console.log(chalk.bold(`\nCurrent Account: ${accountName}\n`));
  console.log(`  Name: ${account.name || accountName}`);
  if (account.identity) {
    console.log(`  User: ${account.identity.name}`);
    console.log(`  Email: ${account.identity.email_address}`);
  }
  console.log(`  Account ID: ${account.account_id}`);

  if (tokenStatus.status === 'valid') {
    console.log(`  Token: ${chalk.green('Valid')} (${tokenStatus.message})`);
  } else {
    console.log(`  Token: ${chalk.red('Expired')}`);
    printWarning('Run "basecamp auth refresh" to get a new token.');
  }

  // Show session status
  const sessionInfo = await sessionManager.getSessionInfo(accountName);
  if (sessionInfo) {
    const lastLogin = sessionInfo.lastLogin ? formatRelativeTime(sessionInfo.lastLogin) : 'unknown';
    console.log(`  Session: ${chalk.green('Configured')} (Last login: ${lastLogin})`);
    if (!sessionInfo.passwordStored) {
      console.log(chalk.dim('    (password not stored - manual refresh required)'));
    }
  } else {
    console.log(`  Session: ${chalk.dim('Not configured')}`);
    console.log(chalk.dim('    Run "basecamp auth session-login" for inline attachments'));
  }

  if (account.last_used_at) {
    console.log(`  Last used: ${formatDate(account.last_used_at)}`);
  }
  console.log('');
}

/**
 * Migrate - Import from .env and add all accessible accounts
 */
async function migrateCommand(argv) {
  // Load .env
  const dotenv = await import('dotenv');
  dotenv.config();

  if (!process.env.BASECAMP_ACCESS_TOKEN || !process.env.BASECAMP_ACCOUNT_ID) {
    printError('No credentials found in .env file.');
    process.exit(1);
  }

  // First, try to refresh the token to ensure it's valid
  let accessToken = process.env.BASECAMP_ACCESS_TOKEN;

  if (process.env.BASECAMP_REFRESH_TOKEN && process.env.BASECAMP_CLIENT_ID && process.env.BASECAMP_CLIENT_SECRET) {
    try {
      const response = await fetch('https://launchpad.37signals.com/authorization/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          type: 'refresh',
          refresh_token: process.env.BASECAMP_REFRESH_TOKEN,
          client_id: process.env.BASECAMP_CLIENT_ID,
          client_secret: process.env.BASECAMP_CLIENT_SECRET
        })
      });
      if (response.ok) {
        const tokenData = await response.json();
        accessToken = tokenData.access_token;
      }
    } catch (e) {
      // Continue with existing token
    }
  }

  // Fetch all accessible accounts
  const response = await fetch('https://launchpad.37signals.com/authorization.json', {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'User-Agent': 'Basecamp CLI'
    }
  });

  const data = await response.json();
  if (data.error) {
    // Fall back to single account migration
    printWarning(`Could not fetch account list: ${data.error}`);
    printInfo('Adding single account from .env...');

    const config = await configManager.load();
    if (Object.keys(config.accounts).length === 0) {
      await configManager.addAccount('default', {
        name: 'Migrated from .env',
        account_id: process.env.BASECAMP_ACCOUNT_ID,
        access_token: process.env.BASECAMP_ACCESS_TOKEN,
        refresh_token: process.env.BASECAMP_REFRESH_TOKEN,
        client_id: process.env.BASECAMP_CLIENT_ID,
        client_secret: process.env.BASECAMP_CLIENT_SECRET,
        token_expires_at: null,
        identity: null
      });
      printSuccess('Imported credentials as "default".');
    }
    return;
  }

  // Add all accounts
  const config = await configManager.load();
  const existingIds = new Set(
    Object.values(config.accounts).map(acc => acc.account_id)
  );

  const expiresAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();
  let addedCount = 0;

  for (const account of data.accounts) {
    if (existingIds.has(String(account.id))) continue;

    const slug = slugify(account.name);
    if (config.accounts[slug]) continue;

    await configManager.addAccount(slug, {
      name: account.name,
      account_id: String(account.id),
      access_token: accessToken,
      refresh_token: process.env.BASECAMP_REFRESH_TOKEN,
      client_id: process.env.BASECAMP_CLIENT_ID,
      client_secret: process.env.BASECAMP_CLIENT_SECRET,
      token_expires_at: expiresAt,
      identity: data.identity ? {
        id: data.identity.id,
        name: `${data.identity.first_name} ${data.identity.last_name}`,
        email_address: data.identity.email_address
      } : null
    });
    addedCount++;
    console.log(`  Added: ${slug}`);
  }

  if (addedCount > 0) {
    printSuccess(`Migrated ${addedCount} account${addedCount > 1 ? 's' : ''} from .env`);
  } else {
    printInfo('All accounts already configured.');
  }
}

/**
 * Add - Add another Basecamp account using existing credentials
 */
async function addCommand(argv) {
  const { accountId, name } = argv;

  const config = await configManager.load();

  // Find an existing account to copy credentials from
  const existingSlug = config.default_account || Object.keys(config.accounts)[0];
  if (!existingSlug) {
    printError('No existing account to copy credentials from. Run "basecamp auth login" first.');
    process.exit(1);
  }

  const existingAccount = config.accounts[existingSlug];

  // Ensure we have a fresh token
  let accessToken = existingAccount.access_token;
  const tokenStatus = await tokenManager.getTokenStatus(existingSlug);
  if (tokenStatus.status !== 'valid') {
    try {
      accessToken = await tokenManager.refreshToken(existingSlug);
    } catch (error) {
      printError(`Token refresh failed: ${error.message}`);
      process.exit(1);
    }
  }

  // Fetch available accounts to validate the ID and get the name
  const response = await fetch('https://launchpad.37signals.com/authorization.json', {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'User-Agent': 'Basecamp CLI'
    }
  });

  const data = await response.json();
  if (data.error) {
    printError(`Failed to fetch accounts: ${data.error}`);
    process.exit(1);
  }

  // Find the requested account
  const targetAccount = data.accounts.find(acc => String(acc.id) === String(accountId));
  if (!targetAccount) {
    printError(`Account ID ${accountId} not found. Run "basecamp auth accounts" to see available accounts.`);
    process.exit(1);
  }

  // Check if already configured
  const alreadyConfigured = Object.entries(config.accounts).find(
    ([slug, acc]) => acc.account_id === String(accountId)
  );
  if (alreadyConfigured) {
    printError(`Account "${targetAccount.name}" is already configured as "${alreadyConfigured[0]}".`);
    process.exit(1);
  }

  // Generate slug from name or account name
  const slug = name || slugify(targetAccount.name);

  // Check if slug is taken
  if (config.accounts[slug]) {
    printError(`Account name "${slug}" is already in use. Use --name to specify a different name.`);
    process.exit(1);
  }

  // Add the new account with copied credentials
  await configManager.addAccount(slug, {
    name: targetAccount.name,
    account_id: String(targetAccount.id),
    access_token: accessToken,
    refresh_token: existingAccount.refresh_token,
    client_id: existingAccount.client_id,
    client_secret: existingAccount.client_secret,
    token_expires_at: existingAccount.token_expires_at,
    identity: {
      id: data.identity.id,
      name: `${data.identity.first_name} ${data.identity.last_name}`,
      email_address: data.identity.email_address
    }
  });

  printSuccess(`Added "${targetAccount.name}" as "${slug}"`);
  printInfo(`Use "basecamp --account ${slug} projects list" or "basecamp auth switch ${slug}"`);
}

/**
 * Accounts - List all Basecamp accounts the user has access to
 */
async function accountsCommand(argv) {
  const config = await configManager.load();
  const accountName = argv.account || config.default_account;

  if (!accountName) {
    printError('No account configured. Run "basecamp auth login" first.');
    process.exit(1);
  }

  const account = config.accounts[accountName];
  if (!account) {
    printError(`Account '${accountName}' not found.`);
    process.exit(1);
  }

  // Ensure we have a fresh token
  let accessToken = account.access_token;
  const tokenStatus = await tokenManager.getTokenStatus(accountName);
  if (tokenStatus.status !== 'valid') {
    try {
      accessToken = await tokenManager.refreshToken(accountName);
    } catch (error) {
      printError(`Token refresh failed: ${error.message}`);
      process.exit(1);
    }
  }

  // Query the 37signals authorization endpoint
  const response = await fetch('https://launchpad.37signals.com/authorization.json', {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'User-Agent': 'Basecamp CLI'
    }
  });

  const data = await response.json();
  if (data.error) {
    printError(`Failed to fetch accounts: ${data.error}`);
    process.exit(1);
  }

  // Get list of already-configured account IDs
  const configuredIds = new Set(
    Object.values(config.accounts).map(acc => acc.account_id)
  );

  console.log(chalk.bold(`\nBasecamp Accounts for ${data.identity.first_name} ${data.identity.last_name}:\n`));

  data.accounts.forEach((acc, i) => {
    const isConfigured = configuredIds.has(String(acc.id));
    const configuredBadge = isConfigured ? chalk.green(' [configured]') : '';

    console.log(`  ${i + 1}. ${chalk.cyan(acc.name)}${configuredBadge}`);
    console.log(`     ID: ${acc.id}`);
    console.log(`     Product: ${acc.product === 'bc3' ? 'Basecamp 3' : acc.product}`);
    console.log('');
  });

  const unconfigured = data.accounts.filter(acc => !configuredIds.has(String(acc.id)));
  if (unconfigured.length > 0) {
    printInfo(`To add another account, run: basecamp auth login --name <name>`);
  }
}

/**
 * Helper: Convert string to slug
 */
function slugify(str) {
  if (!str) return null;
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .substring(0, 30);
}

/**
 * Helper: Format date for display
 */
function formatDate(dateStr) {
  try {
    const date = new Date(dateStr);
    return date.toLocaleString();
  } catch {
    return dateStr;
  }
}

/**
 * Helper: Format relative time (e.g., "2 hours ago")
 */
function formatRelativeTime(dateStr) {
  try {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins === 1 ? '' : 's'} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;
    return formatDate(dateStr);
  } catch {
    return dateStr;
  }
}

/**
 * Helper: Prompt for input
 */
function prompt(question, hidden = false) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    if (hidden) {
      // Hide password input
      const stdin = process.stdin;
      const onData = (char) => {
        char = char.toString();
        if (char === '\n' || char === '\r' || char === '\u0004') {
          stdin.removeListener('data', onData);
        } else if (char === '\u0003') {
          process.exit();
        } else {
          process.stdout.clearLine(0);
          process.stdout.cursorTo(0);
          process.stdout.write(question + '*'.repeat(rl.line.length));
        }
      };

      process.stdout.write(question);
      stdin.on('data', onData);

      rl.question('', (answer) => {
        console.log('');
        rl.close();
        resolve(answer);
      });
    } else {
      rl.question(question, (answer) => {
        rl.close();
        resolve(answer);
      });
    }
  });
}

/**
 * Session Login - Setup browser session for inline attachments
 */
async function sessionLoginCommand(argv) {
  const config = await configManager.load();
  const accountName = argv.account || config.default_account;

  if (!accountName) {
    printError('No account configured. Run "basecamp auth login" first.');
    process.exit(1);
  }

  const account = config.accounts[accountName];
  if (!account) {
    printError(`Account '${accountName}' not found.`);
    process.exit(1);
  }

  console.log(chalk.bold('\nSession Login for Inline Attachments\n'));
  console.log(chalk.dim('This enables downloading images embedded in cards/messages.'));
  console.log(chalk.dim('Your password will be stored locally for auto-refresh.\n'));

  // Get email
  const defaultEmail = argv.email || account.identity?.email_address || '';
  const emailPrompt = defaultEmail ? `Email (${defaultEmail}): ` : 'Email: ';
  let email = await prompt(emailPrompt);
  if (!email && defaultEmail) {
    email = defaultEmail;
  }
  if (!email) {
    printError('Email is required.');
    process.exit(1);
  }

  // Get password
  const password = await prompt('Password: ', true);
  if (!password) {
    printError('Password is required.');
    process.exit(1);
  }

  // Ask about storing password (unless --no-store was specified)
  let storePassword = !argv.noStore;
  if (!argv.noStore) {
    const storeAnswer = await prompt('Store password for auto-refresh? (Y/n): ');
    storePassword = storeAnswer.toLowerCase() !== 'n';
  }

  // Attempt login
  const spinner = ora('Logging in...').start();

  try {
    const cookies = await sessionManager.login(email, password, accountName);

    // Save session
    await sessionManager.saveSession(accountName, {
      email,
      password,
      storePassword,
      cookies
    });

    spinner.succeed('Session established');

    if (storePassword) {
      printInfo('Password stored for auto-refresh.');
    } else {
      printWarning('Password not stored. You\'ll need to re-login when session expires.');
    }

    console.log('');
    printSuccess('You can now download inline attachments!');
    console.log(chalk.dim('Try: basecamp attachments download <storage-url>'));
  } catch (error) {
    spinner.fail('Login failed');
    printError(error.message);
    process.exit(1);
  }
}

/**
 * Session Logout - Clear session credentials
 */
async function sessionLogoutCommand(argv) {
  const config = await configManager.load();
  const accountName = argv.account || config.default_account;

  if (!accountName) {
    printError('No account specified.');
    process.exit(1);
  }

  const sessionInfo = await sessionManager.getSessionInfo(accountName);
  if (!sessionInfo) {
    printInfo(`No session configured for '${accountName}'.`);
    return;
  }

  await sessionManager.clearSession(accountName);
  printSuccess(`Session cleared for '${accountName}'.`);
}
