/**
 * Swagger UI Generator
 *
 * Generates beautiful, standalone HTML documentation using Swagger UI
 */

const fs = require('fs-extra');
const path = require('path');

class SwaggerUIGenerator {
  constructor(options = {}) {
    this.options = {
      title: options.title || 'API Documentation',
      theme: options.theme || 'default',
      ...options
    };
  }

  /**
   * Generate standalone HTML with Swagger UI
   */
  generateHTML(openApiSpec) {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="${this.options.title} - Auto-generated API documentation">
  <title>${this.options.title}</title>

  <!-- Favicon -->
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ctext y='.9em' font-size='90'%3E📚%3C/text%3E%3C/svg%3E">

  <!-- Swagger UI CSS -->
  <link rel="stylesheet" type="text/css" href="https://unpkg.com/swagger-ui-dist@5.11.0/swagger-ui.css">
  <link rel="stylesheet" type="text/css" href="https://unpkg.com/swagger-ui-themes@3.1.0/themes/3.x/theme-outline.css">

  <style>
    /* Custom Styles */
    .swagger-ui .topbar {
      background-color: #2d3748;
      padding: 10px 0;
    }

    .swagger-ui .topbar .download-url-wrapper {
      display: none;
    }

    .swagger-ui .topbar .link {
      color: #fff;
      font-weight: 600;
      font-size: 18px;
    }

    .swagger-ui .info {
      margin: 30px 0;
    }

    .swagger-ui .info .title {
      font-size: 36px;
      color: #2d3748;
      font-weight: 700;
    }

    .swagger-ui .info .description {
      font-size: 16px;
      line-height: 1.6;
      color: #4a5568;
    }

    /* Custom Badge */
    .api-badge {
      display: inline-flex;
      align-items: center;
      padding: 4px 12px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
      margin-left: 15px;
      vertical-align: middle;
    }

    /* Footer */
    .api-footer {
      text-align: center;
      padding: 20px;
      background: #f7fafc;
      border-top: 1px solid #e2e8f0;
      margin-top: 40px;
      color: #718096;
      font-size: 14px;
    }

    .api-footer a {
      color: #667eea;
      text-decoration: none;
    }

    .api-footer a:hover {
      text-decoration: underline;
    }

    /* Copy Button */
    .copy-btn {
      position: fixed;
      bottom: 20px;
      right: 20px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      padding: 12px 20px;
      border-radius: 25px;
      cursor: pointer;
      font-weight: 600;
      box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
      transition: all 0.3s ease;
      z-index: 1000;
    }

    .copy-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(102, 126, 234, 0.5);
    }

