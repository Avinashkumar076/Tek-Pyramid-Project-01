# DOITX — Task Management Web Application

**Author:** Avinash Kumar  
**Version:** 1.0  
**Tech Stack:** HTML5 · CSS3 · Vanilla JavaScript (ES6+)

---

## Project Overview

DOITX is a fully functional, responsive Task Management Web Application built with pure HTML, CSS, and JavaScript — no external frameworks. It allows users to add, edit, delete, search, and filter tasks with full data persistence via the browser's Local Storage API.

---

## UI
![Light Mode Preview](./assets/light-mode.png)
![Dark Mode Preview](./assets/dark-mode.png)

## Features

### Core Features
- ✅ Add tasks (Title, Description, Due Date, Priority, Category)
- ✅ Edit existing tasks
- ✅ Delete tasks with confirmation modal
- ✅ Mark tasks as completed / pending
- ✅ Filter tasks — All / Pending / Completed
- ✅ Search tasks by title
- ✅ Data persists after page refresh (Local Storage)
- ✅ Input validation (empty title, past date, duplicate titles)
- ✅ XSS protection via input sanitisation

### Bonus Features
- 🌙 Dark Mode toggle (saved to localStorage)
- 📤 Export all tasks to a JSON file
- 🏷️ Task category tagging (General, Work, Personal, Learning, Health)
- 🔴 Overdue task detection with visual indicator
- 📊 Task stats counter (Total / Pending / Completed)

---

## Folder Structure

```
TaskManagerProject/
├── index.html      ← Semantic HTML structure
├── style.css       ← Full responsive styles + dark mode
├── script.js       ← All JavaScript logic (modular functions)
├── assets/         ← (reserved for future assets)
└── README.md       ← This file
```

---

## How to Run

1. Unzip the project folder
2. Open `index.html` in any modern browser
3. No build tools or server required

---

## Validation Rules

| Field      | Rule                                      |
|------------|-------------------------------------------|
| Title      | Required, min 3 characters, no duplicates |
| Due Date   | Required, cannot be in the past           |
| Description| Optional, max 500 characters              |

---

## Browser Support

Chrome · Firefox · Safari · Edge (all modern versions)
