# Trapped in the Snow Globe — a Christmas escape room for Teams calls

A live, multiplayer escape room for your team. Players open one web address, pick a name and a Christmas character, and the organizer drops them onto teams. Every click a teammate makes shows up on everyone else's screen on that team, and teams race each other for the fastest escape.

Target length: about 45 minutes, with a hard stop at 60.

## The seven rooms

| # | Room | What the team does | About |
|---|------|--------------------|-------|
| 1 | Carol Corner | Emoji puzzles: guess the Christmas movie or song (solve any 10 of 12) | 8 min |
| 2 | Santa's Toy Workshop | Crack a symbol cipher. Each teammate holds a different piece of the key, so you have to talk it out | 6 min |
| 3 | Lantern Lane | 5x5 "lights out" tree: everyone clicks the same bulbs | 5 min |
| 4 | Cocoa Café | Christmas trivia (10 questions). Everyone votes, then someone locks in the team answer | 8 min |
| 5 | Snowy Square | Hidden objects in a village scene (find all 8) | 6 min |
| 6 | The Sleigh Stable | Logic puzzle: line up 5 reindeer. Each teammate has different clues | 6 min |
| 7 | Heart of the Globe | Unscramble the six ornament letters, then everyone shakes the globe | 4 min |

Each room hands the team one ornament letter. Hints cost 30 seconds, wrong answers cost a little time, and the final score is the clock time plus penalties.

## Try it right now (demo mode)

Browsers won't run ES modules from a double-clicked file, so serve the folder:

```
cd nschristmas
python3 -m http.server 8000
```

Open http://localhost:8000 in several tabs. Each tab is its own player. Use "Organizer sign-in" with the PIN from `js/config.js` (default `noel2026`). In demo mode the game only syncs between tabs of the same browser.

## Going live at kerygmacode.com/nschristmas

Your site is on GitHub Pages, which only serves static files, so real-time sync goes through a free Firebase Realtime Database. There is no server to run.

### Step 1: Create the Firebase database (about 5 minutes)

1. Go to https://console.firebase.google.com and click **Add project**. Name it anything (for example `ns-christmas`). You can turn Google Analytics off.
2. In the left menu choose **Build, then Realtime Database**, click **Create Database**, pick a location, and start in **locked mode**.
3. Open the **Rules** tab, replace the contents with the contents of `database.rules.json` from this folder, and click **Publish**.
4. Click the gear icon, then **Project settings**. Under **Your apps** click the web icon `</>`, register an app (no hosting needed), and copy the `firebaseConfig` values.
5. Open `js/config.js` and paste the values into the `firebase` block. Make sure `databaseURL` is filled in (it looks like `https://your-project-default-rtdb.firebaseio.com`; you can also copy it from the top of the Realtime Database page).
6. In the same file change `ORGANIZER_PIN` to something only you and your boss know.

### Step 2: Publish to GitHub Pages

1. Copy the whole `nschristmas` folder into the root of your kerygmacode.com repository.
2. Commit and push. Within a minute the game is live at https://kerygmacode.com/nschristmas/ .

The Firebase `apiKey` is not a secret for web apps, but you can optionally restrict it to your domain in the Google Cloud console (APIs and Services, Credentials, HTTP referrers: `kerygmacode.com/*`).

## Running the event

1. Open the page, click **Organizer sign-in**, enter the PIN. Your boss can do the same on their own computer; both of you see and control the same console.
2. Paste the join link into the Teams chat. Everyone enters a name and picks a character.
3. Once everyone is in, either click **Shuffle** to randomly split people into N teams, or use each player's "Assign to" menu. Put everyone on a team before you start: late changes shift who holds which cipher piece and clue.
4. Click **Start the game**. A 12-second countdown runs and all teams begin at the same moment.
5. While it runs you can send a banner message to everyone, skip a stuck team past a room, or add and remove 60 seconds of penalty time.
6. Teams that finish are ranked by total time. **End game** shows the final results screen to everyone.

Tips for the call: players should stay unmuted. The cipher and reindeer rooms only work if teammates read their private info aloud to each other. Breakout rooms in Teams (one per team) work well.

### Running a second round or a test

* **Reset to waiting room** keeps players and teams but erases progress, so you can replay.
* **Wipe all** deletes everyone.
* Add `?room=practice` to the URL for a completely separate game, useful for a dry run with your boss before the real event (the real one is the plain URL).

## Customizing

* Settings, PIN and time limit: `js/config.js`
* Trivia questions: `js/stages/trivia.js`
* Emoji puzzles and accepted answers: `js/stages/emoji.js`
* Cipher phrase: `js/stages/cipher.js` (10 unique letters work best)
* Reindeer clues: `js/stages/reindeer.js`
* Hidden-object positions and art: `js/art.js`
* Colors and fonts: `css/style.css`

## Good to know

* The organizer PIN and puzzle answers live in the page's JavaScript, so a determined coworker who opens developer tools could peek. That is fine for a team party, but it is not a secure exam system.
* The database rules above leave the `nsx` area open to anyone who has the link. After the event you can click **Wipe all** and, if you like, change the rules to `".write": false`.
* Comfortable for up to about 10 teams and 50 players on Firebase's free plan.
* A player who refreshes or closes a tab rejoins as themselves automatically.
