# CloudOps Incident & Deployment Management Platform

A full-stack MERN application for tracking service incidents and managing deployment records through a dashboard and REST API.

> **Project Status:** Functional MVP. This application records and manages incidents and deployments. It does not connect to live cloud infrastructure, monitor production systems, or execute real CI/CD deployments.

## Features

### Authentication and Access
- User registration and login with email and password
- Password hashing using bcrypt
- JWT-based authentication for protected API routes
- Frontend login/register flow and logout
- Axios request interceptor attaches the stored JWT to API requests

### Activity Logging
- Record successful incident create, update, and delete actions
- View recent activity through the protected Activity Logs API
- Activity records include action/resource details and timestamps


### Incident Management
- Create, view, update, and delete incidents
- Track incident title, service, severity, status, description, and assignee
- Search incidents by title, service, or ID
- Filter incidents by severity and status
- Dashboard counts for total, active, critical, and resolved incidents
- Validate required fields and handle invalid incident IDs

### Deployment Management
- Create, view, update, and delete deployment records
- Track service, version, environment, status, deployer, and description
- Search deployment records and filter by environment and status
- View deployment summary statistics
- Persist deployment status changes in MongoDB

### Technical Features
- React dashboard with a responsive, dark-themed UI
- Express REST API
- MongoDB Atlas persistence using Mongoose
- CORS and JSON request handling
- API success and error response handling
- Postman-based API checks
- Request field allowlisting for incident creation and updates
- Request body validation and empty PATCH rejection

## Tech Stack

| Technology | Purpose |
|---|---|
| React | Frontend UI |
| Vite | Frontend development server and build tool |
| Axios | HTTP requests from frontend |
| CSS | Responsive dashboard styling |
| Node.js | Backend runtime |
| Express.js | REST API |
| MongoDB Atlas | Cloud database |
| Mongoose | MongoDB schema and data validation |
| bcryptjs | Password hashing |\n| jsonwebtoken | JWT authentication |\n| Postman | API testing |
| Git & GitHub | Version control and repository hosting |

## Architecture

```text
React + Vite frontend
        |
        | HTTP requests (Axios)
        v
Node.js + Express REST API
        |
        | Mongoose
        v
MongoDB Atlas
```

The frontend communicates with the backend using JSON over HTTP. The backend validates requests, performs database operations, and returns structured responses.

## Project Structure

```text
CloudOps/
├── client/                     # React + Vite frontend
│   ├── src/
│   │   ├── App.jsx             # Auth screens, dashboard and UI workflows\n│   │   ├── api.js               # Axios client with JWT interceptor
│   │   ├── App.css             # Dashboard styling
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── server/                     # Express backend
│   ├── models/
│   │   ├── Incident.js
│   │   └── Deployment.js
│   ├── routes/
│   │   ├── incidentRoutes.js
│   │   └── deploymentRoutes.js
│   ├── server.js
│   ├── package.json
│   └── .env                    # Local environment file (not committed)
├── postman/                    # Postman workspace/export files
├── Screenshots/                 # Application screenshots
├── .gitignore
└── README.md
```

## Requirements

- Node.js and npm
- Git
- MongoDB Atlas account or a local MongoDB instance
- Postman (optional, for API testing)

## Setup and Run Locally

### 1. Clone the Repository

```bash
git clone https://github.com/AtharvaPawar-18/CloudOps-Incident-Deployment-Platform.git
cd CloudOps-Incident-Deployment-Platform
```

### 2. Configure the Backend

```bash
cd server
npm install
```

Create a `server/.env` file with your own MongoDB connection string:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-host>/<database-name>?retryWrites=true&w=majority
```

Replace the placeholders with your own database credentials and cluster details.

**Never commit `.env` or share database credentials publicly.**

Start the backend:

```bash
npm run dev
```

The API runs at `http://localhost:5000` when configured with the default port.

### 3. Configure the Frontend

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

Vite normally serves the frontend at:

`http://localhost:5173`

Keep both terminals running while using the application.

## API Endpoints

Base URLs:

- Incidents: `http://localhost:5000/api/incidents`
- Deployments: `http://localhost:5000/api/deployments`

### Incident API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/incidents` | List incidents |
| GET | `/api/incidents/:id` | Get one incident |
| POST | `/api/incidents` | Create incident |
| PATCH | `/api/incidents/:id` | Update incident fields/status |
| DELETE | `/api/incidents/:id` | Delete incident |

### Deployment API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/deployments` | List deployments |
| GET | `/api/deployments/:id` | Get one deployment |
| POST | `/api/deployments` | Create deployment |
| PATCH | `/api/deployments/:id` | Update deployment fields/status |
| DELETE | `/api/deployments/:id` | Delete deployment |

### Incident Fields

| Field | Description |
|---|---|
| `title` | Required, 3–100 characters |
| `service` | Required service name |
| `severity` | `Critical`, `High`, `Medium`, or `Low` |
| `status` | `Open`, `Investigating`, `Monitoring`, or `Resolved` |
| `description` | Optional incident details |
| `assignedTo` | Assignee; defaults to `Unassigned` |

### Deployment Fields

