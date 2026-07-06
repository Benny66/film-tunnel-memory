## ADDED Requirements

### Requirement: Login with fixed credentials
The system SHALL authenticate users via a username and password form, with credentials stored in the backend `.env` file.

#### Scenario: Successful login
- **WHEN** user enters correct username and password and taps "Login"
- **THEN** the backend SHALL return `{ "token": "eyJ..." }` (JWT), and the frontend SHALL store it in the Pinia auth store and localStorage, then redirect to /

#### Scenario: Invalid credentials
- **WHEN** user enters incorrect username or password
- **THEN** the system SHALL return 401 with `{ "detail": "用户名或密码错误" }` without revealing which field is wrong

### Requirement: JWT token authentication
The system SHALL use JWT tokens to authenticate API requests after login.

#### Scenario: Token included in requests
- **WHEN** user is logged in
- **THEN** all API requests SHALL include the JWT token in the Authorization header as `Bearer {token}`

#### Scenario: Token expiration
- **WHEN** the JWT token expires (configurable via JWT_EXPIRE_DAYS, default 7 days)
- **THEN** API requests SHALL return 401, and the frontend SHALL clear the token and redirect to /login

### Requirement: Route protection
The system SHALL prevent unauthenticated access to all pages except the login page.

#### Scenario: Access protected route without token
- **WHEN** an unauthenticated user attempts to access any route other than /login
- **THEN** the Vue Router guard SHALL redirect to /login

### Requirement: Environment-based credential configuration
The system SHALL read login credentials from the backend `.env` file (AUTH_USERNAME and AUTH_PASSWORD).

#### Scenario: Credential configuration
- **WHEN** the backend starts
- **THEN** it SHALL read AUTH_USERNAME and AUTH_PASSWORD from environment variables and use them for authentication

#### Scenario: Missing env vars
- **WHEN** AUTH_USERNAME or AUTH_PASSWORD is not set in .env
- **THEN** the backend SHALL fail to start with a clear error message
