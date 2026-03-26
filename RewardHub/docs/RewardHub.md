Project Context
## Codebase to modify:
- frontend codebase: RJ_Aditya_More>RewardHub
- backend codebase: BE_Aditya_More>RewardHub

Building a Squid Game-themed daily rewards platform called RewardHub. Users play daily games, complete missions, maintain streaks, and earn coin rewards. The frontend displays data fetched from the backend — it never calculates or stores reward state as source of truth.

Tech Stack

Frontend: React (JSX), React Router v6, Axios, Lottie-react
Backend: Node.js, Express, MongoDB Atlas (Mongoose), Firebase Admin SDK
Auth: Firebase Authentication (Email/Password + Google Sign-In)
Styling: Inline styles + CSS-in-JS (no Tailwind, no external UI libraries)


Existing Work
A landing page component (RewardHub.jsx) already exists with:

Navbar with "Enter the Game" button
Hero section with Circle Guard + Front Man mascot images
Missions preview, streak section, reward tiers, footer
Character images imported from src/assets/
Global CSS animations: float, pulse, darkPulse, fadeSlideUp, floatSway, breathe, rotateSlow, gridMove, streakPulse, scanline
Color variables: --pink: #FF0055, --teal: #00E5CC, --gold: #FFB800, --dark: #060608
Fonts: Bebas Neue, Rajdhani, Share Tech Mono (via Google Fonts)


Project Structure
Set up the following folder structure exactly:
src/
  assets/
    circle-guard.png
    frontman.png
    square-guard.png
    triangle-guard.png
  components/
    ProtectedRoute.jsx
    LoadingScreen.jsx
    Navbar.jsx
  pages/
    Landing.jsx           (existing RewardHub.jsx moved here)
    Auth.jsx
    Onboarding.jsx
    Dashboard.jsx
  context/
    AuthContext.jsx
  hooks/
    useAuth.js
  utils/
    api.js                (Axios instance with interceptors)
  firebase.js
  App.jsx
  main.jsx

backend/
  middleware/
    verifyToken.js
  models/
    User.js
    Mission.js
  routes/
    auth.js
    missions.js
    rewards.js
  utils/
    playerNumber.js
  firebase-admin.js
  db.js
  server.js
  .env

Environment Variables
Frontend .env:
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_API_URL=http://localhost:5000
Backend .env:
PORT=5000
MONGODB_URI=
FIREBASE_PROJECT_ID=
FIREBASE_PRIVATE_KEY=
FIREBASE_CLIENT_EMAIL=

Data Architecture
Critical Rule — Source of Truth
All reward points, streaks, mission progress, and coin balances are owned and calculated exclusively by the backend.

Frontend NEVER calculates reward points
Frontend NEVER stores reward state as source of truth
Frontend NEVER modifies mission progress locally
Frontend ONLY fetches data from backend APIs and displays it
Frontend ONLY triggers actions via API calls (claim, complete, skip)
Backend is the single source of truth for everything reward-related


MongoDB Collections

users collection

js
```
{
  uid:                  String, required, unique,  // Firebase UID
  playerNumber:         Number, required, unique,  // 4-digit, 1000-9999
  displayName:          String, required,
  email:                String, required,
  photoURL:             String,
  provider:             String,                    // "google" or "email"
  coinBalance:          Number, default: 0,
  streakCount:          Number, default: 0,
  lastClaimedAt:        Date,                      // last daily reward claim
  onboardingComplete:   Boolean, default: false,
  onboardingSkipped:    Boolean, default: false,
  gamePreferences:      [String], default: [],
  createdAt:            Date, default: Date.now
}
dailyrewards collection (already exists)
js{
  email:      String,
  day:        Number,
  reward:     Number,
  claimedAt:  Date,
  status:     String,   // "claimed"
  createdAt:  Date,
  updatedAt:  Date
}
missions collection (already exists)
Documents in this collection follow this exact format:
json{
  "_id": { "$oid": "677cf20da1ca4ca2cfa85701" },
  "Mission": "Play 25 times",
  "count": 25,
  "type": "Daily",
  "reward": "500",
  "Image": "",
  "mission_name": "Play5min"
}
Field explanations:

Mission — human readable description shown to user
count — target count required to complete the mission
type — "Daily", "Weekly", or "Streak"
reward — coin reward as string, convert to Number when processing
Image — currently empty, reserved for future use
mission_name — unique identifier for the mission

user_missions collection (new)
js{
  uid:              String, required,   // Firebase UID
  mission_name:     String, required,   // matches missions.mission_name
  progress:         Number, default: 0, // current progress toward count
  completed:        Boolean, default: false,
  completedAt:      Date,
  rewardClaimed:    Boolean, default: false,
  claimedAt:        Date,
  createdAt:        Date, default: Date.now
}
```

