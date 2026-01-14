import ora from 'ora';
import { initializeTools, executeTool } from '../adapter.js';
import { formatOutput, printError } from '../output.js';

export const command = 'comments <command>';
export const describe = 'Manage comments on recordings';

export function builder(yargs) {
  return yargs
    .command(
      'list',
      'List comments on a recording',
      (yargs) => yargs
        .option('project', { alias: 'p', type: 'string', demandOption: true, description: 'Project ID' })
        .option('recording', { alias: 'r', type: 'string', demandOption: true, description: 'Recording ID' })
        .option('page', { type: 'number', default: 1, description: 'Page number' }),
      async (argv) => {
        await withTools(argv, async () => {
          const result = await executeTool('getComments', {
            projectId: argv.project, recordingId: argv.recording, page: argv.page,
            verbose: argv.verbose, fields: argv.fields
          });
          formatOutput(result, argv);
        });
      }
    )
    .command(
      'get <id>',
      'Get a comment',
      (yargs) => yargs
        .positional('id', { type: 'string', description: 'Comment ID' })
        .option('project', { alias: 'p', type: 'string', demandOption: true, description: 'Project ID' }),
      async (argv) => {
        await withTools(argv, async () => {
          const result = await executeTool('getComment', {
            projectId: argv.project, commentId: argv.id, verbose: argv.verbose, fields: argv.fields
          });
          formatOutput(result, argv);
        });
      }
    )
    .command(
      'create',
      'Create a comment',
      (yargs) => yargs
        .option('project', { alias: 'p', type: 'string', demandOption: true, description: 'Project ID' })
        .option('recording', { alias: 'r', type: 'string', demandOption: true, description: 'Recording ID' })
        .option('content', { alias: 'c', type: 'string', demandOption: true, description: 'Comment content (HTML)' }),
      async (argv) => {
        await withTools(argv, async () => {
          const spinner = ora('Creating comment...').start();
          try {
            const result = await executeTool('createComment', {
              projectId: argv.project, recordingId: argv.recording, content: argv.content,
              verbose: argv.verbose, fields: argv.fields
            });
            spinner.succeed('Comment created');
            formatOutput(result, argv);
          } catch (error) { spinner.fail(); throw error; }
        });
      }
    )
    .command(
      'update <id>',
      'Update a comment',
      (yargs) => yargs
        .positional('id', { type: 'string', description: 'Comment ID' })
        .option('project', { alias: 'p', type: 'string', demandOption: true, description: 'Project ID' })
        .option('content', { alias: 'c', type: 'string', demandOption: true, description: 'New content' }),
      async (argv) => {
        await withTools(argv, async () => {
          const spinner = ora('Updating comment...').start();
          try {
            const result = await executeTool('updateComment', {
              projectId: argv.project, commentId: argv.id, content: argv.content,
              verbose: argv.verbose, fields: argv.fields
            });
            spinner.succeed('Comment updated');
            formatOutput(result, argv);
          } catch (error) { spinner.fail(); throw error; }
        });
      }
    )
    .command(
      'trash <id>',
      'Delete a comment',
      (yargs) => yargs
        .positional('id', { type: 'string', description: 'Comment ID' })
        .option('project', { alias: 'p', type: 'string', demandOption: true, description: 'Project ID' }),
      async (argv) => {
        await withTools(argv, async () => {
          const spinner = ora('Deleting comment...').start();
          try {
            await executeTool('trashComment', { projectId: argv.project, commentId: argv.id });
            spinner.succeed('Comment deleted');
          } catch (error) { spinner.fail(); throw error; }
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
