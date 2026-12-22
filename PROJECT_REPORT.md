# Accident Manager
## University Project Report

| Document information | |
|---|---|
| University | **[University Name]** |
| Faculty / Department | **[Faculty or Department]** |
| Course | **[Course Name and Code]** |
| Instructor | **[Instructor Name]** |
| Student / Team | **[Student Names and IDs]** |
| Submission Date | **[DD Month YYYY]** |
| Project Repository | https://github.com/SelimFree/accident-manager |

---

## Abstract

Accident Manager is a full-stack web application for reporting, viewing, filtering, moderating, and analyzing urban incidents. The system combines a React and TypeScript client with a FastAPI backend and a PostgreSQL database extended by PostGIS. Incidents can be selected by geographic location and stored as geographic points, allowing the application to perform spatial queries for map bounds and nearby reports.

The project supports public map-based incident viewing, authenticated incident reporting and editing, administrator moderation, comments, and administrator analytics. A role-based interface distinguishes ordinary users from administrators, while backend authorization checks protect operations independently of the interface. The application can optionally use Gemini to generate an automatic safety comment when an incident is reported, with fallback advice if an API key is unavailable or generation fails.

This report describes the motivation for the project, system requirements, architecture, database and application design, implementation, deployment, and evaluation. It also identifies limitations discovered during development and proposes directions for future work.

**Keywords:** incident management, smart city, React, FastAPI, PostgreSQL, PostGIS, geographic information systems, role-based access control

---

# 1. Introduction

## 1.1 Background

Cities maintain large numbers of roads, public facilities, and transport systems. Problems such as potholes, traffic-light failures, road closures, and road accidents can affect traffic safety and public convenience. Information about these problems is frequently fragmented among callers, administrative offices, social media channels, and field workers. A centralized platform can improve awareness and provide a structured process for receiving, reviewing, and resolving reports.

Accident Manager addresses this need as a geospatial incident management system. Instead of representing incidents only as text records, the project stores a latitude and longitude for each incident and presents records on an interactive map. This geographic representation allows users to understand where incidents exist and helps administrators focus on a particular area.

## 1.2 Problem Statement

The project is designed to answer the following problem: how can a city information system collect incident reports, prevent the public map from displaying unapproved or deleted records, support administrator review, and present useful spatial and administrative information from the same database?

The system must also prevent unauthorized users from changing records, editing resolved incidents, or performing administrator actions. At the same time, it should remain usable: users need a clear map, filters, reporting form, account workflow, comments, and analytics.

## 1.3 Project Objectives

The main objectives are:

- to provide an interactive map of visible, approved incidents;
- to allow authenticated users to report incidents at selected geographic coordinates;
- to support incident categories and severity levels;
- to maintain a four-state moderation lifecycle: pending, approved, rejected, and resolved;
- to prevent an incident's status and ownership rules from being bypassed through API calls;
- to allow administrators to moderate reports and view analytics;
- to provide comments on incidents;
- to use spatial database operations for map bounds and nearby-incident queries;
- to deploy the database, backend, and frontend through Docker;
- to include optional AI-generated safety guidance with a deterministic fallback.

## 1.4 Scope

The implemented scope includes user registration and login, incident reporting and updates, public incident retrieval, administrative moderation, comments, filters, map markers, an optional heatmap, and viewport analytics.

The project does not claim to provide a complete national or municipal emergency system. Features such as a notification service, complete audit trail, mobile application, production identity provider, dispatch integration, multilingual interface, or formally tested dispatch optimization are outside the current implementation.

---

# 2. Requirements Analysis

## 2.1 Functional Requirements

