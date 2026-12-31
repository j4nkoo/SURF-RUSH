# Wave Rascals for iPhone

The web game packed as an iPhone app (Capacitor 9, iOS 16 or later, iPhone only, portrait).

    npm ci
    python3 build-www.py ..     # copies the game and changes what an app does differently
    npx cap sync ios
    npx cap open ios            # needs a Mac with Xcode

- App ID: `com.j4nkoo.waverascals`. It cannot be changed after the first upload to the App Store.
- `src/native.js`: vibration, sharing, start screen, a second copy of the progress.
- Sign in with email works. Google and Apple need their native buttons: register the iPhone app in Firebase, add `@capacitor-firebase/authentication`, and switch on "Sign in with Apple" (paid Apple account).
- The box for the owner's code is left out of the app.
