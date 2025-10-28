#!/usr/bin/env node

import { Command } from 'commander';
import { SummaryController } from '../controllers/summary';
import { loadConfig, validateConfig } from '../utils/config';
import { formatOutput, saveOutput } from '../utils/output';
import { CLIOptions, OutputFormat } from '../types/config';

const program = new Command();

program
  .name('intercom-summary')
  .description('Generate daily summaries of Intercom conversations using Gemini AI')
  .version('1.0.0');

program
  .command('generate')
  .description('Generate a summary of conversations')
  .option('-d, --date <date>', 'Specific date (YYYY-MM-DD, "today", or "yesterday")')
  .option('--from <date>', 'Start date (YYYY-MM-DD)')
  .option('--to <date>', 'End date (YYYY-MM-DD)')
  .option('--hours <hours>', 'Number of hours back from now to include conversations', parseInt)
  .option('-f, --format <format>', 'Output format (text, json, markdown)', 'text')
  .option('-o, --output <file>', 'Output file path (optional, defaults to stdout)')
  .option('-t, --tags <tags>', 'Filter by tags (comma-separated)')
  .option('-s, --state <state>', 'Filter by state (open, closed, all)', 'all')
  .action(async (options) => {
    try {
      // Load and validate configuration
      const config = loadConfig();
      validateConfig(config);

      // Parse CLI options
      const cliOptions: CLIOptions = {
        date: options.date,
        from: options.from,
        to: options.to,
        hours: options.hours,
        format: options.format as OutputFormat,
        output: options.output,
        tags: options.tags ? options.tags.split(',').map((tag: string) => tag.trim()) : undefined,
        state: options.state,
      };

      // Validate date options
      if (cliOptions.date && (cliOptions.from || cliOptions.to)) {
        console.error('Error: Cannot use --date with --from or --to');
        process.exit(1);
      }

      // Validate hours option
      if (cliOptions.hours !== undefined) {
        if (cliOptions.date || cliOptions.from || cliOptions.to) {
          console.error('Error: Cannot use --hours with --date, --from, or --to');
          process.exit(1);
        }
        if (cliOptions.hours <= 0) {
          console.error('Error: --hours must be a positive number');
          process.exit(1);
        }
      }

      // Create controller and generate summary
      const controller = new SummaryController(config);
      const summary = await controller.generateDailySummary(cliOptions);

      // Format and output
      const formattedOutput = formatOutput(summary, cliOptions.format, config.intercom.appId);
      saveOutput(formattedOutput, cliOptions.output);
    } catch (error) {
      if (error instanceof Error) {
        console.error(`Error: ${error.message}`);
      } else {
        console.error('An unknown error occurred');
      }
      process.exit(1);
    }
  });

program
  .command('count')
  .description('Count conversations for a given date range')
  .option('-d, --date <date>', 'Specific date (YYYY-MM-DD, "today", or "yesterday")')
  .option('--from <date>', 'Start date (YYYY-MM-DD)')
  .option('--to <date>', 'End date (YYYY-MM-DD)')
  .option('--hours <hours>', 'Number of hours back from now to include conversations', parseInt)
  .option('-t, --tags <tags>', 'Filter by tags (comma-separated)')
  .option('-s, --state <state>', 'Filter by state (open, closed, all)', 'all')
  .action(async (options) => {
    try {
      // Load and validate configuration
      const config = loadConfig();
      validateConfig(config);

      // Parse CLI options
      const cliOptions: CLIOptions = {
        date: options.date,
        from: options.from,
        to: options.to,
        hours: options.hours,
        tags: options.tags ? options.tags.split(',').map((tag: string) => tag.trim()) : undefined,
        state: options.state,
      };

      // Validate date options
      if (cliOptions.date && (cliOptions.from || cliOptions.to)) {
        console.error('Error: Cannot use --date with --from or --to');
        process.exit(1);
      }

      // Validate hours option
      if (cliOptions.hours !== undefined) {
        if (cliOptions.date || cliOptions.from || cliOptions.to) {
          console.error('Error: Cannot use --hours with --date, --from, or --to');
          process.exit(1);
        }
        if (cliOptions.hours <= 0) {
          console.error('Error: --hours must be a positive number');
          process.exit(1);
        }
      }

      // Create controller and count conversations
      const controller = new SummaryController(config);
      const count = await controller.getConversationsCount(cliOptions);

      console.log(`Found ${count} conversations matching the specified criteria.`);
    } catch (error) {
      if (error instanceof Error) {
        console.error(`Error: ${error.message}`);
      } else {
        console.error('An unknown error occurred');
      }
      process.exit(1);
    }
  });

program.parse(process.argv);

// Show help if no command is provided
if (!process.argv.slice(2).length) {
  program.outputHelp();
}