| Requirement | Description |
|---|---|
| FR-1 | A public visitor can open the application and view approved, non-deleted, currently active incidents on a map. |
| FR-2 | An authenticated user can register and log in. |
| FR-3 | An authenticated user can select a map location and submit an incident report. |
| FR-4 | A reporter can edit or delete a report while it is pending, subject to backend ownership rules. |
| FR-5 | Administrators can list reports by status and change a report's status. |
| FR-6 | Status changes must follow allowed moderation transitions. |
| FR-7 | Users can list and create comments on accessible incidents. |
| FR-8 | Users can edit or delete their own comments. |
| FR-9 | Public incident retrieval can be constrained by map bounds or proximity radius. |
| FR-10 | Administrators can view viewport-based incident analytics. |
| FR-11 | The frontend can provide marker and heatmap views for administrative users. |
| FR-12 | The system may add automatic safety guidance to a new report. |

## 2.2 Non-Functional Requirements

- **Usability:** the interface should present map controls and incident actions clearly.
- **Security:** passwords must not be stored as plaintext, and protected API operations must verify JWT identity and role.
- **Consistency:** Pydantic schemas should validate request and response fields.
- **Performance:** spatial indexes and server-side geographic filtering should avoid unnecessary loading.
- **Maintainability:** feature modules should separate routing, schemas, services, and database models.
- **Availability:** health checks should reveal database and service readiness.
- **Portability:** Docker Compose should provide the local database and application services.
- **Privacy:** report data should be stored separately from authentication data and only approved records should be visible publicly.

## 2.3 Actors

**Public visitor:** opens the map and reviews publicly visible approved incidents.

**Registered user:** logs in, reports incidents, manages eligible reports, and participates in comments.

**Administrator:** reviews pending reports, changes incident status, removes reports when permitted, and uses administrator analytics.

**AI safety responder:** an optional system account that adds general safety guidance as a comment; it is not an authenticated human actor.

---

# 3. System Architecture

## 3.1 Architectural Overview

The project follows a three-tier architecture:

```text
Browser / React Client
        |
        | HTTP + JSON / JWT
        v
FastAPI Backend
        |
        | Async SQLAlchemy
        v
PostgreSQL + PostGIS
```

Docker Compose is configured to run a PostGIS database, backend container, and frontend/Nginx container. The frontend communicates with the backend through Axios, while the backend uses asynchronous SQLAlchemy sessions and GeoAlchemy2 for geographic values.

## 3.2 Frontend Structure

The frontend is implemented with React 19 and TypeScript using Vite. It uses:

- React Router for page navigation;
- TanStack Query for server state and request caching;
- Axios for API communication;
- Zustand for authentication and map state;
- React Leaflet and OpenStreetMap tiles for the map;
- Recharts for analytics visualizations;
- Tailwind CSS and shadcn-style UI components for layout and controls.

The source is organized by application-level setup, pages, feature modules, API queries, stores, shared components, hooks, and types. This organization separates map behavior, analytics, incident-table behavior, authentication, and reusable interface elements.

## 3.3 Backend Structure

The backend uses FastAPI with feature-oriented modules for users, authentication, accidents, comments, and administration. Each feature generally contains:

- a database model;
- Pydantic schemas;
- an HTTP router;
- service logic where business rules are more involved.

The shared API router registers authentication, user, accident, administration, and comment routes. Shared dependencies provide database sessions and JWT-authenticated users.

## 3.4 Database Structure

PostgreSQL with PostGIS provides persistent storage and spatial operations. Raw SQL initialization scripts create extensions, enum types, tables, indexes, foreign keys, and seed data. The repository is not currently configured with an Alembic migration system.

The core entities are:

- `users`;
- `accidents`;
- `comments`;
- PostgreSQL enum types for roles, statuses, categories, and severity.

An incident contains a reporter foreign key, title, description, status, category, severity, start and end times, deletion flag, timestamps, and a `POINT(4326)` location. A GiST spatial index is configured on the location column.

---

# 4. Database and Data Model

## 4.1 User Entity

A user is identified by a UUID. The schema stores a name, unique email, password hash, role, active flag, and creation timestamp. The role enum has `admin` and `user` values.

Password handling uses an Argon2-compatible password hash implementation in the application, as configured by `pwdlib`. Seeded accounts with an interim `NEEDS_HASHING` value are hashed during application startup.

