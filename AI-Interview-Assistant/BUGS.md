# PrepStack - Bug Audit Report

## Audit Summary
Audit performed on: 2026-07-23
Pages reviewed: Dashboard, Resume Lab, GitHub Scanner, LinkedIn Optimizer, Job Match Analyzer, Interview Arena, Question Bank, Career Report, Settings

## Bugs Found

### BUG-01: Camera Preview Never Shows Video
**File:** `js/interview-settings.js` (and `js/interview.js`)
**Severity:** High
**Description:** The `startPreview()` function in `interview-settings.js` calls `getUserMedia()` and attaches the stream to `video.srcObject`, but the `<video>` element's CSS has `display: none` set initially. When the stream loads, the code sets `video.style.display = 'block'` but this may be overridden by the inline style on the placeholder. The video element also lacks the `playsinline` attribute which can cause issues on mobile.
**Root Cause:** CSS display state conflict between video element and placeholder div.
**Status:** Not yet fixed

### BUG-02: Live Speech Transcript Never Updates
**File:** `js/script.js`
**Severity:** High
**Description:** The `startListening()` function initializes `SpeechRecognition` but the `recognition.onresult` handler uses `Array.from(event.results)` which may fail on some browsers. The `updateListenButton()` function references `transcriptionBox` with ID `transcriptionBox` but the HTML uses `liveTranscript`. The `isListening` flag is a module-level variable that may not be properly scoped.
**Root Cause:** ID mismatch between JS and HTML, plus potential scoping issue with `isListening`.
**Status:** Not yet fixed

### BUG-03: Setup Screen Leaks Into Active Interview
**File:** `js/interview.js`
**Severity:** High
**Description:** The `startInterview()` function hides `interviewSetup` and shows other sections, but the `interviewState.active` flag is set to `true` after the sections are shown. If an error occurs during `getUserMedia()`, the setup screen remains hidden but the interview doesn't start properly. The `resetInterview()` function properly resets all sections, but there's no guard in `askQuestion()` to check if the interview is still active.
**Root Cause:** No single source of truth for interview state; sections shown/hidden independently.
**Status:** Not yet fixed

### BUG-04: Unexplained Screen-Share Prompt
**File:** `js/interview.js`
**Severity:** Medium
**Description:** The `toggleScreenShare()` function is only called when the user clicks the screen share button. However, there may be leftover code from a previous version that calls `getDisplayMedia()` automatically. Need to verify no automatic calls exist.
**Root Cause:** Need to verify - may already be fixed.
**Status:** Needs verification

### BUG-05: Load Custom Questions Always Says None Found
**File:** `js/interview.js` (line 552-568) and `js/jobdescription.js`
**Severity:** Medium
**Description:** `loadCustomQuestions()` reads from `localStorage.getItem('customInterviewQuestions')` but the Job Match Analyzer may save under a different key. Need to verify the key name matches on both sides.
**Root Cause:** Potential localStorage key mismatch between save and load.
**Status:** Not yet fixed

### BUG-06: Career Report Metrics Stuck at "--%"
**File:** `js/report.js`
**Severity:** High
**Description:** The `loadReportData()` function calls `calculateCareerDNA(user)` which is defined in `js/dashboard.js`. If `dashboard.js` is not loaded on the report page, `calculateCareerDNA` will be undefined. The report page only loads `js/script.js` and `js/report.js`, not `js/dashboard.js`.
**Root Cause:** Missing dependency - `calculateCareerDNA` function not available on report page.
**Status:** Not yet fixed

### BUG-07: LinkedIn/GitHub Forms Don't Return Results
**File:** `js/github.js` and `js/linkedin.js`
**Severity:** High
**Description:** Need to verify API calls are firing, loading states are shown, and errors are handled. The GitHub API requires proper headers and rate limiting handling.
**Root Cause:** Need to verify - may have missing error handling or API issues.
**Status:** Needs verification

### BUG-08: Dashboard Stats Look Hardcoded
**File:** `js/dashboard.js`
**Severity:** Medium
**Description:** The dashboard calls `calculateCareerDNA(user)` which computes scores from user data. If the user has no data, scores will be 0. Need to verify the calculation is correct and data is being saved properly.
**Root Cause:** Need to verify - may already be wired correctly.
**Status:** Needs verification

### BUG-09: Device Dropdowns Stuck on "Loading..."
**File:** `js/interview-settings.js`
**Severity:** Medium
**Description:** The `enumerateDevices()` function calls `getUserMedia()` first to get permissions, then `enumerateDevices()`. If the user denies permission, the dropdowns stay on "Loading..." forever. There's no error handling for the permission denial case.
**Root Cause:** No fallback when permission is denied.
**Status:** Not yet fixed

### BUG-10: Gemini API Key Save Has No Confirmation
**File:** `js/settings.js`
**Severity:** Low
**Description:** The API key save function needs to show a success/failure toast and mask the key after saving.
**Root Cause:** Missing user feedback on save action.
**Status:** Not yet fixed

### BUG-11: Clear All My Data Has No Confirmation
**File:** `js/settings.js`
**Severity:** Medium
**Description:** The "Clear All My Data" button in the Danger Zone has no confirmation dialog before deleting all localStorage data.
**Root Cause:** Missing safety check on destructive action.
**Status:** Not yet fixed

## Summary
- Total bugs found: 11
- High severity: 5
- Medium severity: 5
- Low severity: 1
- Already potentially fixed: 2 (BUG-04, BUG-08)
</arg_value>
</write_to_file></tool_call>
