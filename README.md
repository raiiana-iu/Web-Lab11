# Assignment 11 
Project Description:
This project is an improved version of my Reading List application from Assignment 10. The main purpose of this assignment is to support multiple users, secure authentication and role-based authorization.
Users can register,log in and manage their own books.Authors are shared between authenticated users but only administrators can edit or delete them.Each user has their own reading statistics.

Technologies Used:
- Node.js
- Express.js
- MongoDB
- Mongoose
- Docker
- React
- Vite
- React Router
- bcrypt
- JSON Web Tokens (JWT)
- CORS
- Git and GitHub

 Main Features:

- User registration and login
- Password hashing using bcrypt
- JWT-based authentication
- Protected API endpoints
- User and administrator roles
- Personal reading lists
- Book creation, editing and deletion
- Shared author management
- Book searching, filtering and sorting
- Pagination
- Personal reading statistics
- Centralized error handling
- Request logging

Installation and Running the Application:

Start MongoDB:
docker compose up -d

Server Configuration:
cd server
npm install
Create a `.env` file using `.env.example`.

Generate a secure JWT secret:
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"

Seed the Database:
npm run seed

Create an Administrator:
npm run seed-admin

Start the Server:
npm run dev

Client Configuration:
Open a new terminal from the project root and run:
cd client
npm install

VITE_API_URL=http://localhost:3000/api

Start the client:
npm run dev

# Application Ports
- Frontend: http://localhost:5173
- Backend: http://localhost:3000
- MongoDB: localhost:27017

# Server Environment Variables
| Variable | Purpose |
|---|---|
| PORT | Server port (3000) |
| CLIENT_ORIGIN | Allowed frontend address |
| MONGO_URI | MongoDB connection string |
| JWT_SECRET | Secret used to sign and verify tokens |
| JWT_EXPIRES_IN | Token expiration time (1h) |
| SEED_PASSWORD | Password for seeded users |
| ADMIN_EMAIL | Administrator email |
| ADMIN_PASSWORD | Administrator password |


File Organization:
/assignment11                     (your existing repository, same root)
 ├─ compose.yaml
 ├─ server/
 │   ├─ models/
 │   │   ├─ Book.js
 │   │   ├─ Author.js
 │   │   └─ User.js
 │   ├─ middleware/
 │   │   └─ auth.js              (requireAuth, requireRole)
 │   ├─ server.js
 │   ├─ seed.js
 │   ├─ seed-admin.js
 │   ├─ .env.example
 │   ├─ package.json
 │   └─ package-lock.json
 ├─ client/
 │   ├─ src/
 │   │   ├─ api/ (books.js, authors.js, auth.js, request.js)
 │   │   ├─ components/
 │   │   ├─ pages/ (LoginPage.jsx, BooksPage.jsx, ...)
 │   │   ├─ AuthContext.jsx
 │   │   ├─ ProtectedRoute.jsx
 │   │   ├─ App.jsx
 │   │   └─ main.jsx
 │   ├─ .env.example
 │   ├─ index.html
 │   └─ package.json
 ├─ .gitignore
 └─ README.md

Middleware Order:

1.Request logger–Records the request method, URL, response status and duration after the response finishes.
2.CORS–Allows requests from the configured frontend origin and handles preflight requests.
3.express.json() –Parses incoming JSON request bodies
4.Public authentication routes– allow registration and login without an existing token
5.requireAuth–Verifies JWT tokens and identifies the authenticated user.
6.requireRole–Checks whether the authenticated user has permission to perform an operation
7.validateId–Validates MongoDB document IDs before database operations
8.Route handlers– Perform the requested database operations.
9.API 404 handler– Handles unknown API endpoints.
10.Error handler– Returns consistent JSON error responses.

API Endpoints:
# Authentication
| Method | Endpoint | Access |
|---|---|---|
| POST | /api/register | Public |
| POST | /api/login | Public |
| GET | /api/me | Authenticated |

# Books
| Method | Endpoint | Description |
|---|---|---|
| GET | /api/books | Get the user's books |
| GET | /api/books/:id | Get a specific book |
| POST | /api/books | Create a new book |
| PUT | /api/books/:id | Update a book |
| PATCH | /api/books/:id | Partially update a book |
| DELETE | /api/books/:id | Delete a book |

Users can only access and manage their own books.

# Authors
| Method | Endpoint | Access |
|---|---|---|
| GET | /api/authors | Authenticated |
| GET | /api/authors/:id | Authenticated |
| POST | /api/authors | Authenticated |
| PATCH | /api/authors/:id | Administrator only |
| DELETE | /api/authors/:id | Administrator only |

Authors are shared between users. Only administrators can update or delete them.

# Statistics
| Method | Endpoint | Description |
|---|---|---|
| GET | /api/stats | Get the authenticated user's reading statistics |

Authentication:

Users register using their email and password. Passwords are hashed using bcrypt with a cost factor of 12 instead of being stored as plain text.

When a user logs in, the server compares the entered password with the stored password hash. If the credentials are correct, the server generates a JWT token.

