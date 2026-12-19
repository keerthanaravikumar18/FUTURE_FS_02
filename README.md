
# ClientFlow – Client Lead Management System

ClientFlow is a full-stack Mini CRM application designed to manage client enquiries and track leads through different stages.

## Features

- Secure admin login and authentication
- Dashboard with lead statistics
- Add, view, edit and delete leads
- Search leads by name and email
- Filter leads by status
- Update lead status (New, Contacted, Converted)
- Add and manage lead notes
- Schedule and update follow-up dates
- MongoDB database integration

## Tech Stack

**Frontend:** HTML, CSS, JavaScript  
**Backend:** Node.js, Express.js  
**Database:** MongoDB Atlas  
**Authentication:** JSON Web Token (JWT), bcryptjs

## Project Structure

- `public/` – Frontend files
- `models/` – MongoDB data models
- `routes/` – API routes
- `middleware/` – Authentication middleware
- `scripts/` – Admin setup script
- `server.js` – Application entry point

## Installation and Setup

1. Clone the repository.

2. Install dependencies:

   `npm install`

3. Create a `.env` file in the project root.

4. Add your own configuration:

   `PORT=5000`
   `MONGO_URI=your_mongodb_connection_string`
   `JWT_SECRET=your_secret_key`
   `NODE_ENV=development`

5. Create the admin account:

   `node scripts/createAdmin.js`

6. Start the development server:

   `npm run dev`

7. Open in your browser:

   `http://localhost:5000`

## Live Demo

https://future-fs-02-j13r.onrender.com/

## Security

- Passwords are hashed using bcryptjs.
- Admin routes are protected using JWT authentication.
- Environment variables are excluded from Git tracking.

## Project Purpose

This project was developed as part of the Future Interns Full Stack Web Development Internship – Task 2.
