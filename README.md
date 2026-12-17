# SportSphere Hub

A full-stack web platform for booking sports courts and halls, scheduling training sessions with coaches, buying sports equipment and finding teammates. Built with the MEAN stack (MongoDB, Express, Angular, Node.js) in TypeScript.

Built as the course project for *Internet Application Programming* (SI4PIA) at the School of Electrical Engineering, University of Belgrade, 2025/26.

## Features

The platform has three roles, plus a public view for visitors who aren't signed in.

### Visitors
- Home page with the number of active facilities, the top 3 facilities by likes and current promotions
- Facility search by name, city, sport and court type (indoor or outdoor), with sortable results
- Facility details: address, courts and halls, hourly prices, photo gallery, likes and dislikes

### Athletes
- **Bookings:** search for free slots and book a court through a form or an interactive weekly calendar. When several courts match, you can switch between their calendars. A booking can be cancelled up to 12 hours before it starts.
- **Teammate finder:** post an ad for missing players, send join requests, approve or reject them, and close the ad.
- **Training:** browse coaches by facility and sport, book sessions and rate coaches.
- **Equipment shop:** catalog by sport, a cart, and orders that can be cancelled while they are active.
- **Ratings:** like, dislike and comment on facilities. The number of reactions is limited to the number of confirmed bookings at that facility.
- **Statistics:** bookings per sport, monthly activity trend and equipment spending (Chart.js).
- **Profile:** edit personal data, favorite sports and profile picture, and see booking, training and order history.

### Facility staff
- Manage facilities, courts, prices and promotions. New facilities wait for admin approval.
- Confirm attendance and move bookings by dragging them on a calendar (Angular CDK drag and drop).
- Manage equipment stock and customer orders.
- Occupancy and sales reports, exportable to PDF (jsPDF).
- Facility location on an interactive map (Leaflet).

### Administrator
- Signs in through a separate, hidden route.
- Approves or rejects registration requests and new facilities.
- Manages users, coaches and sports.

### Accounts and security
- Registration needs admin approval. Usernames and emails are unique, and staff registrations check the company ID (8 digits) and tax ID (9 digits). A facility can have at most two staff accounts.
- Passwords are validated by a regex and stored hashed with bcrypt.
- Forgotten password flow with a one-time reset link that expires after 30 minutes.
- Profile pictures are uploaded as files (Multer) or generated as avatars in the browser (DiceBear).

## Tech stack

| Layer | Technologies |
|---|---|
| Frontend | Angular 20, TypeScript, Bootstrap 5, Angular CDK, Chart.js, Leaflet, jsPDF, DiceBear |
| Backend | Node.js, Express 5, TypeScript, Mongoose, Multer, bcryptjs |
| Database | MongoDB |

## Project structure

```
sportsphere/
├── backend/            Express REST API (TypeScript)
│   ├── src/
│   │   ├── controllers/    request handlers and business rules
│   │   ├── models/         Mongoose schemas
│   │   ├── routers/        route definitions
│   │   └── server.ts       app entry point (port 4000)
│   └── uploads/            uploaded and generated images
├── frontend/           Angular application (port 4200)
│   └── src/app/
│       ├── *-component/    pages for each role
│       ├── models/         TypeScript interfaces
│       └── services/       HTTP services for the API
└── sportsphere2026/    MongoDB seed data (JSON)
```

## Getting started

### Prerequisites
- Node.js 20 or newer
- MongoDB running locally on `mongodb://127.0.0.1:27017`
- Angular CLI (`npm install -g @angular/cli`)

### 1. Load the seed data

The backend connects to the `test` database. Import each seed file into its collection:

```bash
cd sportsphere2026
for c in korisnici objekti oglasi oprema porudzbine sportovi treneri; do
  mongoimport --db test --collection "$c" --file "$c.json" --jsonArray
done
```

### 2. Start the backend

```bash
cd backend
npm install
npm run build
npm start
```

The API runs at `http://localhost:4000`.

### 3. Start the frontend

```bash
cd frontend
npm install
ng serve
```

Open `http://localhost:4200` in your browser. The admin sign-in page is at `/admin`.

## API overview

The API is grouped by resource:

| Prefix | Covers |
|---|---|
| `/users` | Sign-in, registration, profile, password reset, user administration |
| `/objekti` | Facilities, courts, search, bookings, reactions, comments, promotions, reports and statistics |
| `/treneri` | Coaches, training sessions, coach ratings |
| `/oprema` | Equipment catalog, orders, sales |
| `/oglasi` | Teammate ads and join requests |
| `/sportovi` | Sports list |
