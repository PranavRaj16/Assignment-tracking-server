# Backend - Assignment Management System

## 📋 Overview

This is the backend API service for the Assignment Management System built with Node.js, Express, JavaScript, and MongoDB. It provides authentication, user management, and data services for both teachers and students.

## 🛠 Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: JavaScript
- **Database**: MongoDB
- **Authentication**: JWT (JSON Web Tokens)
- **Environment**: dotenv

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/) (v16 or higher)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
- [MongoDB](https://www.mongodb.com/try/download/community)

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/PranavRaj16/Assignment-Management-server.git
   cd Assignment-Management-server
   ```

2. **Install dependencies**

   ```bash
   npm install
   # or
   yarn install
   ```

3. **Environment Setup**

   Update `.env` with your configuration:

   ```env
   # Server Configuration
   PORT=8081
   MONGODB_URI=mongodb://localhost:27017/assignment-portal
   ```

### 🏃‍♂️ Running the Application

#### Development Mode

```bash
npm start
# or
yarn start
```

#### Production Mode

```bash
npm start
# or
yarn start
```

The server will start on `http://localhost:8081` (or the port specified in your `.env` file).

## 👤 User Registration and Authentication

### Register a New User

To create a new user account, make a POST request to the following endpoint:

```http
POST http://localhost:8081/api/auth/register
```

#### Request Body

```json
{
  "email": "user@example.com",
  "password": "yourpassword",
  "name": "Your Name",
  "role": "student" // or "teacher"
}
```

All fields are required:

- `email`: Valid email address
- `password`: User's password
- `name`: User's full name
- `role`: Must be either "teacher" or "student"

After successful registration, you can use the same credentials to login to the website.
