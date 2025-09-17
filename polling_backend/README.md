# Polling Backend Application

A Node.js/Express backend application for creating and managing polls with real-time voting updates using WebSockets.

## Features

- User authentication (Register/Login) with JWT
- Poll creation (Admin only)
- Real-time voting with WebSocket updates
- Vote tracking and results
- Role-based access control (USER/ADMIN)
- PostgreSQL database with Prisma ORM

## Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **PostgreSQL** - Database
- **Prisma** - ORM
- **JWT** - Authentication
- **WebSocket** - Real-time updates
- **bcryptjs** - Password hashing

## Prerequisites

Before running this application, make sure you have:

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn package manager

## Installation & Setup

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd polling-backend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Install Required Packages
The following packages are required (they should be installed with npm install):

**Dependencies:**
- `@prisma/client` - Prisma client for database operations
- `bcryptjs` - Password hashing
- `cors` - Cross-origin resource sharing
- `express` - Web framework
- `jsonwebtoken` - JWT token handling
- `ws` - WebSocket library
- `dotenv` - Environment variables

**Dev Dependencies:**
- `prisma` - Prisma CLI tools

### 4. Database Setup

#### Create PostgreSQL Database
```sql
-- Connect to PostgreSQL as superuser
CREATE DATABASE polling_db;
CREATE USER postgres WITH PASSWORD 'Tanmay@123';
GRANT ALL PRIVILEGES ON DATABASE polling_db TO postgres;
```

#### Environment Configuration
Create a `.env` file in the root directory:
```env
DATABASE_URL="postgresql://postgres:Tanmay@123@localhost:5432/polling_db"
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
PORT=3000
NODE_ENV=development
CORS_ORIGIN="http://localhost:8000"
```

#### Run Database Migrations
```bash
# Generate Prisma client
npx prisma generate

# Push schema to database
npx prisma db push

# (Optional) View database in Prisma Studio
npx prisma studio
```

### 5. Start the Application
```bash
node src/index.js
```

The server will start on `http://localhost:3000`

## API Endpoints

### Authentication Endpoints

#### 1. Register User
- **URL:** `POST /api/users/register`
- **Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "USER"
}
```
- **Response:**
```json
{
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "USER"
  }
}
```

#### 2. Login User
- **URL:** `POST /api/users/login`
- **Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```
- **Response:**
```json
{
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "USER"
  }
}
```

### Poll Endpoints

#### 3. Create Poll (Admin Only)
- **URL:** `POST /api/polls`
- **Headers:** `Authorization: Bearer <jwt_token>`
- **Body:**
```json
{
  "question": "What's your favorite programming language?",
  "options": ["JavaScript", "Python", "Java", "Go"]
}
```
- **Response:**
```json
{
  "id": "poll_id",
  "question": "What's your favorite programming language?",
  "isPublished": true,
  "createdAt": "2024-01-01T00:00:00.000Z",
  "options": [
    {
      "id": "option_id_1",
      "text": "JavaScript"
    }
  ],
  "creator": {
    "id": "creator_id",
    "name": "Admin User"
  }
}
```

#### 4. Get All Polls
- **URL:** `GET /api/polls`
- **Headers:** None required
- **Response:**
```json
[
  {
    "id": "poll_id",
    "question": "What's your favorite programming language?",
    "options": [
      {
        "id": "option_id",
        "text": "JavaScript",
        "_count": {
          "votes": 5
        }
      }
    ],
    "creator": {
      "id": "creator_id",
      "name": "Admin User"
    },
    "_count": {
      "votes": 10
    }
  }
]
```

#### 5. Get Single Poll
- **URL:** `GET /api/polls/:id`
- **Headers:** None required
- **Response:** Same as individual poll object above

### Vote Endpoints

#### 6. Submit Vote
- **URL:** `POST /api/votes`
- **Headers:** `Authorization: Bearer <jwt_token>`
- **Body:**
```json
{
  "pollId": "poll_id_here",
  "optionId": "option_id_here"
}
```
- **Response:**
```json
{
  "success": true,
  "vote": {
    "id": "vote_id",
    "userId": "user_id",
    "pollId": "poll_id",
    "optionId": "option_id",
    "user": {
      "id": "user_id",
      "name": "John Doe"
    },
    "option": {
      "id": "option_id",
      "text": "JavaScript"
    },
    "poll": {
      "id": "poll_id",
      "question": "What's your favorite programming language?"
    }
  },
  "poll": {
    // Updated poll with vote counts
  },
  "message": "Vote submitted successfully"
}
```

#### 7. Check User Vote Status
- **URL:** `GET /api/votes/check/:pollId`
- **Headers:** `Authorization: Bearer <jwt_token>`
- **Response:**
```json
{
  "hasVoted": true,
  "vote": {
    "id": "vote_id",
    "option": {
      "id": "option_id",
      "text": "JavaScript"
    }
  }
}
```

