import { initializeTools, executeTool } from '../adapter.js';
import { formatOutput, printError } from '../output.js';

export const command = 'people <command>';
export const describe = 'View people in your Basecamp';

export function builder(yargs) {
  return yargs
    // people list
    .command(
      'list',
      'List all people across all projects',
      () => {},
      async (argv) => {
        await withTools(argv, async () => {
          const result = await executeTool('getAllPeople', {
            verbose: argv.verbose,
            fields: argv.fields
          });
          formatOutput(result, argv);
        });
      }
    )

    // people project
    .command(
      'project',
      'List people in a specific project',
      (yargs) => yargs
        .option('project', {
          alias: 'p',
          type: 'string',
          description: 'Project ID',
          demandOption: true
        }),
      async (argv) => {
        await withTools(argv, async () => {
          const result = await executeTool('getProjectPeople', {
            projectId: argv.project,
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
