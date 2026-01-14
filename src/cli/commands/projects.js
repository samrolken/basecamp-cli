import ora from 'ora';
import { initializeTools, executeTool } from '../adapter.js';
import { formatOutput, printSuccess, printError } from '../output.js';

export const command = 'projects <command>';
export const describe = 'Manage Basecamp projects';

export function builder(yargs) {
  return yargs
    // projects list
    .command(
      'list',
      'List all projects',
      (yargs) => yargs
        .option('status', {
          type: 'string',
          choices: ['archived', 'trashed', 'all'],
          description: 'Filter by status'
        })
        .option('include-dock', {
          type: 'boolean',
          default: false,
          description: 'Include project tools info'
        }),
      async (argv) => {
        await withTools(argv, async () => {
          const result = await executeTool('listProjects', {
            status: argv.status,
            includeDock: argv.includeDock,
            verbose: argv.verbose,
            fields: argv.fields
          });
          formatOutput(result, argv);
        });
      }
    )

    // projects get
    .command(
      'get <id>',
      'Get a specific project',
      (yargs) => yargs
        .positional('id', {
          type: 'string',
          description: 'Project ID'
        })
        .option('include-dock', {
          type: 'boolean',
          default: true,
          description: 'Include project tools info'
        })
        .option('include-metrics', {
          type: 'boolean',
          default: false,
          description: 'Include project health metrics'
        }),
      async (argv) => {
        await withTools(argv, async () => {
          const result = await executeTool('getProject', {
            projectId: argv.id,
            includeDock: argv.includeDock,
            includeMetrics: argv.includeMetrics,
            verbose: argv.verbose,
            fields: argv.fields
          });
          formatOutput(result, argv);
        });
      }
    )

    // projects create
    .command(
      'create',
      'Create a new project',
      (yargs) => yargs
        .option('name', {
          alias: 'n',
          type: 'string',
          description: 'Project name',
          demandOption: true
        })
        .option('description', {
          alias: 'd',
          type: 'string',
          description: 'Project description'
        }),
      async (argv) => {
        await withTools(argv, async () => {
          const spinner = ora('Creating project...').start();
          try {
            const result = await executeTool('createProject', {
              name: argv.name,
              description: argv.description,
              verbose: argv.verbose,
              fields: argv.fields
            });
            spinner.succeed('Project created');
            formatOutput(result, argv);
          } catch (error) {
            spinner.fail();
            throw error;
          }
        });
      }
    )

    // projects update
    .command(
      'update <id>',
      'Update a project',
      (yargs) => yargs
        .positional('id', {
          type: 'string',
          description: 'Project ID'
        })
        .option('name', {
          alias: 'n',
          type: 'string',
          description: 'New project name',
          demandOption: true
        })
        .option('description', {
          alias: 'd',
          type: 'string',
          description: 'New project description'
        }),
      async (argv) => {
        await withTools(argv, async () => {
          const spinner = ora('Updating project...').start();
          try {
            const result = await executeTool('updateProject', {
              projectId: argv.id,
              name: argv.name,
              description: argv.description,
              verbose: argv.verbose,
              fields: argv.fields
            });
            spinner.succeed('Project updated');
            formatOutput(result, argv);
          } catch (error) {
            spinner.fail();
            throw error;
          }
        });
      }
    )

    // projects trash
    .command(
      'trash <id>',
      'Move a project to trash',
      (yargs) => yargs
        .positional('id', {
          type: 'string',
          description: 'Project ID'
        }),
      async (argv) => {
        await withTools(argv, async () => {
          const spinner = ora('Moving project to trash...').start();
          try {
            await executeTool('trashProject', {
              projectId: argv.id
            });
            spinner.succeed('Project moved to trash');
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

export function handler() {
  // Handled by subcommands
}

/**
 * Initialize tools and run callback
 */
async function withTools(argv, callback) {
  try {
    await initializeTools({ account: argv.account });
    await callback();
  } catch (error) {
    printError(error.message);
    process.exit(1);
  }
}
