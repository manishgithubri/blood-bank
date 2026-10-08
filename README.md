# Blood Donation and Availability Management System Using MongoDB

An academic course project implemented as a production-grade full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application. The platform provides a centralized, real-time coordination grid connecting voluntary blood donors, patients/receivers, medical transfusion facilities, and regional blood repositories.

---

## Table of Contents
1. [Key Features by Role](#key-features-by-role)
2. [Technology Stack](#technology-stack)
3. [System Architecture & Data Flow](#system-architecture--data-flow)
4. [Database Architecture & Collections](#database-architecture--collections)
5. [Blood Compatibility Matching Engine](#blood-compatibility-matching-engine)
6. [API Endpoints Reference](#api-endpoints-reference)
7. [Installation & Setup Guide](#installation--setup-guide)
8. [Demo & Testing Accounts](#demo--testing-accounts)
9. [Future Enhancements](#future-enhancements)

---

## Key Features by Role

### 1. Donor Role
- **Donor Registration & Medical Profile**: Age (18–65), biological gender, ABO/Rh blood group, geolocation, and address.
- **Availability Control**: Instant toggle switch between "Ready & Available" and "Resting / Unavailable" with mandatory rest period guidelines.
- **Urgent Requisitions Dispatch**: Browse open hospital and emergency requests compatible with their blood type.
- **One-Click Request Acceptance**: Schedule appointments directly linking patient requisitions to hospital records.
- **Donation History**: Track completed vs. scheduled units and lifetime donation metrics.

### 2. Receiver / Patient Role
- **Direct Blood Search**: Real-time multi-factor filtering by blood group, urgency, and hospital location.
- **Automated Compatibility Recommendation**: Identifies all medically compatible donor groups based on ABO and Rh antigen rules.
- **Requisition Submission**: Detailed requisitions capturing patient contact, units needed (1–10), urgency levels (*Normal*, *Urgent*, *Emergency*), required date, and clinical diagnosis.
- **Requisition Management**: Live status tracking (*Pending*, *Approved*, *Fulfilled*, *Cancelled*) and cancellation control.

### 3. Administrator Console
- **Analytical Dashboard**: Multi-stage MongoDB aggregation pipelines computing:
  - Real-time inventory unit totals across all facilities.
  - Blood group inventory distributions (visualized via Recharts).
  - Monthly completed donation trajectories.
  - Emergency vs. pending requisition proportions.
- **Donor Medical Authentication**: Verify or unverify voluntary donors following health screenings.
- **Inventory Control**: Real-time replenishment, quick adjust controls (+/- units), and low-stock indicators.
- **Hospital Directory Management**: Add, modify, or verify affiliated healthcare centers.
- **System Audit Trail**: Complete immutable event stream logging all data mutations, user activities, and inventory changes.

---

## Technology Stack

| Layer | Technologies Used |
| :--- | :--- |
| **Frontend UI** | React 19, Vite, Tailwind CSS v4, Lucide React (Icons), Recharts (Analytics Data Visualizations) |
| **Client Routing & HTTP** | React Router v7, Axios with Request/Response Interceptors |
| **Backend API** | Node.js (v24), Express.js RESTful API, CORS, dotenv |
| **Database** | MongoDB (v8.0) with Mongoose ODM |
| **Authentication & Security** | JSON Web Tokens (JWT), Bcrypt.js password hashing, Role-based route guards |

---

## System Architecture & Data Flow

```
+-------------------------------------------------------------------------+
|                              REACT FRONTEND                             |
|  (Vite + Tailwind CSS + Recharts + React Router + Axios Interceptors)   |
+-------------------------------------------------------------------------+
                                    |
                            HTTP / REST API (JWT)
                                    v
+-------------------------------------------------------------------------+
|                           EXPRESS.JS BACKEND                            |
|                                                                         |
|  [Auth Middleware]   -->  Role Authorization ('admin', 'donor', etc.)   |
|  [Controllers]       -->  Auth, Donors, Requests, Blood, Inventory,     |
|                           Donations, Hospitals, Admin Analytics         |
|  [Utils]             -->  ABO/Rh Compatibility Engine & Audit Logger    |
+-------------------------------------------------------------------------+
                                    |
                           Mongoose ODM Driver
                                    v
+-------------------------------------------------------------------------+
|                             MONGODB DATABASE                            |
|                                                                         |
|  Collections: Users, Donors, BloodRequests, Donations, Hospitals,       |
|               Inventory, AuditLogs                                      |
|  Indexes:     bloodGroup, location, available, status, text indexes     |
|  Aggregations: Group sums, Monthly trajectories, Status counts          |
+-------------------------------------------------------------------------+
```

---

## Database Architecture & Collections

### 1. `Users`
- `name` (String, required)
- `email` (String, required, unique, lowercase)
- `password` (String, bcrypt hash, hidden by default)
- `phone` (String, required)
- `role` (Enum: `'donor'`, `'receiver'`, `'admin'`)
- `createdAt`, `updatedAt` (Timestamps)

### 2. `Donors`
- `userId` (ObjectId, ref `'User'`, required, unique)
- `bloodGroup` (Enum: `['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']`)
- `age` (Number, 18–65)
- `gender` (Enum: `['Male', 'Female', 'Other']`)
- `location` (String, indexed)
- `address` (String)
- `lastDonationDate` (Date)
- `available` (Boolean, indexed)
- `verified` (Boolean, indexed)
- `totalDonations` (Number, default 0)
- `createdAt`, `updatedAt` (Timestamps)

### 3. `BloodRequests`
- `requesterId` (ObjectId, ref `'User'`, required)
- `bloodGroup` (Enum: 8 blood groups, indexed)
- `unitsRequired` (Number, min 1)
- `hospitalName` (String, required)
- `location` (String, indexed)
- `urgency` (Enum: `['Normal', 'Urgent', 'Emergency']`, indexed)
- `requiredDate` (Date, required)
- `contactNumber` (String, required)
- `reason` (String, required)
- `status` (Enum: `['Pending', 'Approved', 'Fulfilled', 'Cancelled', 'Rejected']`, indexed)
- `createdAt`, `updatedAt` (Timestamps)

### 4. `Donations`
- `donorId` (ObjectId, ref `'Donor'`, required)
- `requestId` (ObjectId, ref `'BloodRequest'`, optional)
- `bloodGroup` (Enum: 8 blood groups)
- `units` (Number, default 1)
- `donationDate` (Date, indexed)
- `hospitalName` (String, required)
- `status` (Enum: `['Scheduled', 'Completed', 'Cancelled']`)
- `createdAt`, `updatedAt` (Timestamps)

### 5. `Hospitals`
- `name` (String, text indexed)
- `location` (String, text indexed)
- `address` (String)
- `phone` (String)
- `email` (String)
- `verified` (Boolean, default true)
- `createdAt`, `updatedAt` (Timestamps)

### 6. `Inventory`
- `bloodGroup` (Enum: 8 blood groups)
- `availableUnits` (Number, min 0)
- `location` (String)
- `lastUpdated` (Date)
- *Compound unique index*: `{ bloodGroup: 1, location: 1 }`

### 7. `AuditLog` (History)
- `userId` (ObjectId, ref `'User'`, nullable for system events)
- `action` (String, required)
- `entityType` (Enum: `'User'`, `'Donor'`, `'BloodRequest'`, `'Donation'`, `'Hospital'`, `'Inventory'`, `'System'`)
- `entityId` (ObjectId)
- `description` (String, required)
- `createdAt` (Timestamp, descending index)

---

## Blood Compatibility Matching Engine

The matching engine enforces standard Red Blood Cell (RBC) antigen and Rh factor rules:

| Recipient Blood Group | Compatible Donor Blood Groups (Can Receive From) | Classification |
| :---: | :--- | :--- |
| **O-** | `O-` | Universal Donor Type |
| **O+** | `O-`, `O+` | High Demand Positive |
| **A-** | `A-`, `O-` | Rare Rh Negative |
| **A+** | `A+`, `A-`, `O+`, `O-` | Common Surgical Type |
| **B-** | `B-`, `O-` | Rare Rh Negative |
| **B+** | `B+`, `B-`, `O+`, `O-` | High Demand Type |
| **AB-** | `AB-`, `A-`, `B-`, `O-` | Rare Variant |
| **AB+** | **All 8 Groups** (`O-`, `O+`, `A-`, `A+`, `B-`, `B+`, `AB-`, `AB+`) | Universal RBC Recipient |

> **Clinical Notice**: Compatibility results are computational recommendations for triage assistance. Actual clinical transfusions must always undergo laboratory cross-matching verification.

---

## API Endpoints Reference

### Authentication (`/api/auth`)
- `POST /api/auth/register` - Create user and optional donor profile.
- `POST /api/auth/login` - Authenticate credentials and generate JWT token.
- `GET /api/auth/me` - Fetch authenticated user profile (Protected).

### Donors (`/api/donors`)
- `POST /api/donors` - Register/link donor profile (Protected).
- `GET /api/donors` - Query donors with query filters (`bloodGroup`, `location`, `available`, `verified`, `search`).
- `GET /api/donors/:id` - Fetch single donor details.
- `PUT /api/donors/:id` - Update donor profile (Owner or Admin).
- `DELETE /api/donors/:id` - Delete donor profile (Owner or Admin).
- `PATCH /api/donors/:id/availability` - Toggle donor active status (Owner or Admin).

### Blood Requests (`/api/requests`)
- `POST /api/requests` - Submit a patient blood requisition (Protected).
- `GET /api/requests` - Query requests with filters (`bloodGroup`, `location`, `urgency`, `status`, `myRequests`).
- `GET /api/requests/:id` - Get request by ID.
- `PUT /api/requests/:id` - Update request details (Owner or Admin).
- `DELETE /api/requests/:id` - Delete request (Owner or Admin).
- `PATCH /api/requests/:id/status` - Transition status (`Pending`, `Approved`, `Fulfilled`, `Cancelled`, `Rejected`).

### Blood Availability & Search (`/api/blood`)
- `GET /api/blood/availability` - Aggregate inventory units and donor statistics grouped by blood group.
- `GET /api/blood/search` - Multi-criteria search matching compatible inventory, voluntary donors, and hospitals.

### Inventory (`/api/inventory`)
- `GET /api/inventory` - Get all inventory records.
- `POST /api/inventory` - Add new blood stock record (Admin only).
- `PUT /api/inventory/:id` - Full inventory record update (Admin only).
- `PATCH /api/inventory/:id/update` - Adjust stock units (+/- change) (Admin only).

### Donations (`/api/donations`)
- `POST /api/donations` - Record a blood donation (Protected).
- `GET /api/donations` - List donation history (Public or filtered by `myDonations`).
- `GET /api/donations/:id` - Get donation by ID.
- `PATCH /api/donations/:id/status` - Transition donation status (`Scheduled`, `Completed`, `Cancelled`).

### Hospitals (`/api/hospitals`)
- `GET /api/hospitals` - List verified healthcare centers.
- `GET /api/hospitals/:id` - Get hospital details.
- `POST /api/hospitals` - Register a hospital center (Admin only).
- `PUT /api/hospitals/:id` - Update hospital center (Admin only).
- `DELETE /api/hospitals/:id` - Remove hospital center (Admin only).

### Admin Analytics & Audit (`/api/admin`)
- `GET /api/admin/dashboard` - High-level metrics, inventory aggregation, recent requests & audit feed.
- `GET /api/admin/statistics` - MongoDB aggregation pipelines for monthly trends and group distributions.
- `GET /api/admin/users` - User directory with role filtering and search.
- `GET /api/admin/history` - Chronological audit log trail.

---

## Installation & Setup Guide

### Prerequisites
- **Node.js** (v18 or higher)
- **MongoDB** (v6.0 or higher running locally on port 27017 or a MongoDB Atlas URI)

### 1. Clone & Configure Backend
```bash
cd backend
npm install
```

Create or verify `backend/.env`:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/blood_donation_db
JWT_SECRET=super_secret_blood_donation_jwt_token_2026_secure
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Seed the database with sample data:
```bash
npm run seed
```

Start backend server:
```bash
npm start
```
The backend will run on `http://localhost:5000`.

### 2. Configure & Launch Frontend
Open a second terminal window:
```bash
cd frontend
npm install
npm run dev
```
The frontend will run on `http://localhost:5173`.

---

## Demo & Testing Accounts

The database seed script includes pre-configured accounts for testing:

| Role | Email | Password | Details |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@bloodbank.org` | `adminpassword123` | Full control, analytics, donor verification, inventory edit |
| **Donor (O-)** | `marcus.donor@example.com` | `donorpassword123` | Universal donor, 6 donations, available |
| **Donor (A+)** | `priya.donor@example.com` | `donorpassword123` | Verified donor, 3 donations, available |
| **Receiver / Patient** | `michael.receiver@example.com` | `receiverpassword123` | Active requisitions, request submission |

> **Tip for Evaluators**: The Login page features **1-Click Quick Demo Login** buttons for Administrator, Donor, and Receiver roles.

---

## Future Enhancements
1. **Automated SMS & WhatsApp Alerts**: Integration with Twilio/WhatsApp API to notify donors instantly when an *Emergency* request is submitted within 10km.
2. **Geographical Distance Matrix**: Integration with Mapbox or Google Maps API for precise driving distances and route calculations between donors and hospitals.
3. **QR Code Blood Bag Tracking**: Unique serialized QR code labels printed upon donation and scanned at hospital transfusions to prevent inventory expiration.
4. **Blood Component Separation**: Granular tracking for Whole Blood, Packed Red Blood Cells (PRBC), Platelets, Fresh Frozen Plasma (FFP), and Cryoprecipitate.
