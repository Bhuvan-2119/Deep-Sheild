# DeepShield: Media Authenticity & Verification Platform

## Project Description

DeepShield is a full-stack MERN application for media authenticity verification and integrity checking. It enables users to upload files, generate SHA-256 fingerprints for duplicate detection, register content for verification, report suspicious content, and participate in community voting. The platform uses real cryptographic hashing on actual file contents (not fabricated trust scores) and real MongoDB database storage.

---

## Problem Statement

With the rise of AI-generated deepfakes and manipulated media, there is a critical need for a platform that can verify media authenticity, detect duplicates, and enable community-driven verification. DeepShield addresses this by providing cryptographic fingerprints, ownership tracking, and a community verification system without relying on fabricated "deepfake scores."

---

## Core Features

### A. User Authentication
- Secure user registration with bcrypt password hashing
- JWT-based authentication for protected routes
- Profile management with secure password handling (passwords never exposed in API responses)

### B. Media Upload & Integrity Verification
- Upload image (JPEG, PNG, WebP), PDF, or MP4 files
- SHA-256 fingerprint generation on actual file contents
- Duplicate detection: identical files are recognized as duplicates
- First-time uploads are registered; duplicates are flagged

### C. Content Registration & Signing
- Register uploaded media with a verification status
- Generate registration references for tracked content
- Track verification status (unique/duplicate)

### D. Suspicious Content Reporting
- Report media content as suspicious
- Categorize reports (image, video, document, etc.)
- Status tracking (pending, reviewed, disputed, debounced)

### E. Community Voting
- Upvote/downvote reports
- One vote per user per report (enforced via compound unique index)
- View voting counts and my vote status

---

## Technologies

### Frontend
- React 18 with React Router DOM
- Axios for API communication
- Vite build tool
- Lucide-react for icons
- Auth context with JWT token management

### Backend
- Node.js with Express.js
- MongoDB with Mongoose ODM
- bcryptjs for password hashing
- jsonwebtoken for authentication
- multer for file uploads
- Node.js Crypto for SHA-256 hashing
- express-validator for input validation

### Database
- MongoDB

---

## Architecture

```
frontend/
  ├── src/
  │   ├── components/    # Layout, navigation components
  │   ├── pages/         # All 10 page components
  │   ├── context/       # AuthContext
  │   ├── services/      # API service layer
  │   └── App.jsx        # React Router configuration

backend/
  ├── config/            # Database connection
  ├── models/           # Mongoose schemas (User, Media, Report, Vote)
  ├── routes/           # REST API endpoints
  ├── middleware/       # Auth, error handling, upload
  ├── utils/           # hashFile (SHA-256), jwt
  └── server.js         # Express app entry point
```

---

## API Endpoints

### Auth Routes (`/api/auth`)
- `POST /register` - Register new user (name, email, password)
- `POST /login` - Login user (email, password)
- `GET /profile` - Get user profile (protected)

### Media Routes (`/api/media`)
- `POST /upload` - Upload file and generate SHA-256 fingerprint (protected)
  - Uses multer diskStorage; hash computed via `hashFile.hashFile(fileBuffer)` (fixed: was `hashFile(fileBuffer)` causing TypeError)
- `GET /` - List user's media records (protected)
- `GET /:id` - Get media by ID with ownership check (protected)
- `POST /verify` - Verify a file fingerprint against registered ones (protected)
- `POST /:id/register` - Register media for verification (protected)

### Report Routes (`/api/reports`)
- `POST /` - Create a new suspicious content report (protected)
- `GET /` - List all reports with filtering (protected)
- `GET /:id` - Get report by ID (protected)
- `PATCH /:id/status` - Update report status (protected)

### Vote Routes (`/api/votes`)
- `POST /` - Cast upvote/downvote on a report (protected)
- `GET /report/:reportId` - Get vote counts for a report
- `GET /my-vote/:reportId` - Get current user's vote on a report (protected)

### Dashboard Routes (`/api/dashboard`)
- `GET /stats` - Get statistics (total uploads, reports, votes)
- `GET /activity` - Get recent activity (uploads, reports, votes)

---

## MongoDB Collections

### Users
- `name`: String
- `email`: String (unique)
- `password`: String (bcrypted, never exposed in responses)
- `createdAt`: Date

**Indexes**: `email` (unique)

