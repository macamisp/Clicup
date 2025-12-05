# 🔐 CliCup Login Credentials

## Test Account Details

You can use these credentials to test the application:

### Option 1: Create Your Own Account
1. Go to: http://localhost:3000
2. Click "Login" → "Register here"
3. Fill in your details and create an account

### Option 2: Sample Test Account

**Username**: `testuser`  
**Email**: `test@clicup.com`  
**Password**: `test123`  
**Full Name**: Test User

**Note**: You need to register this account first through the registration page.

---

## How to Login

1. **Open Browser**: Navigate to `http://localhost:3000`

2. **Click Login**: Click the "Login" button in the top-right navigation

3. **Enter Credentials**:
   ```
   Email: test@clicup.com
   Password: test123
   ```

4. **Click Login Button**: You'll be redirected to the dashboard

---

## Default Admin Setup

To create an admin account:

### Method 1: Register and Update Database
1. Register a new account through the UI
2. Run this SQL command to make it admin:
```sql
mysql -u root -p1234 -e "USE clicup_db; UPDATE users SET role='admin' WHERE email='your@email.com';"
```

### Method 2: Create Admin via SQL
```sql
mysql -u root -p1234 -e "USE clicup_db; 
INSERT INTO users (username, email, password, full_name, role) 
VALUES ('admin', 'admin@clicup.com', '\$2a\$10\$rOZhMxW5Q3YqVZ5kVZ5kVeYqVZ5kVZ5kVZ5kVZ5kVZ5kVZ5kVZ5kV', 'Administrator', 'admin');"
```

**Note**: The password hash above is for demonstration. For security, register through the UI.

---

## Sample Data Included

The database comes with sample data:

### Users (Pre-populated)
- **admin** (admin@clicup.com) - Admin role
- **john_doe** (john@clicup.com) - Member role
- **jane_smith** (jane@clicup.com) - Manager role

**Note**: These are sample entries. Passwords need to be set via registration.

### Workspaces
- My Workspace
- Development Team

### Projects
- Website Redesign
- Mobile App Development
- Backend API

### Tasks
- 6 sample tasks with various priorities and statuses

---

## Quick Start Guide

1. **Register Your Account**:
   - Go to http://localhost:3000
   - Click "Login" → "Register here"
   - Create your account with:
     - Username: (choose any)
     - Full Name: (your name)
     - Email: (your email)
     - Password: (secure password)

2. **Login**:
   - Use your email and password
   - You'll be redirected to the dashboard

3. **Create Your First Workspace**:
   - Click "+ New Workspace"
   - Enter workspace name and description
   - Click "Create"

4. **Create Your First Project**:
   - Click on your workspace
   - Click "+ New Project"
   - Enter project details
   - Choose a color
   - Click "Create"

5. **Add Tasks**:
   - Click on your project
   - View the Kanban board
   - Click "+ New Task"
   - Fill in task details
   - Assign priority and due date
   - Click "Create"

---

## Security Notes

- All passwords are hashed with bcrypt (10 salt rounds)
- JWT tokens expire after 24 hours
- Tokens are stored in browser localStorage
- API routes require authentication (except auth endpoints)

---

## Troubleshooting

### Can't Login?
- Make sure you've registered an account first
- Check that email and password are correct
- Verify the server is running on port 3000

### Forgot Password?
- Currently no password reset feature
- Create a new account or update password in database

### Account Locked?
- No account locking implemented
- You can try logging in unlimited times

---

**Ready to start managing projects!** 🚀
