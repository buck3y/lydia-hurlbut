# Free intro session booking — setup for Lydia

The card pull offers a free 20-minute intro session. Each request:

1. holds a 20-minute slot on your Google Calendar (titled `[hold] Intro session — Name`),
2. adds a row to a **Lydia — Clients** spreadsheet (created automatically on the first request),
3. emails the requester a confirmation.

## One-time setup (~5 minutes)

1. Go to <https://script.google.com> and create a new project (name it e.g. "Lydia intro sessions").
2. Delete the placeholder code, paste in the entire contents of `apps-script/Code.gs`, save.
3. **Deploy > New deployment > Web app**. Set:
   - Execute as: **Me**
   - Who has access: **Anyone**
4. Authorise when prompted (you own the script, so this is your own account).
5. Copy the `/exec` URL it gives you and send it over — it gets pasted into
   the site (`script.js`, the `BOOKING_URL` constant) and redeployed.

## Notes

- Requests land as **holds**. Confirm, move or decline them in your calendar like any event.
- The Clients sheet columns: requested time (UTC), name, email, session time in your
  timezone, cards drawn, intention, source, status.
- Times are interpreted in the visitor's browser timezone and shown to you in Pacific.
- Until the URL is wired, the site form falls back to a mailto link to your address.

## The face-down card

After a free pull, people can save a third card to open with you on the intro
call. They only see its number. Look it up here before you ring:

1. Angelic Protection
2. Ask and Receive
3. Blessings and Abundance
4. Clear, Cancel and Release
5. Compassion
6. Divine Timing
7. Earth and Ground
8. Expect Miracles
9. Holy Love
10. Inner Child Healing
11. Opportunity and Change
12. Power and Intention
13. Raise Your Vibration
14. Romance and Connection
15. Sacred Plan
16. Self-Acceptance
17. Signs and Reminders
18. Spiritual Growth
19. Strength and Guidance
20. Surrender
21. Take a Step Back
22. Transformation
23. Trust the Universe
24. Vulnerability and Freedom
25. Yes!
