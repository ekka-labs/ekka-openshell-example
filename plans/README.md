# Workflows: the work your agents do

A **workflow** is a file that lists the steps of a job: what the agent is asked, on which desk, and what it must bring
back. In commands and files it is called a `plan`. Create as many workflows as you need, one for each job.

- **EKKA checks every step** before it runs: who asked, which agent, on which desk.
- **A workflow can include people.** A step can stop and ask a person to decide, then go on down the path they
  chose. See [Ask a person before the agent acts](https://docs.ekka.ai/decisions/).
- **Every run is on the record:** who asked, which workflow, which desk, and what came back.

| File | What it is |
|---|---|
| [`incident.json`](incident.json) | The incident workflow from Step 3. An alert, a person or a schedule starts it, and the agent looks for the likely cause. |
| [`incident-prompt.txt`](incident-prompt.txt) | The instructions the incident workflow gives the agent. |
| [`incident-event.json`](incident-event.json) | The incident alert from Step 3: its name, and the shape of a New Relic incident ID. |
| [`question.json`](question.json) | The question workflow: a person asks the agent on any desk they may use a question. |
| [`desk-question.txt`](desk-question.txt) | The instructions the question workflow gives the agent. |
| [`question.md`](question.md) | Every setting in a workflow, explained, using these two files. Read this to write your own. |

## Add a workflow to your organization (an administrator, once)

From a checkout of this repository, signed in as an organization owner or administrator. First the instructions, then
the workflow. For the incident workflow from Step 3:

```sh
ekka prompt create example.incident-investigate --file plans/incident-prompt.txt
ekka prompt publish example.incident-investigate@1
ekka prompt approve example.incident-investigate@1
ekka plan validate plans/incident.json
ekka plan create plans/incident.json
ekka plan publish ekka.example.incident.investigate.v1@1.0.0
ekka plan approve ekka.example.incident.investigate.v1@1.0.0
ekka agent allow desks --user oncall@acme.com --as use
```

The last line assigns a person who may run the workflow. Repeat it for each person. Remove someone with
`ekka agent deny desks --user <email>`.

For the question workflow, the same commands with `example.desk-question`, `plans/desk-question.txt`,
`plans/question.json` and `ekka.example.desk.question.v1`.

- `validate` checks the file and creates nothing. `create` adds the workflow and prints its full name and version.
  Use exactly what it prints in `publish`, `approve`, and in Step 3's `events register` and `schedule`.
- If your organization already has this prompt or workflow, EKKA gives the new one a later version. Use the version it
  prints, and if the prompt's version is not `1`, put that number in the workflow file's `"version"` first.
- `validate` and `create` may suggest an `ekka gate grant add` command. You can skip it: the desk file's grant
  already covers the desks it makes.

The question workflow, with its full setup notes, is maintained in
[ekka-agent-desks](https://github.com/ekka-labs/ekka-agent-desks/tree/main/examples/ask-a-desk).

## Make your own

1. Copy `incident.json` or `question.json` and give it a new `plan.code`.
2. Write your own instructions with `ekka prompt create`, and point `prompt` at their name and version.
3. Add steps, including one that asks a person to decide. [`question.md`](question.md) explains each setting.
4. Check it with `ekka plan validate`, then create, publish and approve it as above.

Full reference: [Write a workflow](https://docs.ekka.ai/plan-quickstart/) and
[Ask a person before the agent acts](https://docs.ekka.ai/decisions/).