---

## Firebase Setup (Frontend)

Create `src/firebase.js`:
- Initialize Firebase app using environment variables
- Export `auth` instance
- Export `googleProvider` (GoogleAuthProvider)
- Export the following from `firebase/auth`:
  `signInWithPopup`, `createUserWithEmailAndPassword`,
  `signInWithEmailAndPassword`, `signOut`, `onAuthStateChanged`

---

## Axios Instance

Create `src/utils/api.js`:
- Create Axios instance with `baseURL` from `VITE_API_URL`
- Add request interceptor that automatically attaches Firebase ID token to every request:
```
  Authorization: Bearer <token>

Use auth.currentUser.getIdToken(true) to always get a fresh token
Export the instance as default


Auth Context
Create src/context/AuthContext.jsx:

Wrap app with AuthProvider
State to track:

currentUser — Firebase user object (null if not logged in)
userProfile — MongoDB user document (null if not fetched)
loading — boolean, true until Firebase onAuthStateChanged fires first time


On auth state change:

If user exists: call GET /api/auth/me, store result in userProfile
If user is null: clear userProfile


loading must remain true until onAuthStateChanged fires at least once
Export useAuth hook returning { currentUser, userProfile, loading, setUserProfile }


Backend — Firebase Admin
Create backend/firebase-admin.js:

Initialize Firebase Admin SDK once using environment variables
Use credential.cert() with FIREBASE_PROJECT_ID, FIREBASE_PRIVATE_KEY, FIREBASE_CLIENT_EMAIL
Export admin instance
Guard against multiple initializations


Backend — Token Middleware
Create backend/middleware/verifyToken.js:

Extract Bearer token from Authorization header
Verify using admin.auth().verifyIdToken(token)
Attach decoded token as req.user
Return 401 with message if token is missing or invalid


Backend — Player Number Utility
Create backend/utils/playerNumber.js:

Generate random integer between 1000 and 9999
Query MongoDB to check if that number exists in users collection
If collision found, recurse until a unique number is found
Export as generateUniquePlayerNumber()


Backend — Auth Routes
Create backend/routes/auth.js with these endpoints, all using verifyToken middleware:
POST /api/auth/register

Extract uid, email, displayName, photoURL, providerData from decoded Firebase token
Check if user already exists in MongoDB by uid
If exists: return existing user profile (do not create duplicate)
If not exists:

Call generateUniquePlayerNumber()
Create user document with all fields
Return newly created user profile


This endpoint must be idempotent

GET /api/auth/me

Find user by uid from decoded token
Return user profile
Return 404 if not found

PATCH /api/auth/update-profile

Accept displayName and gamePreferences in request body
Update user document
Return updated user

PATCH /api/auth/onboarding-complete

Set onboardingComplete: true on user document
Return updated user

PATCH /api/auth/onboarding-skip

Set onboardingSkipped: true on user document
Return updated user


Backend — Mission Routes
Create backend/routes/missions.js:
GET /api/missions

Requires verifyToken middleware
Fetch all documents from missions collection
For each mission, fetch the user's corresponding user_missions document
Return combined array in this exact format:

json[
  {
    "_id": "677cf20da1ca4ca2cfa85701",
    "Mission": "Play 25 times",
    "count": 25,
    "type": "Daily",
    "reward": "500",
    "Image": "",
    "mission_name": "Play5min",
    "progress": 12,
    "completed": false,
    "rewardClaimed": false
  }
]

progress, completed, rewardClaimed come from user_missions
If no user_missions record exists for a mission, default to progress: 0, completed: false, rewardClaimed: false

POST /api/missions/claim/:mission_name

Requires verifyToken middleware
Find the mission definition in missions collection
Find user's user_missions record for this mission
Validate: mission must be completed: true and rewardClaimed: false
If invalid: return 400 with reason
If valid:

Set rewardClaimed: true, set claimedAt
Add reward amount (as Number) to user's coinBalance
Return { success: true, coinsEarned: Number, newBalance: Number }




Backend — Rewards Routes
Create backend/routes/rewards.js:
GET /api/rewards/daily-status

Requires verifyToken middleware
Find user document to get lastClaimedAt and streakCount
Determine if user has claimed today (compare lastClaimedAt to today's date)
Return:

json{
  "canClaim": true,
  "streakCount": 4,
  "lastClaimedAt": "2026-03-25T06:08:31.361Z",
  "todayReward": 75
}

todayReward is calculated based on streak day (day 1-4: 25 coins, day 5-6: 75 coins, day 7: 150 coins, then resets)

POST /api/rewards/claim-daily

Requires verifyToken middleware
Check if user already claimed today — if yes, return 400
Check if streak is broken (more than 24 hours since last claim) — if yes, reset streakCount to 0
Create new document in dailyrewards collection
Increment streakCount by 1
Update lastClaimedAt to now
Add daily reward coins to user's coinBalance
Check and update all streak-based missions in user_missions
Return:

json{
  "success": true,
  "coinsEarned": 75,
  "newStreak": 5,
  "newBalance": 325,
  "missionsUpdated": ["Streak5Days"]
}
```

