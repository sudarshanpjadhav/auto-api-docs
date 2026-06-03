#!/usr/bin/env node

/**
 * Auto API Docs CLI
 *
 * Command-line interface for auto-generating API documentation
 */

const { Command } = require('commander');
const chalk = require('chalk');
const path = require('path');
const fs = require('fs-extra');
const { generateDocs } = require('../src/index');

const program = new Command();

program
  .name('auto-api-docs')
  .description('🚀 Auto-generate beautiful API documentation from your Express, FastAPI, or any REST API code. Zero config required!')
  .version('1.0.0')
  .option('-i, --input <path>', 'Input directory containing API routes', './')
  .option('-o, --output <path>', 'Output directory for documentation', './docs')
  .option('-f, --framework <name>', 'Framework: express, fastapi, or auto-detect', 'auto')
  .option('-t, --title <title>', 'API title for documentation', 'My API')
  .option('-v, --version <version>', 'API version', '1.0.0')
  .option('-d, --description <text>', 'API description', 'Auto-generated API documentation')
  .option('--watch', 'Watch for changes and auto-regenerate', false)
  .option('--verbose', 'Enable verbose logging', false)
  .parse(process.argv);

const options = program.opts();

async function main() {
  console.log(chalk.bold.cyan('\n🚀 Auto API Docs - Documentation Generator\n'));
  console.log(chalk.gray('─'.repeat(60)));

  try {
    // Validate input directory
    const inputPath = path.resolve(options.input);
    if (!fs.existsSync(inputPath)) {
      console.log(chalk.red(`❌ Error: Input directory not found: ${inputPath}`));
      process.exit(1);
    }

    console.log(chalk.cyan('📂 Input: ') + inputPath);
    console.log(chalk.cyan('📄 Output: ') + path.resolve(options.output));
    console.log(chalk.cyan('🎯 Framework: ') + options.framework);
    console.log(chalk.gray('─'.repeat(60)));

    // Generate documentation
    const result = await generateDocs({
      inputPath,
      outputPath: options.output,
      framework: options.framework === 'auto' ? null : options.framework,
      title: options.title,
      version: options.version,
      description: options.description,
      verbose: options.verbose
    });

    console.log(chalk.green('\n✅ Documentation generated successfully!\n'));
    console.log(chalk.bold('📊 Summary:'));
    console.log(chalk.gray('─'.repeat(40)));
    console.log(`   Endpoints found: ${chalk.bold(result.endpointsFound)}`);
    console.log(`   Routes analyzed: ${chalk.bold(result.routesAnalyzed)}`);
    console.log(`   Files processed: ${chalk.bold(result.filesProcessed)}`);
    console.log(chalk.gray('─'.repeat(40)));

    console.log(chalk.cyan('\n📁 Generated files:'));
    Object.entries(result.files).forEach(([file, size]) => {
      console.log(`   ✅ ${file} (${size})`);
    });

    console.log(chalk.green('\n✨ Happy documenting!'));

  } catch (error) {
    console.log(chalk.red(`\n❌ Error: ${error.message}`));
    if (options.verbose) {
      console.log(chalk.gray(error.stack));
    }
    process.exit(1);
  }
}

main();