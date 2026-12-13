# Quiz Maker

An open-source, cross-platform mobile app for creating, sharing, and taking multiple-choice quizzes. Built with plain JavaScript, React Native, Expo Go (SDK 58), and the Firebase JS SDK (Authentication + Cloud Firestore).

## Features

- **Verified Accounts:** Email/password sign-up, native Firebase email verification gate, password recovery, and persistent login sessions via `AsyncStorage`.
- **Explore & Bottom Sheet Filters:** Paginated community feed (12 quizzes per load with pull-to-refresh), sorting by **Newest**, **Top-Rated**, or **Most-Attempted**, and exact-match filtering by `major`, `courseCode`, or lowercase `tags` (one filter + one sort per query).
- **Interactive Quiz Runner:** Distraction-free single-question gameplay (tab bar auto-hides), smooth progress bar, slide transitions, exit confirmation dialog, animated SVG score ring, answer review, and private immutable attempt history.
- **Anti-Spam Ratings:** Deterministic `{quizId}_{userId}` rating documents prevent duplicate ratings, block self-rating, and recalculate averages inside Firestore transactions.
- **Manual & AI Quiz Creation:** Unified Quiz Editor for creating, editing, and reviewing AI drafts (1–50 questions, 2–4 options, full validation, and single-question AI regeneration).
- **Multimodal AI Drafts (BYOK):** Generate 1–15 editable draft questions from a topic, camera/gallery photos (up to 3 images), or a PDF / TXT / MD file (max 5 MB). Uses Bring Your Own Key (Google Gemini `gemini-3.5-flash-lite` or OpenAI `gpt-4o-mini`) stored encrypted on-device with `expo-secure-store`.
- **4 Color Schemes & Tactile UI:** Includes **Light Theme**, **Dark Theme**, **CyberPunk**, and **Barbie** palettes persisted in `AsyncStorage`, `Plus Jakarta Sans` typography, skeleton loaders, haptic feedback, and toast notifications.

## Prerequisites

- **Node.js 22.13+** (even major version)
- **Expo Go** installed on Android or iOS (SDK 58 compatible)
- A free **Firebase** project (Authentication + Cloud Firestore enabled)

## Local Setup

1. **Clone and install dependencies:**
   ```bash
   git clone <your-repo-url>
   cd quiz-maker
   npm install