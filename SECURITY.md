# Security Policy

## Reporting a Vulnerability

If you find a security issue (such as a Firestore rules bypass or credential leak), do **not** open a public GitHub issue. Contact the repository maintainer privately via GitHub Security Advisories or email with:

- Steps to reproduce the issue
- Affected files or Firestore rules
- Any suggested fix

## Key & Secret Handling

- **Never commit `.env`, `serviceAccountKey.json`, or `.firebaserc`.** All three are listed in `.gitignore`.
- **Firebase Web Config (`EXPO_PUBLIC_FIREBASE_*`):** These values are public project identifiers bundled into the client app. Data protection depends on `firebase/firestore.rules`, not on hiding web config keys. In production, restrict your Firebase API key in Google Cloud Console.
- **AI Provider Keys (Gemini / OpenAI):** These are private secrets and must **never** be stored in `.env` or client source code. Quiz Maker uses Bring Your Own Key (BYOK), saving user keys strictly on-device with `expo-secure-store`.

## Known MVP Trade-Off

To keep v1 serverless and free to host, `firestore.rules` allow verified non-owners to increment `attemptCount` by `+1` and update rating aggregates within strict field bounds. While this blocks quiz defacement, self-rating, and out-of-range scores, a scripted client could still submit repeated attempts. For large public deployments, move counter updates into a Cloud Function and restrict quiz document updates to owners only.