The token contains the user's ID and role and expires after one hour by default.

Authorization:

The application supports two roles:

- User: Can manage their own books, view authors and create new authors.
- Admin: Has the same permissions as a normal user but can also edit and delete authors.

Book Ownership:
Each book belongs to a specific user. The server uses the authenticated user's ID to determine which books they can access.

Users cannot access, edit or delete another user's books. The owner is assigned by the server and cannot be changed through the request body.

Protected Routes:
Protected endpoints require a valid JWT token sent through the Authorization header.

The server uses the requireAuth middleware to authenticate users and the requireRole middleware to check their permissions.

Security Status Codes:
- 401 Unauthorized: Authentication is missing or invalid.
- 403 Forbidden: The user does not have the required permission.
- 404 Not Found: The requested resource does not exist or the book belongs to another user.
- 409 Conflict: A duplicate record exists or an author cannot be deleted because they have associated books.

Test 1:
HTTP/1.1 201 Created
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
Content-Type: application/json; charset=utf-8
Content-Length: 166
ETag: W/"a6-GstQ3HZztPgEn5cOoBbInrQ/nqI"
Date: Mon, 07 Dec 2026 20:28:05 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"email":"test20261207232609@example.com","role":"user","createdAt":"2026-12-07T20:28:04.910Z","updatedAt":"2026-12-07T20:28:04.910Z","id":"6b1716d4e080c1c5e6ce97b3"}

Test 2:
HTTP/1.1 201 Created
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
Content-Type: application/json; charset=utf-8
Content-Length: 171
ETag: W/"ab-f3DGrUWtkNU6sCnvBHz8k16O5nc"
Date: Mon, 07 Dec 2026 20:30:18 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"email":"role-test20261207232609@example.com","role":"user","createdAt":"2026-12-07T20:30:18.558Z","updatedAt":"2026-12-07T20:30:18.558Z","id":"6b17175ae080c1c5e6ce97b4"}

Test 3:
HTTP/1.1 409 Conflict
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
Content-Type: application/json; charset=utf-8
Content-Length: 28
ETag: W/"1c-kXZjNa8aM+CWPGL2ZO6eFbHWX4c"
Date: Mon, 07 Dec 2026 20:31:16 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Duplicate record"}

Test 4:
HTTP/1.1 400 Bad Request
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
Content-Type: application/json; charset=utf-8
Content-Length: 32
ETag: W/"20-ZXxU9PuyF+UpUGdndifSZ6AtgHo"
Date: Mon, 07 Dec 2026 20:32:24 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Invalid email format"}

Test 5:
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
Content-Type: application/json; charset=utf-8
Content-Length: 377
ETag: W/"179-wLrofSdRSLt/qtuvZLhQ3JvB61E"
Date: Mon, 07 Dec 2026 20:33:07 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoidXNlciIsImlhdCI6MTc5NjY3NTU4NywiZXhwIjoxNzk2Njc5MTg3LCJzdWIiOiI2YjE3MTZkNGUwODBjMWM1ZTZjZTk3YjMifQ.cRjTf3xaOMzFVP3Rs5tagmVbT9keQ40sXziaGGZQTts","user":{"email":"test20261207232609@example.com","role":"user","createdAt":"2026-12-07T20:28:04.910Z","updatedAt":"2026-12-07T20:28:04.910Z","id":"6b1716d4e080c1c5e6ce97b3"}}

Test 6:
HTTP/1.1 401 Unauthorized
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
WWW-Authenticate: Bearer
Content-Type: application/json; charset=utf-8
Content-Length: 24
ETag: W/"18-XPDV80vbMk4yY1/PADG4jYM4rSI"
Date: Mon, 07 Dec 2026 20:33:55 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Unauthorized"}

Test 7:
HTTP/1.1 401 Unauthorized
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
WWW-Authenticate: Bearer
Content-Type: application/json; charset=utf-8
Content-Length: 24
ETag: W/"18-XPDV80vbMk4yY1/PADG4jYM4rSI"
Date: Mon, 07 Dec 2026 20:36:32 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Unauthorized"}


Test 8:
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
Content-Type: application/json; charset=utf-8
Content-Length: 166
ETag: W/"a6-GstQ3HZztPgEn5cOoBbInrQ/nqI"
Date: Mon, 07 Dec 2026 20:52:05 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"email":"test20261207232609@example.com","role":"user","createdAt":"2026-12-07T20:28:04.910Z","updatedAt":"2026-12-07T20:28:04.910Z","id":"6b1716d4e080c1c5e6ce97b3"}

Test 9:
HTTP/1.1 401 Unauthorized
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
WWW-Authenticate: Bearer
Content-Type: application/json; charset=utf-8
Content-Length: 24
ETag: W/"18-XPDV80vbMk4yY1/PADG4jYM4rSI"
Date: Mon, 07 Dec 2026 20:52:55 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Unauthorized"}

