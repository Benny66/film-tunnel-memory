## ADDED Requirements

### Requirement: Ticket detail popup with shared element transition
The system SHALL open a ticket detail popup using a GSAP FLIP shared element animation, expanding from the clicked card's position to a full-screen overlay.

#### Scenario: Open detail from card tap
- **WHEN** user taps a ticket card in the film strip
- **THEN** the detail popup SHALL animate open in 3 phases: (1) photo scales from card position to centered detail position (0-200ms), (2) background blurs and info text staggers in from below (200-400ms), (3) popup becomes fully interactive (400-600ms)

#### Scenario: Background dimming
- **WHEN** detail popup is open
- **THEN** the film strip background SHALL be blurred (blur 8px) and dimmed (brightness 0.4), and sprocket hole layers SHALL fade out

### Requirement: Detail popup content
The detail popup SHALL display the full ticket photo, event name, date, category, optional text story, and optional audio player.

#### Scenario: Display full ticket info
- **WHEN** detail popup is fully open
- **THEN** it SHALL show: ticket photo (large), event name, date formatted as YYYY.MM.DD, category icon and label, text story (if present), and audio player (if audio_url exists)

### Requirement: Close detail popup
The system SHALL support closing the detail popup via a back button tap or a downward swipe gesture.

#### Scenario: Close via back button
- **WHEN** user taps the back/close button
- **THEN** the popup SHALL animate closed in reverse: (1) info fades out (150ms), (2) photo scales back to the original card position (300ms), (3) background unblurs and sprocket layer fades in (200ms)

#### Scenario: Close via swipe down
- **WHEN** user swipes downward on the detail popup with sufficient velocity or distance
- **THEN** the popup SHALL close with the reverse animation
- **WHEN** user swipes downward but does not exceed the threshold
- **THEN** the popup SHALL spring back to its open position

### Requirement: Audio playback in detail view
The system SHALL provide an audio player for tickets that have voice recordings.

#### Scenario: Play voice recording
- **WHEN** user taps the play button on the audio player
- **THEN** the voice recording SHALL play with a waveform/progress indicator showing current position and total duration

#### Scenario: No audio available
- **WHEN** a ticket has no audio_url
- **THEN** the audio player section SHALL not be displayed