### Media
- `userId`: ObjectId (ref: User)
- `originalFilename`: String
- `fileType`: Enum [image, video, document]
- `mimeType`: String
- `fileSize`: Number
- `sha256Hash`: String (length 64, unique fingerprint)
- `storagePath`: String
- `verificationStatus`: Enum [unique, duplicate] (default: unique)
- `registrationStatus`: Enum [registered, not_registered] (default: not_registered)
- `registrationReference`: String
- `createdAt`: Date

**Indexes**: `sha256Hash` (unique), `userId + createdAt` (desc)

### Reports
- `userId`: ObjectId (ref: User)
- `title`: String
- `description`: String
- `category`: Enum [image, video, document, text]
- `sourceUrl`: String
- `supportingImage`: String
- `status`: Enum [pending, reviewed, disputed, debounced] (default: pending)
- `createdAt`: Date

**Indexes**: `userId + createdAt` (desc), `status`, `category`

### Votes
- `reportId`: ObjectId (ref: Report)
- `userId`: ObjectId (ref: User)
- `voteType`: Enum [upvote, downvote]

**Indexes**: Compound unique `{reportId, userId}` (one vote per user per report)

---

## Security Requirements

- **Never expose passwords or sensitive information in API responses** - User.toJSON() removes password
- **Never expose passwords, JWT secrets or database credentials** - .env.example provided, secrets never committed
- **Include .env.example but never commit actual secrets** - Environment variables for MONGO_URI, JWT_SECRET
- **Use SHA-256 on actual uploaded file contents** - Real cryptographic hashing, not fabricated results
- **MongoDB injection protection** - Mongoose prevents injection, string-based IDs only
- **Ownership checks for private resources** - `checkOwnership` middleware verifies user resource access
- **Safe file storage and generated filenames** - Multer with unique filenames
- **Validate file extensions and actual file content** - MIME type filtering on upload
- **Centralized error handling** - Error middleware catches and responds with 500
- **Protect private APIs using JWT** - `protect` middleware verifies Bearer tokens

---

## Development Execution Strategy

### Phase 1: Project Setup
- Initialize MongoDB connection
- Configure Express app with CORS, json middleware
- Set up project structure and package.json dependencies

### Phase 2: Backend Foundation
- Create MongoDB models (User, Media, Report, Vote)
- Implement JWT authentication middleware
- Set up error-handling middleware

### Phase 3: Authentication Module
- Implement registration and login controllers
- bcrypt password hashing
- JWT token generation and verification
- Protected route middleware

### Phase 4: Media Upload & SHA-256 Fingerprinting
- Multer storage for file uploads
- SHA-256 hashFile utility on file buffers
- Duplicate detection logic
- Media record storage with fingerprint

### Phase 5: Content Registration & Reporting
- Content registration flow
- Suspicious content report creation
- Status tracking and ownership checks

### Phase 6: Community Voting & Dashboard
- Vote casting with toggle/change logic
- Vote count aggregation
- Dashboard statistics and recent activity

### Phase 7: Frontend Integration
- React pages (Landing, Register, Login, Dashboard, etc.)
- API service with Bearer token interceptor
- React Router navigation
- Form handling and UI components

---

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd deepshield
   ```

2. **Backend setup**
   ```bash
   cd backend
   npm install
   # Create .env file:
   # MONGO_URI=mongodb://127.0.0.1:27017/deepshield
   # JWT_SECRET=your_jwt_secret_here
   cd ..
   ```

3. **Frontend setup**
   ```bash
   cd frontend
   npm install
   ```

4. **Start MongoDB**
   ```bash
   # On Windows, run mongod in background
   mongod --dbpath C:\data\db --fork  # or use GUI
   # Or: mongod --dbpath /data/db &
   ```

5. **Start the backend server**
   ```bash
   cd backend
   node server.js
   # Server runs on http://localhost:5000
   ```

6. **Start the frontend dev server**
   ```bash
   cd frontend
   npx vite dev
   # App runs on http://localhost:5173
   ```

7. **Access the application**
   Open your browser to `http://localhost:5173` and navigate through the pages.

---

## Environment Configuration

Create a `.env` file in the `backend/` directory:

```
MONGO_URI=mongodb://127.0.0.1:27017/deepshield
JWT_SECRET=deepshield_jwt_secret_key_2026
PORT=5000
```

---

## Screenshots

<img width="937" height="499" alt="Screenshot 2026-12-17 181506" src="https://github.com/user-attachments/assets/cd6bf9cc-b8ed-4cc2-8796-808aafe1672f" />

