# Job Hunt Control Room

A calm, installable dashboard for an automated job hunt. Four scheduled Claude tasks find roles, tailor resumes, apply, and email founders; this app pulls everything they log into one place and turns it into next steps.

## What it does

- **Numbers.** Wins first (people reached, conversations started, applications sent, warm leads, milestones), then every count: emails sent, queued, drafts waiting, bounced, no address, reply and bounce rates, median time to reply, a 14-day activity chart, a per-channel funnel, address quality, why applications stop, sources, cities, fit, and LinkedIn alert skip reasons. Every number, bar and day opens the list behind it with actions.
- **Act now.** A ranked queue: replies (Claude reads each thread, works out the intent and drafts the next email, including writing to whoever the person redirected you to), follow-ups written from the original email, bounced or missing addresses fixed through Apollo, and check-ins on applications. Shows three at a time.
- **Redirections.** Applications the tasks could not submit, grouped by blocker, with your saved Application Profile answers to copy from.
- **Pipeline.** Every role and email in one searchable table.
- **Calm by design.** Teal, sage and sky palette, amber only for things waiting on you, weekly goals with a sunrise that tracks progress, no daily streaks, gentle celebrations, and a "three moves done" end card.

Nothing is sent from the page. Status changes and queued emails go to the tracker sheet; emails are saved as Gmail drafts.

## How it runs

It is a Claude artifact: plain HTML and JavaScript, no build step. Data comes from the viewer's own claude.ai connectors at runtime through the artifact `mcp` capability; Claude drafting uses the `sample` capability; `desktop` lets it install as a desktop app from the Claude desktop app. The capability declaration is in `capabilities.json`.

| Source | Used for |
| --- | --- |
| Google Sheets | Application Tracker: Roles, Founder Outreach, LinkedIn Alerts Log tabs (read, plus status and queue writes) |
| Gmail | Sent mail, replies, bounce notices, drafts list; saves drafts |
| Google Drive | Reads the Application Profile doc |
| Apollo.io | `apollo_people_match` for verified work emails (1 credit per match), `apollo_users_api_profile` for the credit balance. Credits are rationed: each company is scored on two things, whether it has money to hire and whether you are a fit (funding size, revenue, posted roles and their fit, hiring signals, product-led vs deep-tech, location; re-ranked by Claude) and only scores of 55+ within a weekly budget (default 10) get a lookup. People search is not on Apollo's free plan, so the page asks for a name when there is none |
| Claude Code Remote | Last and next run of each scheduled task |

## Files

- `site/index.html` page structure and styles
- `site/logic.js` pure data layer: parsing, stats, action ranking, Apollo input mapping (no DOM, no network)
- `site/app.js` connectors, Claude prompts, rendering and actions
- `tests/logic.test.js` checks for the data layer on synthetic data: `node tests/logic.test.js`

## Note

The tracker IDs, contact details in the signature, and the scheduled task IDs in `site/app.js` are specific to one person's setup. Keep the repository private, or move those values into a config before making it public.