    /* Loading Animation */
    .loading-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(255, 255, 255, 0.95);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9999;
      transition: opacity 0.3s ease;
    }

    .loading-overlay.hidden {
      opacity: 0;
      pointer-events: none;
    }

    .loading-spinner {
      width: 50px;
      height: 50px;
      border: 4px solid #e2e8f0;
      border-top-color: #667eea;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    /* Search Highlight */
    .search-highlight {
      background-color: #fef3c7;
      padding: 2px 4px;
      border-radius: 3px;
    }

    /* Responsive */
    @media (max-width: 768px) {
      .swagger-ui .info .title {
        font-size: 24px;
      }

      .copy-btn {
        bottom: 10px;
        right: 10px;
        padding: 10px 16px;
        font-size: 14px;
      }
    }
  </style>
</head>
<body>
  <!-- Loading Overlay -->
  <div class="loading-overlay" id="loadingOverlay">
    <div class="loading-spinner"></div>
  </div>

  <!-- Swagger UI -->
  <div id="swagger-ui"></div>

  <!-- Copy cURL Button -->
  <button class="copy-btn" id="copyBtn" title="Copy as cURL">
    📋 Copy as cURL
  </button>

  <!-- Swagger UI Bundle -->
  <script src="https://unpkg.com/swagger-ui-dist@5.11.0/swagger-ui-bundle.js"></script>
  <script src="https://unpkg.com/swagger-ui-dist@5.11.0/swagger-ui-standalone-preset.js"></script>

  <script>
    // Initialize Swagger UI
    window.onload = function() {
      const spec = ${JSON.stringify(openApiSpec)};

      SwaggerUIBundle({
        dom_id: '#swagger-ui',
        spec: spec,
        deepLinking: true,
        presets: [
          SwaggerUIBundle.presets.apis,
          SwaggerUIStandalonePreset
        ],
        plugins: [
          SwaggerUIBundle.plugins.DownloadUrl
        ],
        layout: "StandaloneLayout",
        supportedSubmitMethods: ['get', 'post', 'put', 'delete', 'patch', 'options', 'head'],
        onComplete: function() {
          // Hide loading overlay
          document.getElementById('loadingOverlay').classList.add('hidden');

          // Add API badge
          const titleElement = document.querySelector('.swagger-ui .info .title');
          if (titleElement) {
            const badge = document.createElement('span');
            badge.className = 'api-badge';
            badge.textContent = 'Auto-Generated 📚';
            titleElement.appendChild(badge);
          }

          console.log('🔖 API Documentation loaded successfully');
        }
      });

      // Copy as cURL button functionality
      document.getElementById('copyBtn').addEventListener('click', function() {
        const operations = document.querySelectorAll('.swagger-ui .opblock');
        let curlCommands = [];

        operations.forEach(function(op) {
          const method = op.querySelector('.opblock-summary-method').textContent.trim();
          const path = op.querySelector('.opblock-summary-path').textContent.trim();
          const summary = op.querySelector('.opblock-summary-description')?.textContent || '';

          if (method && path) {
            curlCommands.push('# ' + summary);
            curlCommands.push('curl -X ' + method + ' "' + window.location.origin + path + '" \\\\');
            curlCommands.push('  -H "Content-Type: application/json"');
            curlCommands.push('  -d \'{"example": "data"}\'');
            curlCommands.push('');
          }
        });

        if (curlCommands.length > 0) {
          navigator.clipboard.writeText(curlCommands.join('\\n')).then(function() {
            const btn = document.getElementById('copyBtn');
            btn.textContent = '✅ Copied!';
            setTimeout(function() {
              btn.textContent = '📋 Copy as cURL';
            }, 2000);
          });
        }
      });
    };
  </script>

  <!-- Footer -->
  <div class="api-footer">
    <p>
      📚 Generated with <a href="https://github.com/sudarshanpjadhav/auto-api-docs" target="_blank">Auto API Docs</a>
      <span style="margin: 0 10px;">•</span>
      Version ${openApiSpec.info?.version || '1.0.0'}
    </p>
  </div>
</body>
</html>`;
  }

  /**
   * Generate standalone HTML with ReDocs
   */
  generateReDocHTML(openApiSpec) {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="${this.options.title} - Auto-generated API documentation">
  <title>${this.options.title}</title>

  <!-- Favicon -->
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ctext y='.9em' font-size='90'%3E📚%3C/text%3E%3C/svg%3E">

  <!-- ReDoc CSS -->
  <link href="https://cdn.jsdelivr.net/npm/redoc@next/bundles/redoc.standalone.css" rel="stylesheet">

  <style>
    body {
      margin: 0;
      padding: 0;
    }
  </style>
</head>
<body>
  <!-- ReDoc Bundle -->
  <redoc
    spec='${JSON.stringify(openApiSpec).replace(/'/g, "\\'")}'
    theme='{
      "colors": {
        "primary": {
          "main": "#667eea"
        }
      },
      "typography": {
        "fontFamily": "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
      }
    }'
  ></redoc>

  <script src="https://cdn.jsdelivr.net/npm/redoc@next/bundles/redoc.standalone.js"></script>

  <!-- Footer -->
  <div style="text-align: center; padding: 20px; background: #f7fafc; border-top: 1px solid #e2e8f0; font-family: Inter, sans-serif; font-size: 14px; color: #718096;">
    Generated with <a href="https://github.com/sudarshanpjadhav/auto-api-docs" target="_blank" style="color: #667eea; text-decoration: none;">Auto API Docs</a>
  </div>
</body>
</html>`;
  }

  /**
   * Save HTML files to output directory
   */
  async save(outputDir) {
    const openApiSpec = this.options.openApiSpec;

    // Generate and save Swagger UI version
    const swaggerHTML = this.generateHTML(openApiSpec);
    await fs.writeFile(path.join(outputDir, 'index.html'), swaggerHTML);

    // Generate and save ReDoc version
    const redocHTML = this.generateReDocHTML(openApiSpec);
    await fs.writeFile(path.join(outputDir, 'redoc.html'), redocHTML);

    return {
      swagger: path.join(outputDir, 'index.html'),
      redoc: path.join(outputDir, 'redoc.html')
    };
  }
}

module.exports = SwaggerUIGenerator;