import ora from 'ora';
import { initializeTools, executeTool } from '../adapter.js';
import { formatOutput, printError } from '../output.js';

export const command = 'vaults <command>';
export const describe = 'Manage vaults (folders)';

export function builder(yargs) {
  return yargs
    .command(
      'list',
      'List vaults in a parent vault',
      (yargs) => yargs
        .option('project', { alias: 'p', type: 'string', demandOption: true, description: 'Project ID' })
        .option('vault', { type: 'string', demandOption: true, description: 'Parent vault ID' })
        .option('page', { type: 'number', default: 1, description: 'Page number' }),
      async (argv) => {
        await withTools(argv, async () => {
          const result = await executeTool('getVaults', {
            projectId: argv.project, vaultId: argv.vault, page: argv.page,
            verbose: argv.verbose, fields: argv.fields
          });
          formatOutput(result, argv);
        });
      }
    )
    .command(
      'get <id>',
      'Get a vault',
      (yargs) => yargs
        .positional('id', { type: 'string', description: 'Vault ID' })
        .option('project', { alias: 'p', type: 'string', demandOption: true, description: 'Project ID' }),
      async (argv) => {
        await withTools(argv, async () => {
          const result = await executeTool('getVault', {
            projectId: argv.project, vaultId: argv.id, verbose: argv.verbose, fields: argv.fields
          });
          formatOutput(result, argv);
        });
      }
    )
    .command(
      'create',
      'Create a vault',
      (yargs) => yargs
        .option('project', { alias: 'p', type: 'string', demandOption: true, description: 'Project ID' })
        .option('parent', { type: 'string', demandOption: true, description: 'Parent vault ID' })
        .option('title', { alias: 't', type: 'string', demandOption: true, description: 'Vault title' }),
      async (argv) => {
        await withTools(argv, async () => {
          const spinner = ora('Creating vault...').start();
          try {
            const result = await executeTool('createVault', {
              projectId: argv.project, parentVaultId: argv.parent, title: argv.title,
              verbose: argv.verbose, fields: argv.fields
            });
            spinner.succeed('Vault created');
            formatOutput(result, argv);
          } catch (error) { spinner.fail(); throw error; }
        });
      }
    )
    .command(
      'update <id>',
      'Update a vault',
      (yargs) => yargs
        .positional('id', { type: 'string', description: 'Vault ID' })
        .option('project', { alias: 'p', type: 'string', demandOption: true, description: 'Project ID' })
        .option('title', { alias: 't', type: 'string', demandOption: true, description: 'New title' }),
      async (argv) => {
        await withTools(argv, async () => {
          const spinner = ora('Updating vault...').start();
          try {
            const result = await executeTool('updateVault', {
              projectId: argv.project, vaultId: argv.id, title: argv.title,
              verbose: argv.verbose, fields: argv.fields
            });
            spinner.succeed('Vault updated');
            formatOutput(result, argv);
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
