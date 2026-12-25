# Expo Firebase Auth Demo

A React Native app with Firebase authentication and a "Letters to Future Self" feature. Users write a letter, choose when it unlocks, and receive a notification when it is ready to open.

Built with React Native (Expo), TypeScript and Firebase.

<p align="center">
  <img src="docs/screenshots/sign-in.png" height="300" />
  <img src="docs/screenshots/home.png" height="300" />
  <img src="docs/screenshots/write.png" height="300" />
  <img src="docs/screenshots/letters.png" height="300" />
  <img src="docs/screenshots/letter.png" height="300" />
</p>

## Features

- **Authentication:** sign up, sign in, password reset and persistent sessions using Firebase Auth and AsyncStorage
- **Letters to Future Self:** letters stay sealed until a chosen unlock time (1 week, 1 month, 3 months, or a 1-minute demo option)
- **Reflection prompts:** optional writing prompts
- **Real-time updates:** the letters list and countdowns update live using Firestore `onSnapshot`
- **Scheduled notifications:** a local notification is scheduled for each letter's unlock time; tapping it opens that letter directly
- **Security rules:** users can only access their own data, sealed letters cannot be edited, and letters can only be marked as opened after their unlock time

## Design Decisions

- **Engagement without pressure:** no streaks, badges or recurring reminders. The only notification is the one the user requests.
- **Contextual permissions:** notification permission is requested when the user seals their first letter rather than at launch.
- **Graceful fallback:** if notifications are denied, letters still save and unlock as expected.
- **Demo mode:** the 1-minute option allows the full flow to be tested without waiting.
- **Data isolation:** letters are stored under `users/{uid}/letters` and protected by [`firestore.rules`](firestore.rules), enforced server-side.

## Tech Stack

| Area | Tools |
| --- | --- |
| Framework | React Native, Expo, Expo Router |
| Language | TypeScript |
| Backend | Firebase Authentication, Cloud Firestore |
| Native modules | expo-notifications, AsyncStorage |
| Build | Expo development build (Android) |

## Project Structure

```
src/
├── app/
│   ├── (app)/                 # Authenticated screens
│   │   ├── index.tsx          # Home
│   │   ├── write-letter.tsx   # Write and seal a letter
│   │   ├── letters.tsx        # Letters list with countdowns
│   │   └── letter/[id].tsx    # Letter detail
│   ├── sign-in.tsx
│   ├── sign-up.tsx
│   ├── forgot-password.tsx
│   └── _layout.tsx            # Route protection based on auth state
├── context/AuthContext.tsx    # Auth state provider
├── utils/                     # Notifications, time formatting, error handling
└── constants/                 # Shared styles
firebaseConfig.ts
firestore.rules
```

## Getting Started

**Prerequisites:** Node.js (LTS), Android Studio with an emulator, and a Firebase project.

1. Clone the repository and install dependencies:
   ```bash
   git clone https://github.com/samiya-i27/expo-firebase-auth-demo.git
   cd expo-firebase-auth-demo
   npm install
   ```
2. In the Firebase console, enable **Email/Password** authentication and create a **Firestore** database.
3. Copy `.env.example` to `.env` and add your Firebase web app configuration.
4. Publish the contents of `firestore.rules` under **Firestore > Rules**.
5. Start an Android emulator and run:
   ```bash
   npx expo run:android
   ```

**Note for Windows:** keep the project in a short path (e.g. `C:\dev\app`). Android native builds can fail when file paths exceed 260 characters.

## Future Improvements

- Mood tagging to track reflection over time
- AI-generated reflection prompts
- iOS support