Test 10:
HTTP/1.1 401 Unauthorized
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
WWW-Authenticate: Bearer
Content-Type: application/json; charset=utf-8
Content-Length: 24
ETag: W/"18-XPDV80vbMk4yY1/PADG4jYM4rSI"
Date: Mon, 07 Dec 2026 20:53:33 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Unauthorized"}

Test 11:
HTTP/1.1 401 Unauthorized
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
WWW-Authenticate: Bearer
Content-Type: application/json; charset=utf-8
Content-Length: 24
ETag: W/"18-XPDV80vbMk4yY1/PADG4jYM4rSI"
Date: Mon, 07 Dec 2026 20:54:05 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Unauthorized"}


Test 12:
HTTP/1.1 404 Not Found
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
Content-Type: application/json; charset=utf-8
Content-Length: 21
ETag: W/"15-bm7tJgu8FHlq5QU+Y6gDxOGPfRc"
Date: Mon, 07 Dec 2026 20:55:01 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Not found"}

Teat 13:
HTTP/1.1 201 Created
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
Content-Type: application/json; charset=utf-8
Content-Length: 313
ETag: W/"139-Cru8odA8G1QYolfx2X6VojV6VVY"
Date: Mon, 07 Dec 2026 20:55:30 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"title":"Owner Manipulation Test","author":{"name":"George Orwell","id":"6b16e6f76d73d381ed9cb50c"},"owner":"6b1716d4e080c1c5e6ce97b3","year":2026,"genre":"fiction","read":false,"rating":null,"tags":[],"createdAt":"2026-12-07T20:55:30.472Z","updatedAt":"2026-12-07T20:55:30.472Z","id":"6b171d42e080c1c5e6ce97b7"}

Test 14:
HTTP/1.1 403 Forbidden
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
Content-Type: application/json; charset=utf-8
Content-Length: 21
ETag: W/"15-TLNzmZqKxaTuFdX/dVWWPBu44/c"
Date: Mon, 07 Dec 2026 20:56:09 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Forbidden"}


Reasoning Questions:
# 1.
CORS should come before requireAuth because the browser sends an OPTIONS request before sending the actual request.If requireAuth comes first it can reject the OPTIONS request because it does not contain a token.Because of this,the browser would show a CORS error and block the actual request

# 2.
I use bcrypt instead of SHA-256 because bcrypt is slower and makes it harder for attackers to guess passwords.A cost of 14 requires more time than a cost of 10 higher cost improves security but also makes the login process slower

# 3.
If I change the role from user to admin inside the token without changing its signature the server should return 401 because the token is no longer valid.jwt.decode() would still read the changed information without checking the signature.This is why jwt.verify() should be used instead

# 4.
401 is used when someone tries to access /api/me without a valid token because they are not authenticated rather than lacking permission or requesting a missing resource.403 is used when a normal user tries to delete an author because the user is authenticated but does not have permission.404 is used when someone tries to access another user's book because returning 403 would reveal that the book exists and 401 would incorrectly suggest that the user is not authenticated.

# 5.
When someone enters a wrong password or an unknown email,the server should return the same error message and 401 status code.This prevents people from finding registered emails through error messages.However differences in response times could still reveal whether an email exists

# 6.
When I log out,the token is removed from localStorage. However the old token can still work until it expires because the server does not automatically invalidate it.To prevent this the server would need a list of revoked tokens

# 7
My application stores the JWT token in localStorage. This can be dangerous because an XSS attack could allow someone to steal the token. An httpOnly cookie would prevent JavaScript from directly reading the token, but it would introduce the risk of CSRF attacks.

Self-Study Notes:
# 1
I learned that bcrypt only uses the first 72 bytes of a password.In my project I use Buffer.byteLength() to check the password size and reject passwords longer than 72 bytes.

# 2
I learned that attackers can sometimes find out whether an email exists by checking how long a login request takes.Using a dummy password hash for unknown emails can help reduce this time difference.

# 3
Node.js provides the crypto module to generate strong random values using randomBytes().The JWT secret should be stored in the .env file and should never be uploaded to GitHub

# 4
The algorithms option in jwt.verify() allows the server to accept only the selected algorithm, which is HS256 in this project.TokenExpiredError means that the token has expired while JsonWebTokenError means that the token is invalid.

# 5
The WWW-Authenticate: Bearer header tells the client that Bearer authentication is required. It is included in 401 responses when authentication is missing or invalid.
# 6
I learned that I can create a token with a very short expiration time using expiresIn.After the token expires,sending it to a protected endpoint should return 401 Unauthorized.

# 7
A refresh token allows users to receive a new access token without logging in again.Refresh tokens are not implemented in this assignment but they can help improve session management.


Challenges I Faced:
-I had difficulties connecting the server to MongoDB and making sure the database was running correctly.
-I had problems understanding how JWT tokens work and how to use them in protected routes
-Adding user ownership to books was challenging because every user should only access their own books
-I had difficulties testing the API using PowerShell and curl.
-I faced connection errors while testing registration and had to restart the server.
-Understanding the difference between authentication and authorization was challenging at first
-I had to make sure that normal users could not perform administrator actions.
