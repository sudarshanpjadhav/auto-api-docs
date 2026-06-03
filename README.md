# 🚀 Auto API Docs

### ✨ Auto-generate beautiful API documentation from your Express, FastAPI, or any REST API code. Zero config required.

[![npm version](https://badge.fury.io/js/auto-api-docs.svg)](https://badge.fury.io/js/auto-api-docs)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D16.0.0-brightgreen)](https://nodejs.org/)
[![Downloads](https://img.shields.io/npm/dm/auto-api-docs)](https://npmjs.com/auto-api-docs)
[![GitHub Stars](https://img.shields.io/github/stars/sudarshanpjadhav/auto-api-docs?style=social)](https://github.com/sudarshanpjadhav/auto-api-docs/stargazers)
[![contributions welcome](https://img.shields.io/badge/contributions-welcome-brightgreen.svg?style=flat)](https://github.com/sudarshanpjadhav/auto-api-docs/pulls)
[![Maintenance](https://img.shields.io/badge/Maintained%3F-yes-green.svg)](https://github.com/sudarshanpjadhav/auto-api-docs/graphs/commit-activity)

<p align="center">
  <img src="https://img.shields.io/badge/Express-Routes-✓-blue" alt="Express">
  <img src="https://img.shields.io/badge/FastAPI-Routes-✓-green" alt="FastAPI">
  <img src="https://img.shields.io/badge/OpenAPI-3.0-✓-orange" alt="OpenAPI">
  <img src="https://img.shields.io/badge/Swagger-UI-✓-pink" alt="Swagger UI">
</p>

[🌐 Live Demo](https://auto-api-docs.example.com) · [📖 Documentation](https://github.com/sudarshanpjadhav/auto-api-docs#readme) · [🐛 Report Bug](https://github.com/sudarshanpjadhav/auto-api-docs/issues) · [💡 Request Feature](https://github.com/sudarshanpjadhav/auto-api-docs/issues)

---

## ⚡ Why Auto API Docs?

Writing API documentation is **boring**, **time-consuming**, and **always outdated**. Auto API Docs solves this by reading your actual code and generating beautiful, always-up-to-date documentation automatically.

### 🎯 What Problem Does It Solve?

```
❌ You spend 2 weeks writing code
❌ Then 1 week writing documentation manually
❌ Code changes, docs become outdated
❌ Nobody wants to maintain docs
❌ Developers struggle to understand your API

✅ With Auto API Docs:
✅ Run one command
✅ Get beautiful, interactive docs instantly
✅ Docs always match your code
✅ Zero maintenance required
```

---

## 🎬 Quick Start

### Installation

```bash
# Using npm (recommended)
npm install -g auto-api-docs

# Using npx (run without installing)
npx auto-api-docs --input ./src --output ./docs
```

### Generate Documentation

```bash
# Auto-detect framework and generate docs
auto-api-docs --input ./src --output ./docs

# Specify framework explicitly
auto-api-docs --input ./src --framework express --output ./docs

# With custom title and version
auto-api-docs --input ./src \
  --title "My Awesome API" \
  --version "2.0.0" \
  --description "The best API in the world"
```

### Options

| Option | Short | Description | Default |
|--------|-------|-------------|---------|
| `--input` | `-i` | Input directory with your API code | `./` |
| `--output` | `-o` | Output directory for docs | `./docs` |
| `--framework` | `-f` | Framework: express, fastapi, or auto | `auto` |
| `--title` | `-t` | API title | `My API` |
| `--version` | `-v` | API version | `1.0.0` |
| `--description` | `-d` | API description | Auto-generated |
| `--verbose` | | Enable verbose logging | false |

---

## ✨ Features

### 🔍 Smart Auto-Detection
- **Automatically detects** Express.js, FastAPI, or any REST API
- **Reads route definitions** directly from your code
- **Extracts** HTTP methods, paths, parameters, and descriptions

### 📄 Multiple Output Formats
- **Swagger UI** - Interactive, try-it-out documentation
- **ReDoc** - Clean, professional reference documentation
- **OpenAPI JSON** - Standard spec for integrations
- **Markdown README** - GitHub-friendly documentation

### ⚡ Zero Configuration
- Works out of the box with sensible defaults
- Smart defaults for common use cases
- Fully customizable when needed

### 📚 Documentation Extraction
- Reads JSDoc/Python docstrings
- Extracts parameter types and descriptions
- Identifies response codes
- Groups endpoints by tags

### 🎨 Beautiful Output
- Modern, responsive design
- Syntax highlighting
- Dark mode support
- Mobile-friendly

---

## 📁 Project Structure

```
auto-api-docs/
├── bin/
│   └── cli.js              # CLI entry point
├── src/
│   ├── index.js            # Main API
│   ├── parsers/
│   │   ├── express.js      # Express route parser
│   │   └── fastapi.js      # FastAPI route parser
│   └── generators/
│       ├── openapi.js      # OpenAPI spec generator
│       └── swagger-ui.js   # HTML documentation generator
├── examples/
│   └── express-app.js     # Example Express app
├── test/
│   ├── express.test.js    # Express parser tests
│   └── fastapi.test.js     # FastAPI parser tests
├── package.json
├── README.md
└── LICENSE
```

---

## 🛠️ Usage Examples

### Basic Usage

```javascript
const { generateDocs } = require('auto-api-docs');

async function main() {
  const result = await generateDocs({
    inputPath: './src',
    outputPath: './docs',
    title: 'My API',
    version: '1.0.0'
  });

  console.log(`Generated ${result.endpointsFound} endpoints`);
  console.log(`Files: ${Object.keys(result.files)}`);
}

main();
```

### Programmatic API

```javascript
const { AutoAPIDocs } = require('auto-api-docs');

const generator = new AutoAPIDocs({
  inputPath: './src/routes',
  outputPath: './public/docs',
  framework: 'express',
  title: 'E-Commerce API',
  version: '2.0.0',
  description: 'API for our e-commerce platform'
});

const result = await generator.generate();
```

---

## 🔧 Supported Frameworks

### Express.js

```javascript
// Your Express code
const express = require('express');
const router = express.Router();

/**
 * @summary Get user by ID
 * @description Returns a single user object
 * @param {string} id - User ID
 * @returns {Object} User object
 */
router.get('/users/:id', async (req, res) => {
  const user = await getUser(req.params.id);
  res.json(user);
});

module.exports = router;
```

**Auto-generates:**
```yaml
paths:
  /users/{id}:
    get:
      summary: Get user by ID
      description: Returns a single user object
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
      responses:
        '200':
          description: Successful response
```

### FastAPI (Python)

```python
# Your FastAPI code
from fastapi import APIRouter

router = APIRouter()

@router.get("/users/{user_id}")
async def get_user(user_id: int):
    """Get user by ID
    Returns a single user object
    Args:
        user_id: The user's unique identifier
    Returns:
        User object
    """
    return {"id": user_id, "name": "John"}
```

**Auto-generates:**
```yaml
paths:
  /users/{user_id}:
    get:
      summary: Get user by ID
      description: Returns a single user object
      parameters:
        - name: user_id
          in: path
          required: true
          schema:
            type: integer
      responses:
        '200':
          description: Successful response
```

---

## 🎨 Output Examples

### Generated `docs/index.html` (Swagger UI)

![Swagger UI Preview](https://via.placeholder.com/800x400?text=Swagger+UI+Preview)

### Generated `docs/redoc.html` (ReDoc)

![ReDoc Preview](https://via.placeholder.com/800x400?text=ReDoc+Preview)

### Generated `docs/openapi.json`

```json
{
  "openapi": "3.0.3",
  "info": {
    "title": "My API",
    "version": "1.0.0",
    "description": "Auto-generated API documentation"
  },
  "paths": {
    "/users": {
      "get": {
        "summary": "Get all users",
        "responses": {
          "200": {
            "description": "Successful response"
          }
        }
      }
    }
  }
}
```

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing`)
5. Open a Pull Request

### Development Setup

```bash
# Clone the repository
git clone https://github.com/sudarshanpjadhav/auto-api-docs.git
cd auto-api-docs

# Install dependencies
npm install

# Run tests
npm test

# Run in development mode
npm run cli -- --input ./examples --output ./docs
```

---

## 📋 Roadmap

- [ ] **v1.1.0** - Support for NestJS, Django, Ruby on Rails
- [ ] **v1.2.0** - AI-powered description generation
- [ ] **v1.3.0** - Postman collection export
- [ ] **v1.4.0** - Interactive API testing
- [ ] **v2.0.0** - Web dashboard with collaboration features

---

## 🐛 Troubleshooting

### No routes detected?

```bash
# Make sure your routes have proper HTTP methods
router.get('/path', handler);  // ✓ Detected
router('/path', handler);      // ✗ Not detected
```

### JSDoc not extracted?

```bash
# Use @summary for brief description
/**
 * @summary Get user by ID
 * @description Longer description here
 */
```

### Need help?

- 📖 Read the [full documentation](https://github.com/sudarshanpjadhav/auto-api-docs/wiki)
- 🐛 [Report a bug](https://github.com/sudarshanpjadhav/auto-api-docs/issues)
- 💬 [Join our Discord](https://discord.gg/auto-api-docs)

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [Swagger UI](https://swagger.io/tools/swagger-ui/) - Beautiful API docs
- [ReDoc](https://redocly.com/redoc) - Alternative documentation viewer
- [OpenAPI Initiative](https://www.openapis.org/) - API standard

---

## ⭐ Show Your Support

If this project helped you, please give it a ⭐️

[![Star on GitHub](https://img.shields.io/github/stars/sudarshanpjadhav/auto-api-docs?style=social)](https://github.com/sudarshanpjadhav/auto-api-docs/stargazers)

---

<div align="center">
  <strong>Built with ❤️ for developers who hate writing documentation</strong>
  <br>
  <sub>Made by <a href="https://github.com/sudarshanpjadhav">Sudarshan P Jadhav</a></sub>
</div>