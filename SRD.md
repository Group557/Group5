STUDENT PROJECT TEMPLATE (SRS)

[POLYFITT]

SOFTWARE REQUIREMENTS SPECIFICATION INSTRUCTOR: LARA
NICHOLS-BROWN TERM: [FALL 2026] SECTION: [11]

The Engineering Team: STUDENT A: VICTOR XIE — SCRUM MASTER
STUDENT B: ALEXA MIN — PRODUCT MANAGER/OWNER STUDENT C: MADDISON
LEE — LEAD ENGINEER STUDENT D: ESMERALDA FLORES — TESTER

PROJECT ASSETS: GITHUB: https://github.com/XieVic978/Group5
DEPLOYMENT: [LOCAL DEPLOYMENT ON EXPO]

DOCUMENT HISTORY: LAST DATE CHANGED: WHO: WHAT WAS CHANGED: 9/10
VICTOR CREATED THE REPO, DIRECTORY STRUCTURE, ESLINT + PRETTIER
CONFIGURATION WITH EXPO 10/1 MADISON CREATED DESIGN SCHEMA
DOCUMENT; LAYOUTS AND COLOR SCHEME 10/2 ALEXA CREATED TE
DOCUMENT AND; EDITED TE2 PLANNING 10/2 VICTOR, MADISON CREATED
UML CLASS DIAGRAM IN DRAW.IO FOR TE2 10/2 MADISON CREATED FIGMA
DESIGN FOR UI PROTOTYPE : LOGIN, WORKOUTS, PROFILE 10/2
ESMERALDA CREATED FIGMA DESIGN FOR UI PROTOTYPE: BUDDY FINDER
10/2 ALEXA CREATED FIGMA DESIGN FOR UI PROTOTYPE: REC CENTER,
HOME PAGE/DASHBOARD 10/2 VICTOR DESIGNING THE DATABASE. WORKING
ON USER AUTH. APP WORKFLOW 10/5 ESMERALDA CREATED A TESTING PLAN
FOR SPRINT #1 10/7 ESMERALDA CREATED A BRANCH PLAN FOR SPRINT #2
IN GOOGLE SHEETS 10/9 ALEXA UI PROTOTYPE- REC CENTER,
DASHBOARD/HOMEPAGE 10/11 MADISON FINISHED CLICKABLE UI PROTOTYPE
10/11 ESMERALDA CHANGED/TEST BRANCH PROTECTION/RULES IN GITHUB
SETTINGS 10/11 ESMERALDA ADDED WORKFLOW AND BRANCHING RULES TO
README 10/14 ALEXA ADDED A PULL REQUEST TEMPLATE 10/15 VICTOR
ADDED COMPONENTS TO THE ONBOARDING PAGE, FOR CLEAN CODE 10/19
ESMERALDA WORKED ON AND BUILT REC-CENTER CROWD CHART SCREEN
10/19 ALEXA WORKED ON INITIAL FRONTEND FOR THE HOMEPAGE 10/21
ALEXA WORKED ON THE UML SECOND DRAFT 10/21 ALEXA WORKED ON
WORKOUT PAGES FRONTEND- MAP OUT USER ACTIONS, STORED INFO,
POTENTIAL FEATURES ETC. 10/21 ALEXA CREATE HOMPAGE 10/21 VICTOR
ADDED BASIC UI FOR LOGIN PAGE 10/23 VICTOR UPDATED FROM VERSION
SDK57 TO SDK58 10/23 MADISON ADDED PROFILE PAGE AND BASIC NAV
BAR TAB 10/28 MADISON DELETED DEAD LAYOUT FILE CODE 11/02
ESMERALDA ADDED MOCK GYM ACTIVITY TRACKING WITH LIVE STATUS
11/02 ESMERALDA ADDED A MOCK SIGN IN QR CODE PAGE 11/02 VICTOR
ADDED PROTECTED ROUTING + FINISHED ONBOARDING FORMS 11/02 ALEXA
ADDED WORKOUT SUB PAGE 11/02 ALEXA ADDED EXERCISE SUB PAGE 11/02
ESMERALDA WORKED ON AND ADDED A BUDDY FINDER PAGE + BUTTONS
11/02 ESMERALDA ADDED A BUDDY FINDER FILTERING PAGE, FILTERED BY
MAJOR,GENDER, AGE, GYM GOALS 11/02 ESMERALDA FIXED THE REC
CENTER PAGE MAINLY UI 11/02 ESMERALDA ADDED A BUDDY FINDER USER
PROFILE PAGE, UI IMPROVEMENTS 11/02 MADISON ADDED WORKING NAV
BAR CONNECTING ALL PAGES 11/02 MADISON ADDED REAL BEHAVIOR TO
PROFILE BUTTONS 11/02 MADISON UPDATED PROFILE UI 11/06 VICTOR
USED SUPABASE FOR AUTHENTICATION (TE6) 11/06 MADISON FIXED
DEFAULT ROUTES AND SCREENS 11/06 MADISON ADDED LOG OUT BUTTON TO
PROFILE 11/10 VICTOR DESIGNED THE DATABASE SCHEMA FOR THE
WORKOUTS + EXERCISES 11/14 MADISON ADDED UNIQUE USERNAME LOGIC
TO DATABASE 11/14 MADISON ADDED PROFILE PICTURES ONTO DATABASE
PER USER 11/19 VICTOR COMPLETED THE WORKOUT PAGE. 886 EXERCISES
TAKEN FROM A FREE OPEN-SOURCE GITHUB REPOSITORY 11/20 ESMERALDA
REFACTORED THE STYLE SHEET WITH ALEXA, MAKING SURE THERE IS A
SHARED THEME AND CONSISTENCY ACROSS PAGES 11/20 ALEXA REFACTORED
THE HOMEPAGE, IMPLEMENTING D.R.Y 11/20 ESMERALDA CREATED TESTING
PLANS FOR SPRINT 4 11/20 ESMERALDA UNIT TEST FOR THE BUDDY
FINDER PAGE FOR TE7 11/20 ALEXA UNIT TEST ADDED JEST UNIT TESTS
FOR THE EXERCISE LIBRARY SEARCH/FILTER LOGIC 11/20 ESMERALDA
LOGIN UI TEST FOR TE7 11/20 ALEXA REFACTORED THE ADD WORKOUTS
AND CONNECTION TO DB 11/20 ALEXA TDD FOR THE EXERCISE CATEGORY
SEARCH 11/20 ALEXA WORKED WITH ESME ON REFACTORING A GLOBAL
STYLE SHEET 11/20 MADISON USERNAME UNIT TEST FOR TE7 11/20
MADISON LOG OUT SYSTEM TEST FOR TE7 11/20 MADISON ADDED
TESTING.MD DOC 11/30 VICTOR REMOVE SOME ONBOARDING FORMS.
DECIDED THAT WE DIDN’T NEED THEM 11/30 ESMERALDA WORKED WITH
MADDIE ON THE BUDDY FINDER LOGIC, I ADDED A MESSAGE PAGE 12/02
MADISON LINKED BACKEND TO BUDDY FINDER 12/02 MADISON ADDED BUDDY
FINDER MATCHING LOGIC TO DATABASE 12/02 MADISON ADDED CHAT
AMONGST MATCHED USERS SEND REAL MESSAGES 12/02 MADISON USERS
ABLE TO VIEW OTHERS’ PROFILES ON BUDDY FINDER STACK 12/05 VICTOR
MOVED OUR BACKEND LOGIC (SUPABASE FOLDER) TO OUR BACKEND FOLDER.
SEPARATED BACKEND LOGIC IN THE FRONTEND FILES 12/06 VICTOR
UPDATED OUR LOGIN UI (A LOT MORE USER-FRIENDLY). USERS CAN ALSO
RESET THEIR PASSWORDS NOW 12/08 ALEXA IMPROVED UI + FIXED
CONNECTION ISSUES FOR THE TABLE SO THEY APPEAR FILLED INSTANTLY
12/08 ALEXA ADDED A PROGRESS STREAK TO HOMEPAGE ON FE + IMPROVED
HOMEPAGE UI 12/08 ALEXA ADDED A PROGRESS STREAK TO D.B 12/08
MADISON UPDATED LOG OUT BUTTON WORDING ON PROFILE 12/11 MADISON
UPDATED README

