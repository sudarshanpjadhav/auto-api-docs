/**
 * OpenAPI Specification Generator
 *
 * Generates OpenAPI 3.0 specs from parsed routes
 */

class OpenAPIGenerator {
  constructor(options = {}) {
    this.options = {
      title: options.title || 'API Documentation',
      version: options.version || '1.0.0',
      description: options.description || 'Auto-generated API documentation',
      baseUrl: options.baseUrl || '/api',
      ...options
    };

    this.spec = this.createBaseSpec();
  }

  /**
   * Create base OpenAPI specification
   */
  createBaseSpec() {
    return {
      openapi: '3.0.3',
      info: {
        title: this.options.title,
        version: this.options.version,
        description: this.options.description,
        contact: {
          name: 'API Support',
          url: 'https://github.com/sudarshanpjadhav/auto-api-docs'
        },
        license: {
          name: 'MIT',
          url: 'https://opensource.org/licenses/MIT'
        }
      },
      servers: [
        {
          url: this.options.baseUrl,
          description: 'API Server'
        }
      ],
      paths: {},
      components: {
        schemas: {},
        securitySchemes: {},
        responses: {
          '400': {
            description: 'Bad Request',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    error: { type: 'string' },
                    message: { type: 'string' }
                  }
                }
              }
            }
          },
          '404': {
            description: 'Not Found',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    error: { type: 'string' },
                    message: { type: 'string' }
                  }
                }
              }
            }
          },
          '500': {
            description: 'Internal Server Error',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    error: { type: 'string' },
                    message: { type: 'string' }
                  }
                }
              }
            }
          }
        }
      },
      tags: []
    };
  }

  /**
   * Add routes to specification
   */
  addRoutes(routes) {
    // Group routes by tags
    const tagGroups = {};

    for (const route of routes) {
      const tag = route.tags[0] || 'API';
      if (!tagGroups[tag]) {
        tagGroups[tag] = [];
      }
      tagGroups[tag].push(route);

      // Add tag if not exists
      if (!this.spec.tags.find(t => t.name === tag)) {
        this.spec.tags.push({
          name: tag,
          description: `${tag} endpoints`
        });
      }

      // Build path entry
      const pathKey = `/${route.path}`;
      if (!this.spec.paths[pathKey]) {
        this.spec.paths[pathKey] = {};
      }

      // Add operation
      this.spec.paths[pathKey][route.method.toLowerCase()] = {
        tags: route.tags,
        summary: route.summary || `${route.method} ${route.path}`,
        description: route.description || '',
        parameters: route.parameters || [],
        responses: route.responses || this.getDefaultResponses(),
        requestBody: route.requestBody
      };
    }

    return this.spec;
  }

  /**
   * Get default responses
   */
  getDefaultResponses() {
    return {
      '200': {
        description: 'Successful response',
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {}
            }
          }
        }
      },
      '400': { $ref: '#/components/responses/400' },
      '404': { $ref: '#/components/responses/404' },
      '500': { $ref: '#/components/responses/500' }
    };
  }

  /**
   * Add a schema to components
   */
  addSchema(name, schema) {
    this.spec.components.schemas[name] = schema;
  }

  /**
   * Add common schemas
   */
  addCommonSchemas() {
    // Error schema
    this.addSchema('Error', {
      type: 'object',
      properties: {
        error: { type: 'string', example: 'Error message' },
        code: { type: 'string', example: 'ERROR_CODE' },
        details: {
          type: 'object',
          additionalProperties: true
        }
      }
    });

    // Pagination schema
    this.addSchema('Pagination', {
      type: 'object',
      properties: {
        page: { type: 'integer', example: 1 },
        limit: { type: 'integer', example: 10 },
        total: { type: 'integer', example: 100 },
        totalPages: { type: 'integer', example: 10 }
      }
    });

    // ID schema
    this.addSchema('ID', {
      type: 'object',
      properties: {
        id: { type: 'string', format: 'uuid', example: '123e4567-e89b-12d3-a456-426614174000' }
      }
    });
  }

  /**
   * Generate final specification
   */
  generate() {
    // Add common schemas
    this.addCommonSchemas();

    return this.spec;
  }

  /**
   * Export as JSON string
   */
  toJSON() {
    return JSON.stringify(this.generate(), null, 2);
  }

  /**
   * Export as YAML string
   */
  toYAML() {
    const yaml = require('js-yaml');
    return yaml.dump(this.generate(), {
      indent: 2,
      lineWidth: 120,
      noRefs: true
    });
  }
}

module.exports = OpenAPIGenerator;