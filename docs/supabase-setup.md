# supabase-setup.md — Rizen

How to connect Rizen to its server. You log in before you see the app, so without this only Demo Data works.

**Done on 28 Dec 2026** for the project "Rizen" in Mumbai: part 1, with SQL files 1 and 3.

Parts 1 and 2 are enough to try groups in Expo Go. Parts 3 to 5 need the installed app.
Menus on these websites change now and then, so a name may be slightly different.

## 1. The project
1. Make a free account on [supabase.com](https://supabase.com), then **New project**. Pick a region close to
   you, for example Mumbai. Save the database password in your password manager; the app never needs it.
   Leave the other options as they are: our SQL file sets its own access rules.
2. Open **SQL Editor**, paste all of `supabase/1-tables-and-rules.sql`, and press **Run**.
   It should say "Success". Run it once only. Then do the same with `supabase/3-account-data.sql`.
3. Copy two values: the **Project URL** and the **publishable key**. Both are behind the **Connect** button at
   the top of your project (the key is also in Settings → API Keys).
   Never use the *secret* key here: it skips all rules.
4. In the Rizen folder, fill in the file `.env.local` (make it if it isn't there):

   ```
   EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   EXPO_PUBLIC_SUPABASE_KEY=sb_publishable_xxxx
   ```

   Git ignores this file, so it doesn't end up on GitHub.
5. Stop `npx expo start` and start it again. The values are only read at the start.

## 2. Email
Rizen asks for a **code** from the email, but Supabase sends a link by default.

In **Authentication → Emails**, put this line in the templates **Confirm sign up** and **Reset password**,
instead of the link:

```
<p>Your Rizen code: <strong>{{ .Token }}</strong></p>
```

Supabase's own email service is only for trying things out: it sends about 2 emails an hour, and only to
people in your Supabase team. So:
- **Now:** sign up with the email address of your Supabase account. Or turn off **Confirm email**
  (Authentication → Sign In / Providers → Email), then no code is needed to sign up.
- **Before the beta:** connect an email service (**SMTP settings**) and turn Confirm email on again.
  Without it, friends can't confirm their address or reset a password.

## 3. Google
Google checks which app is asking, so this only works in the installed app, not in Expo Go.

1. Build the app once: `npx eas-cli@latest build -p android -e preview`.
2. Get its fingerprint: `npx eas-cli@latest credentials -p android`, and copy the **SHA-1**.
3. In [Google Cloud](https://console.cloud.google.com) make a project, fill in the consent screen, then
   make two **OAuth client IDs**:
   - **Web application.** Copy its client ID and its secret.
   - **Android**, with the package `com.rizen.app` and the SHA-1.
4. In Supabase, **Authentication → Sign In / Providers → Google**: turn it on, and fill in the client IDs
   (the web one first, then a comma and the Android one) and the secret of the web one.
5. Add the **web** client ID to `.env.local`:

   ```
   EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=xxxx.apps.googleusercontent.com
   ```

The Play Store signs the app with its own key. Once it is there, add an Android client with that SHA-1 too.

## 4. The installed app
Expo's cloud doesn't see `.env.local`. Send the values once, and again when they change. Without them
nobody can log in:

```
npx eas-cli@latest env:push --environment preview --path .env.local
npx eas-cli@latest build -p android -e preview
```

## 5. Nudges as a notification
Without this part, a nudge still shows on the Groups page.

1. In [Firebase](https://console.firebase.google.com), add a project and an Android app `com.rizen.app`.
   Download `google-services.json` into the Rizen folder, and add this to `android` in `app.json`:
   `"googleServicesFile": "./google-services.json"`.
2. In Firebase, **Project settings → Service accounts**, make a private key. Give it to Expo with
   `npx eas-cli@latest credentials -p android` (FCM V1). This key is secret: never commit it.
3. In Supabase, run `supabase/2-nudge-notifications.sql` in the SQL Editor.
4. Build the app again. Allow notifications in it.

## Good to know
- A free project **pauses after a week** without use. Open the Supabase website to wake it up. Nothing is lost,
  and the app keeps working without it.
- To see what is saved: **Table Editor**. You see everything there, because you own the project. The app of a
  user only gets what the rules allow.
- A change to the tables later: add a new file `supabase/4-….sql`. Don't run the other files again.
