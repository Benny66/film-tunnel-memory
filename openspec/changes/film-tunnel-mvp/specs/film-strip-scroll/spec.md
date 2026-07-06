## ADDED Requirements

### Requirement: Horizontal film strip scroll
The system SHALL display ticket stubs in a horizontally scrolling film strip layout, sorted chronologically by event date (oldest on left, newest on right).

#### Scenario: Scroll through tickets
- **WHEN** user swipes left or right on the film strip
- **THEN** the film strip scrolls horizontally with inertia damping (momentum continues after finger lift and decelerates naturally)

#### Scenario: Center alignment
- **WHEN** scrolling stops
- **THEN** the nearest ticket card SHALL snap to center position with adjacent cards partially visible on both sides

### Requirement: Film sprocket holes animation
The system SHALL display two rows of film sprocket holes (top and bottom) that move in parallax with the ticket cards at 0.8x speed.

#### Scenario: Sprocket parallax movement
- **WHEN** user scrolls the film strip
- **THEN** sprocket holes SHALL translate horizontally at 80% of the ticket cards' scroll speed, creating a depth parallax effect

### Requirement: Parallax background layer
The system SHALL display a dark textured background layer that moves at 0.3x speed of the ticket cards.

#### Scenario: Background parallax
- **WHEN** user scrolls the film strip
- **THEN** the background layer SHALL translate at 30% of the scroll progress, creating foreground-background depth separation

### Requirement: Film grain noise overlay
The system SHALL display a persistent film grain noise overlay across the entire viewport using SVG feTurbulence filter with animated position shifts.

#### Scenario: Grain animation
- **WHEN** the page is loaded
- **THEN** a subtle grain noise overlay SHALL be visible at ~8% opacity with mix-blend-mode overlay, animating position in a stepping pattern

### Requirement: Category filtering
The system SHALL provide category filter buttons (All, Transit, Cinema, Performance, Travel) that programmatically scroll the film strip to the first ticket of the selected category.

#### Scenario: Filter by category
- **WHEN** user taps a category filter button (e.g., "Cinema")
- **THEN** the film strip SHALL programmatically scroll (embla.scrollTo) to the first ticket of that category with smooth animation

#### Scenario: Show all tickets
- **WHEN** user taps "All" filter
- **THEN** the film strip SHALL show all tickets and scroll to the beginning

### Requirement: Ticket card visual design
Each ticket card in the film strip SHALL display the ticket photo (3:4 aspect ratio, object-fit: cover), event name, date, and category icon, styled as a vintage ticket stub with a torn/wavy bottom edge.

#### Scenario: Card layout
- **WHEN** ticket data is loaded
- **THEN** each card SHALL show a 3:4 photo with warm paper-tone background (#f5f0e8), inner shadow for aged paper effect, and a decorative torn edge at the bottom

### Requirement: Lazy loading of ticket images
The system SHALL lazy-load ticket card images, only loading images for cards that are near the visible viewport area.

#### Scenario: Fast scroll performance
- **WHEN** user rapidly scrolls through many tickets
- **THEN** only tickets within ±3 positions of the current viewport SHALL have their images loaded, preventing excessive network requests
