# StudyMate – Smart Student Planner

## Run it
```bash
npm install
npx expo start        # then press a (Android), i (iOS) or w (web)
```
Firebase settings live in `.env` (see `.env.example`). Restart Expo after editing it.

## Firebase setup
1. Firebase console > Authentication > Sign-in method: enable **Email/Password**.
2. Firestore Database: create a database, then publish `firestore.rules`
   (Rules tab, or `firebase deploy --only firestore:rules`).
   Without the rules, reads/writes fail with "permission denied".
3. No composite indexes are needed.

## Data model (Firestore)
`users/{uid}` profile · `tasks`, `subjects`, `studySessions`, `exams` (each doc has `userId`).

## How progress is calculated
- Task completion = completed tasks / all tasks.
- Study hours = length of study sessions marked **done** (tick the circle on a session).
- Daily progress = studied today / daily goal (Profile > Edit profile).
- Weekly progress = studied / planned minutes, Monday to Sunday.
