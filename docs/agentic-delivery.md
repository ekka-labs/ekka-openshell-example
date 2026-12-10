# Run your delivery with agents

[Back to the start](../README.md)

One desk answering questions is the first brick. The same parts can run your whole path from ticket to release, with
agents doing the work and people making the decisions:

| Part | What it gives you |
|---|---|
| **Desks per role** | A developer desk that pushes a branch, a review desk that reads. Each holds exactly the keys its role needs. |
| **Workflows as your process** | One workflow per stage: prepare, build, review, release. Each says what proves it is done. |
| **Decisions by people** | A workflow can pause and ask a named person to choose. `ekka decide` is where they answer. |
| **Triggers** | Start workflows on a schedule (`ekka plan schedule`) or from your own tools' events (`ekka webhook`, `ekka events link`). |
| **Evidence** | Every step leaves a signed record, so "what happened and who approved it" has one answer. |

The tooling is ready. The real work is designing your process. Start with these questions:

- What is one unit of work for you: an issue, a feature, a release?
- Which steps can an agent finish on its own, and which call for a person's yes?
- What does each step need to reach, and what is the smallest set that does the job?
- What proves a step is done: a passing test, a green build, the new version running?
- How does work recover when a step fails or an answer comes late?
- How does each piece of work have exactly one owner at a time?

Teams with someone who knows their codebase, their release process and EKKA's permissions build this themselves.
Many bring in a partner who has done it before.

Start with one desk and one workflow from the [walkthrough](../README.md), then grow it one stage at a time.
