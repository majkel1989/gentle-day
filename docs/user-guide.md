# Gentle Day — user guide

Status: approved 2026-12-18 · Updated: 2026-12-18 · For version: 1.1.1

## In short

Gentle Day is a calm day planner that suggests small things to try and helps you start them. It keeps no streaks or scores, and it never shows what you did not do. You need a phone or computer with a current Chrome browser, and nothing else: no account and no payment.

<img src="images/today.png" width="300" alt="The Today page on a phone: a greeting, the date and today's surprise with its buttons">

## Get started

1. Open https://majkel1989.github.io/gentle-day/ in Chrome. You will see "A few questions".
2. Answer the five questions, or press **Skip, go to Today**. You can skip any single question too.
3. On **Today**, look at **Today's surprise** and press **Try it today**. It moves under **Picked for today**.
4. When you have done it, press **Done**. A star appears in **Journey**.

To keep the app on an Android phone, open Chrome's menu and choose to install it or add it to the home screen. The exact words depend on the Chrome version. After the first load the app works without internet.

## The four places

| Place | What it is for |
|---|---|
| **Today** | The day's surprise, what you picked, your own things and a few ideas |
| **Ideas** | All 162 built-in ideas and your own: browse, filter, save, hide, change, add |
| **Journey** | Your night sky, the days you tried or wrote something, and saved ideas |
| **Settings** | Language, your answers, storage and backups |

## Everyday tasks

### Choose something for today

- The surprise stays the same all day. Press **Try it today**, **Save for later** or **Skip**.
- Under **A few ideas**, press **Add to today**, or **Show other ideas** for three more.
- Tick **Low energy today** for lighter ideas. It lasts for that day.
- You can have three unfinished things at a time. Finish one or let it go to make room.

### When something does not fit today

Open **Other options** on the thing you picked:

- **Carry to tomorrow** moves it to the next day.
- **Shrink to the first step** keeps only its smallest step.
- **Let it go** takes it off today.

Anything you leave open simply does not show the next day.

### When you are stuck

1. Press **Start here**. You will see the smallest first step. For your own thing without one, the app asks you for it.
2. Press **Just five minutes** to start a timer. It keeps the right time even if you close the app.
3. When the five minutes are up, press **Stop here**, which counts as having tried it, or **Keep going**. **Not now** puts the timer away and records nothing.

### Add your own tasks and routines

1. On **Today**, press **Add or change your own things**.
2. Write what it is, then choose **Once, on a day** or **On some weekdays**.
3. Press **Add it**. On its day, Today offers it under **Your own things**.

On the same page you can edit, pause or delete it.

### Add or change an idea

1. Open **Ideas** and press **Add your own idea**. Only the name is needed. Until the other parts are filled in, it is a draft and is not suggested.
2. To change any idea, press **Edit** on it. **Bring back the original** undoes your changes to a built-in idea.
3. Press **Hide** to stop an idea being suggested. To get it back, set **Show** to **Hidden** and press **Stop hiding**.

### Look back

From 16:00, Today ends with one optional question. Write a line and press **Keep these words**, or leave it empty. **Journey** lists the days you tried or wrote something, newest first. Each idea you try adds a star to your sky, and stars never go away. Your own tasks add no stars.

## Backups

Everything you enter stays on this device only. If the device is lost, or you clear the browser's data for this site, it is gone. A backup file is the only other copy.

**Make a backup:** in **Settings**, press **Export a backup**. The file, such as `gentle-day-backup-2026-12-18.json`, goes to your downloads. Copy it somewhere else. The file is readable text with everything you wrote, so keep it somewhere private.

**Restore, or move to another device:**

1. In **Settings**, use **Restore from a backup** and choose the file.
2. Check the date shown, then press **Restore this backup**. The backup replaces what is in the app now.
3. If the app held anything before, it is first saved to a file named like `gentle-day-before-restore-2026-12-18.json`.

When the last backup is 30 days old, Today shows a quiet reminder, at most once a week.

## If something looks wrong

| What you see | Why | What to do |
|---|---|---|
| "Three at a time is plenty…" | Three picked things are still open | Finish, carry or let go of one |
| "That could not be saved just now. Nothing changed." | The browser could not write to its storage | Try again. If it stays, export a backup and reopen the app |
| "… could not be read just now" | The browser could not read its storage | Close the app and open it again |
| "Your data stays on this device. The browser may clear it if space runs low." | The browser has not promised to keep the data | Install the app, and export backups more often |
| "This file is not a Gentle Day backup", "… could not be read as a backup" or "… is damaged" | The wrong file, or a broken one | Choose another backup file. Nothing was changed |
| "This backup comes from a newer version of Gentle Day" | The app on this device is older | Open the app online, close it, open it again, then retry |
| "Gentle Day was updated" | A new version took over | Nothing. Your data is still there |
| "This page could not be shown just now" | The app met an error while showing that page | Press **Export a backup**, then **Reload**. If it stays, the other places still work; please report it |
| A blank page | The app met an error it could not handle | Reload. Do not clear the site's data, because that deletes everything you saved |

## Good to know

- The phone and the computer do not share data. Move it with a backup file.
- There are no notifications or reminders outside the app.
- The app is in English and Polish. It follows the device's language until you choose one under **Settings**. Your own words stay as you typed them.
- It follows the device's light or dark appearance, font size and "reduce motion" setting.
- There is no tracking, and nothing you enter is sent anywhere.
- To report a problem, open an issue at https://github.com/majkel1989/gentle-day/issues. Issues are public, so do not attach a backup file.
