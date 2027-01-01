# PakClassified

A car classifieds web app for posting, browsing and searching car ads, with buyer to seller chat.

## Features
- Sign up, log in and reset password with an email OTP
- Post, edit and delete ads with photos
- Browse by category and search
- Real-time buyer to seller chat (Socket.io)
- Profile and settings pages

## Tech stack
React (Vite), Redux Toolkit, React Bootstrap, Node.js, Express, MongoDB (Mongoose), Socket.io, JWT, Multer, Nodemailer

## Run locally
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

## Demo data (optional)
Run inside `server`:

    node seed.js
    node pixabay-photos.js
    node seed-bulk.js

`pixabay-photos.js` and `seed-bulk.js` download photos, so they need internet and `PIXABAY_API_KEY`. Demo ads are not real listings.

## Photo credits
Sources of downloaded photos are listed in `server/uploads/photo-credits.txt`.

## Screenshots

![Home page](screenshots/clean-1-home.png)
![Car listings](screenshots/clean-2-listings.png)
![Chat](screenshots/clean-3-chat.png)
![Post ad form](screenshots/clean-4-post-ad.png)
![More pages](screenshots/clean-5-more-pages.png)