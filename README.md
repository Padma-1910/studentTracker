# Student Tracker - Liquid Glass Edition

A premium, high-fidelity academic performance tracker built with React Native. Features a stunning "Liquid Glass" macOS-inspired UI and deep integration with Google Classroom.

## ✨ Features
- **Google Classroom Sync**: Automatically fetch courses, materials, and announcements.
- **SGPA/CGPA Calculator**: Interactive tool to calculate and predict your academic scores.
- **Backlog Tracker**: Identify and track subjects that need clearance.
- **Result Analyzer**: Visualize your performance across semesters.
- **Liquid Glass UI**: Immersive design with frosted refraction and shimmer loading animations.

---

## 🚀 Getting Started

Follow these steps to set up the project with your own Google Authorization.

### 1. Prerequisites
- Node.js & npm
- React Native Development Environment ([Setup Guide](https://reactnative.dev/docs/environment-setup))
- A Google Cloud Project

### 2. Google Cloud Setup (Authentication)
To use your own authorization, you must configure a Google Cloud Project:

1.  **Create Project**: Go to the [Google Cloud Console](https://console.cloud.google.com/) and create a new project.
2.  **Enable APIs**: Enable the following APIs:
    - Google Classroom API
    - Google People API
3.  **OAuth Consent Screen**:
    - Configure the consent screen and add the scopes used in this app (Classroom readonly scopes).
4.  **Create Credentials**:
    - Create an **Android OAuth Client ID**.
    - You will need your **SHA-1 Fingerprint** (Run `cd android && ./gradlew signingReport` to find it).
    - Create a **Web Client ID** (This is required for the React Native Google Sign-In library).

### 3. Project Configuration
1.  **Clone the Repo**:
    ```bash
    git clone https://github.com/sauresh4507-dot/StudentTracker.git
    cd StudentTracker
    ```
2.  **Install Dependencies**:
    ```bash
    npm install
    ```
3.  **Add Google Services**:
    - Download your `google-services.json` from the Firebase Console (or Google Cloud) and place it in:
      `android/app/google-services.json`
4.  **Update Web Client ID**:
    - Open `src/services/googleAuth.js`.
    - Replace the `webClientId` value with your own **Web Client ID** from the Google Cloud Console.

### 4. Running the App
```bash
# Start Metro Bundler
npx react-native start

# Run on Android
npx react-native run-android
```

---

## 🛠 Tech Stack
- **Framework**: React Native
- **Styling**: Custom Liquid Glass System (Vanilla CSS-in-JS + SVG Refraction)
- **State Management**: React Context API
- **Persistence**: AsyncStorage
- **Auth**: @react-native-google-signin/google-signin

---

## 📜 License
This project is for educational purposes. All UI designs are custom-crafted for the "Liquid Glass" series.
