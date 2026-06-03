/**
 * FastAPI Route Parser
 *
 * Parses FastAPI routes from Python files
 */

const fs = require('fs');
const path = require('path');

class FastAPIRouteParser {
  constructor(options = {}) {
    this.verbose = options.verbose || false;
    this.routes = [];
  }

  /**
   * Parse a directory of FastAPI routes
   */
  async parse(directory, patterns = ['**/*.py']) {
    const { glob } = require('glob');
    const files = [];

    // Find Python files
    for (const pattern of patterns) {
      const matches = await glob(pattern, {
        cwd: directory,
        ignore: ['**/venv/**', '**/env/**', '**/test/**', '**/__pycache__/**']
      });
      files.push(...matches.map(f => path.join(directory, f)));
    }

    console.log(`📝 Found ${files.length} Python files`);

    for (const file of files) {
      await this.parseFile(file);
    }

    return this.getRoutes();
  }

  /**
   * Parse a single Python file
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
   * Extract FastAPI routes from content
   */
  extractRoutes(content, filePath) {
    const routes = [];
    const lines = content.split('\n');
    const relativePath = path.basename(filePath, '.py');

    // FastAPI route patterns
    const patterns = [
      // @app.get(), @router.get(), etc.
      /@(?:app|router)\.(get|post|put|patch|delete|options|head)\s*\(\s*['"]([^'"]+)['"]/gi,
      // Path-based routes
      /@(?:app|router)\.(get|post|put|patch|delete|options|head)\s*\(\s*`([^`]+)`/gi,
      // FastAPI's path() function
      /@(?:app|router)\.(get|post|put|patch|delete|options|head)\s*\(\s*path\(([^)]+)\)/gi
    ];

    let lineNum = 0;
    for (const line of lines) {
      lineNum++;
      const trimmed = line.trim();

      // Skip comments
      if (trimmed.startsWith('#')) continue;

      for (const regex of patterns) {
        let match;
        const localRegex = new RegExp(regex.source, regex.flags);

        while ((match = localRegex.exec(line)) !== null) {
          const method = match[1].toUpperCase();
          const rawPath = match[2] || match[3] || '';
          const routePath = this.cleanPath(rawPath);

          const routeObj = {
            method,
            path: routePath,
            summary: this.extractSummary(lines, lineNum),
            description: this.extractDescription(lines, lineNum),
            parameters: this.extractParameters(routePath, lines, lineNum),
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
   * Clean and normalize path
   */
  cleanPath(rawPath) {
    let path = rawPath.trim();

    // Remove quotes
    path = path.replace(/['"`]/g, '');

    // Remove f-string formatting for now (basic cleaning)
    path = path.replace(/\{[^}]+\}/g, (match) => {
      // Extract variable name
      const varMatch = match.match(/\{([^}:]+)/);
      return varMatch ? `:${varMatch[1]}` : match;
    });

    return path.replace(/^\//, '');
  }

  /**
   * Extract summary from docstring
   */
  extractSummary(lines, lineNum) {
    // Look for 'Summary:' or first line of docstring
    for (let i = lineNum; i < Math.min(lineNum + 20, lines.length); i++) {
      const line = lines[i].trim();

      // Check for Summary: field
      const summaryMatch = line.match(/Summary:\s*(.+)/i);
      if (summaryMatch) return summaryMatch[1].trim();

      // Check for first line of docstring
      if (line.startsWith('"""') || line.startsWith("'''")) {
        const nextLine = lines[i + 1];
        if (nextLine && !nextLine.trim().startsWith('@') && nextLine.trim().length > 10) {
          return nextLine.trim();
        }
      }
    }
    return '';
  }

  /**
   * Extract description from docstring
   */
  extractDescription(lines, lineNum) {
    const descriptions = [];
    let inDocstring = false;

    for (let i = lineNum; i < Math.min(lineNum + 20, lines.length); i++) {
      const line = lines[i].trim();

      if ((line.startsWith('"""') || line.startsWith("'''")) && !inDocstring) {
        inDocstring = true;
        continue;
      }

      if ((line.endsWith('"""') || line.endsWith("'''")) && inDocstring) {
        break;
      }

      if (inDocstring && line.length > 20 && !line.startsWith('Args:') && !line.startsWith('Returns:')) {
        descriptions.push(line);
      }

      if (line.startsWith('Args:') || line.startsWith('Returns:')) break;
    }

    return descriptions.join(' ').trim() || this.extractSummary(lines, lineNum);
  }

  /**
   * Extract parameters from path and function signature
   */
  extractParameters(routePath, lines, lineNum) {
    const params = [];

    // Extract from path
    const pathParamRegex = /\{([^}:]+)(?::[^}]+)?\}/g;
    let match;
    while ((match = pathParamRegex.exec(routePath)) !== null) {
      params.push({
        name: match[1],
        in: 'path',
        required: true,
        schema: { type: 'string' },
        description: `The ${match[1]} parameter`
      });
    }

    // Look for function definition to extract Query, Path parameters
    for (let i = lineNum; i < Math.min(lineNum + 30, lines.length); i++) {
      const line = lines[i];

      // Query parameters
      const queryMatch = line.match(/(\w+):\s*(?:Query|Path|Body)\s*\(/g);
      if (queryMatch) {
        for (const m of queryMatch) {
          const nameMatch = m.match(/^(\w+)/);
          if (nameMatch) {
            const paramName = nameMatch[1];
            // Avoid duplicates
            if (!params.find(p => p.name === paramName)) {
              params.push({
                name: paramName,
                in: line.includes('Query') ? 'query' : 'path',
                required: !line.includes('Optional'),
                schema: { type: 'string' },
                description: `The ${paramName} parameter`
              });
            }
          }
        }
      }
    }

    return params;
  }

  /**
   * Extract response codes
   */
  extractResponses(lines, lineNum) {
    const responses = {
      '200': { description: 'Successful response' },
      '400': { description: 'Bad request' },
      '404': { description: 'Not found' },
      '422': { description: 'Validation error' },
      '500': { description: 'Internal server error' }
    };

    // Look for response_model or status codes
    for (let i = lineNum; i < Math.min(lineNum + 20, lines.length); i++) {
      const line = lines[i];

      // Check for status_code
      const statusMatch = line.match(/status_code\s*=\s*(\d+)/);
      if (statusMatch) {
        responses[statusMatch[1]] = { description: 'Custom response' };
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

module.exports = FastAPIRouteParser;