| Field | Description |
|---|---|
| `service` | Service name |
| `version` | Deployment version |
| `environment` | `Development`, `Staging`, or `Production` |
| `status` | `Pending`, `In Progress`, `Successful`, or `Failed` |
| `deployedBy` | Deployer; defaults to `Admin` |
| `description` | Optional deployment notes |

## Testing Performed

Manual frontend and API checks were performed during development.

### Frontend Checks
- Incident form blocks submission when the required title is empty
- Incident creation appears in the dashboard and updates summary counts
- Incident search and status update work
- Incident data and updated status persist after browser refresh
- Incident deletion removes the record from the UI/database
- Deployment search, environment/status filters, and Clear Filters work
- Deployment status update persists after browser refresh\n- Authenticated dashboard access and logout flow checked in the frontend\n- Activity Logs view checked in the frontend

### API Checks
- Incident creation returns `201 Created`
- Empty PATCH request returns `400 Bad Request`
- Valid incident status update returns `200 OK`
- Updated incident can be retrieved using GET
- Updated status and assignee persist in MongoDB
- Invalid incident ID returns `400 Bad Request`
- Invalid deployment ID returns `400 Bad Request`
- Deployment creation returns `201 Created`
- Invalid deployment data returns `400 Bad Request`
- Deployment GET retrieval returns `200 OK`
- Retrieved deployment fields match persisted data

These are manual checks performed using the UI and Postman, not an automated test suite.

## Screenshots

### Dashboard Overview
![CloudOps Dashboard](Screenshots/Dashboard.png)

### Incident Management
![Incident Management](Screenshots/Incident.png)

### Create Incident
![Create Incident Modal](Screenshots/create-incident.webp)

### Incidents with Multiple Records
![Incidents List](Screenshots/incidents-populated.webp)

### Deployment Management
![Deployment Management](Screenshots/deployments.webp)

### Create Deployment
![Create Deployment Modal](Screenshots/create-deployment.webp)

### Deployment Created Successfully
![Deployments Populated](Screenshots/deployments-populated.webp)

### Deployment Status Management
![Deployment Status Management](Screenshots/deployment-status-management.webp)

### Incident Search and Filters
![Incident Filters](Screenshots/incident-filters.webp)

### Deployment Search and Filters
![Deployment Filters](Screenshots/deployment-filters.webp)

## AI-Assisted Development (Code0)

The project assessment requires documenting genuine Code0 usage and independently verifying the results. The following tasks were performed during development and review.

| Task | What I asked Code0 to help with | What I checked independently | Outcome |
|---|---|---|---|
| 1 | Review Incident CRUD routes and Mongoose schema for input validation, security, and error handling | Tested incident creation (201), empty PATCH rejection (400), valid status update (200), and GET retrieval in Postman. Confirmed updated status and assignee persisted in MongoDB. | Added an allowlist for incident fields, request body validation, empty PATCH rejection, and improved error handling for invalid IDs, validation errors, and unexpected server failures. |
| 2 | Review Deployment CRUD routes and Mongoose schema for security risks, input validation, and error handling | Tested valid deployment creation (201), invalid data (400), invalid MongoDB ID (400), and GET retrieval (200). Verified returned fields matched persisted MongoDB data. | Code0 identified missing authentication/authorization, missing text field length limits, request body allowlisting opportunities, and inconsistent error responses. This was a review task; no files were changed. |
| 3 | Review React frontend API integration, loading/error states, duplicate submissions, connection status, and form validation in `client/src/App.jsx` | Production build passed. Code inspection confirmed existing required-field validation, create success notifications, API response insertion, and initial fetch persistence. Lint reported `react-hooks/set-state-in-effect` at `App.jsx:77` and backup file `AppBackup.jsx:72`. Browser-level tests for offline/restart, duplicate submissions, and form behavior could not be performed due to missing UI automation tooling. | Code0 identified incomplete deployment loading/error states, missing retry behavior, duplicate submission risk, modal errors obscured by the overlay, static API connection status, and insufficient whitespace/length validation. This was a review task; no files were changed. |

Code0 findings were reviewed alongside independent manual testing and code inspection. Review recommendations are not represented as implemented fixes unless specifically verified.

## Known Limitations

- Deployment records are tracked in the application; the app does not deploy software to cloud environments.
- Incident records are entered and managed in the app; it does not ingest live alerts from infrastructure or monitoring services.
- Authentication and role-based access control are not currently implemented.
- Deployment API routes are not protected by authentication or authorization and should not be exposed to untrusted users.
- Testing is currently manual through the UI and Postman; an automated unit/integration test suite is not included.
- Some frontend loading, error recovery, and duplicate-submission handling improvements remain identified review recommendations.

## Future Improvements

- Role-based permissions and per-user resource isolation
- Automated unit and integration tests
- Improved frontend loading and API error recovery
- Duplicate-submission prevention
- Deployment schema length limits and request allowlisting
- Live monitoring and alert integrations
- CI/CD integration for deployment automation
- Expand activity/audit history to cover deployment operations and additional events

## Author

**Atharva Pawar**

GitHub: [AtharvaPawar-18](https://github.com/AtharvaPawar-18)

## Repository

[CloudOps Incident & Deployment Management Platform](https://github.com/AtharvaPawar-18/CloudOps-Incident-Deployment-Platform)
