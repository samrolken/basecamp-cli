import ora from 'ora';
import { initializeTools, executeTool } from '../adapter.js';
import { formatOutput, printError } from '../output.js';

export const command = 'campfire <command>';
export const describe = 'Manage chat rooms (campfires)';

export function builder(yargs) {
  return yargs
    // campfire list
    .command(
      'list',
      'List all campfires',
      (yargs) => yargs
        .option('page', {
          type: 'number',
          default: 1,
          description: 'Page number'
        }),
      async (argv) => {
        await withTools(argv, async () => {
          const result = await executeTool('getCampfires', {
            page: argv.page,
            verbose: argv.verbose,
            fields: argv.fields
          });
          formatOutput(result, argv);
        });
      }
    )

    // campfire lines
    .command(
      'lines',
      'Get chat messages from a campfire',
      (yargs) => yargs
        .option('project', {
          alias: 'p',
          type: 'string',
          description: 'Project ID',
          demandOption: true
        })
        .option('campfire', {
          alias: 'c',
          type: 'string',
          description: 'Campfire ID',
          demandOption: true
        })
        .option('page', {
          type: 'number',
          default: 1,
          description: 'Page number'
        }),
      async (argv) => {
        await withTools(argv, async () => {
          const result = await executeTool('getCampfireLines', {
            projectId: argv.project,
            campfireId: argv.campfire,
            page: argv.page,
            verbose: argv.verbose,
            fields: argv.fields
          });
          formatOutput(result, argv);
        });
      }
    )

    // campfire send
    .command(
      'send',
      'Send a chat message',
      (yargs) => yargs
        .option('project', {
          alias: 'p',
          type: 'string',
          description: 'Project ID',
          demandOption: true
        })
        .option('campfire', {
          alias: 'c',
          type: 'string',
          description: 'Campfire ID',
          demandOption: true
        })
        .option('content', {
          alias: 'm',
          type: 'string',
          description: 'Message content',
          demandOption: true
        }),
      async (argv) => {
        await withTools(argv, async () => {
          const spinner = ora('Sending message...').start();
          try {
            const result = await executeTool('createCampfireLine', {
              projectId: argv.project,
              campfireId: argv.campfire,
              content: argv.content,
              verbose: argv.verbose,
              fields: argv.fields
            });
            spinner.succeed('Message sent');
            formatOutput(result, argv);
          } catch (error) {
            spinner.fail();
            throw error;
          }
        });
      }
    )

    // campfire info
    .command(
      'info',
      'Get campfire details',
      (yargs) => yargs
        .option('project', {
          alias: 'p',
          type: 'string',
          description: 'Project ID',
          demandOption: true
        })
        .option('campfire', {
          alias: 'c',
          type: 'string',
          description: 'Campfire ID',
          demandOption: true
        }),
      async (argv) => {
        await withTools(argv, async () => {
          const result = await executeTool('getCampfire', {
            projectId: argv.project,
            campfireId: argv.campfire,
            verbose: argv.verbose,
            fields: argv.fields
          });
          formatOutput(result, argv);
        });
      }
    )

    // campfire delete-line
    .command(
      'delete-line',
      'Delete a chat message',
      (yargs) => yargs
        .option('project', {
          alias: 'p',
          type: 'string',
          description: 'Project ID',
          demandOption: true
        })
        .option('campfire', {
          alias: 'c',
          type: 'string',
          description: 'Campfire ID',
          demandOption: true
        })
        .option('line', {
          alias: 'l',
          type: 'string',
          description: 'Line ID',
          demandOption: true
        }),
      async (argv) => {
        await withTools(argv, async () => {
          const spinner = ora('Deleting message...').start();
          try {
            await executeTool('deleteCampfireLine', {
              projectId: argv.project,
              campfireId: argv.campfire,
              lineId: argv.line
            });
            spinner.succeed('Message deleted');
          } catch (error) {
            spinner.fail();
            throw error;
          }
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
