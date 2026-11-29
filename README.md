# 🎬 Theatron – Cinema Booking Website

**Your Movie Experience, Simplified.**

Theatron is a modern, multi-page cinema booking website designed to provide users with a convenient and seamless movie-going experience.

The platform allows users to explore movies, discover cinemas, check showtimes, select seats, complete ticket bookings, and manage their reservations through an intuitive and visually appealing interface.

Developed collaboratively by a team of six members as part of the **Introduction to Information and Communication Technologies (IICT) – Fall 2026 Project**.

---

## 📌 Table of Contents

1. [Project Overview](#-project-overview)
2. [Key Features](#-key-features)
3. [Technologies Used](#️-technologies-used)
4. [Feature Table](#-feature-table)
5. [Team Members and Contributions](#-team-members-and-contributions)
6. [Project Structure](#-project-structure)
7. [Directory Guide](#-directory-guide)
8. [Getting Started](#-getting-started)
9. [Team Collaboration](#-team-collaboration)
10. [Project Objectives](#-project-objectives)

---

## 🎯 Project Overview

Theatron aims to simplify the cinema-going experience by bringing essential movie discovery and ticket booking services together on one platform.

Users can browse movies, explore cinema locations, check available screenings, select their preferred seats, and manage their bookings.

The website consists of **18 interconnected pages**, developed and integrated by six team members, with each member responsible for three pages.

## ✨ Key Features

Theatron provides the following features:

| Page | Description |
|---|---|
| Home | Explore featured movies and discover what's trending. |
| Movies | Browse available movies and explore movie information. |
| Movie Details | View detailed information about individual movies. |
| Showtimes | Explore available movie screening schedules. |
| Seat Selection | Select preferred seats for a movie. |
| Checkout | Proceed through the ticket booking process. |
| Booking Confirmation | View booking confirmation details. |
| My Bookings | Access previously made bookings. |
| Login | Access user accounts. |
| User Profile | Manage personal account information. |
| Offers | Explore available promotions and discounts. |
| Cinemas | Discover available cinema locations. |
| Cinema Details | Explore information about individual cinemas. |
| Food & Snacks | Browse cinema food and snack options. |
| Reviews | Explore movie and cinema reviews. |
| Help & Contact | Find assistance and contact information. |
| Coming Soon | Discover upcoming movie releases. |
| About Us | Learn more about Theatron. |

---

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Website structure and content. |
| CSS3 | Styling, layouts, and responsive design. |
| JavaScript | Interactive functionality and dynamic behavior. |
| Git | Version control and tracking changes. |
| GitHub | Repository hosting and team collaboration. |
| Antigravity CLI | AI-assisted website development. |

---

## 📊 Feature Table

The following table documents the website's implemented features, their respective categories, the pages where they are available, and the members responsible for their development.

| Feature | Category | Page | Member |
|---|---|---|---|
| Dynamic Movie Catalogue | Data & Display | movies.html | Mubeen (26i-3226) |
| Movie Search and Filters | Data & Display | movies.html | Mubeen (26i-3226) |
| Login Form Validation | Forms & Input | login.html | Ayesha Noor |
| Booking Form | Forms & Input | checkout.html | Mahrukh Raza |
| Saved Tickets | State & Memory | my-bookings.html | Ayesha Noor |
| Movie Carousel | Interaction | index.html | Mubeen (26i-3226) |
| Seat Selection | Logic & Calculation | seat-selection.html | Mahrukh Raza |
| Ticket Price Calculation | Logic & Calculation | checkout.html | Mahrukh Raza |
| Mobile Navigation | Responsive & Accessible | All Pages | Mubeen (26i-3226) |

*Note: This is an initial feature list. Update it to include all implemented features and verify the responsible member for each feature before submission.*

---

## 👥 Team Members and Contributions

The project is divided among six team members. Each member is responsible for designing, implementing, and testing three pages of the website.

| No. | Team Member | Roll Number | Assigned Pages |
|---|---|---|---|
| 1 | Mubeen Ahmed | 26i-3226 | Home, Movies, Movie Details |
| 2 | Mahrukh Raza | [Roll Number] | Showtimes, Seat Selection, Checkout |
| 3 | Ayesha Noor | [Roll Number] | Booking Confirmation, My Bookings, Login |
| 4 | Anas Shahid | [Roll Number] | User Profile, Offers, Cinemas |
| 5 | Hasnain Usman | [Roll Number] | Cinema Details, Food & Snacks, Reviews |
| 6 | Sarfaraz Ahmed | [Roll Number] | Help & Contact, Coming Soon, About Us |

---

## 📁 Project Structure

Theatron follows a centralized folder structure to maintain consistency, simplify collaboration, and organize website resources efficiently.

```text
SE-E_Group04_Theatron/
│
├── index.html
├── README.md
│
├── pages/
│   ├── movies.html
│   ├── movie-details.html
│   ├── showtimes.html
│   ├── seat-selection.html
│   ├── checkout.html
│   ├── booking-confirmation.html
│   ├── my-bookings.html
│   ├── login.html
│   ├── profile.html
│   ├── offers.html
│   ├── cinemas.html
│   ├── cinema-details.html
│   ├── food-snacks.html
│   ├── reviews.html
│   ├── help-contact.html
│   ├── coming-soon.html
│   └── about-us.html
│
├── css/
│   ├── style.css
│   ├── movies.css
│   └── other-page-styles.css
│
├── js/
│   ├── script.js
│   ├── movies.js
│   └── other-page-scripts.js
│
├── images/
│   ├── logo.png
│   ├── posters/
│   └── other-images/
│
├── trailers/
│   └── movie-trailers.mp4
│
└── docs/
    ├── Prototype_and_Feedback_Report.pdf
    │
    ├── prototype-photos/
    │   ├── 26i-3226_horizontal.jpg
    │   ├── 26i-3226_vertical.jpg
    │   └── other-members' photos
    │
    ├── feedback-photos/
    │   ├── 26i-3226_session1.jpg
    │   ├── 26i-3226_session2.jpg
    │   └── other-members' photos
    │
    └── ai-logs/
        ├── 26i-3226/
        │   ├── session-01.md
        │   ├── session-02.md
        │   └── session-03.md
        │
        └── other-members' roll numbers/
```

---

## 📂 Directory Guide

| Directory / File | Purpose |
|---|---|
| `index.html` | Main homepage of the website. |
| `pages/` | Contains individual HTML pages. |
| `css/` | Contains stylesheets for the website. |
| `js/` | Contains JavaScript files for interactive functionality. |
| `images/` | Stores the website logo, movie posters, and other images. |
| `trailers/` | Stores movie trailer media. |
| `docs/` | Contains project documentation and submission evidence. |
| `README.md` | Provides information about the project, features, and team contributions. |

### Documentation (`docs/`)

The documentation folder contains the following:

- **Prototype and Feedback Report:** Complete report documenting the design process, user feedback, analysis, and improvements.
- **Prototype Photos:** Photographs of every member with their horizontal and vertical paper prototypes.
- **Feedback Photos:** Photographs documenting individual user feedback sessions.
- **AI Logs:** Original Antigravity CLI session logs maintained separately for every member.

---

## 🚀 Getting Started

Follow these steps to run Theatron on your local machine.

### 1. Clone the Repository

```bash
git clone https://github.com/mubeenahmedprgrammer/theatron.git
```

### 2. Navigate to the Project Directory

```bash
cd theatron
```

### 3. Open the Project in Visual Studio Code

```bash
code .
```

### 4. Run the Website

Open `index.html` using the Live Server extension in Visual Studio Code, or open the file directly in your web browser.

---

## 🔗 Project Links

- **GitHub Repository:** https://github.com/mubeenahmedprgrammer/theatron
- **Live Website:** [Add your deployed website URL]
- **Google Feedback Form:** [Add your Google Form URL]

---

## 🤝 Team Collaboration

Theatron is developed collaboratively using Git and GitHub.

Our development workflow includes:

- Each member works on their individually assigned pages.
- Every member maintains a separate Git branch named after their roll number.
- All members follow the shared project directory structure.
- Git commits are used to track development progress.
- Pull Requests are created for reviewing and integrating contributions.
- Changes are reviewed and merged into the main branch.
- All integrated pages are maintained within one unified website.

---

## 🎓 Project Objectives

The main objectives of Theatron are:

1. Apply fundamental frontend web development concepts.
2. Develop a structured, multi-page website.
3. Create a consistent and user-friendly interface.
4. Implement interactive functionality using JavaScript.
5. Understand collaborative software development practices.
6. Gain practical experience with Git and GitHub.
7. Maintain proper project documentation and development records.

---

## 👨‍💻 Development Team

**Theatron – SE-E Group 04**

Developed with ❤️ by our team of six members.

---

*Theatron – Your Movie Experience, Simplified.*
