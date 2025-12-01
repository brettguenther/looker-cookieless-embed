# Minimal Cookieless Embed SDK Demo

This project demonstrates a minimal implementation of Looker's Cookieless Embed SDK using a Node.js backend and a React frontend.

## Project Structure

- `client/`: React frontend (Vite)
- `server/`: Node.js Express backend

## Setup

### Prerequisites

- Node.js installed
- A Looker instance with Cookieless Embed enabled

### Installation

1.  **Server Setup:**
    ```bash
    cd server
    npm install
    cp .env.example .env # (Create .env if not exists and populate with Looker credentials)
    npm start
    ```

2.  **Client Setup:**
    ```bash
    cd client
    npm install
    cp .env.example .env # (Create .env if not exists and populate with frontend config)
    npm run dev
    ```

## Usage

1.  Start the server (runs on port 3001).
2.  Start the client (runs on port 5173).
3.  Open `http://localhost:5173` in your browser.
