# Firebase Setup Guide

## Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Create a project"
3. Enter project name: "Kas Manajemen Aplikasi"
4. Accept the terms and create the project
5. Wait for the project to be created (about 1-2 minutes)

## Step 2: Get Your Firebase Configuration

1. In the Firebase Console, click the Settings icon (gear icon) in the top left
2. Select "Project settings"
3. Scroll down to "Your apps" section
4. If you don't see a web app, click "Add app" and select the web icon (</>)
5. Register the app with any name (e.g., "Kas Manajemen Web")
6. Copy the entire Firebase config object - it should look like this:

\`\`\`javascript
const firebaseConfig = {
  apiKey: "AIzaSyD...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123def456"
};
\`\`\`

## Step 3: Set Up Environment Variables in v0

1. In the v0 chat, open the **Vars** section (left sidebar)
2. Add each variable with its corresponding value from your Firebase config:

| Variable Name | Value |
|---|---|
| NEXT_PUBLIC_FIREBASE_API_KEY | Copy the `apiKey` value |
| NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN | Copy the `authDomain` value |
| NEXT_PUBLIC_FIREBASE_PROJECT_ID | Copy the `projectId` value |
| NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET | Copy the `storageBucket` value |
| NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID | Copy the `messagingSenderId` value |
| NEXT_PUBLIC_FIREBASE_APP_ID | Copy the `appId` value |

**Important:** Make sure you use the exact values from your Firebase config!

## Step 4: Enable Firestore Database

1. In the Firebase Console, go to "Firestore Database"
2. Click "Create database"
3. Choose "Start in test mode" (for development)
4. Select your preferred location (e.g., `us-central1` or your nearest region)
5. Click "Create"
6. Wait for the database to initialize

## Step 5: Enable Authentication

1. In the Firebase Console, go to "Authentication"
2. Click the "Sign-in method" tab
3. Click "Email/Password"
4. Enable "Email/Password" toggle
5. Click "Save"

## Step 6: Create Demo User (Optional)

1. In the Firebase Console Authentication page, click the "Users" tab
2. Click "Add user"
3. Email: `demo@example.com`
4. Password: `password123`
5. Click "Add user"

This demo account can be used to test the application.

## Step 7: Enable Firestore Collections (Optional)

The app will automatically create the necessary collections when data is added. However, you can pre-create them:

1. In Firestore, create these collections:
   - `users`
   - `students`
   - `cash`
   - `payments`
   - `expenses`
   - `history`

These collections will be populated as you use the application.

## Troubleshooting

### Error: "Firebase: Error (auth/api-key-not-valid)"
- Double-check all your environment variables are correctly copied
- Refresh the page after adding variables to v0
- Make sure there are no extra spaces or quotes in the values

### Error: "__FIREBASE_DEFAULTS__ cannot be accessed on the client"
- This means the environment variables haven't loaded yet
- Refresh the page
- Make sure all NEXT_PUBLIC_* variables are set in the Vars section

### Can't access Firestore
- Verify you've enabled Firestore Database in Firebase Console
- Check that the database is in "test mode" for development
- Make sure the collections exist or will be created when data is added

## Next Steps

After setting up Firebase, you can:
1. Download the application ZIP file from v0
2. Deploy to Vercel (recommended) or your preferred hosting
3. Start using the application to manage class cash
