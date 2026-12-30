# supabase-setup.md — Rizen

How to connect Rizen to its server. You log in before you see the app, so without this only Demo Data works.

**Done for the project "Rizen" in Mumbai:** part 1 with SQL files 1, 3 and 4, and Confirm email is off (part 2).

Parts 1 to 3 work in Expo Go. Parts 4 and 5 are for the installed app.
Menus on these websites change now and then, so a name may be slightly different.

## 1. The project
1. Make a free account on [supabase.com](https://supabase.com), then **New project**. Pick a region close to
   you, for example Mumbai. Save the database password in your password manager; the app never needs it.
   Leave the other options as they are: our SQL file sets its own access rules.
2. Open **SQL Editor**, paste all of `supabase/1-tables-and-rules.sql`, and press **Run**.
   It should say "Success". Run it once only. Then do the same with `supabase/3-account-data.sql`,
   `supabase/4-characters-and-leaderboard.sql` and `supabase/5-what-counts.sql`.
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
A new account normally has to confirm its email address. On the Free plan Supabase sends that email itself,
with a **link**. We can't change it into a code: Supabase only allows that with your own email service.
It also sends about 2 emails an hour, and only to people in your Supabase team. So:
- **Now:** turn off **Confirm email** (Authentication → Sign In / Providers → Email). Signing up then takes one
  tap, without any email.
- If you leave it on: open the link, then tap **I opened the link** in the app. The page behind the link shows
  an error on a computer, but your address is confirmed.
- **Before the beta:** connect an email service (**SMTP settings**) and turn Confirm email on again. Then put this
  line in the templates **Confirm sign up** and **Reset password**, instead of the link:

  ```
  <p>Your Rizen code: <strong>{{ .Token }}</strong></p>
  ```

  "Forgot password" only works after this.

## 3. Google
The app opens Google in the browser and comes back signed in. That works in Expo Go and in the installed app.

1. In [Google Cloud](https://console.cloud.google.com) make a project called Rizen.
2. Open **Google Auth Platform** and fill in the start form: app name, your email, and **External**. As long as it
   says "Testing", only people you add under **Audience → Test users** can log in. Add yourself.
3. **Clients → Create client → Web application.** Under **Authorised redirect URIs** add:

   ```
   https://vbtlzatrcancddfsntvc.supabase.co/auth/v1/callback
   ```

   Copy the client ID and the secret. The secret only goes into Supabase, never into the app.
4. In Supabase, **Authentication → Sign In / Providers → Google**: turn it on, paste both, and save.
5. In Supabase, **Authentication → URL Configuration → Redirect URLs**, add these two. They are the addresses of
   the app, so the browser may go back to it:

   ```
   rizen://**
   exp://**
   ```

   Remove `exp://**` before the beta: it is only for Expo Go.
6. For Expo Go on your phone, start with `npx expo start --tunnel`. Without it the address of the app is a number
   such as 192.168.1.5, and Supabase doesn't go back to those. The first time, it asks to install `ngrok`: say yes.

Later, the installed app can show Android's own list of accounts instead of the browser. That needs an extra
Android client in Google Cloud (package `com.rizen.app` and the SHA-1 from `npx eas-cli@latest credentials`), its
ID next to the web one in Supabase, and `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` in `.env.local`.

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
- The way to the Play Store, and what has to be ready for it: `docs/play-store.md`.
- `supabase/numbers.sql` is no part of the setup. It shows how many people keep training: `docs/analytics.md`.
- A change to the tables later: add a new file `supabase/5-….sql`. Don't run the other files again.
