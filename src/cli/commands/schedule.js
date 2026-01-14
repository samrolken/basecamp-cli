import ora from 'ora';
import { initializeTools, executeTool } from '../adapter.js';
import { formatOutput, printError } from '../output.js';

export const command = 'schedule <command>';
export const describe = 'Manage calendar events';

export function builder(yargs) {
  return yargs
    .command(
      'list',
      'List schedule entries',
      (yargs) => yargs
        .option('project', { alias: 'p', type: 'string', demandOption: true, description: 'Project ID' })
        .option('schedule', { alias: 's', type: 'string', demandOption: true, description: 'Schedule ID' })
        .option('status', { type: 'string', choices: ['active', 'archived', 'trashed'], description: 'Filter by status' })
        .option('page', { type: 'number', default: 1, description: 'Page number' }),
      async (argv) => {
        await withTools(argv, async () => {
          const result = await executeTool('getScheduleEntries', {
            projectId: argv.project, scheduleId: argv.schedule, status: argv.status, page: argv.page,
            verbose: argv.verbose, fields: argv.fields
          });
          formatOutput(result, argv);
        });
      }
    )
    .command(
      'get <id>',
      'Get a schedule entry',
      (yargs) => yargs
        .positional('id', { type: 'string', description: 'Entry ID' })
        .option('project', { alias: 'p', type: 'string', demandOption: true, description: 'Project ID' }),
      async (argv) => {
        await withTools(argv, async () => {
          const result = await executeTool('getScheduleEntry', {
            projectId: argv.project, entryId: argv.id, verbose: argv.verbose, fields: argv.fields
          });
          formatOutput(result, argv);
        });
      }
    )
    .command(
      'create',
      'Create a schedule entry',
      (yargs) => yargs
        .option('project', { alias: 'p', type: 'string', demandOption: true, description: 'Project ID' })
        .option('schedule', { alias: 's', type: 'string', demandOption: true, description: 'Schedule ID' })
        .option('summary', { type: 'string', demandOption: true, description: 'Event summary' })
        .option('starts', { type: 'string', demandOption: true, description: 'Start datetime (ISO 8601)' })
        .option('ends', { type: 'string', demandOption: true, description: 'End datetime (ISO 8601)' })
        .option('description', { alias: 'd', type: 'string', description: 'Description (HTML)' })
        .option('all-day', { type: 'boolean', description: 'All day event' })
        .option('notify', { type: 'boolean', description: 'Notify participants' }),
      async (argv) => {
        await withTools(argv, async () => {
          const spinner = ora('Creating event...').start();
          try {
            const result = await executeTool('createScheduleEntry', {
              projectId: argv.project, scheduleId: argv.schedule, summary: argv.summary,
              startsAt: argv.starts, endsAt: argv.ends, description: argv.description,
              allDay: argv.allDay, notify: argv.notify, verbose: argv.verbose, fields: argv.fields
            });
            spinner.succeed('Event created');
            formatOutput(result, argv);
          } catch (error) { spinner.fail(); throw error; }
        });
      }
    )
    .command(
      'update <id>',
      'Update a schedule entry',
      (yargs) => yargs
        .positional('id', { type: 'string', description: 'Entry ID' })
        .option('project', { alias: 'p', type: 'string', demandOption: true, description: 'Project ID' })
        .option('summary', { type: 'string', demandOption: true, description: 'Event summary' })
        .option('starts', { type: 'string', demandOption: true, description: 'Start datetime' })
        .option('ends', { type: 'string', demandOption: true, description: 'End datetime' })
        .option('description', { alias: 'd', type: 'string', description: 'Description' }),
      async (argv) => {
        await withTools(argv, async () => {
          const spinner = ora('Updating event...').start();
          try {
            const result = await executeTool('updateScheduleEntry', {
              projectId: argv.project, entryId: argv.id, summary: argv.summary,
              startsAt: argv.starts, endsAt: argv.ends, description: argv.description,
              verbose: argv.verbose, fields: argv.fields
            });
            spinner.succeed('Event updated');
            formatOutput(result, argv);
          } catch (error) { spinner.fail(); throw error; }
        });
      }
    )
    .command(
      'info',
      'Get schedule info',
      (yargs) => yargs
        .option('project', { alias: 'p', type: 'string', demandOption: true, description: 'Project ID' })
        .option('schedule', { alias: 's', type: 'string', demandOption: true, description: 'Schedule ID' }),
      async (argv) => {
        await withTools(argv, async () => {
          const result = await executeTool('getSchedule', {
            projectId: argv.project, scheduleId: argv.schedule, verbose: argv.verbose, fields: argv.fields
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
