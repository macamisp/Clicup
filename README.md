# 📋 CliCup - Project Management System

<div align="center">

![CliCup Logo](https://img.shields.io/badge/CliCup-Project%20Management-6366f1?style=for-the-badge&logo=trello&logoColor=white)

**A modern, full-stack project management platform inspired by ClickUp**

[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.18+-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0+-4479A1?style=flat-square&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

[Features](#-features) • [Demo](#-demo) • [Installation](#-installation) • [Usage](#-usage) • [API](#-api-documentation) • [Contributing](#-contributing)

</div>

---

## 🌟 Overview

**CliCup** is a powerful, feature-rich project management system built with modern web technologies. Inspired by industry-leading tools like ClickUp, it provides teams with everything they need to organize work, track progress, and collaborate effectively.

### ✨ Why CliCup?

- 🎨 **Beautiful UI** - Modern glassmorphism design with smooth animations
- 🚀 **Fast & Responsive** - Optimized performance on all devices
- 🔒 **Secure** - JWT authentication with bcrypt password hashing
- 📊 **Feature-Rich** - Workspaces, projects, tasks, Kanban boards, and more
- 💻 **Open Source** - Free to use and customize
- 🛠️ **Easy Setup** - Get started in minutes

---

## 🎯 Features

### Core Functionality

#### 🏢 **Workspaces**
- Create unlimited workspaces for different teams or departments
- Invite team members with role-based access control
- Track workspace statistics and activity

#### 📁 **Projects**
- Organize work into projects within workspaces
- Customize project colors and icons
- Visual progress tracking with completion percentages
- Archive completed projects

#### 📋 **Task Management**
- Create, update, and delete tasks
- Set priorities (Urgent, High, Normal, Low)
- Assign due dates and time estimates
- Add descriptions and comments
- Attach files and documents
- Tag tasks for easy filtering

#### 📊 **Kanban Boards**
- Visual task organization with customizable lists
- Drag-and-drop functionality (structure ready)
- Real-time task status updates
- Filter tasks by status, priority, or assignee

#### 👥 **Team Collaboration**
- Add members to workspaces
- Assign tasks to team members
- Comment on tasks for discussions
- Activity logs for audit trails

#### ⏱️ **Time Tracking**
- Track time spent on tasks
- View time entries and reports
- Analyze team productivity

#### 📄 **Documents**
- Create and share documentation
- Link documents to projects
- Markdown support (structure ready)

### Additional Features

- 🔔 **Notifications** - Stay updated on task changes
- 🏷️ **Tags** - Categorize and filter tasks
- 📈 **Dashboard** - Overview of all your work
- 🔍 **Search** - Find tasks and projects quickly
- 📱 **Responsive Design** - Works on mobile, tablet, and desktop
- 🌙 **Dark Theme** - Easy on the eyes

---

## 🎨 Screenshots

### Homepage
![Homepage](https://via.placeholder.com/800x400/0f172a/6366f1?text=CliCup+Homepage)

### Dashboard
![Dashboard](https://via.placeholder.com/800x400/0f172a/ec4899?text=Dashboard+View)

### Kanban Board
![Kanban Board](https://via.placeholder.com/800x400/0f172a/10b981?text=Kanban+Board)

---

## 🚀 Demo

**Live Demo**: [Coming Soon]

**Test Credentials**:
```
Email: test@clicup.com
Password: test123
```

*(Note: Register your own account for full access)*

---

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js (v18+)
- **Framework**: Express.js
- **Database**: MySQL 8.0+
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **Environment**: dotenv

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Glassmorphism design with custom properties
- **JavaScript** - Vanilla JS (no frameworks)
- **Fonts**: Google Fonts (Inter)

### Database Schema
- 14 interconnected tables
- Foreign key constraints
- Optimized indexes
- Sample data included

---

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v14.0.0 or higher) - [Download](https://nodejs.org/)
- **MySQL** (v5.7 or higher) - [Download](https://www.mysql.com/)
- **npm** or **yarn** - Comes with Node.js
- **Git** - [Download](https://git-scm.com/)

---

## ⚡ Installation

### 1. Clone the Repository

```bash
git clone https://github.com/macamisp/Clicup.git
cd Clicup
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Database Setup

**Create MySQL Database**:
```bash
mysql -u root -p
```

```sql
CREATE DATABASE clicup_db;
exit;
```

**Import Schema**:
```bash
# Windows (PowerShell)
Get-Content database/schema.sql | mysql -u root -p

# Linux/Mac
mysql -u root -p < database/schema.sql
```

### 4. Environment Configuration

Create a `.env` file in the root directory:

```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=clicup_db

# Server Configuration
PORT=3000
NODE_ENV=development

# JWT Secret (Change this in production!)
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
```

### 5. Start the Server

**Development Mode**:
```bash
npm run dev
```

**Production Mode**:
```bash
npm start
```

### 6. Access the Application

Open your browser and navigate to:
```
http://localhost:3000
```

---

## 📖 Usage

### Getting Started

1. **Register an Account**
   - Click "Login" → "Register here"
   - Fill in your details
   - Click "Register"

2. **Create a Workspace**
   - Login to your account
   - Click "+ New Workspace"
   - Enter workspace name and description
   - Click "Create"

3. **Create a Project**
   - Click on your workspace
   - Click "+ New Project"
   - Enter project details and choose a color
   - Click "Create"

4. **Add Tasks**
   - Click on your project to view the Kanban board
   - Click "+ New Task"
   - Fill in task details, priority, and due date
   - Click "Create"

5. **Manage Your Work**
   - Organize tasks into lists (To Do, In Progress, Done)
   - Assign tasks to team members
   - Track progress with visual indicators
   - Collaborate with comments and attachments

---

## 📡 API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "securepassword",
  "full_name": "John Doe",
  "phone": "1234567890"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securepassword"
}
```

### Workspace Endpoints

#### Get All Workspaces
```http
GET /api/workspaces
Authorization: Bearer {token}
```

#### Create Workspace
```http
POST /api/workspaces
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "My Workspace",
  "description": "Workspace description"
}
```

### Project Endpoints

#### Get Workspace Projects
```http
GET /api/projects/workspace/{workspaceId}
Authorization: Bearer {token}
```

#### Create Project
```http
POST /api/projects
Authorization: Bearer {token}
Content-Type: application/json

{
  "workspace_id": 1,
  "name": "Website Redesign",
  "description": "Redesign company website",
  "color": "#6366f1"
}
```

### Task Endpoints

#### Get Project Tasks
```http
GET /api/tasks/project/{projectId}
Authorization: Bearer {token}
```

#### Create Task
```http
POST /api/tasks
Authorization: Bearer {token}
Content-Type: application/json

{
  "project_id": 1,
  "list_id": 1,
  "name": "Design homepage",
  "description": "Create mockup for homepage",
  "priority": "high",
  "due_date": "2024-12-31T23:59:59"
}
```

**Full API documentation**: See [API.md](API.md) for complete endpoint reference.

---

## 📁 Project Structure

```
Clicup/
├── config/
│   └── database.js          # MySQL connection configuration
├── database/
│   └── schema.sql           # Complete database schema with sample data
├── middleware/
│   └── auth.js              # JWT authentication middleware
├── public/
│   ├── css/
│   │   └── style.css        # Glassmorphism styles + Kanban board
│   ├── js/
│   │   └── app.js           # Frontend application logic
│   └── index.html           # Main HTML file
├── routes/
│   ├── auth.js              # Authentication endpoints
│   ├── workspaces.js        # Workspace management
│   ├── projects.js          # Project management
│   ├── tasks.js             # Task management
│   └── lists.js             # List management
├── .env                     # Environment variables (create this)
├── .gitignore               # Git ignore file
├── package.json             # Dependencies and scripts
├── server.js                # Main server file
├── README.md                # This file
├── LICENSE                  # MIT License
└── LOGIN_CREDENTIALS.md     # Login information
```

---

## 🗄️ Database Schema

### Main Tables

- **users** - User accounts with roles (admin, manager, member, guest)
- **workspaces** - Top-level organization containers
- **workspace_members** - User-workspace relationships with roles
- **projects** - Projects within workspaces
- **lists** - Task lists within projects (for Kanban boards)
- **tasks** - Individual tasks with status, priority, assignments
- **task_comments** - Comments and discussions on tasks
- **task_attachments** - File attachments for tasks
- **tags** - Custom tags for categorization
- **task_tags** - Many-to-many relationship for task tags
- **documents** - Workspace/project documentation
- **time_entries** - Time tracking for tasks
- **activity_logs** - Complete audit trail of all actions
- **notifications** - User notifications and alerts

**Total**: 14 tables with optimized indexes and foreign key constraints

---

## 🔐 Security Features

- ✅ **Password Hashing** - bcrypt with 10 salt rounds
- ✅ **JWT Authentication** - Secure token-based auth (24-hour expiry)
- ✅ **Protected Routes** - All API routes require authentication
- ✅ **Role-Based Access** - Admin, Manager, Member, Guest roles
- ✅ **SQL Injection Prevention** - Parameterized queries
- ✅ **Input Validation** - Server-side validation
- ✅ **CORS Enabled** - Cross-origin resource sharing
- ✅ **Secure Sessions** - HTTPOnly cookies (optional)

---

## 🎨 Design System

### Color Palette

```css
Primary:    #6366f1 (Indigo)
Secondary:  #ec4899 (Pink)
Success:    #10b981 (Green)
Warning:    #f59e0b (Amber)
Error:      #ef4444 (Red)
```

### Priority Colors

- **Urgent**: Red (#ef4444)
- **High**: Amber (#f59e0b)
- **Normal**: Indigo (#6366f1)
- **Low**: Gray (#94a3b8)

### Typography

- **Font Family**: Inter (Google Fonts)
- **Weights**: 300, 400, 500, 600, 700, 800, 900

---

## 🚀 Deployment

### Production Checklist

- [ ] Update `.env` with production values
- [ ] Change `JWT_SECRET` to a strong random string
- [ ] Set `NODE_ENV=production`
- [ ] Configure production database
- [ ] Set up SSL/TLS certificates
- [ ] Enable HTTPS
- [ ] Configure CORS for production domain
- [ ] Set up process manager (PM2)
- [ ] Configure reverse proxy (Nginx)
- [ ] Set up database backups
- [ ] Enable logging and monitoring

### Deploy with PM2

```bash
# Install PM2 globally
npm install -g pm2

# Start application
pm2 start server.js --name clicup-pm

# Save PM2 configuration
pm2 save

# Set PM2 to start on system boot
pm2 startup
```

### Deploy to Cloud

**Recommended Platforms**:
- **Heroku** - Easy deployment
- **DigitalOcean** - Full control
- **AWS** - Scalable infrastructure
- **Vercel** - Frontend hosting
- **Railway** - Modern deployment

---

## 🧪 Testing

### Manual Testing

1. **Authentication**
   - Register new account
   - Login with credentials
   - Logout functionality

2. **Workspaces**
   - Create workspace
   - View workspace details
   - Add/remove members

3. **Projects**
   - Create project in workspace
   - Update project details
   - Archive project

4. **Tasks**
   - Create task in project
   - Update task status
   - Add comments
   - Delete task

### API Testing with cURL

```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"test","email":"test@test.com","password":"test123","full_name":"Test User"}'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test123"}'
```

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. **Fork the Repository**
   ```bash
   git clone https://github.com/macamisp/Clicup.git
   ```

2. **Create a Feature Branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```

3. **Commit Your Changes**
   ```bash
   git commit -m "Add amazing feature"
   ```

4. **Push to Branch**
   ```bash
   git push origin feature/amazing-feature
   ```

5. **Open a Pull Request**

### Development Guidelines

- Follow existing code style
- Write clear commit messages
- Add comments for complex logic
- Test your changes thoroughly
- Update documentation as needed

---

## 🗺️ Roadmap

### Version 2.0 (Planned)

- [ ] Real-time collaboration with WebSockets
- [ ] Drag-and-drop task reordering
- [ ] File upload and attachment management
- [ ] Advanced search and filtering
- [ ] Calendar view for tasks
- [ ] Gantt chart visualization
- [ ] Email notifications
- [ ] Mobile app (React Native)
- [ ] AI-powered task suggestions
- [ ] Integration with third-party tools
- [ ] Custom fields for tasks
- [ ] Recurring tasks
- [ ] Task dependencies
- [ ] Advanced reporting and analytics

---

## 📝 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

```
MIT License

Copyright (c) 2024 CliCup

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
```

---

## 🙏 Acknowledgments

- **Inspired by**: [ClickUp](https://clickup.com) - Industry-leading project management tool
- **Design**: Modern glassmorphism UI/UX principles
- **Icons**: Emoji icons for simplicity
- **Fonts**: [Google Fonts](https://fonts.google.com/) - Inter typeface

---

## 📞 Support

### Documentation

- [Installation Guide](SETUP_GUIDE.md)
- [Login Credentials](LOGIN_CREDENTIALS.md)
- [API Documentation](API.md)
- [Database Schema](database/schema.sql)

### Issues

Found a bug or have a feature request? Please open an issue on GitHub:

[Create an Issue](https://github.com/macamisp/Clicup/issues)

### Contact

- **GitHub**: [@macamisp](https://github.com/macamisp)
- **Email**: [Your Email]
- **Website**: [Your Website]

---

## ⭐ Star History

If you find this project useful, please consider giving it a star! ⭐

[![Star History Chart](https://api.star-history.com/svg?repos=macamisp/Clicup&type=Date)](https://star-history.com/#macamisp/Clicup&Date)

---

<div align="center">

**Made with ❤️ for efficient project management**

[⬆ Back to Top](#-clicup---project-management-system)

</div>
