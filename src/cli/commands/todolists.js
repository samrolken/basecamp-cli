import ora from 'ora';
import { initializeTools, executeTool } from '../adapter.js';
import { formatOutput, printError } from '../output.js';

export const command = 'todolists <command>';
export const describe = 'Manage todo lists';

export function builder(yargs) {
  return yargs
    // todolists list
    .command(
      'list',
      'List all todo lists in a project',
      (yargs) => yargs
        .option('project', {
          alias: 'p',
          type: 'string',
          description: 'Project ID',
          demandOption: true
        })
        .option('todoset', {
          alias: 't',
          type: 'string',
          description: 'Todo set ID (get from project dock)',
          demandOption: true
        })
        .option('status', {
          type: 'string',
          choices: ['active', 'archived', 'trashed'],
          description: 'Filter by status'
        }),
      async (argv) => {
        await withTools(argv, async () => {
          const result = await executeTool('getTodoLists', {
            projectId: argv.project,
            todoSetId: argv.todoset,
            status: argv.status,
            verbose: argv.verbose,
            fields: argv.fields
          });
          formatOutput(result, argv);
        });
      }
    )

    // todolists get
    .command(
      'get <id>',
      'Get a specific todo list',
      (yargs) => yargs
        .positional('id', {
          type: 'string',
          description: 'Todo list ID'
        })
        .option('project', {
          alias: 'p',
          type: 'string',
          description: 'Project ID',
          demandOption: true
        }),
      async (argv) => {
        await withTools(argv, async () => {
          const result = await executeTool('getTodoList', {
            projectId: argv.project,
            todoListId: argv.id,
            verbose: argv.verbose,
            fields: argv.fields
          });
          formatOutput(result, argv);
        });
      }
    )

    // todolists create
    .command(
      'create',
      'Create a new todo list',
      (yargs) => yargs
        .option('project', {
          alias: 'p',
          type: 'string',
          description: 'Project ID',
          demandOption: true
        })
        .option('todoset', {
          alias: 't',
          type: 'string',
          description: 'Todo set ID',
          demandOption: true
        })
        .option('name', {
          alias: 'n',
          type: 'string',
          description: 'Todo list name',
          demandOption: true
        })
        .option('description', {
          alias: 'd',
          type: 'string',
          description: 'Description'
        }),
      async (argv) => {
        await withTools(argv, async () => {
          const spinner = ora('Creating todo list...').start();
          try {
            const result = await executeTool('createTodoList', {
              projectId: argv.project,
              todoSetId: argv.todoset,
              name: argv.name,
              description: argv.description,
              verbose: argv.verbose,
              fields: argv.fields
            });
            spinner.succeed('Todo list created');
            formatOutput(result, argv);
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