## 4.2 Incident Entity

The incident entity represents a reported problem or event. It has:

- a UUID primary key;
- a required reporter reference;
- a title and optional description;
- a status;
- a category;
- a severity;
- optional start and end timestamps;
- a soft-deletion flag;
- creation and update timestamps;
- a required WGS84 point location.

The status lifecycle is `pending -> approved/rejected` and `approved -> rejected/resolved`. Rejected and resolved reports cannot transition to another state in the current administrative rules.

## 4.3 Comment Entity

Comments are associated with both an author and an accident. They contain text, timestamps, and a soft-deletion flag. Foreign keys connect comments to users and incidents, preventing comments from belonging to unknown records.

## 4.4 Spatial Representation

Locations are stored as `geometry(POINT, 4326)`. When the backend receives `[latitude, longitude]`, it converts the pair to a PostGIS WKT point with longitude as the X coordinate and latitude as the Y coordinate.

Spatial operations include:

- creating a map-bounds envelope and testing intersection;
- constructing a point;
- casting locations to geography;
- measuring distance with `ST_DWithin`;
- extracting latitude and longitude for API responses.

This design reduces the need for the frontend to perform repeated geospatial calculations and allows point-radius and viewport filtering to be implemented in the database.

---

# 5. Core Implementation

## 5.1 Authentication and Authorization

Users obtain a JWT access token after successful login. The token contains the user UUID, token type, issued-at time, and expiration time. Protected routes use HTTP Bearer authentication to recover the user. The backend also checks whether the user exists and remains active.

An admin-specific dependency verifies that the authenticated user has the `admin` role. The incident service additionally verifies ownership when a user edits or deletes a report. These checks preserve access rules even if a user calls the API without the frontend interface.

The frontend persists authentication state in a Zustand store and protects routes such as the analytics page with a role guard.

## 5.2 Incident Reporting

When an authenticated user creates an incident, the backend:

1. validates the payload;
2. checks the user's report count during the configured hour;
3. creates an incident with `pending` status;
4. stores the selected coordinates as a PostGIS point;
5. optionally creates an AI safety comment;
6. commits the incident and returns it.

The default reporting limit is five reports per hour, but the limit is configurable through application settings. The Pydantic schema rejects out-of-range coordinates, blank titles, inconsistent dates, and unknown payload fields.

Pending reports can be updated only by their reporter or an administrator. The update logic allows a user to modify the title, description, category, severity, location, and date range while preserving the status rules.

## 5.3 Incident Moderation

The administration API exposes a status-filtered queue and a status-transition endpoint. Each transition is validated against a server-side allowed-transition map.

| Current Status | Allowed New Status |
|---|---|
| Pending | Approved, Rejected |
| Approved | Rejected, Resolved |
| Rejected | None |
| Resolved | None |

This rule prevents operations such as reopening a rejected report or changing a resolved record back to pending through the API.

## 5.4 Public and Spatial Queries

Public incident listing applies:

- `is_deleted = false`;
- `status = approved`;
- no end date or an end date in the future.

The API additionally supports optional west, south, east, and north bounds and a nearby-point query with a configurable radius. This allows the frontend to load incidents relevant to the visible map.

## 5.5 Comments

Authenticated users can add comments to incidents. Comment listing is limited and paginated. Update and delete operations require ownership or administrator privileges. Comments use UUID identifiers and have separate soft-deletion behavior, allowing the application to preserve a record without exposing deleted comment content.

---

# 6. Frontend User Experience

## 6.1 Map Interface

The main interface is a full-screen Leaflet map centered on Budapest. It loads incidents from the backend and renders markers from the geographic coordinates returned by the API.

The map includes:

- filters for incident attributes;
- marker and optional heatmap display modes;
- a location picker for creating reports;
- marker popups or detail components;
- map bounds synchronization;
- a fly-to control for navigation.

The Leaflet map is a suitable component for this project because it combines an interactive browser interface with existing OpenStreetMap tile infrastructure and React component integration.

