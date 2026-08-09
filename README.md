# WanderLust

A full-stack Airbnb-style property listing web app built with Node.js, Express, and MongoDB. Users can browse, create, review, and book stays with photo uploads, map integration, and Google OAuth login.

## Features

- User authentication (local signup/login + Google OAuth) via Passport.js
- Create, edit, and delete property listings with image uploads (Cloudinary)
- Interactive location maps (Mapbox)
- Leave and manage reviews on listings
- Session-backed auth with MongoDB-stored sessions (connect-mongo)
- Flash messages for user feedback

## Tech Stack

- **Backend:** Node.js, Express 5
- **Database:** MongoDB with Mongoose
- **Templating:** EJS + ejs-mate
- **Auth:** Passport (Local + Google OAuth 2.0)
- **Storage:** Cloudinary (images), Mapbox (maps)
- **Validation:** Joi

## Getting Started

### Prerequisites

- Node.js (v22.15.0)
- A MongoDB Atlas cluster (or local MongoDB instance)
- Cloudinary account
- Mapbox account
- Google OAuth credentials

### Installation

```bash
git clone https://github.com/Manish367/WanderLust.git
cd WanderLust
npm install
```

### Environment Variables

Create a `.env` file in the project root with:

```
ATLASDB_URL=your_mongodb_connection_string
SECRET=your_session_secret
CLOUD_NAME=your_cloudinary_cloud_name
CLOUD_API_KEY=your_cloudinary_api_key
CLOUD_API_SECRET=your_cloudinary_api_secret
MAP_TOKEN=your_mapbox_token
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

### Run

```bash
node app.js
```

The app runs on [http://localhost:8080](http://localhost:8080) by default.

## License

See [LICENSE](LICENSE).
