## ADDED Requirements

### Requirement: Statistics display
The profile center SHALL display total ticket count and per-category counts (transit, cinema, performance, travel).

#### Scenario: View statistics
- **WHEN** user navigates to the profile center
- **THEN** the page SHALL display the total number of tickets and a breakdown by category with icons and counts, fetched from GET /api/tickets/stats

### Requirement: Ticket list management
The profile center SHALL display a scrollable list of all tickets with edit and delete actions.

#### Scenario: View ticket list
- **WHEN** user views the profile center
- **THEN** all tickets SHALL be listed showing thumbnail, name, date, and type for each

#### Scenario: Edit ticket (reuses TicketForm in edit mode)
- **WHEN** user taps "Edit" on a ticket in the list
- **THEN** the TicketForm component SHALL open in edit mode, pre-filled with the ticket's current data (name, type, date, story), with current image shown; on save, PUT /api/tickets/:id SHALL be called with only the changed fields

#### Scenario: Edit ticket — change image
- **WHEN** user chooses to replace the image while editing
- **THEN** the system SHALL run the same upload flow as creation (GET /upload/token → upload to Qiniu → include new imageUrl in PUT request)

#### Scenario: Delete ticket with confirmation
- **WHEN** user taps "Delete" on a ticket
- **THEN** a confirmation dialog SHALL appear; upon confirmation, DELETE /api/tickets/:id SHALL be called (hard delete) and the ticket SHALL be removed from the local store

### Requirement: Logout
The profile center SHALL provide a logout action that clears the JWT token and redirects to the login page.

#### Scenario: User logs out
- **WHEN** user taps "Logout"
- **THEN** the JWT token SHALL be cleared from local storage and the Pinia auth store, and the user SHALL be redirected to /login

### Requirement: Local caching
The system SHALL cache ticket data in localStorage to provide instant display on page load before API data arrives.

#### Scenario: Cache on load
- **WHEN** user opens the home page or profile center
- **THEN** cached ticket data from localStorage SHALL be rendered immediately, then silently refreshed from the API; the cache SHALL be updated with the API response

#### Scenario: Cache invalidation
- **WHEN** any CRUD operation succeeds
- **THEN** the localStorage cache SHALL be updated to reflect the new state (optimistic update for create/update/delete)