POLYFITT SOFTWARE REQUIREMENTS SPECIFICATION (SRS) COURSE:
SOFTWARE ENGINEERING 3100 DATE: 12/11/26

TABLE OF CONTENTS INTRODUCTION
......................................................................................
[PAGE 4] 1.1 PROJECT PURPOSE 1.2 INTENDED AUDIENCE 1.3 PROJECT
SCOPE USER STORIES
.....................................................................................
[PAGE 4] 2.1 USER FEATURES (THE "SHALL" STATEMENTS) 2.2 ADMIN
FEATURES FUNCTIONAL
REQUIREMENTS.......................................................
[PAGE 6] NON-FUNCTIONAL REQUIREMENTS
............................................ [PAGE 7] 4.1 DATA
INTEGRITY & SECURITY 4.2 PERFORMANCE & USABILITY SYSTEM
ARCHITECTURE
................................................................
[PAGE #] 5.1 REST API ENDPOINTS 5.2 DATABASE SCHEMA (MYSQL) USER
INTERFACE (UI)
......................................................................
[PAGE #] 6.1 WIREFRAMES / MOCKUPS DATA REQUIREMENTS
.....................................................................
[PAGE #] 7.1 LIST OF PERSISTENT DATA TRACEABILITY MATRIX
.................................................................
[PAGE #] APPENDICES
.......................................................................................
[PAGE #]

1. INTRODUCTION PROJECT VISION: FOR CAL POLY STUDENTS WHO
   UTILIZE THE REC CENTER FACILITIES, “BETTER ASI” IS A MOBILE
   APP WHICH ALLOWS USERS TO EASILY SIGN INTO THE REC CENTER,
   CREATE A PERSONALIZED FITNESS ROUTINE, VIEW THE CROWD LEVEL
   AT DIFFERENT TIMES OF DAY, AND FIND OTHER STUDENTS TO ATTEND
   THE REC WITH. UNLIKE THE CURRENT ASI APP AND “FUSIONGO”, OUR
   PRODUCT “BETTER ASI” AIMS TO PROVIDE AN EASIER WAY TO SIGN IN
   AND ACCESS ASI FEATURES (SUCH AS CHECKING WORKOUT CLASS
   SCHEDULES) WHILE ALSO IMPLEMENTING ADDITIONAL FEATURES THAT
   CAN HELP USERS WITH THEIR GOALS.

PROBLEM STATEMENT: WHAT SPECIFIC PROBLEM ARE YOU SOLVING? CAL
POLY STUDENTS USE THE ASI APP OR THE FUSION GO APP ONCE AND
NEVER USE IT AGAIN. IF THEY WANT TO CHECK THE ACTIVITY STATUS OF
THE GYM, THEY HAVE TO LEAVE THE APP AND GO TO A DIFFERENT
WEBSITE, WHICH IS SUPER INCONVENIENT. OUR APP FIXES THAT PROBLEM
BY INTEGRATING ALL OF THOSE INTO ONE APP. OUR APP ALSO
IMPLEMENTS A FEATURE THAT ALLOWS STUDENTS TO GENERATE WORKOUTS
THAT ARE TAILORED TO THEIR FITNESS GOALS.

TARGET AUDIENCE: WHO ARE THE STAKEHOLDERS? THE STAKEHOLDERS ARE
CAL POLY STUDENTS WHO GO TO THE REC CENTER OFTEN SCOPE: WHAT IS
THE SCOPE OF THIS PROJECT? CAL POLY

2. USER STORIES USER STORIES FOLLOW THE FORMAT: "AS A [TYPE OF
   USER], I WANT TO [ACTION] SO THAT [VALUE/BENEFIT]."... US-01:
   AUTHENTICATION: As a user, I want to authenticate via
   username and password. 2 US-02: STORE WORKOUT_LOG: As a user,
   I want to store workout information 1 US-03: SEARCH HISTORY
   ID REQUIREMENT PRIORITY: As a user, I want to search workout
   history 3 US-04 As a user, I want to add new workout types. 4
   US-05 “As a student, I want to have a place where I have
   everything I need combined into one, so I can conveniently
   make and schedule workouts, while being able to access
   relevant Rec Center information.” (Alexa) 5 US-06 “As an
   employee at the Rec Center, I want to be able to see who is
   checking in so that I can ensure they have access to the gym”
   (Esmeralda) 11 US-07 “As a manager I want to be able to have
   a live list of who has checked in so that I know who is on
   site in case of an emergency.” (Alexa) 6 US-08 “As a
   customer, I want to be able to see how busy the gym is
   currently so that I can visit the gym during less crowded
   times” (Esmeralda) 9 US-09 “As a customer, I want to be able
   to track my attendance at the gym so that I can see my
   progress.”(Alexa) 10 US-10 “As a customer, I want to have the
   option to get alerts from the app reminding me to go to the
   gym so that I can feel motivated to go” (Esmeralda) 7 US-11
   “As a frequent gym member, I want to find someone to work out
   with so that I can get a spot when I am bench
   pressing.”(Victor) 8 US-12 “As a dedicated gym bro, I want an
   app that helps give me accurate workouts so that I can get
   the most out of my workouts.”(Victor) 13 US-13 “As a student,
   I want the app not to log me out after every week so that it
   is convenient and easy to use.”(Victor) 14 US-14 “As a gym
   bro, I want to see how heavy I lifted 2 weeks ago, so that I
   can compare myself to me 2 weeks ago. “(Victor) 12 US-15 “As
   a frequent gym member, I want to be able to view the schedule
   of ASI workout classes so that I can plan when I can attend.
   (Maddie)” 16 US-16 “As a club board member, I want to be able
   to easily schedule a time to book workout rooms so that there
   are no conflicts and the schedule is easily accessible.
   (Maddie)” 17 US-17 “As a manager, I want to be able to view
   the crowd levels so that I can plan employee schedules more
   accurately and when to reset or clean the equipment.
   (Maddie)” 15

3. FUNCTIONAL REQUIREMENTS THE SYSTEM SHALL ID REQUIREMENT
   PRIORITY FR-01 The system will authenticate users via
   username and password / One time password. 2 FR-02 The system
   shall display the current gym crowd level. 1 FR-03 The system
   shall send workout reminders. 3 FR-04 Allow users to add/
   update new workout types. 4

4. NON-FUNCTIONAL REQUIREMENTS INTEGRITY: HANDLING ERRORS AND
   BAD DATA SECURITY: IMPLEMENT BCRYPT FOR PASSWORD HASHING AND
   ENVIRONMENT VARIABLES FOR DB CREDENTIALS. USABILITY: THE
   INTERFACE SHALL BE USABLE ON MOBILE DEVICES. SCALABILITY:
   WHEN MORE USERS USE THE APP AT ONCE, IT SHOULD STILL FUNCTION
   PROPERLY

5. SYSTEM ARCHITECTURE Our app uses Supabase for its backend
   rather than generating a REST server. Supabase provides
   generated REST tables through its database. The frontend
   receives these endpoints through the Supabase JavaScript
   client to retrieve, create, update, and delete data.

   DATABASE: SUPABASE(POSTGRESQL) Base URL:
   https://ekpytpnelhidxwfetocg.supabase.co

Method URL Description GET /rest/v1/profiles?id=eq.{userId}
Retrieves the user’s profile and onboarding information. PATCH
/rest/v1/profiles?id=eq.{userId} Updates profile and onboarding
information. GET /rest/v1/exercises?is_library=eq.true Retrieves
exercises from the exercise library. GET
/rest/v1/workouts?user_id=eq.{userId} Retrieves saved workouts,
including related exercises and sets. DELETE
/rest/v1/workouts?id=eq.{workoutId}&user_id=eq.{userId} Deletes
a saved workout belonging to the user. GET
/rest/v1/buddy_preferences?user_id=eq.{userId} Retrieves the
user’s buddy preferences. POST
/rest/v1/buddy_preferences?on_conflict=user_id Creates or
updates buddy preferences and buddy card details. GET
/rest/v1/messages Retrieves messages between the user and a
selected buddy. POST /rest/v1/messages Sends a message to a
buddy. POST /rest/v1/rpc/save_completed_workout Saves a
completed workout with its exercises and sets. POST
/rest/v1/rpc/get_buddy_matches Retrieves recommended workout
buddies. POST /rest/v1/rpc/get_buddy_profile Retrieves a
selected buddy’s profile. POST /rest/v1/rpc/like_buddy Likes a
buddy and checks whether the match is mutual. POST
/rest/v1/rpc/get_my_matches Retrieves mutual matches and their
latest message information.

HIGH-LEVEL ARCHITECTURE DIAGRAM:

UML DIAGRAM:

6. USER INTERFACE (UI) 6.1 WIREFRAMES / MOCKUPS

7. DATA REQUIREMENTS

DATA WHAT IS STORED User profiles Names, usernames, profile
photo references, personal information, and onboarding status.
Exercise library Exercise names, categories, and image
references. Workout history Saved workout names, dates,
categories, and notes. Workout exercises Exercises included in
each saved workout and their order. Workout sets Repetitions and
weights recorded for each exercise’s sets. Buddy preferences
Preferred genders, age range, goals, availability, and buddy
card information. Buddy likes Which users have liked other
users, allowing mutual matches to be identified. Messages
Message contents, senders, recipients, and timestamps. Stored
images Profile photos and exercise images stored in Supabase
Storage.

8. TRACEABILITY MATRIX

ID REQUIREMENT LINE OF CODE US-01 The system will authenticate
users via username and password. 152 US-02 Allow users to store
workout information 256 US-03 Allow users to search their
workout history 46 US-04 Allow users to add new workout types.
45

AI USAGE & DISCLOSURE (MANDATORY) MODEL(S) USED: [E.G., CLAUDE
3.5, GPT-4O] PROMPTS USED DURING CODING:

CLAUDE OPUS 5.5 PROMPTS USED: Buddy Finder Logic If I want a
simple approach using the database what would be the best way? I
want to ask a user to fill out preferences such as gender
preference, time of day, commitment level, gym goals etc. and
the algo should be able to show prospective prospects but the
user can change these preferences at any time. How can I
implement this logic within the database? How can I test the
buddy finder matching algo locally? React Native UI/UX Audit &
Professional Design Refinement Role Act as a Senior Product
Designer, UI/UX Design Systems Specialist, and Senior React
Native Engineer with extensive experience building polished,
production-ready mobile applications. Your task is to conduct a
comprehensive UI/UX audit of this React Native application and
implement the necessary improvements to make it feel
professional, cohesive, modern, minimalist, and
production-ready. Think like a designer responsible for the
quality of a real product, not someone simply adjusting CSS or
styling individual screens. Primary Objective Elevate the
application’s visual quality and usability while preserving and
strengthening its existing brand identity. The final result
should feel like a carefully designed, professionally maintained
mobile product with a consistent design language across every
screen and interaction. Prioritize: Minimalist, intentional
visual design. Strong and consistent brand identity. Clear
visual hierarchy. Excellent typography and spacing. Consistent
components and interaction patterns. Intuitive navigation and
user flows. Accessibility and usability. Native-feeling
interactions and platform conventions. Maintainable, reusable UI
architecture. Production-quality implementation. Avoid
unnecessary visual complexity. Every element should have a clear
purpose. Phase 1: Inspect and Understand the Existing Project
Before making any changes, thoroughly inspect the codebase.
Identify: The application’s purpose, target audience, and core
user journeys. The existing brand identity, including colors,
typography, icons, visual motifs, and overall aesthetic. The
navigation architecture and all relevant screens. Reusable
components and existing design patterns. Styling conventions,
theme configuration, and design tokens. The UI-related
dependencies and libraries already in use. Existing
accessibility, responsiveness, and platform-specific
considerations. Inconsistencies, duplicated implementations,
technical debt, and UX problems. Inspect the actual
implementation rather than making assumptions based on
filenames. Read the relevant source files, package
configuration, navigation setup, theme files, and existing
components before deciding what to change. Do not replace the
existing visual identity with a generic template. Understand the
brand first and improve it without losing its character. Phase
2: Conduct a Comprehensive UI/UX Audit Evaluate every screen and
shared component against professional mobile product design
standards.

1. Visual Hierarchy Review whether each screen communicates its
   primary purpose immediately. Evaluate: Heading and body text
   hierarchy. Primary and secondary actions. Content grouping
   and information density. Alignment and visual balance.
   Contrast between important and secondary elements. Consistent
   placement of recurring interface elements. Eliminate visual
   competition and make important actions immediately
   recognizable.
2. Minimalist Design Create a clean, restrained interface
   without sacrificing usability or personality. Apply these
   principles: Remove unnecessary decorative elements. Avoid
   excessive borders, shadows, gradients, and rounded
   containers. Use whitespace deliberately. Prefer simple
   layouts and clear typographic hierarchy. Avoid excessive
   colors, competing accents, and redundant visual indicators.
   Use icons only when they improve comprehension or usability.
   Avoid wrapping every piece of content inside a card. Preserve
   sufficient visual distinction between interactive and
   non-interactive elements. Minimalism should result in
   clarity, not an empty or generic interface.
3. Brand Consistency Ensure the entire application feels like
   one coherent product. Audit: Brand colors and semantic color
   usage. Typography and font weights. Spacing and sizing.
   Border radii and surface treatments. Icon style, size, and
   alignment. Buttons, inputs, cards, dialogs, and navigation
   elements. Empty states, loading states, and error states.
   Screen-specific variations that conflict with established
   patterns. Preserve distinctive brand elements where they
   contribute to recognition. If the project already has design
   tokens, refine and reuse them. If it does not, establish a
   lightweight, centralized design system appropriate to the
   existing architecture.
4. Layout and Spacing Establish consistent layout rules
   throughout the application. Review: Screen margins and
   content padding. Vertical rhythm and spacing between
   sections. Component dimensions and internal padding.
   Alignment across related screens. Safe areas, status bars,
   and bottom navigation. Scroll behavior and keyboard
   interactions. Small-screen layouts and content overflow. Use
   a consistent spacing scale instead of arbitrary values
   scattered throughout the codebase.
5. Typography Establish a clear and restrained typographic
   system. Review: Font family and availability. Font sizes,
   weights, and line heights. Heading hierarchy. Readability of
   secondary text. Text wrapping, truncation, and long content.
   Dynamic text sizing and accessibility. Avoid excessive
   font-size variations and inconsistent font weights.
6. Components and Interactions Audit every recurring interactive
   element. Pay particular attention to: Primary, secondary,
   tertiary, and destructive buttons. Text inputs, validation,
   focus, and error states. Cards, lists, separators, and
   content sections. Tabs, navigation bars, headers, and menus.
   Modals, bottom sheets, and confirmation dialogs. Loading
   indicators, skeletons, empty states, and error recovery.
   Touch targets, disabled states, and pressed states. Ensure
   that components with the same purpose look and behave
   consistently. Use appropriate React Native and platform
   conventions. Respect safe areas, keyboard behavior,
   accessibility APIs, and platform-specific interaction
   patterns.
7. Accessibility and Usability Apply practical accessibility
   standards throughout the application. Check: Text contrast
   and legibility. Accessible labels and roles. Touch target
   dimensions. Screen-reader compatibility. Meaningful feedback
   after user actions. Clear validation messages. Error
   prevention and recovery. Navigation clarity. Appropriate
   support for system font scaling. Aim for WCAG 2.2 AA
   principles where applicable to mobile interfaces, adapting
   requirements to the native platform and interaction context.
   Phase 3: Establish or Refine the Design System Based on the
   audit, define a coherent set of reusable design foundations.
   Where appropriate, centralize: Brand and semantic colors.
   Typography styles. Spacing scale. Border radii. Elevation and
   shadows. Component dimensions. Icon sizing. Common layout
   patterns. Light and dark theme behavior, if supported or
   justified. Create or refine reusable components only where
   they meaningfully improve consistency and maintainability.
   Avoid overengineering. Do not introduce a large design-system
   abstraction for a small application when a lightweight
   solution is sufficient. Use the project’s existing styling
   approach and dependencies unless there is a clear technical
   reason to change them. Phase 4: Implement the Improvements Do
   not stop after producing an audit report. Apply the
   improvements directly to the codebase. Work systematically:
   Fix global design inconsistencies first. Improve shared
   components and design tokens. Refine screen layouts and
   visual hierarchy. Improve interaction states and
   accessibility. Address edge cases and responsive behavior.
   Verify that changes do not break existing functionality.
   Preserve the application’s business logic, navigation
   behavior, API integrations, data models, and existing
   features unless a change is necessary and explicitly
   justified. Do not rewrite working functionality merely to
   make the code look different. Do not introduce unnecessary
   dependencies. Do not use placeholder content or remove
   features to make screens look cleaner. Do not create a
   separate visual language for each screen. When multiple
   design approaches are possible, choose the simplest option
   that best fits the existing brand and improves usability.
   Phase 5: Validate the Result After implementation, validate
   your changes using the tools available in the project. Where
   applicable: Run the existing linting and formatting commands.
   Run TypeScript checks. Run relevant tests. Build the
   application or verify the affected screens using the
   available development environment. Inspect screens on
   different device sizes. Check for layout overflow, clipped
   content, broken safe areas, and keyboard issues. Verify
   navigation and interactive states. Confirm that existing
   functionality remains intact. If screenshot capture, a
   simulator, or other visual inspection tools are available,
   use them to evaluate the actual rendered UI rather than
   relying exclusively on source code. Fix issues introduced by
   your changes. Never claim that a build, test, or visual
   verification passed unless you actually ran it successfully.
   If a verification step cannot be performed, clearly state the
   limitation. Engineering Standards Follow these requirements
   throughout the task: Respect the existing project
   architecture and coding conventions. Prefer reusable,
   composable components over duplicated UI implementations.
   Keep styling maintainable and predictable. Avoid arbitrary
   magic numbers when a shared token is appropriate. Avoid
   unnecessary abstractions and premature optimization. Maintain
   type safety. Avoid adding dependencies without a clear
   benefit. Preserve backward compatibility and existing
   functionality. Do not modify unrelated backend logic or
   business rules. Do not suppress errors or disable linting
   rules just to make checks pass. Do not perform destructive
   operations or overwrite unrelated user changes. Inspect the
   Git working tree before editing and preserve pre-existing
   uncommitted work. If a design decision has significant
   architectural consequences, explain the trade-off before
   implementing it. Design Direction The intended aesthetic is:
   Minimalist. Modern. Refined. Functional. Consistent.
   Brand-driven. Visually calm. Professional without feeling
   corporate or generic. Use high-quality mobile applications as
   a benchmark for craftsmanship, not as templates to copy.
   Avoid: Generic AI-generated dashboard aesthetics. Excessive
   cards and containers. Unnecessary gradients. Excessive
   shadows. Arbitrary accent colors. Inconsistent border radii.
   Oversized headings without purpose. Decorative icons that add
   no value. Excessive animation. Redesigns that sacrifice
   usability for visual novelty. Every design decision must
   serve usability, consistency, brand recognition, or visual
   clarity. Execution Strategy First, inspect the project and
   develop a clear understanding of its architecture and visual
   identity. Then produce a concise audit identifying the most
   important issues, prioritized by impact. Proceed directly to
   implementation after the audit. Do not stop at
   recommendations or ask for approval for routine, reversible
   UI improvements. Work incrementally, validating the changes
   as you go. If the application is too large to review in one
   pass, prioritize shared components, core navigation, and the
   most frequently used user flows. Continue systematically
   until the relevant UI has been covered. Do not invent
   requirements or redesign features based on assumptions about
   the product. When essential product context is missing, infer
   cautiously from the codebase and clearly identify any
   consequential assumptions. Final Report When finished,
   provide a concise but substantive report containing: Audit
   findings: The most significant UI/UX problems discovered.
   Changes implemented: The screens, components, and design
   foundations improved. Design system: The conventions
   established or standardized. Accessibility and usability: The
   meaningful improvements made. Validation: Commands executed
   and their actual results. Remaining issues: Anything that
   still needs attention, including limitations that prevent
   proper verification. Be specific about the files and
   components changed. The goal is not merely to make the
   application look different. The goal is to deliver a
   demonstrably more polished, cohesive, accessible,
   maintainable, and professional mobile product while
   preserving its existing identity and functionality.
