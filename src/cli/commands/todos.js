import ora from 'ora';
import { initializeTools, executeTool } from '../adapter.js';
import { formatOutput, printSuccess, printError } from '../output.js';

export const command = 'todos <command>';
export const describe = 'Manage todos and todo lists';

export function builder(yargs) {
  return yargs
    // todos list
    .command(
      'list',
      'List todos in a todo list',
      (yargs) => yargs
        .option('project', {
          alias: 'p',
          type: 'string',
          description: 'Project ID',
          demandOption: true
        })
        .option('list', {
          alias: 'l',
          type: 'string',
          description: 'Todo list ID',
          demandOption: true
        })
        .option('completed', {
          type: 'boolean',
          description: 'Filter by completion status'
        })
        .option('page', {
          type: 'number',
          default: 1,
          description: 'Page number'
        }),
      async (argv) => {
        await withTools(argv, async () => {
          const result = await executeTool('getTodoList', {
            projectId: argv.project,
            todoListId: argv.list,
            completed: argv.completed,
            page: argv.page,
            verbose: argv.verbose,
            fields: argv.fields
          });
          formatOutput(result, argv);
        });
      }
    )

    // todos get
    .command(
      'get <id>',
      'Get a specific todo',
      (yargs) => yargs
        .positional('id', {
          type: 'string',
          description: 'Todo ID'
        })
        .option('project', {
          alias: 'p',
          type: 'string',
          description: 'Project ID',
          demandOption: true
        }),
      async (argv) => {
        await withTools(argv, async () => {
          const result = await executeTool('getTodo', {
            projectId: argv.project,
            todoId: argv.id,
            verbose: argv.verbose,
            fields: argv.fields
          });
          formatOutput(result, argv);
        });
      }
    )

    // todos create
    .command(
      'create',
      'Create a new todo',
      (yargs) => yargs
        .option('project', {
          alias: 'p',
          type: 'string',
          description: 'Project ID',
          demandOption: true
        })
        .option('list', {
          alias: 'l',
          type: 'string',
          description: 'Todo list ID',
          demandOption: true
        })
        .option('content', {
          alias: 'c',
          type: 'string',
          description: 'Todo content',
          demandOption: true
        })
        .option('description', {
          alias: 'd',
          type: 'string',
          description: 'HTML description'
        })
        .option('due', {
          type: 'string',
          description: 'Due date (YYYY-MM-DD)'
        })
        .option('starts', {
          type: 'string',
          description: 'Start date (YYYY-MM-DD)'
        })
        .option('assignees', {
          type: 'array',
          description: 'Person IDs to assign'
        })
        .option('notify', {
          type: 'boolean',
          default: false,
          description: 'Notify assignees'
        }),
      async (argv) => {
        await withTools(argv, async () => {
          const spinner = ora('Creating todo...').start();
          try {
            const result = await executeTool('createTodo', {
              projectId: argv.project,
              todoListId: argv.list,
              content: argv.content,
              description: argv.description,
              dueOn: argv.due,
              startsOn: argv.starts,
              assigneeIds: argv.assignees,
              notify: argv.notify,
              verbose: argv.verbose,
              fields: argv.fields
            });
            spinner.succeed('Todo created');
            formatOutput(result, argv);
          } catch (error) {
            spinner.fail();
            throw error;
          }
        });
      }
    )

    // todos update
    .command(
      'update <id>',
      'Update a todo',
      (yargs) => yargs
        .positional('id', {
          type: 'string',
          description: 'Todo ID'
        })
        .option('project', {
          alias: 'p',
          type: 'string',
          description: 'Project ID',
          demandOption: true
        })
        .option('content', {
          alias: 'c',
          type: 'string',
          description: 'Todo content',
          demandOption: true
        })
        .option('description', {
          alias: 'd',
          type: 'string',
          description: 'HTML description'
        })
        .option('due', {
          type: 'string',
          description: 'Due date (YYYY-MM-DD)'
        })
        .option('starts', {
          type: 'string',
          description: 'Start date (YYYY-MM-DD)'
        })
        .option('assignees', {
          type: 'array',
          description: 'Person IDs to assign'
        }),
      async (argv) => {
        await withTools(argv, async () => {
          const spinner = ora('Updating todo...').start();
          try {
            const result = await executeTool('updateTodo', {
              projectId: argv.project,
              todoId: argv.id,
              content: argv.content,
              description: argv.description,
              dueOn: argv.due,
              startsOn: argv.starts,
              assigneeIds: argv.assignees,
              verbose: argv.verbose,
              fields: argv.fields
            });
            spinner.succeed('Todo updated');
            formatOutput(result, argv);
          } catch (error) {
            spinner.fail();
            throw error;
          }
        });
      }
    )

    // todos complete
    .command(
      'complete <id>',
      'Mark a todo as complete',
      (yargs) => yargs
        .positional('id', {
          type: 'string',
          description: 'Todo ID'
        })
        .option('project', {
          alias: 'p',
          type: 'string',
          description: 'Project ID',
          demandOption: true
        }),
      async (argv) => {
        await withTools(argv, async () => {
          const spinner = ora('Completing todo...').start();
          try {
            await executeTool('completeTodo', {
              projectId: argv.project,
              todoId: argv.id
            });
            spinner.succeed('Todo completed');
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

async function withTools(argv, callback) {
  try {
    await initializeTools({ account: argv.account });
    await callback();
  } catch (error) {
    printError(error.message);
    process.exit(1);
  }
}