## 6.2 Authentication Interface

The application provides login and registration pages. Authentication state is stored in a Zustand persisted store. A protected route prevents ordinary users from viewing administrator-only pages.

## 6.3 Reporting Interface

An authenticated user can enable report placement, select a point on the map, and open a reporting modal. The modal submits incident details to the API. Similar incidents can be queried within a nearby distance and category before submission, reducing duplicate reports.

## 6.4 Incident Table

The application provides an incident table for records accessible to the current user or role. Filters and table-specific hooks allow the interface to manage map and query state without mixing every concern into a table component.

## 6.5 Administrator Analytics

The analytics page is protected by an administrator route guard. It calculates metrics from incidents loaded for the current map view:

- total incidents;
- pending reports;
- active high-severity incidents;
- resolution rate;
- trends over time;
- category distribution;
- status distribution;
- severity distribution.

The charts use Recharts and calculate derived values in frontend hooks.

---

# 7. AI-Assisted Safety Information

The backend includes an optional AI auto-responder. On incident creation, the application can generate a short comment containing general safety advice based on the incident title, description, category, and severity.

The configuration defaults to AI disabled. If no Gemini API key is provided, or if the configured placeholder key remains, the system uses fallback advice instead of attempting an external call. The backend also isolates AI errors and does not allow an AI failure to prevent the incident from being saved.

This design demonstrates the following principles:

- feature flags avoid external behavior when the feature is not configured;
- fallback behavior keeps the system available;
- timeout and exception handling limit failure propagation;
- a system user is used so AI guidance can be stored as a comment.

AI-generated advice is general information, not a guarantee or replacement for emergency services.

---

# 8. API and Integration Design

The backend follows a REST-style route structure. Main route groups include:

- `/api/auth`;
- `/api/users`;
- `/api/accidents`;
- `/api/admin/accidents`;
- `/api/accidents/{incident_id}/comments`;
- `/api/comments`;
- `/health`.

FastAPI uses Pydantic response models to shape API results and Swagger UI to expose interactive API documentation.

## 8.1 Example Incident Workflow

```text
Register or log in
        |
        v
Receive JWT bearer token
        |
        v
Select location on map
        |
        v
Validate incident details
        |
        v
Create pending incident
        |
        v
Optional safety comment
        |
        v
Administrator reviews incident
        |
        v
Approve, reject, or resolve
        |
        v
Approved/current incidents appear publicly
```

## 8.2 Error and Validation Behavior

The application uses HTTP status codes for authentication, authorization, validation, conflicts, missing resources, and rate limits. Examples include:

- `401` for a missing or invalid token;
- `403` for valid users who lack the required role;
- `404` for hidden or missing records;
- `409` for invalid status transitions or editing restrictions;
- `422` for invalid request data;
- `429` for report-rate limits.

---

# 9. Deployment and Environment

## 9.1 Docker Compose

Docker Compose defines three services:

| Service | Purpose | Exposed Port |
|---|---|---|
| `db` | PostgreSQL 16 with PostGIS | Host `9001` to container `5432` |
| `backend` | FastAPI/Uvicorn application | `8000` |
| `frontend` | Built frontend served by Nginx | Host `80` |

Database initialization scripts are mounted at `/docker-entrypoint-initdb.d/`. PostgreSQL executes them when the database volume is initially created. Persistent data is stored in a named `pgdata` volume.

## 9.2 Environment Configuration

The backend uses Pydantic Settings to read environment variables and a `.env` file. Important settings include:

- database URL;
- JWT secret;
- JWT algorithm;
- access-token expiration;
- allowed CORS origins;
- hourly report limit;
- AI enablement;
- Gemini API key and model;
- AI timeout.

The application rejects JWT configuration values that begin with `REPLACE_WITH`, helping prevent a placeholder secret from being used.

## 9.3 Local Setup Summary

A typical setup is:

```bash
docker compose up --build -d
cd frontend
npm install
npm run dev
```

