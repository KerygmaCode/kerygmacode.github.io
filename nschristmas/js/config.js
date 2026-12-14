// ───────────────────────────────────────────────────────────────
//  Trapped in the Snow Globe — settings
//  Edit this file, then commit it with the rest of the folder.
// ───────────────────────────────────────────────────────────────
export const CONFIG = {
  // Organizers type this on the "Organizer sign-in" screen. CHANGE IT.
  ORGANIZER_PIN: 'snowglobe-9a078a',

  EVENT_TITLE: 'Trapped in the Snow Globe',

  // The game stops counting at this many minutes after the start.
  TIME_LIMIT_MIN: 60,

  // Paste your Firebase web-app config here (see README.md, step 1).
  // While databaseURL still contains "YOUR", the game runs in DEMO MODE:
  // it only syncs between tabs of the same browser, which is handy for
  // trying everything out before you set up Firebase.
  firebase: {
    apiKey: 'AIzaSyAQjM1rwXZMNiwml3CUPD3hQxFCmHPItnc',
    authDomain: 'ns-christmas.firebaseapp.com',
    databaseURL: 'https://ns-christmas-default-rtdb.firebaseio.com',
    projectId: 'ns-christmas',
    appId: '1:274779140688:web:3c3ade590a01f29b831755',
  },
};
