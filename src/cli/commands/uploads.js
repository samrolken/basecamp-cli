import ora from 'ora';
import { initializeTools, executeTool } from '../adapter.js';
import { formatOutput, printError } from '../output.js';

export const command = 'uploads <command>';
export const describe = 'Manage file uploads';

export function builder(yargs) {
  return yargs
    .command(
      'list',
      'List uploads in a vault',
      (yargs) => yargs
        .option('project', { alias: 'p', type: 'string', demandOption: true, description: 'Project ID' })
        .option('vault', { type: 'string', demandOption: true, description: 'Vault ID' })
        .option('page', { type: 'number', default: 1, description: 'Page number' }),
      async (argv) => {
        await withTools(argv, async () => {
          const result = await executeTool('getUploads', {
            projectId: argv.project, vaultId: argv.vault, page: argv.page,
            verbose: argv.verbose, fields: argv.fields
          });
          formatOutput(result, argv);
        });
      }
    )
    .command(
      'get <id>',
      'Get an upload',
      (yargs) => yargs
        .positional('id', { type: 'string', description: 'Upload ID' })
        .option('project', { alias: 'p', type: 'string', demandOption: true, description: 'Project ID' }),
      async (argv) => {
        await withTools(argv, async () => {
          const result = await executeTool('getUpload', {
            projectId: argv.project, uploadId: argv.id, verbose: argv.verbose, fields: argv.fields
          });
          formatOutput(result, argv);
        });
      }
    )
    .command(
      'create',
      'Create an upload',
      (yargs) => yargs
        .option('project', { alias: 'p', type: 'string', demandOption: true, description: 'Project ID' })
        .option('vault', { type: 'string', demandOption: true, description: 'Vault ID' })
        .option('attachment', { alias: 'a', type: 'string', demandOption: true, description: 'Attachable SGID' })
        .option('base-name', { type: 'string', description: 'File name (without extension)' })
        .option('description', { alias: 'd', type: 'string', description: 'Description (HTML)' }),
      async (argv) => {
        await withTools(argv, async () => {
          const spinner = ora('Creating upload...').start();
          try {
            const result = await executeTool('createUpload', {
              projectId: argv.project, vaultId: argv.vault, attachableSgid: argv.attachment,
              baseName: argv.baseName, description: argv.description,
              verbose: argv.verbose, fields: argv.fields
            });
            spinner.succeed('Upload created');
            formatOutput(result, argv);
          } catch (error) { spinner.fail(); throw error; }
        });
      }
    )
    .command(
      'update <id>',
      'Update an upload',
      (yargs) => yargs
        .positional('id', { type: 'string', description: 'Upload ID' })
        .option('project', { alias: 'p', type: 'string', demandOption: true, description: 'Project ID' })
        .option('base-name', { type: 'string', description: 'New file name' })
        .option('description', { alias: 'd', type: 'string', description: 'New description' }),
      async (argv) => {
        await withTools(argv, async () => {
          const spinner = ora('Updating upload...').start();
          try {
            const result = await executeTool('updateUpload', {
              projectId: argv.project, uploadId: argv.id,
              baseName: argv.baseName, description: argv.description,
              verbose: argv.verbose, fields: argv.fields
            });
            spinner.succeed('Upload updated');
            formatOutput(result, argv);
          } catch (error) { spinner.fail(); throw error; }
        });
      }
    )
    .command(
      'attachment',
      'Create an attachment (for use in uploads)',
      (yargs) => yargs
        .option('file', { alias: 'f', type: 'string', demandOption: true, description: 'File path or base64 data' })
        .option('name', { alias: 'n', type: 'string', demandOption: true, description: 'File name' })
        .option('type', { alias: 't', type: 'string', description: 'MIME type' }),
      async (argv) => {
        await withTools(argv, async () => {
          const spinner = ora('Creating attachment...').start();
          try {
            const result = await executeTool('createAttachment', {
              fileData: argv.file, fileName: argv.name, contentType: argv.type,
              verbose: argv.verbose, fields: argv.fields
            });
            spinner.succeed('Attachment created');
            formatOutput(result, argv);
          } catch (error) { spinner.fail(); throw error; }
        });
      }
    )
    .command(
      'download',
      'Download an attachment',
      (yargs) => yargs
        .option('url', { alias: 'u', type: 'string', demandOption: true, description: 'Attachment URL' }),
      async (argv) => {
        await withTools(argv, async () => {
          const result = await executeTool('getAttachment', {
            attachmentUrl: argv.url, verbose: argv.verbose, fields: argv.fields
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
