# Guardrails, in detail

[Back to the start](../README.md)

The settings file [`desks.toml`](../desks.toml) from [Step 2](../README.md#step-2--set-the-guardrails), and what each part controls.

```toml
[desks.investigate]
providers = ["claude-code", "github"]
users = ["oncall@acme.com", "lead@acme.com"]

[[desks.investigate.repos]]
name = "shop"
url = "https://github.com/ekka-labs/ekka-openshell-example.git"
branch = "live"
provider = "github"
```

| Line | Meaning |
|---|---|
| `[desks.investigate]` | A desk named `investigate`. Each desk is a separate private workspace. |
| `providers` | The services this desk may connect to. `claude-code` is the AI model. `github` is read-only access to GitHub. |
| `[[desks.investigate.repos]]` | The repository copied onto the desk when it is created. Here, the demo shop on the `live` branch, read through `github`. |
| `users` | The people in your company who may use this desk, by their EKKA email. |

## What the agent may do

- **Read-only on GitHub.** The agent reads your code and suggests a fix in its answer. Pushing a branch or opening a
  pull request is a separate permission you grant.
- **Your keys stay outside the desk.** The agent uses your GitHub and AI keys without ever holding them. OpenShell adds
  each key only when an approved program contacts that service.
- **You decide where your code goes.** This desk connects to GitHub to read code and to Anthropic for answers.
- **You choose who can use it.** The people you name sign in as themselves. Remove a name and apply the file again,
  and their access ends.
- **Its rules hold.** Only an owner or administrator can change a desk's rules, through EKKA, never from inside the
  desk and never while a job runs.
- **Every step is checked.** Before each workflow step runs, EKKA confirms the agent is allowed to do it on this desk.
- **Every run is on the record.** EKKA signs a record of who asked, which workflow ran, on which desk, and what came
  back.

## Who may use it

- Only the people in `users`. Each person signs in with their own account, so every run shows who asked.
- Owners and administrators of your EKKA organization set up desks and approve what they may do.
- Give each team its own desk, so each team's questions and answers stay with that team.

The complete file is [`desks.toml`](../desks.toml). Its top lines are standard, and you copy them as they are.
