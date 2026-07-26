# PrepStack - AI Career Training System

A modern, premium AI-powered career preparation platform built with **HTML, CSS, JavaScript, and C++** — no frameworks required.

## What is PrepStack?

PrepStack is your personal **AI Career Operating System** that gamifies your journey from resume to offer letter. Built with a premium SaaS aesthetic featuring pastel gradients, glassmorphism, and smooth animations.

### Core Features

- **Career DNA Scanner** — Complete profile analysis with radar charts
- **AI Career Twin** — Personal AI interviewer that adapts to your skill level
- **Resume Lab** — Upload resume and get instant ATS score
- **GitHub Scanner** — Analyze your GitHub profile strength
- **LinkedIn Optimizer** — Get LinkedIn profile optimization tips
- **Job Match Analyzer** — Compare resume against job descriptions
- **Interview Arena** — Practice with STT/TTS/webcam integration
- **Interview Settings** — Configure devices, personalities, and quality
- **Career Report** — Detailed performance breakdown
- **Recruiter Control Room** — See yourself through recruiter's eyes
- **Learning Roadmap** — Personalized improvement plan
- **Password Reset** — Secure forgot password flow with CAPTCHA

## Design Philosophy

PrepStack features a **premium SaaS design** with:

- **Color Palette**: Lavender, sky blue, mint, soft cyan, off-white
- **Effects**: Glassmorphism, animated pastel gradients, floating particles
- **Typography**: Poppins font with gradient text effects
- **Animations**: Smooth transitions, hover effects, subtle glows
- **Dark/Light Theme**: Professional AI startup aesthetic
- **Logo**: Custom SVG with neural network + "IV" monogram

## Quick Start

1. **Open `index.html`** in your browser (Chrome/Edge/Firefox recommended)
2. **Register** a new account
3. **Complete missions** to level up your Career DNA
4. **Upload resume** in Resume Lab
5. **Scan GitHub** profile
6. **Optimize LinkedIn**
7. **Analyze job matches**
8. **Configure Interview Settings** - Choose AI personality, test devices
9. **Enter Interview Arena** with AI Career Twin
10. **View Career Report** with Recruiter Control Room

### For AI-Powered Interviews (Optional)

