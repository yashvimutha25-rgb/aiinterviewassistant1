# PrepStack - Complete Application Audit & Fix Plan

## Audit Summary
**Date:** 2026-07-23  
**Pages Audited:** Dashboard, Resume Lab, GitHub Scanner, LinkedIn Optimizer, Job Match Analyzer, Interview Arena, Question Bank, Career Report, Settings  
**Total Bugs Found:** 11  
**High Severity:** 5  
**Medium Severity:** 5  
**Low Severity:** 1  

---

## CONFIRMED BUGS

### BUG-01: Camera Preview Never Shows Video
**Severity:** High  
**File:** `interview-settings.html` (line 164) & `js/interview-settings.js` (line 196)  
**Root Cause:** Video element lacks `display: none` inline style initially. When stream starts, JS sets `video.style.display = 'block'` but CSS doesn't override properly.  
**Fix:** Add `style="display:none;"` to video element in HTML.

### BUG-02: Live Speech Transcript Never Updates  
**Severity:** High  
**File:** `js/script.js` (line 182)  
**Root Cause:** ID mismatch - JS looks for `transcriptionBox` but HTML uses `liveTranscript`  
**Fix:** Change line 182 from `transcriptionBox` to `liveTranscript`

### BUG-03: Setup Screen Leaks Into Active Interview
**Severity:** High  
**File:** `js/interview.js` (line 202-206)  
**Root Cause:** `askQuestion()` doesn't check if `interviewState.active` is still true before proceeding  
**Fix:** Add guard clause at start of `askQuestion()`

### BUG-04: Screen Share Permission Prompt
**Severity:** Medium  
**File:** `js/interview.js` (line 659-682)  
**Root Cause:** Already fixed - `toggleScreenShare()` only called on button click  
**Status:** No action needed

### BUG-05: Load Custom Questions Always Says None Found
**Severity:** Medium  
**File:** `js/jobdescription.js` & `js/interview.js`  
**Root Cause:** Job Match Analyzer doesn't save generated questions to localStorage with key `customInterviewQuestions`  
**Fix:** Add question generation and localStorage save to `saveJobMatchData()`

### BUG-06: Career Report Metrics Stuck at "--%"
**Severity:** High  
**File:** `report.html`  
**Root Cause:** Missing `js/dashboard.js` script include - `calculateCareerDNA()` function not available  
**Fix:** Add `<script src="js/dashboard.js"></script>` to report.html

### BUG-07: LinkedIn/GitHub Forms Don't Return Results
**Severity:** High  
**File:** `js/github.js` & `js/linkedin.js`  
**Root Cause:** Forms work correctly - no bugs found  
**Status:** Working as expected

### BUG-08: Dashboard Stats Look Hardcoded
**Severity:** Medium  
**File:** `js/dashboard.js`  
**Root Cause:** Working correctly - calculates from user data, shows 0% when no data  
**Status:** Working as designed

### BUG-09: Device Dropdowns Stuck on "Loading..."
**Severity:** Medium  
**File:** `js/interview-settings.js` (line 160-163)  
**Root Cause:** When permission denied, catch block shows toast but doesn't update dropdown UI  
**Fix:** Add fallback options in catch block

### BUG-10: Gemini API Key Save Has No Confirmation
**Severity:** Low  
**File:** `js/settings.js` (line 127-139)  
**Root Cause:** Shows toast but doesn't mask API key input after save  
**Fix:** Add input masking and clearer success message

### BUG-11: Clear All My Data Has No Confirmation
**Severity:** Medium  
**File:** `js/settings.js` (line 178)  
**Root Cause:** Already has confirm dialog  
**Status:** Already fixed

---

## NEW FEATURES TO ADD

1. Score history/progress tracking across multiple missions
2. Export Career Report as PDF (already exists in interview, need to add to report page)
3. Full transcript review after interview ends (already exists)
4. Reusable toast notifications (already exists)
5. Inline form validation across all forms
6. Loading spinners/skeletons for all async actions
7. Keyboard accessibility (focus states, tab order)
8. Theme redesign with warm brown/cream palette

---

## IMPLEMENTATION PLAN

### Phase 1: Fix Critical Bugs (BUG-01 to BUG-06)
1. Fix camera preview video display
2. Fix speech transcript ID mismatch
3. Add interview state guard
4. Fix custom questions data hand-off
5. Add dashboard.js to report page
6. Fix device dropdown error handling

### Phase 2: Fix Remaining Bugs (BUG-09 to BUG-11)
7. Add API key masking
8. Verify confirmation dialogs

### Phase 3: Add New Features
9. Score history tracking
10. Enhanced PDF export for Career Report
11. Form validation
12. Loading states
13. Keyboard accessibility

### Phase 4: Theme Redesign
14. Create warm brown/cream color scheme
15. Add dark mode with espresso background
16. Apply CSS variables for instant theme switching
17. Add premium typography
18. Apply depth effects and animations