---

## Frontend — LoadingScreen Component

Create `src/components/LoadingScreen.jsx`:
- Full screen overlay: `position: fixed`, `inset: 0`, `z-index: 999`, background `#060608`
- Center a Lottie animation using `lottie-react`
- Accept `animationData` prop (Lottie JSON)
- Accept `onComplete` callback prop, fires when animation finishes
- Show "LOADING..." text below animation in Bebas Neue, teal color, letter-spacing 0.3em
- Use a placeholder div if no `animationData` provided (pulsing circle, 3 second timeout)

---

## Frontend — Auth Page

Create `src/pages/Auth.jsx`:

### Layout
- Full page, dark background `#060608`
- Two column grid on desktop, single column on mobile
- Left column: Circle Guard image with float animation, pink glow drop-shadow, player number "?" watermark behind it
- Right column: auth form

### Form Design
- REWARDHUB logo with ○△□ icons at top (same style as Navbar)
- Tagline: "You have been selected" — italic Rajdhani, muted color
- Google Sign-In button full width, pink background, Bebas Neue font
- Divider: `——— or ———` in muted color
- Fields: Display Name (register only, hidden in login mode), Email, Password
- Submit button: "ENTER THE GAME" (register) / "REPORT FOR DUTY" (login)
- Toggle link at bottom: "Already a player? Login →" / "New recruit? Register →"
- Inline error messages below each field in `#FF0055`

### Auth Logic

**Email/Password Register:**
1. Call Firebase `createUserWithEmailAndPassword`
2. Get ID token
3. Call `POST /api/auth/register`
4. Store profile in AuthContext via `setUserProfile`
5. Navigate based on onboarding status

**Email/Password Login:**
1. Call Firebase `signInWithEmailAndPassword`
2. Get ID token
3. Call `GET /api/auth/me`
4. Store profile in AuthContext
5. Navigate based on onboarding status

**Google Sign-In:**
1. Call `signInWithPopup` with googleProvider
2. Detect first login: `user.metadata.creationTime === user.metadata.lastSignInTime`
3. Call `POST /api/auth/register` (handles both new and returning)
4. Store profile in AuthContext
5. Navigate based on onboarding status

**Navigation logic (used after all auth methods):**
```
if (!onboardingComplete && !onboardingSkipped) → /onboarding
else → /dashboard
```

**Error message mapping:**
- `auth/email-already-in-use` → "This email is already registered"
- `auth/wrong-password` → "Incorrect password"
- `auth/user-not-found` → "No account found with this email"
- `auth/weak-password` → "Password must be at least 6 characters"
- `auth/popup-closed-by-user` → "Google sign-in was cancelled"
- Network error → "Unable to connect. Please try again."

---

## Frontend — Onboarding Page

Create `src/pages/Onboarding.jsx`:

### Structure
- Full screen, dark background
- 4 steps, one visible at a time
- Progress dots at top: 4 dots, active = pink filled, completed = teal filled, upcoming = grey outline
- Circle Guard image present on every screen with float animation and pink glow
- Each step animates in with `fadeSlideUp`
- "Skip for now →" text link fixed to top right corner on every step