1. Go to **Settings** → **AI API Key**
2. Get a free API key from [Google AI Studio](https://aistudio.google.com/apikey)
3. Paste the key and save
4. Interviews will use Gemini AI for personalized questions

## Authentication

- **Persistent login** across page refreshes
- **Session management** with localStorage
- **Protected routes** redirect to login if not authenticated
- **Toast notifications** for login/register feedback
- **Error handling** for invalid credentials
- **Forgot Password** with CAPTCHA verification
- **Secure password reset** flow

## Interview Features

### Interview Settings Page
- **AI Interviewer Personalities**: Professional Male, Professional Female, Friendly Coach, Senior Technical, HR Interviewer
- **Device Selection**: Camera, microphone, and speaker selection
- **Camera Preview**: Test your camera before interview
- **Audio Level Monitor**: Real-time microphone input visualization
- **Connection Status**: Monitor internet quality
- **Background Blur**: Toggle background blur (if supported)
- **Noise Suppression**: Reduce background noise

### Virtual Interview Room
- **AI Interviewer Panel**: Animated avatar with speaking indicators
- **Candidate Webcam Panel**: Your video feed with screen share indicator
- **Live Transcript**: Real-time speech-to-text display
- **Interview Timer**: Track interview duration
- **Question Counter**: Progress through questions
- **Control Buttons**:
  - Camera toggle
  - Microphone toggle
  - Speaker toggle
  - Screen sharing (entire screen, window, or tab)
  - Fullscreen mode
  - End interview
- **AI Status Indicators**: Ready, Listening, Thinking, Speaking
- **Voice Wave Animations**: Visual feedback when AI speaks

### AI Interviewer Personalities
Each personality has unique:
- Voice characteristics (pitch, rate)
- Professional avatar
- Speaking style and tone
- Greeting message
- Interview approach

### Screen Sharing
- Share entire screen
- Share specific window
- Share browser tab
- Visual indicator when active
- Easy stop sharing

### Speech Features
- **Speech-to-Text**: Answer questions using your voice
- **Text-to-Speech**: AI asks questions naturally
- **Live Transcription**: See your speech in real-time
- **Voice Wave Animations**: Visual feedback for AI speech
- **AI Speaking Indicator**: Animated avatar when AI talks

## Project Structure

```
AI-Interview-Assistant/
├── index.html              # Landing page with PrepStack branding
├── login.html              # Login page with forgot password link
├── register.html           # Registration page
├── forgot-password.html    # Password reset with CAPTCHA
├── dashboard.html          # Career Command Center
├── interview-settings.html # Interview configuration page
├── interview.html          # Interview Arena with virtual room
├── resume.html             # Resume Lab
├── github.html             # GitHub Scanner
├── linkedin.html           # LinkedIn Optimizer
├── job-description.html    # Job Match Analyzer
├── report.html             # Career Report with Recruiter Control Room
├── settings.html           # Settings
│
├── css/
│   ├── style.css           # Premium pastel global styles
│   └── dashboard.css       # Dashboard styles with glassmorphism
│
├── js/
│   ├── script.js           # Global utilities (STT/TTS/webcam/particles)
│   ├── auth.js             # Registration, login, logout, session
│   ├── forgot-password.js  # CAPTCHA and password reset flow
│   ├── dashboard.js        # Career DNA calculation
│   ├── resume.js           # Resume parsing & ATS scoring
│   ├── github.js           # GitHub API integration
│   ├── linkedin.js         # LinkedIn profile analysis
│   ├── jobdescription.js   # Job description matching
│   ├── gemini.js           # Gemini API helper
│   ├── interview-settings.js # Device selection & personality config
│   ├── interview.js        # Interview flow with virtual room
│   ├── report.js           # Report display & Recruiter Control Room
│   └── settings.js         # Settings page logic
│
├── cpp/
│   ├── resume_analyzer.cpp     # C++ resume parser
│   ├── ats_scorer.cpp          # C++ ATS scoring
│   └── interview_evaluator.cpp # C++ answer evaluation
│
├── include/
│   └── resume_analyzer.h       # C++ header
│
├── data/
│   ├── questions.json      # Interview question bank
│   ├── reports.json        # Sample reports
│   ├── resume.json         # Sample resume
│   └── users.json          # User accounts
│
├── images/
│   └── logo.svg            # Custom PrepStack logo
│
└── README.md               # This file
```

## Branding

- **Name**: PrepStack
- **Logo**: Custom SVG with neural network nodes + "IV" monogram
- **Colors**: Pastel purple, blue, cyan gradients
- **Typography**: Poppins font family
- **Style**: Premium SaaS with glassmorphism and soft shadows

## Testing

1. **Register** a new account
2. **Login** and stay logged in after refresh
3. **Dashboard** shows Career DNA with pastel effects
4. **Resume Lab**: Upload .txt file for ATS analysis
5. **GitHub Scanner**: Enter username (e.g., "octocat")
6. **LinkedIn Optimizer**: Enter headline and skills
7. **Job Match Analyzer**: Paste job description
8. **Interview Settings**: Choose personality, test devices
9. **Interview Arena**: Start mission with webcam/mic/screen share
10. **Career Report**: View report with Recruiter Control Room
11. **Settings**: Add Gemini API key
12. **Forgot Password**: Test CAPTCHA and reset flow

## Technical Features

### Browser APIs Used
- **WebRTC**: Camera, microphone, screen sharing
- **Speech Recognition**: Speech-to-text for answers
- **Speech Synthesis**: Text-to-speech for AI questions
- **MediaDevices**: Device enumeration and selection
- **Fullscreen API**: Immersive interview experience
- **LocalStorage**: Persistent data and settings
- **Fetch API**: GitHub integration and question loading

### Animations
- Voice wave animations for AI speech
- Ripple effects on AI avatar
- Shimmer effects on progress bars
- Smooth transitions on all interactive elements
- Floating particles in background
- Glassmorphism with backdrop blur

### Responsive Design
- Mobile-friendly sidebar
- Adaptive grid layouts
- Touch-friendly controls
- Responsive video panels
- Flexible interview controls

## Browser Compatibility

- **Chrome/Edge**: Full support (recommended)
- **Firefox**: Full support
- **Safari**: Partial support (some WebRTC features limited)
- **Mobile browsers**: Basic support (camera/mic may vary)

## License

This is a college project created for learning purposes. Free to use, modify, and share.

---

**Built for students preparing for placements**

**PrepStack** — Your AI Career Operating System
