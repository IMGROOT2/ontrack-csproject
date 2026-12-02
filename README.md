# OnTrack

OnTrack is a homework and test tracker for high school students. You type a task the way you'd say it, like `apush quiz next friday`. OnTrack works out the subject, type and due date, estimates how long it will take, and sorts your work by what to do first. Reminders arrive as notifications before things are due, even when the site is closed.

**Live site:** <https://ruhangupta.com/ontrack-csproject/> (sign in with any Google account)

## Success criteria

| SC | Feature | Main files |
| --- | --- | --- |
| SC1 | Google sign-in and a profile (name, grade, high school). Each student can only see their own data. | `src/session.js`, `src/Router.js`, `src/views/LoginView.vue`, `src/views/SetupView.vue`, `firestore.rules` |
| SC2 | Add a task by typing it and pressing Add or Enter. Empty input is rejected. | `src/views/HomeView.vue`, `src/tasks.js` |
| SC3 | Parser reads the subject, type and due date from the typed text | `src/logic/parser.js` |
| SC4 | Time estimate for each task, which the student can change (1 to 600 minutes) | `src/logic/estimator.js`, `src/components/TaskItem.vue` |
| SC5 | Priority score and a priority queue, highest first | `src/logic/priority.js` |
| SC6 | Red, yellow or green priority color | `src/logic/priority.js`, `src/styles.js` |
| SC7 | Reminder settings and push notifications at 4:00 PM, a set number of days before each task is due | `src/views/SettingsView.vue`, `src/notifications.js`, `src/logic/reminders.js`, `reminders/send-reminders.js` |
| SC8 | Priority list, weekly calendar and filter (by subject and type) views | `src/views/HomeView.vue`, `src/components/WeekView.vue` |
| SC9 | Edit, complete and delete tasks, with changes showing live on every signed-in device | `src/tasks.js`, `src/components/TaskItem.vue` |
| SC10 | Dark mode | `src/theme.js`, `src/assets/css/main.css`, `index.html` |

## Algorithms from Criterion C

| Pseudocode | Code |
| --- | --- |
| `PARSE_TASK` | `parseTask` in `src/logic/parser.js` |
| `ESTIMATE_TIME`, `SET_ESTIMATE` | `estimateTime` and `isValidEstimate` in `src/logic/estimator.js` |
| `PRIORITY_SCORE`, `PRIORITY_COLOR`, `UPDATE_QUEUE` | `priorityScore`, `priorityColor` and `updateQueue` in `src/logic/priority.js` |
| `SEND_REMINDERS` | `remindersDue` in `src/logic/reminders.js`, run every hour by `reminders/send-reminders.js` |

## Data (ERD)

Data is stored in Firestore, with one document per entity in the ERD:

- `users/{uid}` (USER): profile, time zone and reminder settings
- `users/{uid}/tasks/{taskId}` (TASK): one document per task
- `users/{uid}/tokens/{token}` (DEVICE_TOKEN): one document for each browser with notifications turned on

`firestore.rules` only lets a signed-in student read and write the documents under their own `uid`.

## How it's built

- **Front end:** Vue 3, Vue Router, Tailwind CSS 4, built with Vite
- **Back end:** Firebase Authentication (Google), Cloud Firestore and Firebase Cloud Messaging. These all run on the free Spark plan.
- **Hosting:** GitHub Pages. The `.github/workflows/static.yml` workflow runs the tests, builds the site and deploys it on every push to `main`.
- **Reminders:** Cloud Functions need Firebase's paid plan, so reminders run on GitHub Actions instead. `.github/workflows/reminders.yml` runs `reminders/send-reminders.js` every hour. The script uses a Firebase service account key stored in the `FIREBASE_SERVICE_ACCOUNT` repository secret.

## Project structure

```text
src/
  logic/          parser, estimator, priority queue, reminder timing and date helpers (no Firebase, so they can be tested)
  components/     header, task row and weekly calendar
  views/          login, profile setup, home and reminder settings screens
  session.js      sign-in, profile and error messages
  tasks.js        adding, editing and watching tasks in Firestore
  notifications.js  turning push notifications on and off for a device
public/
  firebase-messaging-sw.js  shows reminders when the site is closed
reminders/        hourly reminder script for GitHub Actions
tests/            unit tests for the logic files
```

## Running it locally

You need Node.js 22 or newer.

```sh
npm install
npm run dev      # starts the site at http://localhost:5173/ontrack-csproject/
npm test         # runs the unit tests
npm run lint     # checks the code with ESLint
npm run build    # builds the site into dist/
```

## Tests

The tests use Node's built-in test runner. They cover the test cases from the Criterion C test plan that don't need a browser:

| File | Test cases |
| --- | --- |
| `tests/parser.test.js` | TC03 to TC07: "tomorrow", "next friday", dates in the next year, invalid dates and overall accuracy |
| `tests/estimator.test.js` | TC08: time estimates and the 1 to 600 minute check |
| `tests/priority.test.js` | TC09, TC10: priority scores, colors and queue order |
| `tests/reminders.test.js` | TC11: reminder timing across time zones and daylight saving |
| `tests/dates.test.js` | Week ranges and date input conversion |
