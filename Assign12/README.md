# WEBD 172 — Lecture 11B Authentication Demo

This application demonstrates the material from Lecture 11B:

- Express POST routes
- A Mongoose User model
- User registration
- Password hashing with bcrypt
- User login
- Password comparison with bcrypt
- Basic success and failure responses

**Tokens are intentionally NOT included.** They belong in Lecture 11C.

## Before You Start

Make sure Node.js and MongoDB are installed and MongoDB is running locally.

## Environment file
 Copy '.env.example' to '.env' and rename the copy.
 You can generate a secret key for the JWT_SECRET variable using Node.js    by running the following command in a Node.js REPL: 
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

Then add your secret: 
```
JWT_SECRET=your_generated_secret_key
```
Do not commit '.env' to GitHub.

## Start MongoDB

This Demo uses:

**Requirements:**

- **Node.js**: v14.0.0 or higher
- **MongoDB**: Running locally on `127.0.0.1:27017`
- **npm**: v6.0.0 or higher (included with Node.js)

**Default Configuration:**

- **Server Port**: 3000
- **MongoDB Host**: 127.0.0.1
- **MongoDB Port**: 27017
- **Database Name**: authDemo

**To verify your environment:**

```bash
node --version
npm --version
```

**To check if MongoDB is running:**

```bash
mongosh
```

If MongoDB is not running, start it with:

```bash
mongod
```

## Install

Open a terminal in this project folder and run:

```bash
npm install
```

## Start

```bash
npm start
```

For development with nodemon:

```bash
npm run dev
```

The server runs at:

```text
http://localhost:3000
```

The MongoDB database is:

```text
authDemo
```

## 1. Register a User

Send a POST request to:

```text
http://localhost:3000/api/register
```

JSON body:
//sample user data for registration

```json
{
  "name": "Test Student",
  "email": "student@example.com",
  "password": "mesa123"
}
```

Expected response:

```json
{
  "message": "User registered successfully"
}
```

After registration, inspect MongoDB. The password should be a bcrypt hash rather than `mesa123`.

## 2. Login Successfully

Send a POST request to:

```text
http://localhost:3000/api/login
```

JSON body:

```json
{
  "email": "student@example.com",
  "password": "mesa123"
}
```

Expected response:

```json
{
  "message": "Login successful"
}
```

## 3. Test a Failed Login

Try the login request again with the wrong password:

```json
{
  "email": "student@example.com",
  "password": "wrongpassword"
}
```

Expected status:

```text
401 Unauthorized
```

Expected response:

```json
{
  "message": "Invalid email or password"
}
```

## Suggested Video Flow

1. Tour `package.json`.
2. Open `models/User.js` and explain the schema/model.
3. Open `server.js` and explain `express.json()`.
4. Show the MongoDB connection.
5. Walk through `/api/register`.
6. Register a test user.
7. Inspect MongoDB and show the hashed password.
8. Walk through `/api/login`.
9. Test a successful login.
10. Test an incorrect password and show the 401 response.
11. End with the question: How does the server recognize this user on the next request?

That final question leads directly into Lecture 11C: tokens and protected routes.
