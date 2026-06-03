/**
 * Auto API Docs - Main Entry Point
 *
 * Automatically generates API documentation from your Express, FastAPI, or REST API code
 */

const path = require('path');
const fs = require('fs-extra');
const ExpressRouteParser = require('./parsers/express');
const FastAPIRouteParser = require('./parsers/fastapi');
const OpenAPIGenerator = require('./generators/openapi');
const SwaggerUIGenerator = require('./generators/swagger-ui');

class AutoAPIDocs {
  constructor(options = {}) {
    this.options = {
      inputPath: options.inputPath || './',
      outputPath: options.outputPath || './docs',
      framework: options.framework || 'auto',
      title: options.title || 'My API',
      version: options.version || '1.0.0',
      description: options.description || 'Auto-generated API documentation',
      baseUrl: options.baseUrl || '/api',
      verbose: options.verbose || false,
      ...options
    };

    this.routes = [];
    this.stats = {
      endpointsFound: 0,
      routesAnalyzed: 0,
      filesProcessed: 0
    };
  }

  /**
   * Detect framework from code files
   */
  detectFramework() {
    const inputPath = this.options.inputPath;

    // Check for Python files (FastAPI indicator)
    const hasPythonFiles = fs.readdirSync(inputPath).some(f => f.endsWith('.py'));

    if (hasPythonFiles) {
      return 'fastapi';
    }

    // Check for JavaScript/TypeScript files (Express indicator)
    const hasJsFiles = fs.readdirSync(inputPath).some(f =>
      f.endsWith('.js') || f.endsWith('.ts')
    );

    if (hasJsFiles) {
      return 'express';
    }

    return 'generic';
  }

  /**
   * Parse routes based on framework
   */
  async parseRoutes() {
    const framework = this.options.framework === 'auto'
      ? this.detectFramework()
      : this.options.framework;

    console.log(`🔍 Detected framework: ${framework}`);

    switch (framework) {
      case 'express':
        const expressParser = new ExpressRouteParser({ verbose: this.options.verbose });
        this.routes = await expressParser.parse(this.options.inputPath);
        break;

      case 'fastapi':
        const fastApiParser = new FastAPIRouteParser({ verbose: this.options.verbose });
        this.routes = await fastApiParser.parse(this.options.inputPath);
        break;

      default:
        console.log('⚠️  No specific framework detected. Using generic parser...');
        // Use both parsers
        const expressP = new ExpressRouteParser({ verbose: this.options.verbose });
        const fastApiP = new FastAPIRouteParser({ verbose: this.options.verbose });

        const [expressRoutes, fastApiRoutes] = await Promise.all([
          expressP.parse(this.options.inputPath),
          fastApiP.parse(this.options.inputPath)
        ]);

        this.routes = [...expressRoutes, ...fastApiRoutes];
    }

    this.stats.endpointsFound = this.routes.length;
    this.stats.routesAnalyzed = this.routes.length;

    console.log(`✅ Found ${this.routes.length} API endpoints`);

    return this.routes;
  }

  /**
   * Generate OpenAPI specification
   */
  generateOpenAPISpec() {
    const generator = new OpenAPIGenerator({
      title: this.options.title,
      version: this.options.version,
      description: this.options.description,
      baseUrl: this.options.baseUrl
    });

    return generator.addRoutes(this.routes);
  }

  /**
   * Generate HTML documentation
   */
  async generateHTMLDocs(openApiSpec) {
    const generator = new SwaggerUIGenerator({
      title: this.options.title,
      openApiSpec
    });

    return generator.save(this.options.outputPath);
  }

  /**
   * Run the complete documentation generation process
   */
  async generate() {
    console.log('\n🚀 Starting API documentation generation...\n');

    // Step 1: Parse routes
    await this.parseRoutes();

    // Step 2: Generate OpenAPI spec
    console.log('📝 Generating OpenAPI specification...');
    const openApiSpec = this.generateOpenAPISpec();

    // Step 3: Create output directory
    await fs.ensureDir(this.options.outputPath);

    // Step 4: Save OpenAPI spec
    const specPath = path.join(this.options.outputPath, 'openapi.json');
    await fs.writeFile(specPath, JSON.stringify(openApiSpec, null, 2));
    console.log(`✅ Saved: ${specPath}`);

    // Step 5: Generate HTML documentation
    console.log('🌐 Generating HTML documentation...');
    const htmlFiles = await this.generateHTMLDocs(openApiSpec);
    console.log(`✅ Saved: ${htmlFiles.swagger}`);
    console.log(`✅ Saved: ${htmlFiles.redoc}`);

    // Step 6: Generate Markdown documentation
    const markdownPath = path.join(this.options.outputPath, 'README.md');
    const markdown = this.generateMarkdownDocs(openApiSpec);
    await fs.writeFile(markdownPath, markdown);
    console.log(`✅ Saved: ${markdownPath}`);

    // Update stats
    this.stats.filesProcessed = 4;

    return {
      success: true,
      endpointsFound: this.stats.endpointsFound,
      routesAnalyzed: this.stats.routesAnalyzed,
      filesProcessed: this.stats.filesProcessed,
      files: {
        'openapi.json': this.formatSize(await fs.stat(specPath).then(s => s.size)),
        'index.html (Swagger UI)': this.formatSize(await fs.stat(htmlFiles.swagger).then(s => s.size)),
        'redoc.html (ReDoc)': this.formatSize(await fs.stat(htmlFiles.redoc).then(s => s.size)),
        'README.md': this.formatSize(await fs.stat(markdownPath).then(s => s.size))
      }
    };
  }