The frontend development server commonly uses `http://localhost:5173`, the backend exposes `http://localhost:8000`, and Swagger documentation is available under `/docs`.

The Docker Compose configuration also includes service health checks. The backend health endpoint tests a database query, and the frontend waits for the backend health check before starting.

## 9.4 Setup Security Note

The repository includes example credentials and seed passwords for local demonstration. These values must not be reused in a production deployment. A production deployment should use a secret manager, strong database credentials, a strong JWT secret, restricted CORS origins, TLS, and environment-specific configuration.

---

# 10. Testing and Evaluation

## 10.1 Evaluation Approach

Because the repository does not currently contain an automated test suite or CI workflow, evaluation should include a combination of:

- manual scenario testing;
- API testing through Swagger UI or an HTTP client;
- database verification using SQL queries;
- frontend build validation;
- Docker health and startup checks;
- role and permission testing.

The report should not describe these procedures as passing automated tests unless they have actually been executed in the project environment.

## 10.2 Suggested Test Cases

| Area | Scenario | Expected Result |
|---|---|---|
| Public access | Open incident list without a token | Only approved, non-deleted, active incidents are returned |
| Registration | Register a valid user | A user record is created with the user role |
| Authentication | Login with valid and invalid credentials | Valid login returns a token; invalid login fails |
| Reporting | Submit a report with valid and invalid coordinates | Valid report is pending; invalid report is rejected |
| Rate limit | Submit more than the configured hourly limit | Additional reports receive `429` |
| Ownership | Another user edits a report | Request is rejected with `403` |
| Editing status | Edit an approved report | Request is rejected with `409` |
| Administration | A user calls the admin status endpoint | Request is rejected with `403` |
| Moderation | Apply an allowed and prohibited transition | Allowed transition succeeds; prohibited transition fails |
| Soft deletion | Delete a pending report | Report becomes deleted and disappears from public results |
| Spatial bounds | Query a visible map envelope | Only intersecting public incidents are returned |
| Nearby search | Search within a radius | Distance filtering is returned in meters |
| AI disabled | Create a report without a key | No external AI call; fallback comment behavior may be used |
| Health check | Stop or block database access | `/health` reports the database unavailable |

## 10.3 Functional Evaluation

The implementation demonstrates the key user and administrator workflows:

- public map browsing;
- account registration and login;
- location-based report creation;
- category, severity, start, and end data;
- pending-report editing;
- status moderation;
- comments;
- public spatial filtering;
- administrator viewport analytics;
- optional AI safety guidance.

Screenshots and a live demonstration should be added to the presentation or report appendix in the final university submission. They should show real application output from the submitted build, not illustrative mockups.

---

# 11. Results and System Demonstration

**[Add the following evidence before submission.]**

- a screenshot of the public incident map;
- a screenshot of incident placement and the report form;
- a screenshot of the login or registration view;
- a screenshot of incident comments;
- a screenshot of the administrator incident queue;
- a screenshot of moderation status controls;
- a screenshot of viewport analytics;
- a screenshot or terminal result from `/health`;
- a screenshot or terminal result from Docker container startup.

For a written report, include short descriptions beneath every screenshot:

1. the purpose of the displayed screen;
2. the actor using it;
3. the action performed;
4. the resulting system behavior;
5. the backend or database feature demonstrated.

---

# 12. Security and Ethical Considerations

## 12.1 Security Measures

- JWT access tokens are verified on protected operations.
- Passwords are hashed rather than stored directly.
- Administrator routes require an admin role.
- Object ownership is checked when users modify or remove incidents.
- Pydantic validates coordinates and request payload types.
- Public incident queries hide deleted and non-approved records.
- Soft deletion preserves data rather than immediately removing records.
- CORS and environment settings are configurable.

## 12.2 Security Risks and Unfinished Work

The current project is suitable for a class environment but is not yet production-hardened. Potential improvements include:

