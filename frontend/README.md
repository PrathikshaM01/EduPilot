EduPilot - Six-Page Student Learning Application
================================================

This package applies the agreed, reduced project scope. It contains only these
six student-facing application pages:
1. Dashboard
2. My Learning
3. Recommendations
4. Assessments
5. Progress
6. My Profile

Removed from the application navigation and code flow:
- Public landing / home page
- Login and registration screens
- Forgot-password flow
- Separate Courses page (course catalogue is part of My Learning)
- Settings page
- Admin dashboard
- Advanced analytics features

Typography has been refined for readability: main body text uses a 15px base size, form fields and regular content are generally 13–14px, panel titles are 16–17px, and small metadata is kept around 10–12px. Mobile sizes are adjusted separately.

The six pages support the Project 3 scenario: analyse student profiles,
performance, learning preferences and progress, then provide personalised
learning resources through one intelligent learning agent.

APPLY THE PACKAGE
-----------------
1. Stop the Vite server (Ctrl+C).
2. Back up F:\EduPilot\frontend\src and F:\EduPilot\frontend\public\images.
3. Copy this package's src folder into F:\EduPilot\frontend\src and choose
   Merge/Replace. Keep your existing src\main.jsx.
4. Copy public\images into F:\EduPilot\frontend\public\images.
5. Replace F:\EduPilot\frontend\vite.config.js with the included vite.config.js.
6. Copy backend\agent.py and backend\sample_data.py to F:\EduPilot\backend,
   replacing those two files only. Keep your existing backend\app.py.
7. Ensure lucide-react is installed:
      cd F:\EduPilot\frontend
      npm.cmd install lucide-react

RUN THE APP
-----------
Terminal 1 (Flask):
   cd F:\EduPilot
   .\.venv\Scripts\python.exe backend\app.py

Terminal 2 (React):
   cd F:\EduPilot\frontend
   npm.cmd run dev

Open the Vite local URL (normally http://localhost:5173).

CURRENT IMPLEMENTATION NOTES
----------------------------
- Recommendations calls the existing Flask POST /api/recommendations endpoint.
- The recommendation agent uses simulated student/resource data for now.
- Dashboard and course progress values are demonstration data.
- The assessment quiz is a working frontend prototype; its scores are not yet
  saved to SQLite.
- Profile edits are currently held in frontend state and are not persisted.
- SQLite persistence is the next planned implementation step.
- There is no authentication, admin dashboard, settings page, or separate
  analytics module in this reduced scope.
