import ora from 'ora';
import { initializeTools, executeTool } from '../adapter.js';
import { formatOutput, printError } from '../output.js';

export const command = 'documents <command>';
export const describe = 'Manage documents';

export function builder(yargs) {
  return yargs
    .command(
      'list',
      'List documents in a vault',
      (yargs) => yargs
        .option('project', { alias: 'p', type: 'string', demandOption: true, description: 'Project ID' })
        .option('vault', { alias: 'v', type: 'string', demandOption: true, description: 'Vault ID' })
        .option('page', { type: 'number', default: 1, description: 'Page number' }),
      async (argv) => {
        await withTools(argv, async () => {
          const result = await executeTool('getDocuments', {
            projectId: argv.project, vaultId: argv.vault, page: argv.page,
            verbose: argv.verbose, fields: argv.fields
          });
          formatOutput(result, argv);
        });
      }
    )
    .command(
      'get <id>',
      'Get a specific document',
      (yargs) => yargs
        .positional('id', { type: 'string', description: 'Document ID' })
        .option('project', { alias: 'p', type: 'string', demandOption: true, description: 'Project ID' }),
      async (argv) => {
        await withTools(argv, async () => {
          const result = await executeTool('getDocument', {
            projectId: argv.project, documentId: argv.id,
            verbose: argv.verbose, fields: argv.fields
          });
          formatOutput(result, argv);
        });
      }
    )
    .command(
      'create',
      'Create a new document',
      (yargs) => yargs
        .option('project', { alias: 'p', type: 'string', demandOption: true, description: 'Project ID' })
        .option('vault', { alias: 'v', type: 'string', demandOption: true, description: 'Vault ID' })
        .option('title', { alias: 't', type: 'string', demandOption: true, description: 'Document title' })
        .option('content', { alias: 'c', type: 'string', demandOption: true, description: 'Document content (HTML)' })
        .option('status', { type: 'string', choices: ['active'], description: 'Set to "active" to publish' }),
      async (argv) => {
        await withTools(argv, async () => {
          const spinner = ora('Creating document...').start();
          try {
            const result = await executeTool('createDocument', {
              projectId: argv.project, vaultId: argv.vault, title: argv.title,
              content: argv.content, status: argv.status,
              verbose: argv.verbose, fields: argv.fields
            });
            spinner.succeed('Document created');
            formatOutput(result, argv);
          } catch (error) { spinner.fail(); throw error; }
        });
      }
    )
    .command(
      'update <id>',
      'Update a document',
      (yargs) => yargs
        .positional('id', { type: 'string', description: 'Document ID' })
        .option('project', { alias: 'p', type: 'string', demandOption: true, description: 'Project ID' })
        .option('title', { alias: 't', type: 'string', description: 'New title' })
        .option('content', { alias: 'c', type: 'string', description: 'New content (HTML)' }),
      async (argv) => {
        await withTools(argv, async () => {
          const spinner = ora('Updating document...').start();
          try {
            const result = await executeTool('updateDocument', {
              projectId: argv.project, documentId: argv.id, title: argv.title, content: argv.content,
              verbose: argv.verbose, fields: argv.fields
            });
            spinner.succeed('Document updated');
            formatOutput(result, argv);
          } catch (error) { spinner.fail(); throw error; }
        });
      }
    )
    .command(
      'trash <id>',
      'Move document to trash',
      (yargs) => yargs
        .positional('id', { type: 'string', description: 'Document ID' })
        .option('project', { alias: 'p', type: 'string', demandOption: true, description: 'Project ID' }),
      async (argv) => {
        await withTools(argv, async () => {
          const spinner = ora('Moving to trash...').start();
          try {
            await executeTool('trashDocument', { projectId: argv.project, documentId: argv.id });
            spinner.succeed('Document moved to trash');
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
