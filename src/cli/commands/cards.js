import ora from 'ora';
import { initializeTools, executeTool } from '../adapter.js';
import { formatOutput, printError } from '../output.js';

export const command = 'cards <command>';
export const describe = 'Manage kanban cards';

export function builder(yargs) {
  return yargs
    .command(
      'list',
      'List cards in a column',
      (yargs) => yargs
        .option('project', { alias: 'p', type: 'string', demandOption: true, description: 'Project ID' })
        .option('column', { alias: 'c', type: 'string', demandOption: true, description: 'Column ID' }),
      async (argv) => {
        await withTools(argv, async () => {
          const result = await executeTool('getCardTableCards', {
            projectId: argv.project, columnId: argv.column, verbose: argv.verbose, fields: argv.fields
          });
          formatOutput(result, argv);
        });
      }
    )
    .command(
      'get <id>',
      'Get a card',
      (yargs) => yargs
        .positional('id', { type: 'string', description: 'Card ID' })
        .option('project', { alias: 'p', type: 'string', demandOption: true, description: 'Project ID' }),
      async (argv) => {
        await withTools(argv, async () => {
          const result = await executeTool('getCardTableCard', {
            projectId: argv.project, cardId: argv.id, verbose: argv.verbose, fields: argv.fields
          });
          formatOutput(result, argv);
        });
      }
    )
    .command(
      'create',
      'Create a card',
      (yargs) => yargs
        .option('project', { alias: 'p', type: 'string', demandOption: true, description: 'Project ID' })
        .option('column', { alias: 'c', type: 'string', demandOption: true, description: 'Column ID' })
        .option('title', { alias: 't', type: 'string', demandOption: true, description: 'Card title' })
        .option('content', { type: 'string', description: 'Card content (HTML)' })
        .option('due', { type: 'string', description: 'Due date (YYYY-MM-DD)' })
        .option('assignees', { type: 'array', description: 'Person IDs or names to assign' })
        .option('notify', { type: 'boolean', default: false, description: 'Notify assignees' }),
      async (argv) => {
        await withTools(argv, async () => {
          const spinner = ora('Creating card...').start();
          try {
            const result = await executeTool('createCardTableCard', {
              projectId: argv.project, columnId: argv.column, title: argv.title,
              content: argv.content, dueOn: argv.due, assigneeIds: argv.assignees,
              notify: argv.notify, verbose: argv.verbose, fields: argv.fields
            });
            spinner.succeed('Card created');
            formatOutput(result, argv);
          } catch (error) { spinner.fail(); throw error; }
        });
      }
    )
    .command(
      'update <id>',
      'Update a card',
      (yargs) => yargs
        .positional('id', { type: 'string', description: 'Card ID' })
        .option('project', { alias: 'p', type: 'string', demandOption: true, description: 'Project ID' })
        .option('title', { alias: 't', type: 'string', description: 'New title' })
        .option('content', { type: 'string', description: 'New content' })
        .option('column', { alias: 'c', type: 'string', description: 'Move to column ID' })
        .option('due', { type: 'string', description: 'Due date' })
        .option('assignees', { type: 'array', description: 'Person IDs or names to assign' }),
      async (argv) => {
        await withTools(argv, async () => {
          const spinner = ora('Updating card...').start();
          try {
            const result = await executeTool('updateCardTableCard', {
              projectId: argv.project, cardId: argv.id, title: argv.title,
              content: argv.content, columnId: argv.column, dueOn: argv.due,
              assigneeIds: argv.assignees, verbose: argv.verbose, fields: argv.fields
            });
            spinner.succeed('Card updated');
            formatOutput(result, argv);
          } catch (error) { spinner.fail(); throw error; }
        });
      }
    )
    .command(
      'columns',
      'List columns in a card table',
      (yargs) => yargs
        .option('project', { alias: 'p', type: 'string', demandOption: true, description: 'Project ID' })
        .option('table', { alias: 't', type: 'string', demandOption: true, description: 'Card table ID' }),
      async (argv) => {
        await withTools(argv, async () => {
          const result = await executeTool('getCardTableColumns', {
            projectId: argv.project, cardTableId: argv.table, verbose: argv.verbose, fields: argv.fields
          });
          formatOutput(result, argv);
        });
      }
    )
    .command(
      'create-column',
      'Create a column',
      (yargs) => yargs
        .option('project', { alias: 'p', type: 'string', demandOption: true, description: 'Project ID' })
        .option('table', { alias: 't', type: 'string', demandOption: true, description: 'Card table ID' })
        .option('title', { type: 'string', demandOption: true, description: 'Column title' }),
      async (argv) => {
        await withTools(argv, async () => {
          const spinner = ora('Creating column...').start();
          try {
            const result = await executeTool('createCardTableColumn', {
              projectId: argv.project, cardTableId: argv.table, title: argv.title,
              verbose: argv.verbose, fields: argv.fields
            });
            spinner.succeed('Column created');
            formatOutput(result, argv);
          } catch (error) { spinner.fail(); throw error; }
        });
      }
    )
    .command(
      'table',
      'Get card table info',
      (yargs) => yargs
        .option('project', { alias: 'p', type: 'string', demandOption: true, description: 'Project ID' })
        .option('table', { alias: 't', type: 'string', demandOption: true, description: 'Card table ID' }),
      async (argv) => {
        await withTools(argv, async () => {
          const result = await executeTool('getCardTable', {
            projectId: argv.project, cardTableId: argv.table, verbose: argv.verbose, fields: argv.fields
          });
          formatOutput(result, argv);
        });
      }
    )
    .demandCommand(1, 'Please specify a command').strict();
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
