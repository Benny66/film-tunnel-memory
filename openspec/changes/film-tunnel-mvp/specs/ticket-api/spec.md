## ADDED Requirements

### Requirement: Ticket CRUD API
The system SHALL provide RESTful API endpoints for creating, reading, updating, and deleting ticket records.

#### Scenario: Create ticket
- **WHEN** POST /api/tickets is called with valid ticket data (name, type, date, image_url required; story, audio_url optional)
- **THEN** the system SHALL create a new ticket record and return the created ticket object (201) with a generated UUID and server-set created_at/updated_at timestamps

#### Scenario: List tickets
- **WHEN** GET /api/tickets is called (with optional ?type= query parameter)
- **THEN** the system SHALL return `{ "tickets": [...] }` with all tickets sorted by date ascending (oldest first); if ?type= is provided, only tickets of that type SHALL be returned

#### Scenario: Get single ticket
- **WHEN** GET /api/tickets/:id is called with a valid ticket ID
- **THEN** the system SHALL return the ticket object directly (not wrapped)
- **WHEN** the ID does not exist
- **THEN** the system SHALL return 404

#### Scenario: Update ticket (partial update)
- **WHEN** PUT /api/tickets/:id is called with a JSON body containing any subset of ticket fields
- **THEN** the system SHALL update ONLY the fields present in the request body, leave other fields unchanged, refresh updated_at, and return the full updated ticket object

#### Scenario: Delete ticket
- **WHEN** DELETE /api/tickets/:id is called
- **THEN** the system SHALL permanently remove the ticket record (hard delete) and return `{ "success": true, "id": "..." }`

### Requirement: Qiniu upload token generation
The system SHALL provide an endpoint to generate Qiniu cloud upload tokens for client-side direct upload.

#### Scenario: Get upload token
- **WHEN** GET /api/upload/token is called with optional ?ext= query parameter (file extension, e.g. "jpg" or "webm")
- **THEN** the system SHALL return `{ "token": "...", "domain": "cdn.example.com", "key": "tickets/YYYY/MM/{uuid}.{ext}" }` for client-side direct upload to Qiniu

### Requirement: Ticket data validation
The system SHALL validate ticket data on create and update operations.

#### Scenario: Missing required fields on create
- **WHEN** POST /api/tickets is called without name, type, date, or image_url
- **THEN** the system SHALL return 400 with `{ "detail": [{ "field": "...", "message": "..." }] }`

#### Scenario: Invalid type value
- **WHEN** the type field is not one of: transit, cinema, performance, travel
- **THEN** the system SHALL return 400 with validation error

#### Scenario: Invalid date format
- **WHEN** the date field is not a valid ISO date string (YYYY-MM-DD)
- **THEN** the system SHALL return 400 with validation error

#### Scenario: Story too long
- **WHEN** the story field exceeds 500 characters
- **THEN** the system SHALL return 400 with validation error

### Requirement: API authentication
All ticket API endpoints SHALL require a valid JWT token in the Authorization header.

#### Scenario: Unauthenticated request
- **WHEN** a ticket API endpoint is called without a valid JWT token
- **THEN** the system SHALL return 401 Unauthorized with `{ "detail": "Not authenticated" }`

#### Scenario: Expired token
- **WHEN** the JWT token has expired
- **THEN** the system SHALL return 401 with `{ "detail": "Token has expired" }`

### Requirement: Statistics endpoint
The system SHALL provide an endpoint returning ticket count statistics.

#### Scenario: Get statistics
- **WHEN** GET /api/tickets/stats is called
- **THEN** the system SHALL return `{ "total": N, "byType": { "transit": N, "cinema": N, "performance": N, "travel": N } }`