  /**
   * Generate Markdown documentation
   */
  generateMarkdownDocs(spec) {
    let markdown = `# ${spec.info.title}\n\n`;
    markdown += `${spec.info.description}\n\n`;
    markdown += `**Version:** ${spec.info.version}\n\n`;
    markdown += `---\n\n`;

    markdown += `## 📚 Table of Contents\n\n`;
    markdown += `- [Overview](#overview)\n`;
    markdown += `- [Authentication](#authentication)\n`;
    markdown += `- [Endpoints](#endpoints)\n`;
    markdown += `- [Models](#models)\n\n`;
    markdown += `---\n\n`;

    markdown += `## 🔐 Authentication\n\n`;
    markdown += `All API endpoints require authentication using Bearer token.\n\n`;
    markdown += `\`\`\`bash\ncurl -H "Authorization: Bearer YOUR_TOKEN" https://api.example.com/endpoint\n\`\`\`\n\n`;
    markdown += `---\n\n`;

    markdown += `## 📡 Endpoints\n\n`;

    // Group by tags
    const tagGroups = {};
    for (const [path, methods] of Object.entries(spec.paths)) {
      for (const [method, details] of Object.entries(methods)) {
        const tags = details.tags || ['API'];
        for (const tag of tags) {
          if (!tagGroups[tag]) tagGroups[tag] = {};
          if (!tagGroups[tag][path]) tagGroups[tag][path] = {};
          tagGroups[tag][path][method] = details;
        }
      }
    }

    // Generate endpoint documentation
    for (const [tag, paths] of Object.entries(tagGroups)) {
      markdown += `### ${tag}\n\n`;

      for (const [path, methods] of Object.entries(paths)) {
        markdown += `#### \`${path}\`\n\n`;

        for (const [method, details] of Object.entries(methods)) {
          const methodUpper = method.toUpperCase();
          markdown += `**\`${methodUpper}\`**\n\n`;
          markdown += `${details.summary || details.description || 'No description'}\n\n`;

          if (details.parameters?.length) {
            markdown += `**Parameters:**\n\n`;
            markdown += `| Name | Type | In | Required | Description |\n`;
            markdown += `|------|------|-----|----------|-------------|\n`;
            for (const param of details.parameters) {
              markdown += `| ${param.name} | ${param.schema?.type || 'string'} | ${param.in} | ${param.required ? 'Yes' : 'No'} | ${param.description} |\n`;
            }
            markdown += `\n`;
          }

          markdown += `**Responses:**\n\n`;
          markdown += `| Status | Description |\n`;
          markdown += `|--------|-------------|\n`;
          for (const [code, response] of Object.entries(details.responses || {})) {
            const refMatch = typeof response === 'string' ? response.match(/'(\d+)'/) : null;
            const statusCode = refMatch ? refMatch[1] : code;
            markdown += `| ${statusCode} | ${response.description || 'No description'} |\n`;
          }
          markdown += `\n`;
          markdown += `---\n\n`;
        }
      }
    }

    // Models section
    if (Object.keys(spec.components?.schemas || {}).length > 0) {
      markdown += `## 📦 Models\n\n`;

      for (const [name, schema] of Object.entries(spec.components.schemas)) {
        markdown += `### ${name}\n\n`;
        markdown += `\`\`\`json\n${JSON.stringify(schema, null, 2)}\n\`\`\`\n\n`;
      }
    }

    markdown += `---\n\n`;
    markdown += `*This documentation was automatically generated by [Auto API Docs](https://github.com/sudarshanpjadhav/auto-api-docs)*\n`;

    return markdown;
  }

  /**
   * Format file size
   */
  formatSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }
}

/**
 * Main generate function
 */
async function generateDocs(options = {}) {
  const generator = new AutoAPIDocs(options);
  return generator.generate();
}

module.exports = {
  AutoAPIDocs,
  generateDocs,
  ExpressRouteParser,
  FastAPIRouteParser,
  OpenAPIGenerator,
  SwaggerUIGenerator
};