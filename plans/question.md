# The question workflow, explained

[`question.json`](question.json) asks the agent on a desk one question and brings back its answer. This page walks
through the file in order, one section at a time, then shows what is different in [`incident.json`](incident.json),
the workflow from Step 3.

A workflow file is JSON, and JSON has no comments, so the explanations live here, next to it. EKKA refuses extra keys
in a workflow file, so keep your own notes in a page like this one, not in the file.

- Run it:    `ekka plan run ekka.example.desk.question.v1 --input desk=investigate --input 'question=...'`
- Read it:   `ekka run show --output <run-id>`
- Add it to your organization once: see [Workflows](README.md#add-a-workflow-to-your-organization-an-administrator-once).

---

## 1. Name and agent: who the workflow is

```json
"plan": {
  "code": "example.desk.question.v1",
  "name": "Ask the agent on a desk a question",
  "agent": "desks"
}
```

- **`code`**: the workflow's name in your organization. `ekka plan create` prints the full name and version to run,
  for example `ekka.example.desk.question.v1@1.0.0`. Use exactly what it prints.
- **`name`**: a short title people see in lists and records.
- **`agent`**: the agent that does the work. `desks` is the agent the server install makes. EKKA checks this agent's
  permission (its grant) before every step.
- **No `version` here.** EKKA assigns the version when you create the workflow, and a file with one is refused.

## 2. Inputs: what the person running it supplies

```json
"inputs": {
  "desk": "The desk to ask, by its name in your organization. ...",
  "question": "The question for the agent on that desk, in plain words."
}
```

- Each input is a name and a sentence that explains it. The person running the workflow passes a value for each:
  `--input desk=investigate --input 'question=...'`.
- Steps use the values as `@input.desk` and `@input.question`.
- An input does not widen access. Naming a desk you may not use is refused when the step runs.

## 3. Operations: the work, in order

```json
"operations": [
  {
    "id": "ask",
    "display_name": "The agent on the desk answers the question",
    "execution": { "preferred": { "mode": "async", "runtime": "node" } },
    "max_visits": 1,
    "steps": [ ... ],
    "transitions": { ... }
  }
]
```

- **An operation is one stage of the work.** This workflow has one: `ask`. A longer workflow lists several, for
  example: the agent investigates, a person decides, the agent opens a pull request.
- **`id`**: the operation's short name. Other operations and transitions use it.
- **`display_name`**: what people see while the run is on this stage.
- **`execution`**: how the stage runs. `async` with `node` is the setting every example uses.
- **`max_visits`**: how many times one run may come back to this stage. A transition can send a run back to an
  earlier stage, for example to try again after a person says "revise". `1` means once.

## 4. The step: what the agent does

```json
{
  "id": "run",
  "action_ref": "ekka.job.run.v1",
  "feature": "job.run",
  "resource": "desks/@input.desk",
  "identity": { "requires_user_context": true },
  "prompt": { "source": "org", "slug": "example.desk-question", "version": 1 },
  "inputs": {
    "question": "@input.question",
    "run_id": "@ekka.run_id",
    "outputs": [
      { "kind": "answer", "path": ".ekka/answer.md" },
      { "kind": "ask_record", "path": ".ekka/ask-record.json" }
    ],
    "facts_from": "ask_record"
  }
}
```

- **`action_ref` and `feature`**: what the step does. `ekka.job.run.v1` runs a job on a desk. Other steps do other
  things: `ekka.human.decide.v1` asks a person, for example.
- **`resource`**: where it runs. `desks/@input.desk` means the desk named when the workflow runs. Write
  `desks/investigate` to fix one desk instead.
- **`identity`**: `requires_user_context: true` means the job runs for the person who asked. EKKA checks that this
  person may use this desk, and the record names them.
- **`prompt`**: the agent's instructions, by name and version from your organization's library. Their text is
  [`desk-question.txt`](desk-question.txt). Pinning the version means a changed prompt never changes this workflow by
  surprise: you publish a new version and point the workflow at it.
- **`inputs`**: what the job receives. `question` comes from the person, `run_id` from EKKA.
  - `outputs`: the files the agent writes and EKKA collects: the answer, and a short record of how the job went.
  - `facts_from`: which of those files EKKA reads to judge the result.

## 5. What comes back: the result EKKA checks

```json
"step_output_contract": {
  "properties": {
    "verdict":              { "enum": ["succeeded", "failed"] },
    "answer":               { "pattern": "^sha256:[0-9a-f]{64}$" },
    "ask_result":           { "enum": ["answered", "context_missing", "failed"] },
    "working_tree_changed": { "type": "boolean" }
  },
  "required": ["verdict"]
}
```

- **The shape of the result this step returns.** The transitions below, and any later step, read these fields.
- **`verdict`**: whether the job succeeded.
- **`answer`**: the answer file's fingerprint (its SHA-256). The record proves exactly which answer came back.
- **`ask_result`**: `answered`; `context_missing` when the agent says what it needed and did not find on the desk;
  or `failed`.
- **`working_tree_changed`**: whether anything on the desk changed. For this read-only job it should be `false`.

## 6. Where the run goes next: transitions

```json
"transitions": {
  "output.ask_result == 'failed'": "fail",
  "output.verdict == 'failed'": "fail",
  "output.status == 'timeout'": "fail",
  "exists(output.answer)": "end",
  "default": "fail"
}
```

- Each line is a condition on the step's result, and where the run goes when it is true.
- **Where it can go:** `end` finishes the run, `fail` stops it as failed, or the `id` of another operation.
- **`default`** covers anything the other lines did not. Here: a failure or a timeout fails the run; an answer ends
  it.
- This is where people come in. After a decision step, each answer leads somewhere different, for example
  `"output.payload.choice == 'ship'": "deploy"` and `"output.payload.choice == 'hold'": "end"`.

## 7. Who it runs as

```json
"runs_as": "organization"
```

- **`organization`**: the run acts as your organization's own `desks` agent. That agent's grant, and its list of
  people allowed to use each desk, are what EKKA checks.
- **Left out, or `owner`**: the run acts as the agent that owns the workflow.

---

## The incident workflow: what is different

[`incident.json`](incident.json) is the same file with five changes, so that an alert or a schedule can start it:

| Setting | question.json | incident.json | Why |
|---|---|---|---|
| `inputs` | `desk`, `question` | `subject` | An alert passes the incident's id as `subject`, and sometimes a small `body` this workflow does not use. EKKA refuses to link an event to a workflow without a `subject` input. |
| `resource` | `desks/@input.desk` | `desks/investigate` | Nobody picks the desk at 2 a.m., so the workflow names it. |
| `requires_user_context` | `true` | `false` | Nobody is signed in when an alert or a schedule starts a run. A workflow that needs a signed-in person cannot be scheduled. |
| `prompt` | `example.desk-question` | `example.incident-investigate` | Instructions for an investigation: take a fresh copy of each repository, start from the newest commits and give at most three likely causes. |
| `operations[0].id` | `ask` | `investigate` | A name that says what the stage does. |

Because no person is signed in, the run acts as your organization's `desks` agent (`runs_as: organization`), and the
desk file's grant decides what it may do. It still changes none of your code.

More on alerts: [Start a workflow when something happens](https://docs.ekka.ai/webhooks/).

---

## Add a person to the loop

A decision is its own operation. The run stops, asks the people who hold a role, and goes on down the path their
answer chose:

```json
{
  "id": "approve",
  "display_name": "A person approves the fix",
  "kind": "wait",
  "decision": {
    "decider": "fix-approver",
    "decider_label": "Fix approver",
    "question": "The agent found the cause. Open a pull request with its fix?",
    "choices": ["open", "stop"],
    "choice_labels": { "open": "Open the pull request", "stop": "Stop here" },
    "reminders": "default"
  },
  "execution": { "preferred": { "mode": "async", "runtime": "node" } },
  "steps": [
    {
      "id": "ask",
      "action_ref": "ekka.human.decide.v1",
      "feature": "human.decision.request",
      "inputs": {}, "action_input": {},
      "step_input_contract": { "type": "object" },
      "step_output_contract": { "type": "object" },
      "identity": { "requires_user_context": false }
    }
  ],
  "transitions": {
    "output.payload.choice == 'open'": "open-pull-request",
    "output.payload.choice == 'stop'": "end",
    "output.status == 'timeout'": "fail"
  }
}
```

- **`decider`**: a role, never a person. Your organization decides who holds it:
  `ekka decide grant <email> fix-approver`.
- **`choices`**: two to eight fixed answers. The person picks one.
- **`reminders`**: `none`, `default` or `frequent`.
- **The answer is recorded** against the person who gave it.
- The person sees what waits on them with `ekka decide list`.

Here `open-pull-request` stands for your next operation, run on a desk that may push a branch.
More: [Ask a person before the agent acts](https://docs.ekka.ai/decisions/).
