import ora from 'ora';
import { initializeTools, executeTool } from '../adapter.js';
import { formatOutput, printError } from '../output.js';

export const command = 'messages <command>';
export const describe = 'Manage messages and announcements';

export function builder(yargs) {
  return yargs
    // messages list
    .command(
      'list',
      'List messages on a message board',
      (yargs) => yargs
        .option('project', {
          alias: 'p',
          type: 'string',
          description: 'Project ID',
          demandOption: true
        })
        .option('board', {
          alias: 'b',
          type: 'string',
          description: 'Message board ID',
          demandOption: true
        })
        .option('page', {
          type: 'number',
          default: 1,
          description: 'Page number'
        }),
      async (argv) => {
        await withTools(argv, async () => {
          const result = await executeTool('getMessages', {
            projectId: argv.project,
            messageBoardId: argv.board,
            page: argv.page,
            verbose: argv.verbose,
            fields: argv.fields
          });
          formatOutput(result, argv);
        });
      }
    )

    // messages get
    .command(
      'get <id>',
      'Get a specific message',
      (yargs) => yargs
        .positional('id', {
          type: 'string',
          description: 'Message ID'
        })
        .option('project', {
          alias: 'p',
          type: 'string',
          description: 'Project ID',
          demandOption: true
        }),
      async (argv) => {
        await withTools(argv, async () => {
          const result = await executeTool('getMessage', {
            projectId: argv.project,
            messageId: argv.id,
            verbose: argv.verbose,
            fields: argv.fields
          });
          formatOutput(result, argv);
        });
      }
    )

    // messages create
    .command(
      'create',
      'Create a new message',
      (yargs) => yargs
        .option('project', {
          alias: 'p',
          type: 'string',
          description: 'Project ID',
          demandOption: true
        })
        .option('board', {
          alias: 'b',
          type: 'string',
          description: 'Message board ID',
          demandOption: true
        })
        .option('subject', {
          alias: 's',
          type: 'string',
          description: 'Message subject',
          demandOption: true
        })
        .option('content', {
          alias: 'c',
          type: 'string',
          description: 'Message content (HTML)'
        })
        .option('status', {
          type: 'string',
          choices: ['active'],
          description: 'Set to "active" to publish immediately'
        }),
      async (argv) => {
        await withTools(argv, async () => {
          const spinner = ora('Creating message...').start();
          try {
            const result = await executeTool('createMessage', {
              projectId: argv.project,
              messageBoardId: argv.board,
              subject: argv.subject,
              content: argv.content,
              status: argv.status,
              verbose: argv.verbose,
              fields: argv.fields
            });
            spinner.succeed('Message created');
            formatOutput(result, argv);
          } catch (error) {
            spinner.fail();
            throw error;
          }
        });
      }
    )

    // messages update
    .command(
      'update <id>',
      'Update a message',
      (yargs) => yargs
        .positional('id', {
          type: 'string',
          description: 'Message ID'
        })
        .option('project', {
          alias: 'p',
          type: 'string',
          description: 'Project ID',
          demandOption: true
        })
        .option('subject', {
          alias: 's',
          type: 'string',
          description: 'New subject'
        })
        .option('content', {
          alias: 'c',
          type: 'string',
          description: 'New content (HTML)'
        }),
      async (argv) => {
        await withTools(argv, async () => {
          const spinner = ora('Updating message...').start();
          try {
            const result = await executeTool('updateMessage', {
              projectId: argv.project,
              messageId: argv.id,
              subject: argv.subject,
              content: argv.content,
              verbose: argv.verbose,
              fields: argv.fields
            });
            spinner.succeed('Message updated');
            formatOutput(result, argv);
          } catch (error) {
            spinner.fail();
            throw error;
          }
        });
      }
    )

    // messages pin
    .command(
      'pin <id>',
      'Pin or unpin a message',
      (yargs) => yargs
        .positional('id', {
          type: 'string',
          description: 'Message ID'
        })
        .option('project', {
          alias: 'p',
          type: 'string',
          description: 'Project ID',
          demandOption: true
        })
        .option('unpin', {
          type: 'boolean',
          default: false,
          description: 'Unpin the message'
        }),
      async (argv) => {
        await withTools(argv, async () => {
          const action = argv.unpin ? 'Unpinning' : 'Pinning';
          const spinner = ora(`${action} message...`).start();
          try {
            await executeTool('pinMessage', {
              projectId: argv.project,
              messageId: argv.id,
              pin: !argv.unpin
            });
            spinner.succeed(`Message ${argv.unpin ? 'unpinned' : 'pinned'}`);
          } catch (error) {
            spinner.fail();
            throw error;
          }
        });
      }
    )

    // messages board
    .command(
      'board',
      'Get message board info',
      (yargs) => yargs
        .option('project', {
          alias: 'p',
          type: 'string',
          description: 'Project ID',
          demandOption: true
        })
        .option('board', {
          alias: 'b',
          type: 'string',
          description: 'Message board ID',
          demandOption: true
        }),
      async (argv) => {
        await withTools(argv, async () => {
          const result = await executeTool('getMessageBoard', {
            projectId: argv.project,
            messageBoardId: argv.board,
            verbose: argv.verbose,
            fields: argv.fields
          });
          formatOutput(result, argv);
        });
      }
    )

    .demandCommand(1, 'Please specify a command')
    .strict();
}

export function handler() {}

async function withTools(argv, callback) {
  try {
    await initializeTools({ account: argv.account });
    await callback();
  } catch (error) {
    printError(error.message);
    process.exit(1);
  }
}