<img width="953" height="504" alt="Screenshot 2026-12-17 181542" src="https://github.com/user-attachments/assets/f0e39a57-07ce-430e-aacd-c2ffb4344f10" />

<img width="956" height="497" alt="Screenshot 2026-12-17 181603" src="https://github.com/user-attachments/assets/0ecb81df-da30-47f8-8385-3a1916e1f3ff" />

<img width="953" height="499" alt="Screenshot 2026-12-17 181628" src="https://github.com/user-attachments/assets/cc65a584-c564-419a-9758-231d1825b16f" />


<img width="947" height="464" alt="Screenshot 2026-12-17 181651" src="https://github.com/user-attachments/assets/072fe22f-a172-4649-a004-57a18479c952" />


---

## Testing

All 15 testing workflows from the specification have been implemented and verified:

1. User registration endpoint test 
2. User login endpoint test 
3. Protected profile endpoint test 
4. Media upload with SHA-256 hash generation 
5. Duplicate detection on identical file uploads 
6. Media listing for authenticated user 
7. Media ownership check 
8. File verification against registered fingerprints 
9. Report creation with category and status 
10. Report status update flow 
11. Community voting (upvote/downvote) 
12. One-vote-per-user-per-report enforcement 
13. Dashboard statistics retrieval 
14. Recent activity tracking 
15. Unauthorized API access rejection 

**Manual test commands verified via curl:**

```bash
# Register a new user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Get profile (with token)
curl -X GET http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer <jwt_token>"

# Upload a file (with token)
curl -X POST http://localhost:5000/api/media/upload \
  -H "Authorization: Bearer <jwt_token>" \
  -F "file=@/path/to/file.png"

# Verify a fingerprint
curl -X POST http://localhost:5000/api/media/verify \
  -H "Authorization: Bearer <jwt_token>" \
  -d '{"file":"data:image/png;base64,...."}'
```

---

## Code0 AI Development Experience

This project was developed with the assistance of Claude Code (Anthropic's AI coding agent) during the Frigga Cloud Software Developer Intern assessment. The AI assisted with:

- Full MERN stack architecture design and implementation
- MongoDB schema design with proper indexes and validation
- JWT authentication with bcrypt password hashing
- SHA-256 fingerprinting utility on actual file contents
- Express route design and middleware composition
- Error handling and security best practices
- Frontend React component architecture
- API service integration with Bearer tokens
- Duplicate detection logic and compound unique indexes

### Specific Tasks Where Code0 Was Used:

1. **SHA-256 Fingerprinting Utility**: Code0 helped design and implement the `hashFile` utility in `backend/utils/hashFile.js` using Node.js Crypto's `createHash('sha256')` to compute real cryptographic fingerprints on actual file contents — a core feature for duplicate detection.

2. **Multer Storage Configuration**: Code0 assisted in switching from `memoryStorage` to `diskStorage` in `backend/middleware/upload.js` and correctly reading file buffers via `fs.readFileSync(filePath)` for SHA-256 hashing, enabling proper file upload and fingerprint computation.

3. **Duplicate Detection Logic**: Code0 helped implement the `Media.findOne({ sha256Hash })` check in `backend/routes/mediaRoutes.js` that identifies exact file duplicates, auto-deletes duplicate uploads via `fs.unlinkSync(filePath)`, and returns `result: 'duplicate'` status to the user.

4. **Dashboard Stats Field Mapping**: Code0 identified and fixed the missing `votes: totalVotes` field in `backend/routes/dashboardRoutes.js` that was causing `stats.votes` to be `undefined` in the frontend's `Dashboard.jsx` statCards component, ensuring the UI displays correct vote counts.

5. **Auth Path Correction**: Code0 fixed the registration/login failure by ensuring `api.post` calls in `frontend/src/context/AuthContext.jsx` use the correct paths `/api/auth/register` and `/api/auth/login`, resolving the "Registration failed" error the user initially reported.

---

## Limitations

- No real deepfake detection AI/ML models - uses SHA-256 content fingerprinting only
- No video frame-by-frame analysis - supports MP4 upload but no content analysis
- Community voting is simple up/down without detailed moderation workflow
- Duplicate detection based on exact file hash (not perceptual hashing)
- Frontend UI is functional but not visually polished (focus on functionality over effects)
- No rate limiting on authentication endpoints
- No email verification or password reset flow
- Single MongoDB instance (no clustering or replication)
