## ADDED Requirements

### Requirement: Add ticket entry point
The system SHALL provide a floating "+" button that opens a bottom sheet panel for adding a new ticket.

#### Scenario: Open add panel
- **WHEN** user taps the "+" floating button
- **THEN** a bottom panel SHALL slide up from the bottom of the screen (GSAP y: '100%' → 0, 400ms)

### Requirement: Photo capture from camera or gallery
The system SHALL allow users to take a photo using the device camera or select an existing photo from the gallery.

#### Scenario: Take photo with camera
- **WHEN** user taps the "Camera" option
- **THEN** the device camera SHALL open (via input capture="environment") for rear-facing photo capture

#### Scenario: Select from gallery
- **WHEN** user taps the "Gallery" option
- **THEN** the device file picker SHALL open showing only image files (accept="image/*")

#### Scenario: File size validation
- **WHEN** user selects an image larger than 10MB
- **THEN** the system SHALL reject the file and show an error message indicating the size limit

### Requirement: Photo cropping with fixed 3:4 aspect ratio
The system SHALL present a cropping interface using vue-advanced-cropper with a fixed 3:4 aspect ratio.

#### Scenario: Crop interface display
- **WHEN** photo is selected
- **THEN** the crop interface SHALL show the image with a 3:4 crop frame, supporting pinch-to-zoom and drag to reposition

#### Scenario: Confirm crop
- **WHEN** user confirms the crop
- **THEN** the system SHALL generate a JPEG image (quality 0.8, max 1200px width) and show a preview thumbnail in the form

### Requirement: Ticket information form
The system SHALL provide a form with required fields (name, type, date) and optional fields (text story, voice recording).

#### Scenario: Required field validation
- **WHEN** user taps "Save to Timeline" with any required field empty
- **THEN** the system SHALL highlight the missing fields and prevent submission

#### Scenario: Category selection
- **WHEN** user views the type field
- **THEN** four category options SHALL be displayed as selectable chips: Transit (🚇), Cinema (🎬), Performance (🎭), Travel (✈️)

#### Scenario: Date selection
- **WHEN** user taps the date field
- **THEN** a date picker SHALL open defaulting to today's date

#### Scenario: Text story input
- **WHEN** user enters text in the story field
- **THEN** the system SHALL accept up to 500 characters and display a character count

### Requirement: Voice recording
The system SHALL allow users to record a voice message of up to 60 seconds by pressing and holding a record button.

#### Scenario: Record voice message
- **WHEN** user presses and holds the record button
- **THEN** recording SHALL begin with a visual indicator (pulsing dot + elapsed timer), and SHALL stop when the user releases or 60 seconds is reached

#### Scenario: Playback recorded audio
- **WHEN** recording is complete
- **THEN** the system SHALL show a playback preview with play button and duration, and options to re-record or confirm

#### Scenario: iOS Safari audio format
- **WHEN** the browser is Safari
- **THEN** the system SHALL record in audio/mp4 (AAC) format; otherwise audio/webm;codecs=opus

### Requirement: Save ticket to timeline (Qiniu direct upload flow)
The system SHALL upload the image (and optional audio) directly to Qiniu cloud using a backend-generated upload token, then save structured data to the backend API.

#### Scenario: Successful save
- **WHEN** user submits a valid ticket form
- **THEN** the system SHALL execute the following steps in order: (1) GET /api/upload/token?ext=jpg to obtain upload token, domain, and key; (2) PUT the cropped image blob directly to Qiniu with the upload token; (3) if audio exists, GET /api/upload/token?ext=webm (or ext=m4a for Safari) and upload audio similarly; (4) construct full image/audio URLs from domain + key; (5) POST /api/tickets with { name, type, date, story, imageUrl, audioUrl }; (6) on success: close the add panel, scroll the film strip to the new ticket position, play entrance animation (scale + glow pulse)

#### Scenario: Upload progress display
- **WHEN** files are being uploaded to Qiniu
- **THEN** the system SHALL display upload progress bars for image and audio separately

#### Scenario: Upload failure
- **WHEN** image upload to Qiniu fails
- **THEN** the system SHALL show an error message and allow retry without losing form data

#### Scenario: API save failure
- **WHEN** POST /api/tickets returns an error after successful upload
- **THEN** the system SHALL display the error message while preserving the form data for retry
