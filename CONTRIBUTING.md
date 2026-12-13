# Contributing to Quiz Maker

Thanks for helping improve Quiz Maker. This project is designed to stay clean, readable, and beginner-friendly.

## Local Setup

Follow the setup steps in [README.md](./README.md) using your own Firebase test project. Never run local tests against another person's production database.

## Git Workflow

1. Create a short-lived branch from `main`:
   - `feat/your-feature`
   - `fix/bug-name`
   - `docs/doc-update`
2. Keep commits focused and use conventional prefixes (`feat:`, `fix:`, `docs:`, `refactor:`).
3. Open a Pull Request explaining what changed and how you tested it in Expo Go.

## Code Guidelines

- **Plain JavaScript only:** Do not add TypeScript so beginners can read and edit files easily.
- **Stay theme-aware:** Never hardcode colors inside screens. Always use tokens from `useTheme()` (`background`, `surface`, `text`, `textMuted`, `border`, `accent`, `accentText`, `accentSoft`, `danger`, `dangerSoft`, `success`, `warning`).
- **Keep state simple:** Use React Context only for global state (`AuthContext`, `ThemeContext`, `ToastContext`). Keep forms, filters, and active quizzes in local component state.
- **Avoid live feed listeners:** Use one-time paginated `getDocs()` fetches with pull-to-refresh instead of `onSnapshot` on shared collections.
- **Separate UI from network logic:** Keep Firestore and AI API calls inside `src/services/`.

## Testing Before Opening a PR

- Run `npx expo-doctor` and resolve any package warnings.
- Test your changes on a real phone in Expo Go across both a light and a dark theme.
- If you edit `firebase/firestore.rules` or `firebase/firestore.indexes.json`, deploy them and test both allowed and blocked actions.

## PR Checklist

- [ ] No `.env`, `serviceAccountKey.json`, `.firebaserc`, or API keys included in the commit
- [ ] All screens respect active theme tokens
- [ ] Form validation blocks invalid payloads before Firestore writes
- [ ] Tested locally in Expo Go