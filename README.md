# PakClassified

A car classifieds web app built with the MERN stack. Users can post car ads, browse and search listings, and chat with sellers in real time.

## Contents
- [Screenshots](#screenshots)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Demo data](#demo-data)
- [API overview](#api-overview)
- [Security](#security)
- [Known limitations](#known-limitations)
- [Future improvements](#future-improvements)

## Screenshots

### Home
![Home page](screenshots/clean-1-home.png)

### Car listings
![Car listings](screenshots/clean-2-listings.png)

### Buyer to seller chat
![Chat](screenshots/clean-3-chat.png)

### Post an advertisement
![Post ad form](screenshots/clean-4-post-ad.png)

### More pages
![More pages](screenshots/clean-5-more-pages.png)

## Features
- **Accounts:** sign up, log in, edit profile and profile photo, reset password with an email OTP
- **Ads:** post, edit and delete ads with up to 10 photos
- **Browse:** view cars by category and search listings
- **Chat:** buyers message sellers about a specific ad, with an inbox for all conversations
- **Admin-only APIs:** only admins can create categories, statuses, roles and locations

## Tech stack
| Part | Tools |
|---|---|
| Frontend | React (Vite), Redux Toolkit, React Router, React Bootstrap, Axios |
| Backend | Node.js, Express |
| Database | MongoDB with Mongoose |
| Real time | Socket.io |
| Other | JWT, Multer, Nodemailer |

## Project structure
    Pak-Classfied
    ├── client          React frontend
    │   └── src         components, pages and Redux code
    ├── server          Express backend
    │   ├── Controller  request logic
    │   ├── Middleware  login and admin checks
    │   ├── Models      Mongoose models
    │   ├── Router      API routes
    │   ├── uploads     uploaded photos
    │   ├── app.js      entry point
    │   └── socket.js   real-time events
    └── screenshots

## Getting started
You need Node.js 18 or newer and MongoDB.

1. Clone the project

       git clone https://github.com/bilawal-tech/Pak-Classfied.git
       cd Pak-Classfied

2. Create `server/.env`

       PORT=3300
       URL=mongodb://localhost:27017/FYP
       JWT_SECRET=your_long_random_secret
       EMAIL_USER=your_email
       EMAIL_PASS=your_app_password
       PIXABAY_API_KEY=your_key

3. Start the backend

       cd server
       npm install
       node app.js

4. Start the frontend in a second terminal

       cd client
       npm install
       npm run dev

Open the address that Vite prints, usually http://localhost:5173.

## Demo data
Optional. Run inside `server`:

    node seed.js
    node pixabay-photos.js
    node seed-bulk.js

`pixabay-photos.js` and `seed-bulk.js` need internet and `PIXABAY_API_KEY`. `seed-api.js` adds a few more cars from DummyJSON. Demo ads are not real listings.

## API overview
All routes start with `/api/v1`.

| Method | Route | Purpose |
|---|---|---|
| POST | `/auth/register`, `/auth/login` | Create account and log in |
| POST | `/auth/forgot-password`, `/auth/verify-otp`, `/auth/reset-password` | Password reset |
| GET | `/advertisment`, `/advertisment/search`, `/advertisment/:id` | List, search and view ads |
| POST, PUT, DELETE | `/advertisment` | Manage ads (login required) |
| GET | `/category`, `/area`, `/status` | Reference data |
| GET | `/chat/inbox` | Your conversations (login required) |
| GET, POST | `/chat/:adId/:userId` | Read and send messages (login required) |

## Security
- Password reset needs a valid OTP, with a limit of 5 wrong tries
- Admin routes need a logged-in admin
- Secrets are kept in `.env`, which Git ignores

## Known limitations
- The backend address `http://localhost:3300` is written directly in the frontend
- The app is not deployed
- Demo sellers do not reply to chat messages

## Future improvements
- Move the API address to an environment variable and deploy
- Unread message badge
- Automated tests

## Photo credits
Sources of downloaded photos are listed in `server/uploads/photo-credits.txt`.
