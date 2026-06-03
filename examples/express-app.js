/**
 * Example Express Application
 * Used for testing and demonstration purposes
 */

const express = require('express');
const app = express();

app.use(express.json());

// ============================================
// User Endpoints
// ============================================

/**
 * @summary Get all users
 * @description Returns a paginated list of all registered users
 * @returns {Array} List of user objects
 */
app.get('/api/users', (req, res) => {
  const users = [
    { id: 1, name: 'John Doe', email: 'john@example.com' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com' }
  ];
  res.json(users);
});

/**
 * @summary Get user by ID
 * @description Returns a single user by their unique identifier
 * @param {string} id - The user ID
 */
app.get('/api/users/:id', (req, res) => {
  const user = { id: req.params.id, name: 'John Doe', email: 'john@example.com' };
  res.json(user);
});

/**
 * @summary Create new user
 * @description Creates a new user account with the provided information
 * @param {Object} user - User data (name, email, password)
 */
app.post('/api/users', (req, res) => {
  const newUser = { id: Date.now(), ...req.body };
  res.status(201).json(newUser);
});

/**
 * @summary Update user
 * @description Updates an existing user's information
 */
app.put('/api/users/:id', (req, res) => {
  res.json({ id: req.params.id, ...req.body, updated: true });
});

/**
 * @summary Delete user
 * @description Removes a user from the system permanently
 */
app.delete('/api/users/:id', (req, res) => {
  res.status(204).send();
});

// ============================================
// Product Endpoints
// ============================================

/**
 * @summary Get all products
 * @description Returns a list of all available products
 */
app.get('/api/products', (req, res) => {
  res.json([
    { id: 1, name: 'Laptop', price: 999.99 },
    { id: 2, name: 'Mouse', price: 29.99 }
  ]);
});

/**
 * @summary Search products
 * @description Search products by name or category
 * @param {string} q - Search query
 * @param {string} category - Filter by category
 */
app.get('/api/products/search', (req, res) => {
  const { q, category } = req.query;
  res.json({ query: q, category, results: [] });
});

/**
 * @summary Get product by ID
 */
app.get('/api/products/:id', (req, res) => {
  res.json({ id: req.params.id, name: 'Laptop', price: 999.99 });
});

/**
 * @summary Create product
 * @description Adds a new product to the catalog
 */
app.post('/api/products', (req, res) => {
  res.status(201).json({ id: Date.now(), ...req.body });
});

// ============================================
// Order Endpoints
// ============================================

/**
 * @summary Get all orders
 * @description Returns order history for the current user
 */
app.get('/api/orders', (req, res) => {
  res.json([]);
});

/**
 * @summary Create order
 * @description Places a new order with the specified items
 */
app.post('/api/orders', (req, res) => {
  const order = { id: Date.now(), status: 'pending', ...req.body };
  res.status(201).json(order);
});

/**
 * @summary Get order by ID
 */
app.get('/api/orders/:id', (req, res) => {
  res.json({ id: req.params.id, status: 'shipped' });
});

// ============================================
// Auth Endpoints
// ============================================

/**
 * @summary User login
 * @description Authenticates a user and returns a JWT token
 * @param {string} email - User email
 * @param {string} password - User password
 */
app.post('/api/auth/login', (req, res) => {
  const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...';
  res.json({ token, user: { id: 1, email: req.body.email } });
});

/**
 * @summary User registration
 * @description Creates a new user account
 */
app.post('/api/auth/register', (req, res) => {
  res.status(201).json({ id: Date.now(), ...req.body });
});

/**
 * @summary Logout user
 * @description Invalidates the current session
 */
app.post('/api/auth/logout', (req, res) => {
  res.json({ message: 'Logged out successfully' });
});

module.exports = app;