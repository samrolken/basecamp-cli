import ora from 'ora';
import { writeFile } from 'fs/promises';
import { basename } from 'path';
import { AccountResolver } from '../../auth/AccountResolver.js';
import { SessionManager } from '../../auth/SessionManager.js';
import { printSuccess, printError, printInfo } from '../output.js';

export const command = 'attachments <command>';
export const describe = 'Manage attachments';

export function builder(yargs) {
  return yargs
    .command(
      'download <url>',
      'Download an attachment using authenticated request',
      (yargs) => yargs
        .positional('url', {
          type: 'string',
          description: 'Download URL (from bc-attachment href or download_url)'
        })
        .option('output', {
          alias: 'o',
          type: 'string',
          description: 'Output file path (defaults to original filename)'
        }),
      downloadHandler
    )
    .demandCommand(1, 'Specify a command: download');
}

async function downloadHandler(argv) {
  try {
    // Check if this is a storage blob URL (requires browser session auth)
    if (argv.url.includes('storage.3.basecamp.com')) {
      await downloadWithSession(argv);
      return;
    }

    // Use OAuth for API URLs
    const accountResolver = new AccountResolver();
    const { token } = await accountResolver.getValidToken({ accountFlag: argv.account });

    const spinner = ora('Downloading...').start();

    const fetch = (await import('node-fetch')).default;
    const response = await fetch(argv.url, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'User-Agent': 'Basecamp CLI'
      }
    });

    if (!response.ok) {
      spinner.stop();
      throw new Error(`Download failed: ${response.status} ${response.statusText}`);
    }

    await saveResponse(response, argv, spinner);
  } catch (error) {
    printError(error.message);
    process.exit(1);
  }
}

/**
 * Download using browser session cookies (for storage URLs)
 */
async function downloadWithSession(argv) {
  const accountResolver = new AccountResolver();
  const sessionManager = new SessionManager();

  // Resolve which account to use
  const { slug } = await accountResolver.resolve({ accountFlag: argv.account });

  // Check if session is configured
  const hasSession = await sessionManager.hasSession(slug);
  if (!hasSession) {
    printError('Cannot download inline attachments via API.');
    console.log('\nInline attachments require browser session authentication.');
    console.log('To enable: basecamp auth session-login');
    console.log('\nURL: ' + argv.url);
    process.exit(1);
  }

  const spinner = ora('Downloading...').start();

  try {
    const response = await sessionManager.downloadWithSession(argv.url, slug);
    spinner.text = 'Saving...';
    await saveResponse(response, argv, spinner);
  } catch (error) {
    spinner.fail('Download failed');

    if (error.message.includes('Session expired')) {
      printError(error.message);
      printInfo('Your session has expired. Run: basecamp auth session-login');
    } else {
      throw error;
    }
    process.exit(1);
  }
}

/**
 * Save response to file
 */
async function saveResponse(response, argv, spinner) {
  // Determine filename
  let filename = argv.output;
  if (!filename) {
    const contentDisposition = response.headers.get('content-disposition');
    if (contentDisposition) {
      const match = contentDisposition.match(/filename="?([^";\n]+)"?/);
      if (match) {
        filename = decodeURIComponent(match[1]);
      }
    }
    if (!filename) {
      // Extract from URL path
      const urlPath = new URL(argv.url).pathname;
      filename = decodeURIComponent(basename(urlPath));
      // Handle blob URLs like /download/Screenshot%20...
      if (filename === 'download' || !filename) {
        filename = `attachment-${Date.now()}`;
      }
    }
  }

  // Download and save
  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  await writeFile(filename, buffer);

  spinner.succeed(`Downloaded ${filename} (${formatSize(buffer.length)})`);
}

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