- refresh-token support or secure session management;
- password reset and email verification;
- account lockout or abuse detection;
- centralized audit logging;
- stricter production CORS and TLS configuration;
- rate limiting at the infrastructure or proxy level;
- automated security dependency checks;
- input and output moderation for AI-generated text;
- authorization tests across every incident and comment operation;
- protection of the AI API key and secret configuration;
- database backup and restore procedures.

## 12.3 Ethical and Data Considerations

Incident locations may reveal sensitive information about road conditions or the location of a person reporting an issue. Public publication should consider whether an exact coordinate is necessary. The system should communicate that generated safety comments are advice rather than emergency guidance. Moderate, resolve, or delete operations should be logged and reviewable in a future production version.

---

# 13. Challenges and Lessons Learned

## 13.1 Combining Spatial and Application Data

Using PostgreSQL and PostGIS required coordination between Pydantic coordinate tuples, GeoAlchemy2 geometry values, SQLAlchemy models, and frontend latitude/longitude arrays. The implementation used explicit conversion to avoid ambiguity between longitude and latitude.

## 13.2 Maintaining Role and Object Authorization

Route protection and object ownership are separate concerns. The project demonstrated that hiding an admin button in the frontend is insufficient: protected API dependencies must verify role and ownership.

## 13.3 Status Lifecycle Design

The status transition rules helped prevent invalid moderation sequences. Keeping this logic server-side made the frontend easier to change without weakening administrative behavior.

## 13.4 External AI Integration

An external AI service introduces latency, cost, configuration requirements, and unavailable-service risk. The fallback design and AI feature flag were important because they keep incident creation and storage operational even when AI is disabled or fails.

## 13.5 Team and Repository Lessons

The repository currently shows a single visible Git contributor. A university team can improve future development through:

- shared branch and pull-request conventions;
- task ownership;
- issue and acceptance criteria;
- API and frontend integration tests;
- CI automation;
- database migration history;
- environment variable documentation.

---

# 14. Limitations

The current implementation has several limitations:

- no automated backend, frontend, or integration test suite is present;
- no CI workflow is present in the inspected repository;
- database schema changes depend on initialization scripts rather than migration tooling;
- exact coordinate information is publicly visible for approved incidents;
- AI guidance depends on optional external configuration;
- analytics are derived from incidents loaded into the frontend rather than a dedicated server-side reporting query;
- the system does not include notifications or real-time updates;
- comments and incident moderation do not yet have a dedicated immutable audit history;
- seed credentials are documented for demonstration and must be replaced in production;
- the frontend README is based on the Vite starter template and is not yet a complete project-specific frontend guide;
- the repository does not contain formal performance measurements or usability test results.

These limitations should be described honestly in an academic report. They also provide realistic topics for future development.

---

# 15. Future Work

Priority improvements include:

1. **Automated testing**
   - add FastAPI route and service tests;
   - add frontend component and interaction tests;
   - add spatial database integration tests;
   - add CI build, lint, and test stages.

2. **Database migrations**
   - introduce Alembic or an equivalent migration system;
   - prevent schema state from being tied only to an empty database volume.

3. **Production security**
   - add refresh tokens or secure server-managed sessions;
   - add password reset and email verification;
   - add security headers and TLS;
   - move secrets to a secure secret manager.

4. **Real-time communication**
   - notify users and administrators when status or comment changes occur;
   - consider WebSocket or server-sent event support.

5. **Administrative audit trail**
   - record who approved, rejected, resolved, or deleted each incident;
   - provide timestamps and moderation history.

6. **Advanced analytics**
   - perform aggregation in PostgreSQL or API endpoints;
   - compare incident categories across districts or time periods;
   - add trend and resolution forecasting where appropriate.

7. **Usability and accessibility**
   - conduct keyboard and screen-reader testing;
   - improve mobile layouts;
   - add localization and language preferences.

8. **Incident verification**
   - add duplicate confirmation or community validation;
   - support attachments and evidence moderation;
   - add geographic or jurisdictional assignment.

---

# 16. Conclusion