#### 8. Get User's Voting History
- **URL:** `GET /api/votes/my-votes`
- **Headers:** `Authorization: Bearer <jwt_token>`
- **Response:**
```json
[
  {
    "id": "vote_id",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "poll": {
      "id": "poll_id",
      "question": "What's your favorite programming language?"
    },
    "option": {
      "id": "option_id",
      "text": "JavaScript"
    }
  }
]
```

## Testing with Postman

### Step-by-Step Testing Guide

#### 1. Setup Postman Environment
Create a new environment in Postman with:
- `base_url`: `http://localhost:3000`
- `token`: (will be set after login)

#### 2. Test User Registration
1. Create new request: `POST {{base_url}}/api/users/register`
2. Set body to raw JSON:
```json
{
  "name": "Admin User",
  "email": "admin@example.com",
  "password": "admin123",
  "role": "ADMIN"
}
```
3. Send request and copy the token from response
4. Set the `token` environment variable

#### 3. Test User Login
1. Create new request: `POST {{base_url}}/api/users/login`
2. Set body to raw JSON:
```json
{
  "email": "admin@example.com",
  "password": "admin123"
}
```

#### 4. Test Poll Creation
1. Create new request: `POST {{base_url}}/api/polls`
2. Add header: `Authorization: Bearer {{token}}`
3. Set body to raw JSON:
```json
{
  "question": "What's your favorite programming language?",
  "options": ["JavaScript", "Python", "Java", "Go"]
}
```

#### 5. Test Getting Polls
1. Create new request: `GET {{base_url}}/api/polls`
2. No headers needed for this endpoint

#### 6. Test Voting
1. First, register a regular user (role: "USER")
2. Login with regular user and get their token
3. Create new request: `POST {{base_url}}/api/votes`
4. Add header: `Authorization: Bearer <user_token>`
5. Set body to raw JSON:
```json
{
  "pollId": "poll_id_from_step_4",
  "optionId": "option_id_from_poll"
}
```

### Common Error Responses

- `400 Bad Request` - Invalid input data
- `401 Unauthorized` - Missing or invalid token
- `403 Forbidden` - Insufficient permissions (not admin)
- `404 Not Found` - Resource doesn't exist
- `500 Internal Server Error` - Server error

## WebSocket Connection

The application supports real-time updates via WebSocket on the same port.

### WebSocket Events
- **Connect:** `ws://localhost:3000`
- **Join Poll:** Send `{"type": "joinPoll", "pollId": "poll_id"}`
- **Leave Poll:** Send `{"type": "leavePoll", "pollId": "poll_id"}`
- **Poll Updates:** Receive `{"type": "pollUpdate", "pollId": "poll_id", "data": {...}}`

## Project Structure

```
polling-backend/
├── package.json
├── prisma/
│   └── schema.prisma
├── src/
│   ├── index.js              # Main server file
│   ├── db.js                 # Prisma client
│   ├── middleware/
│   │   └── auth.js           # Authentication middleware
│   ├── routes/
│   │   ├── userRoutes.js     # User endpoints
│   │   ├── pollRoutes.js     # Poll endpoints
│   │   └── voteRoutes.js     # Vote endpoints
│   ├── models/
│   │   ├── userModel.js      # User data operations
│   │   ├── pollModel.js      # Poll data operations
│   │   ├── pollOptionModel.js # Poll option operations
│   │   └── voteModel.js      # Vote data operations
│   └── websocket.js          # WebSocket handling
└── README.md
```

## Database Schema

- **User:** id, name, email, passwordHash, role, timestamps
- **Poll:** id, question, isPublished, creatorId, timestamps
- **PollOption:** id, text, pollId
- **Vote:** id, userId, pollId, optionId, createdAt (unique constraint on userId+pollId)

## Development Notes

- Only ADMIN users can create polls
- Users can only vote once per poll
- All polls are automatically published when created
- WebSocket updates are broadcast to all clients watching a poll
- Passwords are hashed using bcryptjs
- JWT tokens don't expire (add expiration in production)

## Security Considerations

- Change JWT_SECRET in production
- Use environment variables for sensitive data
- Implement rate limiting
- Add input validation
- Use HTTPS in production
- Add token expiration
- Implement refresh tokens

## Troubleshooting

### Database Connection Issues
- Ensure PostgreSQL is running
- Check DATABASE_URL format
- Verify database exists and user has permissions

### Authentication Issues
- Ensure JWT_SECRET is set
- Check token format in Authorization header
- Verify user exists and has correct role

### WebSocket Issues
- Check if port is available
- Ensure WebSocket connection is established before sending messages