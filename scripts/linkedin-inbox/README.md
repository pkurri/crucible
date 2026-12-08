# LinkedIn inbox routine

Checks LinkedIn DMs twice a day, drafts replies with Claude, and sends only
the replies you approve on a local page.

LinkedIn has no messaging API for personal accounts, so this drives your own
logged-in Chrome. That is against LinkedIn's user agreement and can get an
account restricted. The routine keeps volume low (two runs a day, at most 10
sends per run, human-paced typing) and never sends without approval.

## Setup

1. Start Chrome with `--remote-debugging-port=9222` and log in to LinkedIn
   (same requirement as `scripts/job-search`). Keep it running.
2. Make sure `claude` is logged in; drafts use your Claude Code login.
3. Check the page selectors: `node run-cycle.mjs --inspect` (read-only).
4. `./install-launchd.sh` installs the 09:00 / 18:00 run and the approval
   page at <http://127.0.0.1:4777>.

## How a reply goes out

1. A run opens each conversation waiting on you (unread, or the last
   message is theirs; ads skipped) and drafts a reply. Opening marks it read.
2. You review it on the approval page: edit, then Approve or Skip.
3. The next run (or "Send approved now") re-opens the thread. If anything
   new arrived since the draft, it re-drafts instead of sending.

State: `scripts/linkedin-inbox-state.json`. Logs:
`~/Library/Logs/linkedin-inbox/`. Remove with
`./install-launchd.sh uninstall`.

## Attachments

On any unsent card, use **Attach file…** to pick from the library
(`attachments/`, gitignored) or upload a new PDF, DOC/DOCX, PNG, or JPG
(10 MB max, 3 per reply). Files are attached when the reply is sent, and the
reply only counts as sent if each file name shows up in the conversation.
