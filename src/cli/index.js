import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';
import chalk from 'chalk';
import { initializeTools } from './adapter.js';
import { startShell } from './shell.js';

// Import all command modules
import * as authCmd from './commands/auth.js';
import * as projectsCmd from './commands/projects.js';
import * as todosCmd from './commands/todos.js';
import * as todolistsCmd from './commands/todolists.js';
import * as messagesCmd from './commands/messages.js';
import * as documentsCmd from './commands/documents.js';
import * as campfireCmd from './commands/campfire.js';
import * as scheduleCmd from './commands/schedule.js';
import * as cardsCmd from './commands/cards.js';
import * as peopleCmd from './commands/people.js';
import * as activityCmd from './commands/activity.js';
import * as commentsCmd from './commands/comments.js';
import * as uploadsCmd from './commands/uploads.js';
import * as vaultsCmd from './commands/vaults.js';
import * as attachmentsCmd from './commands/attachments.js';

/**
 * Main CLI entry point
 */
export async function runCLI() {
  const argv = await yargs(hideBin(process.argv))
    .scriptName('basecamp')
    .usage('$0 <resource> <command> [options]')
    .usage('')
    .usage('Basecamp CLI - Manage your Basecamp projects from the command line')

    // Global options
    .option('account', {
      alias: 'a',
      type: 'string',
      description: 'Account name from config',
      global: true
    })
    .option('json', {
      alias: 'j',
      type: 'boolean',
      description: 'Output as JSON',
      global: true
    })
    .option('format', {
      type: 'string',
      choices: ['text', 'table', 'json'],
      description: 'Output format (default: text)',
      global: true
    })
    .option('verbose', {
      alias: 'v',
      type: 'boolean',
      description: 'Return full API response',
      global: true
    })
    .option('fields', {
      alias: 'f',
      type: 'string',
      description: 'Comma-separated fields to return',
      global: true
    })

    // Register all command modules
    .command(authCmd)
    .command(projectsCmd)
    .command(todosCmd)
    .command(todolistsCmd)
    .command(messagesCmd)
    .command(documentsCmd)
    .command(campfireCmd)
    .command(scheduleCmd)
    .command(cardsCmd)
    .command(peopleCmd)
    .command(activityCmd)
    .command(commentsCmd)
    .command(uploadsCmd)
    .command(vaultsCmd)
    .command(attachmentsCmd)

    // Default command (no args = interactive shell)
    .command('$0', false, () => {}, async (argv) => {
      // Only enter shell if no other command was matched
      if (argv._.length === 0) {
        await enterInteractiveShell(argv);
      }
    })

    // Shell command (explicit)
    .command('shell', 'Enter interactive shell mode', () => {}, async (argv) => {
      await enterInteractiveShell(argv);
    })

    .help('help')
    .alias('h', 'help')
    .version()
    .alias('V', 'version')
    .completion('completion', 'Generate bash completion script')
    .epilogue('Run "basecamp <resource> --help" for resource-specific commands')
    .strict()
    .fail((msg, err, yargs) => {
      if (err) {
        console.error(chalk.red(`Error: ${err.message}`));
        if (process.env.DEBUG) {
          console.error(err.stack);
        }
      } else if (msg) {
        console.error(chalk.red(msg));
        console.error('');
        yargs.showHelp();
      }
      process.exit(1);
    })
    .parse();

  return argv;
}

/**
 * Enter interactive shell mode
 */
async function enterInteractiveShell(argv) {
  try {
    // Initialize tools first
    console.log(chalk.dim('Initializing...'));
    const { toolCount, accountSlug } = await initializeTools({
      account: argv.account
    });
    console.log(chalk.dim(`Loaded ${toolCount} commands`));

    // Start shell
    await startShell({
      account: argv.account,
      accountSlug
    });
  } catch (error) {
    if (error.message.includes('No Basecamp account')) {
      console.error(chalk.yellow('\nNo Basecamp account configured.'));
      console.error('Run "basecamp auth login" to add an account.\n');
    } else {
      console.error(chalk.red(`Error: ${error.message}`));
    }
    process.exit(1);
  }
}

export default runCLI;
