# play-store.md — Rizen

How Rizen gets onto the phones of your friends, and later to everybody. One part after the other; stop after
any of them.

| Part | Who can use it | What it takes |
|---|---|---|
| 1. Your own phone | You | A free Expo account |
| 2. Internal test | Up to 100 people you invite | A Play Console account: US$25 once, and your ID |
| 3. Closed test | At least 12 people you invite | The forms and the store page (all answers are below) |
| 4. Everybody | The whole Play Store | 12 people who stay in the closed test for 14 days |

**Ready:** the build settings (`eas.json`), the pictures (`store/`), the texts, the privacy policy, and the page
for deleting an account. Google's menus change now and then, so a name may be slightly different.

## 1. Your own phone
1. Make a free account on [expo.dev](https://expo.dev/signup). Then, in the Rizen folder:

   ```
   npx eas-cli@latest login
   npx eas-cli@latest env:push --environment preview --path .env.local
   npx eas-cli@latest build -p android -e preview
   ```

   Say yes when it wants to make a project and a keystore. Expo keeps the keystore for you.
2. Open the link it shows on your phone, and install the app.
3. Try what Expo Go can't do: steps from Health Connect, the alarm of the rest timer with the screen off, and an
   invite link that opens the app.
4. The first build adds a `projectId` to `app.json`. Commit that.

## 2. Internal test
Friends can have the app before any form is filled in.

### The account
1. Make a new email address for Rizen first, for example on Gmail. **The Play Store shows everybody your legal
   name, your country and this address.** Put it on the website too, where it now says GitHub: `website/privacy/`
   under Questions, and at the bottom of `website/delete-account/`. Then run `npm run website`.
2. Look at [this page](https://play.google.com/store/apps/details?id=com.rizen.app). It has to say "not found".
   If there is an app, the name `com.rizen.app` is taken: change it in `app.json` before you go on. After the
   first upload it can never change again.
3. Sign up on [play.google.com/console](https://play.google.com/console), as **personal**. Google checks your ID,
   and wants to see an Android phone through the Play Console app.
4. **Create app:** the name from part 3, `com.rizen.app`, English, App, Free.

### The first version
1. Make the version for the store. It is an `.aab` file, and Expo counts its number up by itself:

   ```
   npx eas-cli@latest env:push --environment production --path .env.local
   npx eas-cli@latest build -p android -e production
   ```

2. Download the file from the link.
3. **Test and release → Testing → Internal testing → Create new release.** Say yes to Google's signing key and
   upload the file. As release notes: "The first version for testers: plans, logging, rest days, comebacks and
   private groups."
4. In the tab **Testers**, make a list with the email addresses your friends use in the Play Store.
5. Copy the link there and send it to them.

If the app from part 1 is still on your phone, remove it first. The Play Store signs Rizen with another key, so it
can't go over it. Open it once with a connection before you do, so everything is in your account.

For a new version, do 1 to 3 again. If you want, change `version` in `app.json` first: that is the number people see.

## 3. Closed test
### Before you invite people
1. Connect an email service and turn Confirm email on (`docs/supabase-setup.md` part 2). Without it, whoever
   forgets their password can't get in.
2. Remove `exp://**` from the redirect addresses if you switched Google on (part 3 there).
3. Look at Supabase now and then. A free project pauses after a week in which nobody used the app.

### The forms
**Monitor and improve → Policy and programs → App content**

| Form | Answer |
|---|---|
| Privacy policy | `https://taruntm.github.io/Rizen/privacy/` |
| Ads | No |
| Sign-in details | A test account, see below |
| Content rating | Not a game. No to violence, drugs, gambling and so on. If it asks if people can be in touch: yes, in private groups. They see each other's names and workouts. No chat, no pictures, no location |
| Target audience | **Only 18 and over.** That is what the privacy policy says. If it asks if children could like it: No |
| Data safety | See below |
| Health apps | **Activity and Fitness**, nothing else. For steps, see below |
| Advertising ID, news, government, money | No |

**The test account.** Google looks into the app, so it needs a way in that always works. Sign up in Rizen with a
second address and a password you use for nothing else. Answer the questions, do one workout and make a group.
Paste this with it:

```
Open the app, enter this email address and password, and tap Log in.
There is no code and no second step. The account already has a plan, a workout and a group.
Nothing in the app costs money.
```

**Why Rizen reads steps** (`READ_STEPS`):

```
Rizen is a workout tracker. If the user allows it, Rizen reads how many steps they took on each of the
last 30 days. It shows them on the Home and Steps pages, next to the daily step goal the user has set, so
they don't have to type the number in. It is optional: everything else works without it.
The steps are saved in the user's own account, so they are still there on a new phone. Friends can't see
them. They are never used for ads and never sold. Rizen reads nothing else from Health Connect and writes
nothing to it.
```

### Data safety
First page:
- Does the app collect or share data? **Yes**
- Is all of it encrypted on its way? **Yes**
- How do people make an account? **Username and password.** Add **OAuth** when Google is on.
- Page for deleting the account: `https://taruntm.github.io/Rizen/delete-account/`

Then tick these. For each one: **collected**, not shared, not only for a moment ("ephemeral").

| Tick | In Rizen | Has to be given? | What for |
|---|---|---|---|
| Personal info: Name, Email address, User IDs | The account | Required | App functionality, Account management |
| Health and fitness: Fitness info | Workouts, steps | Required | App functionality, Analytics |
| Health and fitness: Health info | Body weight | Optional | App functionality |
| App activity: Other user-generated content | Notes, names of plans and groups | Optional | App functionality |
| App activity: App interactions | Usage statistics | Optional | Analytics |
| Device or other IDs | The random number of the statistics, the address for notifications | Optional | Analytics, App functionality |

Two of these need a reason:
- **Not shared** is right: Supabase, Expo and PostHog only work for us. What friends see, people choose
  themselves when they join a group.
- **Analytics** for Fitness info, because `supabase/numbers.sql` counts everybody's workouts together.

Without a PostHog key, leave App interactions out, and Analytics at Device IDs. **If the app ever sends something
new, change this form and the privacy policy with it.**

### The store page
**Grow users → Store presence → Store listings.** The category is one page further, under Store settings:
Health & Fitness.

Name:

```
Rizen: Gym Workout Tracker
```

Short description:

```
The gym tracker that gets you back after you miss. Rest days count too.
```

Full description:

```
Most workout apps are made for people who never skip. Rizen is for everybody else.

Some weeks a late shift, a cold or a wedding gets in the way. Rizen keeps your place, and has a shorter workout ready for the day you come back.

Coming back
• After a few missed days, you get a shorter version of your next workout, with extra XP for doing it.
• Rizen never tells you that you failed. Time off never costs you a level or a rank.

Logging
• Every set is filled in from last time. One tap logs it and starts the rest timer.
• Every change is saved at once, and you can log without a connection.

Rest
• Planned rest days count towards your streak.
• You can do a missed workout on your next rest day. A full week earns a freeze, which covers a missed day.

Friends
• Make a private group and invite people with a link or a code.
• The leaderboard compares everybody with their own weekly goal, not with the strongest person. Friends see that you trained, never what you lift or what you weigh.

Also in Rizen
• Four starter plans, and a builder for your own
• 221 exercises with tips, most of them with a drawing
• Personal records, and a calendar with every workout
• Body weight with a 7-day average
• Daily steps, typed in or from Health Connect
• Badges, reminders, kilograms or pounds

Your data
There are no ads, and your data is never sold. You can delete your account with everything in it, in the app or on our website.

You need an account to use Rizen, and it is made for adults.

Rizen is not a medical device and does not diagnose, treat, cure, or prevent any medical condition. Ask a healthcare professional for medical advice, diagnosis or treatment, and before you start training with an injury or a health condition.
```

The last paragraph has to stay: Google asks for it, nearly word for word.

Pictures, all in `store/`:

| Where | File | Alt text |
|---|---|---|
| App icon | `icon-512.png` | |
| Feature graphic | `feature-1024x500.png` | Every comeback counts: a week with a workout on Monday, three missed days, and workouts again on Friday and Saturday. |
| Phone 1 | `phone-1.png` | Home after a few missed days: Welcome back, with a 25-minute version of Leg Day. |
| Phone 2 | `phone-2.png` | A leg workout with two of 17 sets logged, each filled in from last time. |
| Phone 3 | `phone-3.png` | A streak of 34 days that counts rest days, with one freeze left. |
| Phone 4 | `phone-4.png` | The leaderboard of a group of six friends, with the workouts each of them did this week. |
| Phone 5 | `phone-5.png` | XP and Ranks: Silver rank at level 6, and what earns XP. |
| Phone 6 | `phone-6.png` | The calendar of December with 24 workouts. |

If Google thinks the app is made for children, take out phone 4 first: it shows cartoon animals. To change a
picture, edit `store/pictures.html` and open it in Chrome. In the developer tools, right-click the picture's
`<section>` and choose "Capture node screenshot".

### Inviting people
1. **Test and release → Testing → Closed testing → Manage track.** Make a release there with the same file, and
   choose the countries your testers live in. Google looks at the app first, so this one takes longer.
2. Add the email addresses, as in the internal test. Aim for 15 to 20 people, because some will leave.
3. Whoever is in the internal test has to leave that one first, also you.
4. Send them this, with your own links:

```
Hi! I'm making a gym app for people who don't always make it to the gym. Can you try it for two weeks?
You need an Android phone.

1. Open this link and join the test: LINK
2. Install Rizen from the Play Store.
3. Join our group: INVITE LINK

Please stay in the test for 14 days, that is a rule of Google's. Train as you normally would, and if you miss
a few days, even better. That is what the app is for.

Tell me here what was confusing. A screenshot is perfect.
```

A WhatsApp group is a good place for the answers. Note down what people said and what you changed: Google asks for
it in part 4.

## 4. Everybody
1. Keep 12 people in the closed test for 14 days in a row.
2. **Dashboard → Apply for production.** Google asks how the test went, who the app is for, and what you changed.
3. The answer usually comes within 7 days.
4. After a yes: **Test and release → Production**, and take the version your testers had.

If they want a longer test, most often fewer than 12 people were in it, or they hardly opened the app.

## Where this comes from
Google: [testing rules](https://support.google.com/googleplay/android-developer/answer/14151465) ·
[tests](https://support.google.com/googleplay/android-developer/answer/9845334) ·
[what it shows about you](https://support.google.com/googleplay/android-developer/answer/13628312) ·
[App content](https://support.google.com/googleplay/android-developer/answer/9859455) ·
[Data safety](https://support.google.com/googleplay/android-developer/answer/10787469) ·
[health data](https://support.google.com/googleplay/android-developer/answer/12991134) ·
[health form](https://support.google.com/googleplay/android-developer/answer/14738291) ·
[deleting accounts](https://support.google.com/googleplay/android-developer/answer/13327111) ·
[pictures](https://support.google.com/googleplay/android-developer/answer/9866151).
Expo: [builds](https://docs.expo.dev/build/setup/) ·
[version numbers](https://docs.expo.dev/build-reference/app-versions/). Read on 30 December 2026.
