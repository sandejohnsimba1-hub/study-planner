# Study & Revision Session Planner

An academic revision and focus planning web application designed to help university students organize course units, prioritize exam topics by deadline and confidence level, and track deep-work study sessions.

## Live Demo

- **GitHub Pages:** `https://sandejohnsimba1-hub.github.io/study-planner/`
- **Repository:** `https://github.com/sandejohnsimba1-hub/study-planner`

## Features

- **Deep Work Focus Timer:** Configurable countdown timer with `25m Pomodoro`, `45m Deep Session`, and `5m Break` presets, plus `Start`, `Pause`, and `Reset` controls and completed session tracking.
- **Revision Topic Registry:** Add course/unit codes, topic names, exam/target dates, and confidence levels (`Low`, `Medium`, `High`).
- **Priority Queue & Filtering:** Filter topics by course unit, sort by urgency (completion status, target date, and confidence level), mark topics complete/undo, or clear completed items.
- **Progress Analytics:** Tracks overall topic completion percentage and completed focus blocks.
- **Institution & Local Persistence:** Editable university profile (defaulting to **Moi University**) and persistent browser storage via `localStorage`.

## Project Structure

- `index.html` — Page structure, navigation, hero section, analytics strip, timer, form, priority queue, and footer.
- `style.css` — Dark slate/cyan styling, responsive layout, progress bar, and cards.
- `app.js` — Timer logic, topic CRUD/sorting/filtering, university state, and `localStorage` persistence.
- `publisher.jpg` — Publisher avatar image used in the profile card.
- `README.md` — Project documentation.

## Running Locally

1. Clone or download the repository into a local folder.
2. Ensure `index.html`, `style.css`, `app.js`, and `publisher.jpg` are in the same directory.
3. Open `index.html` in any modern web browser.

## Publisher & Credits

- **Publisher & Author:** Madimwa John Sande
- **Institution:** Moi University
- **Publication Date:** December 2, 2026

© 2026 Madimwa John Sande. All rights reserved.