### Step 1 — Player Assignment
- Guard dialogue bubble: "Welcome. You have been selected."
- Heading: "YOUR PLAYER NUMBER" in Bebas Neue
- Display `userProfile.playerNumber` as large badge: `#4521`
- Badge style: dark card, pink border glow, Bebas Neue font, large size
- Subtext: "This is your identity in the game. Remember it." in muted Rajdhani
- Button: "ACKNOWLEDGE" → advance to step 2

### Step 2 — Display Name
- Guard dialogue bubble: "What do they call you?"
- Heading: "YOUR IDENTITY"
- Input pre-filled with `userProfile.displayName`, user can edit
- Input styled dark with pink focus border
- Subtext: "Other players will know you by this name"
- Button: "CONFIRM IDENTITY" → call `PATCH /api/auth/update-profile` with new displayName, advance to step 3

### Step 3 — Game Preferences
- Guard dialogue bubble: "Choose your battles wisely."
- Heading: "CHOOSE YOUR GAMES"
- Four selectable cards in a 2x2 grid:
  - 🔴 Red Light Green Light
  - 🍪 Dalgona Challenge
  - 🌉 Glass Bridge
  - 🎱 Marble Dealer
- Selected state: pink border + glow + dark pink background tint
- Multiple selection allowed
- Subtext: "You can change this later in settings"
- Button: "CONFIRM SELECTION" → call `PATCH /api/auth/update-profile` with gamePreferences, advance to step 4

### Step 4 — Mission Briefing
- Guard dialogue bubble: "The rules are simple. Follow them."
- Heading: "SURVIVAL RULES"
- Three rule cards displayed vertically:
  - Circle icon: "Claim your daily reward every single day"
  - Triangle icon: "Complete missions to earn coins"
  - Square icon: "Break your streak and you start over"
- Subtext: "The game begins now. Don't waste your chance."
- Button: "BEGIN" (pink, glowing) → call `PATCH /api/auth/onboarding-complete`, navigate to `/dashboard`

### Skip Behavior
- Clicking "Skip for now →" at any step:
  - Call `PATCH /api/auth/onboarding-skip`
  - Navigate to `/dashboard`

---

## Frontend — Protected Route

Create `src/components/ProtectedRoute.jsx`:
- If `loading` is true → render LoadingScreen with placeholder animation
- If `currentUser` is null → redirect to `/auth`
- If user is logged in but `onboardingComplete` and `onboardingSkipped` are both false → redirect to `/onboarding`
- Otherwise → render children

---

## Frontend — Dashboard Shell

Create `src/pages/Dashboard.jsx`:
- Full page dark theme matching landing page
- Navbar with player number, coin balance, logout button
- Welcome heading: "WELCOME BACK, PLAYER #[playerNumber]"
- Coin balance display with gold star icon
- Streak counter display
- Four placeholder cards for: Daily Claim, Active Missions, Games, Leaderboard
- On mount: fetch from `GET /api/rewards/daily-status` and `GET /api/missions`
- Display real streak count and whether daily reward is available
- All data fetched from backend — nothing hardcoded

---

## Frontend — App Router

Create `src/App.jsx` with React Router v6:
```
/              → Landing (public)
/auth          → Auth page (redirect to /dashboard if already logged in)
/onboarding    → Onboarding (protected)
/dashboard     → Dashboard (protected)
"Enter the Game" Button Behavior (on Landing page)

Show full screen LoadingScreen component
Simultaneously resolve Firebase auth state
Wait for BOTH: animation complete AND auth state resolved
Then navigate:

Not logged in → /auth
Logged in, !onboardingComplete && !onboardingSkipped → /onboarding
Logged in, onboarding done or skipped → /dashboard




Implementation Rules

Never hardcode Firebase config, MongoDB URI, or any secrets
All protected API endpoints must use verifyToken middleware — no exceptions
Firebase Admin SDK must be initialized exactly once in backend/firebase-admin.js
POST /api/auth/register must be fully idempotent — multiple calls for same user never create duplicates
Auth context loading must stay true until onAuthStateChanged fires for the first time — prevents flash of wrong page on refresh
Always use currentUser.getIdToken(true) (force refresh) in Axios interceptor to prevent expired token errors
Frontend must never calculate streaks, coin balances, or mission progress — only display what the backend returns
The Lottie animation JSON file will be provided separately — use placeholder pulsing animation if file is not present
All API error responses must return { error: string } format consistently
Mongoose models must use strict schema validation — no extra fields allowed without explicit schema definition