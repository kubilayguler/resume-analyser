# UI/UX Design System & Detailed Page Blueprints

This document outlines the detailed page-by-page UI/UX structure, components, forms, and actions required to build the frontend of the **Resume Analyser & ATS System**. It serves as an extremely detailed blueprint for creating the UI in design tools (e.g., Figma, Stitch) and for frontend integration (Vue/React via Inertia.js). 

---

## 1. Global Vision & General Theme
Consistent design across all pages ensures a professional experience. The app will feature a clean, bright, corporate, yet modern tech visual language.

*   **Color Palette:**
    *   **Primary Brand:** Deep Slate Blue (e.g., `#2C3E50` or `#34495E`) - communicates trust, used for headers, active tabs, and primary buttons.
    *   **Accent Color:** Soft Electric Blue/Indigo (e.g., `#4F46E5`) for text links, hovered states, and AI-related actions (to represent technology/AI).
    *   **Backgrounds:** Light Gray/Off-White (`#F3F4F6` or `#F8FAFC`) for the main app background to make content cards pop. White (`#FFFFFF`) for cards, forms, and surfaces.
    *   **Status/Severity Colors:**
        *   Green (`#10B981`): High match scores (80%+), Success states.
        *   Yellow/Orange (`#F59E0B`): Medium match scores (50-79%), Warning states.
        *   Red (`#EF4444`): Low match scores, Form errors, Destructive actions.
*   **Typography:** A highly legible sans-serif stack like `Inter` or `Geist`.
    *   Headings: Bold & semi-bold.
    *   Body: Regular weights for easy reading of dense job and resume text.
*   **Shadows & Borders:** Soft drop-shadows on cards (`box-shadow: sm` or `md`) with slightly rounded corners (border-radius: `8px` to `12px`).
*   **Loading States:** Critical for AI functionalities. We will use Skeleton Loaders for text and "Pulse/Glow" effects on AI action buttons to indicate processing.

---

## 2. Global Layout & Navigation (Based on Employer View)

Every authenticated page shares a unified layout.

### 2.1. Top Navigation Bar (Header)
The primary navigation spans horizontally across the top (as shown in the visual reference).

*   **Left Side (Brand):** App Logo and Name.
*   **Center (Primary Main Nav - Icons & Text):**
    *   `[Grid Icon] Dashboard`
    *   `[Suitcase Icon] My Listings`
    *   `[Plus Icon] Post a Job`
    *   `[Group Icon] Applications`
    *   `[Person Icon] Candidates`
    *   `[Clipboard Icon] Tests`
    *   `[Video Camera Icon] Interviews`
*   **Right Side (User Actions):**
    *   **Notification Bell:** Dropdown for alerts (e.g., "John Doe applied to Software Engineer").
    *   **User Avatar & Profile Dropdown:** Settings, Company Profile, Logout.

---

## 3. Extremely Detailed Sub-Pages (Employer Flow)

The following pages describe the granular details needed for each screen navigated via the top bar.

### 3.1. Dashboard (`/employer/dashboard`)
*   **Purpose:** The daily command center giving a macro view of hiring activities.
*   **Layout structure:** Grid-based (2 or 3 columns).
*   **Components:**
    *   **Welcome Banner:** "Good morning, [Name]. Here is what's happening today."
    *   **Stat Cards (Row 1):** 4 Cards side-by-side.
        *   Active Listings (Count)
        *   Total Applications (Count)
        *   Pending Interviews (Count)
        *   Avg. AI Match Score (Percentage)
    *   **Activity Feed Widget (Column 1):** A scrolling list of the latest actions (e.g., "Sarah submitted an application", "AI Analysis finished for Mike").
    *   **Action Needed Widget (Column 2):** List of candidates awaiting review (shortlisted but not interviewed yet). Action buttons per row: `Review`, `Dismiss`.

### 3.2. My Listings (`/employer/jobs`)
*   **Purpose:** Manage all created job postings.
*   **Layout structure:** Full-width table/list view with a sticky search bar area.
*   **Components:**
    *   **Page Header:** Title ("My Job Listings") and a primary `+ Create New Job` button aligned right.
    *   **Filter & Search Bar:**
        *   Search input (placeholder: "Search by title...").
        *   Status Dropdown (All, Active, Closed, Draft).
    *   **Job Cards / List Items:** Each row represents a job.
        *   **Left:** Job Title (Bold), Department, Published Date, Location tag.
        *   **Middle:** Candidates Pipeline (Mini stats: e.g., 50 Total, 10 Strong Matches, 3 Interviews).
        *   **Right:** Action Menu (Ellipsis dropdown: `Edit`, `View Public Page`, `Close Listing`, `Duplicate`).
        *   **Primary Action Button:** `View Candidates` (Navigates to Applications).

