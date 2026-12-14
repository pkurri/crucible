# Decisions

Each rule the kit enforces, why, and what it costs.

1. **A person writes the fun verdict.** Bots measure completion and pacing, not
   fun. Cost: the prototype phase waits on a human.
2. **Gates are a script, not a prompt.** The same files give the same answer
   every time and in CI. Cost: artifacts must follow the template headings.
3. **The concept board is hashed.** Approval applies to the board the person
   read. Cost: any edit means re-rendering and re-approving.
4. **No evidence, no score.** A guessed 3 hides a gap; an open question shows
   it. Cost: early boards have many open questions.
5. **Thresholds are set before results.** Moving the goalposts after a failed
   playtest is the most common way a game ships unfun. Cost: a wrong threshold
   needs an explicit decision to change.
6. **Seeds are append-only.** A fixed bug stays fixed. Cost: the suite grows;
   keep runs fast by stepping the simulation without rendering.
7. **Read-only subagents.** One writer means one owner of every change. The
   subagents exist for context isolation or independent review only. Cost: the
   lead does all edits.
8. **No upload, submit or publish by the agent.** These are one-way and public.
   Cost: the last step is always manual.
9. **Ledger row in the same commit as the asset.** Provenance is cheapest when
   the asset arrives. Cost: one more line per asset.
10. **Agent studio templates are tools, not the process.** Templates such as
    Claude-Code-Game-Studios bring their own hooks and rules; installing one
    into the game repo changes how every later command behaves. Cost: it needs
    the person's approval first.
