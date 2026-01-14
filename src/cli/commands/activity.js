import { initializeTools, executeTool } from '../adapter.js';
import { formatOutput, printError } from '../output.js';

export const command = 'activity <command>';
export const describe = 'View activity and recordings';

export function builder(yargs) {
  return yargs
    // activity latest
    .command(
      'latest',
      'Get latest activity across projects',
      (yargs) => yargs
        .option('project', {
          alias: 'p',
          type: 'string',
          description: 'Filter by project ID'
        })
        .option('limit', {
          type: 'number',
          default: 50,
          description: 'Maximum items to return'
        })
        .option('status', {
          type: 'string',
          choices: ['active', 'archived', 'trashed'],
          default: 'active',
          description: 'Filter by status'
        }),
      async (argv) => {
        await withTools(argv, async () => {
          const result = await executeTool('getLatestActivity', {
            projectId: argv.project,
            limit: argv.limit,
            status: argv.status,
            verbose: argv.verbose,
            fields: argv.fields
          });
          formatOutput(result, argv);
        });
      }
    )

    // activity events
    .command(
      'events',
      'Get events for a specific recording',
      (yargs) => yargs
        .option('project', {
          alias: 'p',
          type: 'string',
          description: 'Project ID',
          demandOption: true
        })
        .option('recording', {
          alias: 'r',
          type: 'string',
          description: 'Recording ID',
          demandOption: true
        })
        .option('since', {
          type: 'string',
          description: 'ISO 8601 datetime'
        })
        .option('page', {
          type: 'number',
          default: 1,
          description: 'Page number'
        }),
      async (argv) => {
        await withTools(argv, async () => {
          const result = await executeTool('getEvents', {
            projectId: argv.project,
            recordingId: argv.recording,
            since: argv.since,
            page: argv.page,
            verbose: argv.verbose,
            fields: argv.fields
          });
          formatOutput(result, argv);
        });
      }
    )

    // activity recordings
    .command(
      'recordings',
      'Get recordings of a specific type',
      (yargs) => yargs
        .option('type', {
          alias: 't',
          type: 'string',
          choices: ['Comment', 'Document', 'Message', 'Todo', 'Todolist', 'Upload', 'Vault'],
          description: 'Recording type',
          demandOption: true
        })
        .option('project', {
          alias: 'p',
          type: 'string',
          description: 'Filter by project ID'
        })
        .option('status', {
          type: 'string',
          choices: ['active', 'archived', 'trashed'],
          description: 'Filter by status'
        })
        .option('page', {
          type: 'number',
          default: 1,
          description: 'Page number'
        }),
      async (argv) => {
        await withTools(argv, async () => {
          const result = await executeTool('getRecordings', {
            type: argv.type,
            projectId: argv.project,
            status: argv.status,
            page: argv.page,
            verbose: argv.verbose,
            fields: argv.fields
          });
          formatOutput(result, argv);
        });
      }
    )

    // activity templates
    .command(
      'templates',
      'Get available project templates',
      (yargs) => yargs
        .option('status', {
          type: 'string',
          choices: ['active', 'archived', 'trashed'],
          description: 'Filter by status'
        }),
      async (argv) => {
        await withTools(argv, async () => {
          const result = await executeTool('getTemplates', {
            status: argv.status,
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
