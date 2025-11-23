# Passport-UBCShib Example App

This application demonstrates how to integrate `passport-ubcshib` with a Node.js Express application, using a local `docker-simple-saml` Identity Provider (IdP) for testing.

## Features

- **Authentication**: SAML 2.0 authentication using `passport-ubcshib`.
- **Persistence**: User profiles stored in MongoDB.
- **Role-Based Access**: Demonstrates different UI views based on user roles (Student, Faculty, Staff).
- **First-Time Login**: Detects new users and shows a welcome message.
- **Environment Configuration**: Fully configurable via `.env` file.

## Prerequisites

- Node.js (v14+)
- MongoDB (running locally or accessible via URI)
- `docker-simple-saml` running on port 8080 (for local IdP)

## Installation

1.  Clone the repository.
2.  Install dependencies:
    ```bash
    npm install
    ```

## Configuration

1.  Copy `.env.example` to `.env`:
    ```bash
    cp .env.example .env
    ```
2.  Update `.env` with your local settings if needed. The defaults are set up to work with a standard local MongoDB and `docker-simple-saml`.

## Running the App

1.  Ensure MongoDB is running.
2.  Start the development server:
    ```bash
    npm run dev
    ```
3.  Visit `http://localhost:5001`.

> **Note**: If you change the port from `5001`, you must also update the `docker-simple-saml` configuration in `config/simplesamlphp/saml20-sp-remote.php` and rebuild the container.

## Project Structure

- `src/config/passport.js`: Passport strategy configuration and user serialization.
- `src/models/User.js`: Mongoose schema for user persistence.
- `src/routes/auth.js`: Authentication routes (`/login`, `/logout`, callbacks).
- `src/routes/index.js`: Main application routes (`/`, `/dashboard`, API).
- `src/app.js`: Main application entry point.
- `public/`: Static frontend files.

## License

MIT
