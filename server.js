const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
require('dotenv').config();

const { testConnection } = require('./config/database');

// Import routes
const authRoutes = require('./routes/auth');
const workspacesRoutes = require('./routes/workspaces');
const projectsRoutes = require('./routes/projects');
const tasksRoutes = require('./routes/tasks');
const listsRoutes = require('./routes/lists');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/workspaces', workspacesRoutes);
app.use('/api/projects', projectsRoutes);
app.use('/api/tasks', tasksRoutes);
app.use('/api/lists', listsRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'CliCup Project Management API is running' });
});

// Serve frontend
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
const startServer = async () => {
    try {
        // Test database connection
        const dbConnected = await testConnection();

        if (!dbConnected) {
            console.error('⚠️  Warning: Database connection failed. Please check your MySQL configuration.');
            console.log('Make sure MySQL is running and credentials in .env are correct.');
        }

        app.listen(PORT, () => {
            console.log(`\n🚀 CliCup Server is running!`);
            console.log(`📍 Server: http://localhost:${PORT}`);
            console.log(`📍 API: http://localhost:${PORT}/api`);
            console.log(`\n💡 Press Ctrl+C to stop the server\n`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};

startServer();