Accident Manager demonstrates how a modern web application can combine authentication, geographic visualization, moderation, comments, analytics, and optional AI support. The React frontend provides an interactive map and role-specific user experience, while FastAPI and PostgreSQL/PostGIS provide structured API and spatial data operations.

The project also demonstrates the importance of server-side authorization and validation. Public visibility, ownership, status transitions, and report limits are enforced by backend logic rather than being dependent on hiding controls in the interface.

The resulting system is a credible proof of concept for a smart-city incident reporting platform. It is not yet a production municipal system because it lacks formal testing, migration tooling, comprehensive audit records, production secret management, notifications, and extensive security and usability evaluation. However, these gaps are concrete and provide a clear roadmap for improvement.

---

# Appendix A: Technology Summary

| Layer | Technology | Main Use |
|---|---|---|
| Frontend framework | React 19 | Interactive UI |
| Language | TypeScript | Typed frontend development |
| Build tool | Vite | Development server and bundling |
| Routing | React Router | Application navigation |
| Server state | TanStack Query | API query and cache management |
| Authentication/map state | Zustand | Persistent client state |
| Map | Leaflet / React Leaflet | Interactive geographic visualization |
| Charts | Recharts | Analytics visualizations |
| Styling | Tailwind CSS 4 and shadcn-style components | Interface design |
| Backend | FastAPI | REST API |
| Language | Python 3.11 | Backend implementation |
| Validation | Pydantic 2 | Request and response schemas |
| Database access | SQLAlchemy 2 async and asyncpg | Asynchronous database operations |
| Spatial support | PostGIS and GeoAlchemy2 | Geographic storage and queries |
| Authentication | PyJWT and pwdlib | Tokens and password hashing |
| AI | Google Gen AI SDK | Optional Gemini integration |
| Deployment | Docker and Docker Compose | Local service orchestration |
| Web server | Nginx | Frontend production serving |

# Appendix B: Repository Structure

```text
accident-manager/
├── backend/
│   └── app/
│       ├── api/             # Shared dependencies and router registration
│       ├── core/            # Configuration, security, and database setup
│       └── features/
│           ├── accidents/   # Incident models, API, validation, and services
│           ├── admin/       # Administrative moderation
│           ├── ai/          # Gemini integration and fallback
│           ├── auth/        # Login and registration
│           ├── comments/    # Comment CRUD
│           └── users/       # User model and API
├── db/
│   └── init-scripts/        # PostgreSQL/PostGIS schema and seed data
├── frontend/
│   └── src/
│       ├── app/             # Application and route setup
│       ├── components/      # Layout and reusable UI
│       ├── features/        # Map, analytics, and incident features
│       ├── hooks/           # Shared frontend logic
│       ├── pages/           # Route pages
│       ├── queries/         # API query hooks
│       ├── stores/          # Zustand state
│       └── types/           # Shared frontend types
├── docker-compose.yml
├── README.md
└── PROJECT_REPORT.md
```

# Appendix C: References

**[Replace or supplement this list according to your institution's citation format.]**

- FastAPI documentation: https://fastapi.tiangolo.com/
- SQLAlchemy documentation: https://docs.sqlalchemy.org/
- Pydantic documentation: https://docs.pydantic.dev/
- PostgreSQL documentation: https://www.postgresql.org/docs/
- PostGIS documentation: https://postgis.net/documentation/
- GeoAlchemy2 documentation: https://geoalchemy-2.readthedocs.io/
- React documentation: https://react.dev/
- React Router documentation: https://reactrouter.com/
- TanStack Query documentation: https://tanstack.com/query/latest
- Zustand documentation: https://zustand.docs.pmnd.rs/
- Leaflet documentation: https://leafletjs.com/reference.html
- React Leaflet documentation: https://react-leaflet.js.org/
- Recharts documentation: https://recharts.org/
- Docker Compose documentation: https://docs.docker.com/compose/
- Google Gemini API documentation: https://ai.google.dev/
- OpenStreetMap tile usage policy: https://operations.osmfoundation.org/policies/tiles/