### 3.3. Post a Job (`/employer/jobs/create`)
*   **Purpose:** Form to input job details necessary for LLM matching and candidates.
*   **Layout structure:** Narrow, center-aligned single-column form (looks cleaner, like a wizard) inside a Card.
*   **Components:**
    *   **Progress Indicator (Optional):** Step 1: Basics, Step 2: Details, Step 3: AI Matching Preferences.
    *   **Form Fields:**
        *   **Job Title:** Text input, required.
        *   **Category/Department:** Select dropdown.
        *   **Location:** Text input & Remote toggle switch.
        *   **Job Description:** Rich Text Editor (WYSIWYG). Needs Bold, Bullet lists (Crucial for AI parsing).
        *   **Required Skills:** Tag input component (type a skill, hit enter to create a pill/tag). Example: [React] [Python] [Docker].
        *   **Experience Level:** Dropdown (Entry, Mid, Senior, Lead).
    *   **Footer Actions:**
        *   Cancel (Text link), `Save as Draft` (Secondary Button), `Publish Listing` (Primary Solid Button).

### 3.4. Applications (`/employer/applications`)
*   **Purpose:** Review candidates specifically bucketed by the jobs they applied to.
*   **Layout structure:** Two-column split layout or a Kanban Board.
*   **Components:**
    *   **Job Selector (Top):** Dropdown to filter which job's applications you are viewing. Default: "All Active Jobs".
    *   **View Toggle:** Buttons to switch between "List View" and "Pipeline (Kanban) View".
    *   **List View Structure (Data Table):**
        *   **Applicant Card:** Name, Applied Date, Applied For (Job Title).
        *   **AI Match Score Column:** A circular pie chart or progress bar (e.g., Green 85%).
        *   **Tag List:** Top 3 matched skills.
        *   **Status Column:** Badge (New, AI Reviewed, Shortlisted, Rejected).
        *   **Action:** `Review Application`.
    *   **Pipeline View (Kanban):** Columns: New -> Shortlisted -> Interviewing -> Hired -> Rejected. Drag & Drop cards.

### 3.5. Candidates (`/employer/candidates` - The Talent Pool)
*   **Purpose:** A global CRM view of *every* candidate in the system, regardless of the job they applied for, or passive candidates.
*   **Layout structure:** Spreadsheet-like Data Grid with heavy filtering on the left sidebar.
*   **Components:**
    *   **Left Sidebar (Advanced AI Filters):**
        *   Search by Skill.
        *   Search by AI Category (e.g., "Frontend", "Backend").
        *   Minimum AI Global Score slider.
    *   **Main Table:**
        *   Columns: Avatar, Name, Email, Global Expertise Category, Last Active.
    *   **Candidate Quick View (Drawer/Modal):** Clicking a row slides out a panel from the right showing their parsed CV, LLM Analysis summary, and contact info, without leaving the page.

### 3.6. Tests (`/employer/tests`)
*   **Purpose:** Manage AI-generated assessments or pre-screening questions for jobs.
*   **Layout structure:** Tabbed interface (Test Library vs. Results).
*   **Components:**
    *   **Header Tabs:** `Assessment Templates`, `Completed Tests`.
    *   **Test Templates Tab:**
        *   List of active tests.
        *   **Action Button:** `+ Generate New Test with AI`.
        *   **AI Generator Modal:** Input Job Title & Requirements, select question count, choose types (Multiple Choice / Open Text), click `Generate`. Displays a preview where you can edit/delete specific questions before saving.
    *   **Completed Tests Tab:**
        *   Table: Candidate Name, Test Name, Score (e.g., 8/10), Time Taken, Action (`View Details`).
        *   **Details View:** Shows candidate's answers vs. correct answers. If open text, shows AI evaluation of the open text answer.

### 3.7. Interviews (`/employer/interviews`)
*   **Purpose:** Schedule, manage, and evaluate interviews.
*   **Layout structure:** Calendar or split-list view.
*   **Components:**
    *   **Upcoming Interviews List:**
        *   Card: Date & Time, Candidate Name, Job Position.
        *   Action: `Join Meeting` (if video integration exists) or `Open Interview Kit`.
    *   **The Interview Kit (Deep Dive Page):**
        *   This is the page the recruiter keeps open *during* the interview.
        *   **Left Sidebar:** Candidate's parsed CV and AI Summary.
        *   **Main Content:** AI-Generated Interview Questions specifically tailored to this candidate's weaknesses/strengths found in their CV analysis.
        *   **Note Area:** A large text area for the recruiter to take live notes.
        *   **Evaluation Form (Bottom):** 1-5 star ratings on Technical, Culture Fit, Communication. Button: `Submit Evaluation`.

---

## 4. Specific Action Modals & Micro-Interactions

*   **AI Analysis Loading Overlay:** When a recruiter clicks "Deep Analyze CV", a modal appears with a glowing AI icon and text: "Reading Document... Extracting Skills... Gemini is evaluating...", preventing interaction until complete.
*   **Match Breakdown Tooltip:** Hovering over an "85% Match Score" badge will show a popover:
    *   *Green Check:* Matches 5/5 required skills.
    *   *Yellow Warning:* 3 years experience (Required: 5).
    *   *Red X:* Missing specific location requirement.
*   **Destructive Action Modal:** Standardized modal for Deleting Jobs or Rejecting Candidates ("Are you sure? This cannot be undone.", with a Red `Confirm` button).

## 5. Mobile & Responsive Behaviour
*   **Top Navigation:** collapses into a standard Hamburger menu.
*   **Tables:** converts to stacked card layouts for touch friendliness.
*   **Kanban Boards:** switches to horizontal swipeable lists or vertical accordions.
