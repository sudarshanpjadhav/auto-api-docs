/**
 * Express Route Parser
 *
 * Parses Express.js routes and extracts API endpoint information
 */

const fs = require('fs');
const path = require('path');

class ExpressRouteParser {
  constructor(options = {}) {
    this.verbose = options.verbose || false;
    this.routes = [];
    this.middleware = [];
  }

  /**
   * Parse a directory of Express routes
   */
  async parse(directory, patterns = ['**/*.js', '**/*.ts']) {
    const files = await this.findFiles(directory, patterns);
    console.log(`📝 Found ${files.length} Express route files`);

    for (const file of files) {
      await this.parseFile(file);
    }

    return this.getRoutes();
  }

  /**
   * Find files matching patterns
   */
  async findFiles(directory, patterns) {
    const { glob } = require('glob');
    const files = [];

    for (const pattern of patterns) {
      const matches = await glob(pattern, {
        cwd: directory,
        ignore: ['**/node_modules/**', '**/test/**', '**/__tests__/**']
      });
      files.push(...matches.map(f => path.join(directory, f)));
    }

    return [...new Set(files)]; // Remove duplicates
  }

  /**
   * Parse a single route file
   */
  async parseFile(filePath) {
    try {
      const content = fs.readFileSync(filePath, 'utf-8');
      const routes = this.extractRoutes(content, filePath);
      this.routes.push(...routes);
    } catch (error) {
      if (this.verbose) {
        console.error(`Error parsing ${filePath}:`, error.message);
      }
    }
  }

  /**
   * Extract routes from file content
   */
  extractRoutes(content, filePath) {
    const routes = [];
    const lines = content.split('\n');
    const relativePath = path.basename(path.dirname(filePath));

    // Regex patterns for Express routes
    const patterns = [
      {
        regex: /router\.(get|post|put|patch|delete|options|head)\s*\(\s*['"]([^'"]+)['"]\s*,/gi,
        method: (m) => m[1].toUpperCase(),
        path: (m) => m[2]
      },
      {
        regex: /app\.(get|post|put|patch|delete|options|head)\s*\(\s*['"]([^'"]+)['"]\s*,/gi,
        method: (m) => m[1].toUpperCase(),
        path: (m) => m[2]
      },
      {
        regex: /router\.(get|post|put|patch|delete|options|head)\s*\(\s*`([^`]+)`\s*,/gi,
        method: (m) => m[1].toUpperCase(),
        path: (m) => m[2]
      }
    ];

    let lineNum = 0;
    for (const line of lines) {
      lineNum++;
      const trimmed = line.trim();

      // Skip comments and empty lines
      if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*') || !trimmed) {
        continue;
      }

      for (const pattern of patterns) {
        let match;
        const regex = new RegExp(pattern.regex.source, pattern.regex.flags);

        while ((match = regex.exec(line)) !== null) {
          const method = pattern.method(match);
          const routePath = pattern.path(match);
          const routeObj = {
            method,
            path: this.normalizePath(routePath),
            summary: this.extractSummary(lines, lineNum),
            description: this.extractDescription(lines, lineNum),
            parameters: this.extractParameters(routePath),
            responses: this.extractResponses(lines, lineNum),
            tags: [relativePath || 'API'],
            file: path.relative(process.cwd(), filePath)
          };

          routes.push(routeObj);
        }
      }
    }

    return routes;
  }

  /**
   * Normalize route path
   */
  normalizePath(path) {
    return path
      .replace(/\\+/g, '/')
      .replace(/\/+/g, '/')
      .replace(/^\//, '');
  }

  /**
   * Extract summary from JSDoc or line above route
   */
  extractSummary(lines, lineNum) {
    // Check previous lines for JSDoc comments
    for (let i = lineNum - 2; i >= 0 && i >= lineNum - 5; i--) {
      const line = lines[i].trim();
      if (line.includes('@summary') || line.includes('@description')) {
        const match = line.match(/@(?:summary|description)\s+(.+)/);
        if (match) return match[1].trim();
      }
      if (line.startsWith('/**') || line.startsWith('*')) {
        const summaryMatch = lines[i].match(/\*\s+(.+)/);
        if (summaryMatch && summaryMatch[1].length > 10) {
          return summaryMatch[1].trim();
        }
      }
    }
    return '';
  }

  /**
   * Extract description from comments
   */
  extractDescription(lines, lineNum) {
    const descriptions = [];

    for (let i = lineNum - 2; i >= 0 && i >= lineNum - 10; i--) {
      const line = lines[i].trim();
      if (line.startsWith('/**')) break;
      if (line.startsWith('*') && !line.startsWith('*/')) {
        const text = line.replace(/^\*\s*/, '');
        if (text.length > 20) {
          descriptions.unshift(text);
        }
      }
    }

    return descriptions.join(' ').trim() || this.extractSummary(lines, lineNum);
  }

  /**
   * Extract path parameters
   */
  extractParameters(routePath) {
    const params = [];
    const paramRegex = /:([a-zA-Z_][a-zA-Z0-9_]*)/g;
    let match;

    while ((match = paramRegex.exec(routePath)) !== null) {
      params.push({
        name: match[1],
        in: 'path',
        required: true,
        schema: {
          type: 'string'
        },
        description: `The ${match[1]} ID`
      });
    }

    return params;
  }

  /**
   * Extract response codes from comments
   */
  extractResponses(lines, lineNum) {
    const responses = {
      '200': {
        description: 'Successful response'
      },
      '400': {
        description: 'Bad request'
      },
      '404': {
        description: 'Not found'
      },
      '500': {
        description: 'Internal server error'
      }
    };

    // Look for response documentation
    for (let i = lineNum; i < Math.min(lineNum + 10, lines.length); i++) {
      const line = lines[i];
      const statusMatch = line.match(/@status\s+(\d+)/);
      if (statusMatch) {
        const status = statusMatch[1];
        const descMatch = line.match(/@description\s+(.+)/);
        if (descMatch) {
          responses[status] = { description: descMatch[1] };
        }
      }
    }

    return responses;
  }

  /**
   * Get all parsed routes
   */
  getRoutes() {
    return this.routes;
  }

  /**
   * Get routes grouped by path
   */
  getRoutesByPath() {
    const grouped = {};
    for (const route of this.routes) {
      if (!grouped[route.path]) {
        grouped[route.path] = [];
      }
      grouped[route.path].push(route);
    }
    return grouped;
  }
}

module.exports = ExpressRouteParser;