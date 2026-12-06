DEAR DISTANT LOVER - SETUP, STEP BY STEP

READ FIRST: PRIVACY
- A free GitHub Pages site needs a PUBLIC repository. Anyone who finds it can read
  your letter and see your photos, including older versions you later changed.
- The "noindex" line only asks search engines not to list the page. It does not
  hide the repository and is not a password.
- Leave out anything you could not bear a stranger reading. Avoid surnames, addresses
  and private photos. A phone number or email in config.js is visible to anyone.

STEP 1 - Preview
Unzip the folder and double-click index.html.

STEP 2 - Add your words
Open index.html in a text editor (Notepad is fine). Replace everything in [square
brackets], including the data-secret="..." hidden messages. Save, then refresh.
Check nothing is left: search the file for [

STEP 3 - Photos, music, reply button (optional)
Put the files in the same folder, then list them in config.js. File names must match
exactly, including capital letters. Use music you have permission to share.

STEP 4 - Supabase (visit counting)
a. Make a free account at supabase.com and create a new project.
b. Open setup.sql, change YOUR_EMAIL@example.com to your email (lowercase).
c. In Supabase open SQL Editor, paste the whole file, press Run.
d. Authentication > Users > Add user: same email, a strong new password, and mark
   the email as confirmed (auto confirm).
e. In Authentication sign-in settings, turn OFF "Allow new users to sign up".
f. Find your Project URL and PUBLISHABLE key (Connect button, or Settings > API Keys).
   Paste them into config.js. NEVER use the secret or service_role key.

STEP 5 - GitHub Pages
a. Make a free account at github.com.
b. New repository. Choose Public. Pick a name that does not identify either of you.
c. Add file > Upload files: upload index.html, style.css, script.js, config.js,
   dashboard.html, dashboard.js and your photos/music. Commit.
   (setup.sql and README.txt do not need uploading.)
d. Settings > Pages > Source: Deploy from a branch > main, / (root) > Save.
e. Wait a few minutes. GitHub shows your site address on that page.

STEP 6 - Your links
Your address looks like  https://NAME.github.io/REPO/
- On YOUR phone and computer, first open:  https://NAME.github.io/REPO/?me=1
  so your own visits are not counted (repeat after clearing browser data, and
  in each different browser you use).
- Send him:  https://NAME.github.io/REPO/?k=SOMETHING
  Make up SOMETHING (letters and numbers). Do not reuse it anywhere else.
- Your dashboard:  https://NAME.github.io/REPO/dashboard.html
  Sign in, then type SOMETHING into "Your private link tag".

STEP 7 - Test before sending
Open a test link (?k=test) in a browser where you never used ?me=1, tap the seal,
then check the dashboard shows one page view and one "seal opened".

WHAT THE NUMBERS CAN AND CANNOT TELL YOU
- They cannot prove HE opened it. Links can be forwarded.
- A new browser, private window or cleared data counts as a new visitor.
- Ad blockers or bad connections can stop a visit being recorded.
- Automated link checkers may add page views; "seal opened" is the better sign.
- The dashboard page itself is visible to anyone; the DATA is protected by your
  login and the database rules. Anyone who digs into the code could add fake visits.
- Supabase pauses free projects after about a week of low activity. Visits are not
  saved while paused. Watch for the warning email, and press Resume if needed.
