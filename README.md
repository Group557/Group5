## PROJECT DESCRIPTION

Our project POLYFITT is a gym app, based on the Cal Poly Rec
center made for Cal Poly students, staff, and other rec center
goers. The app allows a user to easily sign in to the gym as
well as book classes taking place. There is a crowd level page
indicating the best times to go as well as a buddy finder page
that allows gym goers find a gym buddy.

## DEVELOPMENT ENVIRONMENT SETUP

    1. Install Node.js, npm, Git, Docker, Expo Go on a mobile device
    2. Clone repo and run npm install from root
    3. To run app
        cd packages/frontend
        npx expo start
    4. Scan QR code on phone to view on mobile device or follow link to local host to view on computer browser
    5. To start database run
        npx supabase start
        npx supabase db reset

## TEAM WORKFLOW

### BRANCHING RULES

1. **NEVER PUSH DIRECTLY TO 'main'.** **IT'S PROTECTED.** ALL
   CHANGES WILL GO THROUGH A PULL REQUEST.
2. **ONE ISSUE = ONE BRANCH = ONE PULL REQUEST.**
3. **BRANCH OFF AN UP-TO-DATE 'main':**

   git checkout main git pull git checkout -b
   feature/your-feature

4. **HOW TO NAME BRANCHES: 'feature/<screen-or-feature>'**, FOR
   EXAMPLE: 'feature/buddy-finder'.
5. **PULL 'main' INTO YOUR BRANCH EVERY DAY OR TWO.** SO THAT
   MERGE CONFLICTS REMAIN SMALL.
6. **OPEN THE PULL REQUEST AS SOON AS A PIECE WORKS.** ADD
   'Closes #<issue number>' in the description.
7. **NOBODY MERGES THEIR OWN PULL REQUEST.** ONE TEAM MEMBER
   MUST APPROVE OF IT FIRST.
8. **REVIEWERS:** OPEN THE CHANGES AND **CAREFULLY READ THEM
   BEFORE APPROVING.** AND **RESOLVE ALL COMMENT THREADS BEFORE
   MERGING**.
9. **SHARED FILES: TELL THE GROUP BEFORE CHANGING THEM.**
10. **DON'T CHANGE REPO SETTINGS** (Settings -> Branches)
    **WITHOUT TEAM AGREEMENT.**
11. **WE FOLLOW
    [CONVENTIONAL COMMITS](https://www.conventionalcommits.org/en/v1.0.0/)
    FOR COMMIT MESSAGES**

### BOARD UPDATES

- ISSUE STARTS: MOVE TO **IN PROGRESS**
- PULL REQUESTS OPENED: MOVE TO **IN REVIEW**
- PULL REQUEST MERGED: MOVE TO **DONE**
- STUCK ON SOMETHING: ADD THE **BLOCKED** LABEL AND UPDATE IN
  THE GROUP CHAT.

### BRANCH OWNERS

See the **Branch Plan Spreadsheet** to see who owns each branch.

## TE3: UI PROTOTYPE

    https://www.figma.com/proto/rxfrR3SxXypGgya13SVWuV/CSC-3100-Project?node-id=9-2&t=ZyemfuNVUgg7wSc9-1
