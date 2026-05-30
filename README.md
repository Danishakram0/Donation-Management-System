# Charity & Donation Management System

A comprehensive web-based management system for handling donations, donors, organizations, campaigns, and related operations. Built with HTML5, CSS3, JavaScript, and SQL Server.

## Project Overview

This system provides a complete solution for managing charitable organizations, donation campaigns, and donor relationships. It features a modern dashboard interface with multiple management modules, real-time SQL query generation, and detailed analytics.

## Features

### Core Management Modules
- **Dashboard** - Overview of key metrics and system statistics
- **Donors** - Manage donor information and contact details
- **Organizations** - Handle charitable organization profiles and registrations
- **Campaigns** - Create and manage fundraising campaigns
- **Donations** - Track individual donations and contributions
- **Beneficiaries** - Manage beneficiary information
- **Payments** - Process and track payment records
- **Transactions** - View complete transaction history

### Additional Features
- **Campaign Updates** - Post updates about ongoing campaigns
- **Feedback Management** - Collect and manage donor feedback with star ratings
- **Notifications** - System notifications and alerts
- **Reports** - Generate detailed reports
- **Analytics** - Advanced analytics and SQL features
- **Admin Panel** - Administrative controls and audit logs
- **Live SQL Generator** - Automatically generates T-SQL statements for database operations
- **Responsive Design** - Works seamlessly on desktop and mobile devices

## Project Structure

```
├── index.html          # Main HTML page with all UI components
├── app.js             # Core application logic and page navigation
├── data.js            # Sample seed data for all tables
├── sqlgen.js          # SQL query generator and logging
├── style.css          # Stylesheet and responsive design
├── DB Project.sql     # Database schema and SQL Server setup
└── README.md          # This file
```

## Database Schema

The system uses SQL Server with the following main tables:

- **Donor** - Donor information and contact details
- **Organization** - Charitable organizations
- **Admin** - Administrative users
- **Campaign** - Fundraising campaigns
- **Donation** - Donation records
- **Payment** - Payment information
- **Transaction** - Transaction history
- **Feedback** - Donor feedback and ratings
- **Notification** - System notifications
- **Beneficiary** - Beneficiary information
- **Report** - Generated reports
- **Campaign_Update** - Campaign updates and announcements

## Technologies Used

- **Frontend**
  - HTML5 (Semantic markup)
  - CSS3 (Responsive design, Flexbox/Grid)
  - JavaScript (ES6+, DOM manipulation)
  - Chart.js (Data visualization)
  - Google Fonts (Typography)

- **Backend/Database**
  - SQL Server (T-SQL)
  - LocalStorage API (Client-side data persistence)

## Installation & Setup

### Prerequisites
- A modern web browser (Chrome, Firefox, Edge, Safari)
- SQL Server (for database setup)
- Text editor or VS Code (for editing)

### Steps

1. **Clone/Download the project**
   ```bash
   # Copy all files to your project directory
   ```

2. **Database Setup**
   - Open SQL Server Management Studio (SSMS)
   - Open `DB Project.sql`
   - Execute the script to create tables and schema

3. **Seed Initial Data**
   - The application loads sample data from `data.js` on startup
   - Data includes 6 donors, 6 organizations, 6 admins, and related records

4. **Run the Application**
   - Open `index.html` in your web browser
   - The application will initialize with sample data
   - Navigate using the sidebar menu

## Usage Guide

### Adding New Records
1. Navigate to the desired module (Donors, Organizations, Campaigns, etc.)
2. Click the "Add New" button
3. Fill in the required fields
4. Click "Save"

### Viewing SQL Queries
- All Add/Edit/Delete operations generate T-SQL statements
- SQL queries can be viewed in the SQL Log
- Copy generated queries and run them in SQL Server to sync your database

### Creating Campaigns
1. Go to Campaigns section
2. Click "Add New Campaign"
3. Link to an organization
4. Set campaign title, goal amount, and date range
5. Track donations in real-time

### Analytics & Reports
- Use the Analytics & SQL Features page for advanced queries
- View system metrics on the Dashboard
- Generate reports for data analysis

### Admin Features
- Access admin controls from the Admin section
- View audit logs for all system operations
- Manage system administrators

## Key Features Explained

### Live SQL Generator
- Every database operation (Add/Edit/Delete) generates valid T-SQL
- Statements follow SQL Server syntax
- Perfect for syncing UI changes with actual database
- Copy-paste ready for SQL Server Management Studio

### Star Rating System
- Feedback includes 5-star rating capability
- Visual star display for better UX
- Stored in the Feedback table

### Responsive Dashboard
- Real-time date and time display
- Navigation highlighting for active page
- Collapsible sidebar for mobile devices
- Chart visualizations for analytics

### Date Formatting
- Displays dates in en-PK locale format
- Shows weekday, year, month, and day
- Automatic date tracking for records

## Data Model

### Sample Data Included
- **6 Donors** - Various locations in Pakistan (Lahore, Karachi, Islamabad, etc.)
- **6 Organizations** - Different charitable organizations
- **6 Admins** - System administrators
- **6 Campaigns** - Active fundraising campaigns
- **Multiple Donations** - Donation records linking donors to campaigns

## File Descriptions

| File | Purpose |
|------|---------|
| `index.html` | Complete HTML structure with all pages and modals |
| `app.js` | Application logic, page rendering, and event handlers |
| `data.js` | Sample seed data initialized on app startup |
| `sqlgen.js` | SQL query generation for all CRUD operations |
| `style.css` | All styling, responsive design, and theming |
| `DB Project.sql` | SQL Server schema creation and setup |

## Navigation Menu

The sidebar includes quick access to:
- Dashboard
- Donors
- Organizations
- Campaigns
- Donations
- Beneficiaries
- Payments
- Transactions
- Feedback
- Notifications
- Reports
- Campaign Updates
- Analytics & SQL Features
- Admin & Audit Logs

## Notes

- The application uses localStorage for client-side data persistence
- SQL Server is required for production deployment
- All dates use the Pakistani locale (en-PK)
- The system is designed for local deployment initially
- Extend with backend API as needed for multi-user scenarios

## Future Enhancements

- Backend API development (Node.js/Python)
- Multi-user authentication and authorization
- Real-time database synchronization
- Email notifications
- Advanced reporting with PDF export
- Mobile app version
- Payment gateway integration

## Support

For issues or questions:
1. Check the application's feedback section
2. Review the admin audit logs
3. Verify database schema matches `DB Project.sql`
4. Check browser console for JavaScript errors

---

**Version:** 1.0  
**Last Updated:** May 2026  
**Assignment:** Database Project (4th Semester)
