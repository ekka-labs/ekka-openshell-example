<p align="center">
  <a href="https://ekka.ai"><img src="docs/assets/ekka-wordmark.png" alt="EKKA" width="180"></a>
</p>

<h1 align="center">EKKA + NVIDIA OpenShell</h1>

<h3 align="center">EKKA governs. OpenShell secures. Agents work.</h3>

- **EKKA** checks every job before it starts, and keeps a signed record of who asked and what ran.
- **OpenShell** gives each agent its own private workspace on your server, called a **desk**. Your code and keys stay
  there.
- **Claude Code**, the AI agent, reads your code, finds the cause and suggests a fix.

<h3 align="center">Try this example in 3 simple steps</h3>

---

# Step 1 · Set up

On one Linux server (Ubuntu 24.04, 8 GB of memory, 50 GB of disk):

```sh
curl -fsSL https://get.ekka.ai/desk-host/install.sh | sudo sh
sudo ekka-desk-host install
```

**Done when** the install ends with the word `ready`.

<details>
<summary>What you need, and where the full guide is</summary>

- An EKKA account where you are an owner or administrator.
- An Anthropic API key, from the Anthropic Console.
- The [server guide](https://github.com/ekka-labs/ekka-agent-desks/blob/main/docs/SERVER.md) explains every step in
  detail.

</details>

---

# Step 2 · Set the guardrails

**One settings file decides what the agent may do and who may use it.** It is written in TOML, a simple settings
format. Ours is [`desks.toml`](desks.toml), in this repository. It makes a desk named `investigate`, starting with a copy
of a small demo shop. Fork this repository and put your fork's address in the file first, so you can break the shop
in Step 3:

- **Read-only on GitHub.** The agent reads your code and suggests a fix in its answer. Pushing a branch or opening a
  pull request is a separate permission you grant.
- **Your keys stay outside the desk.** The agent uses your GitHub and AI keys without ever holding them. OpenShell adds
  each key only when an approved program contacts that service.
- **You decide where your code goes.** This desk connects to GitHub to read code and to Anthropic for answers.
- **You choose who can use it, any time.** The people you name sign in as themselves. Add or remove a name and run
  the same command again: only that change is made, and your Git history shows who changed access and when.
- **Its rules hold.** Only an owner or administrator can change a desk's rules, through EKKA, never from inside the
  desk and never while a job runs.
- **Every step is checked.** Before each workflow step runs, EKKA confirms the agent is allowed to do it on this desk.
- **Every run is on the record.** EKKA signs a record of who asked, which workflow ran, on which desk, and what came
  back.

```sh
ekka desk create -f desks.toml --all
```

**Done when** it prints `Made 1 desk(s): investigate`. It shows you everything first and waits for your `yes`.

**The same file can also:**

- **Make a desk for each role.** For example, a developer desk that may push a branch and open a pull request, and a
  review desk that only reads.
- **Set your own connection rules.** Name exactly which hosts, paths and actions a desk may use, for example pushing
  only to your organization's repositories.
- **Choose other services.** Bitbucket instead of GitHub, and the public npm registry, read only.
- **Give a desk several repositories,** each on the branch you choose.
- **Size each desk.** Its CPUs, its memory, and how many jobs it runs at once.
- **Build your own desk image.** Need a compiler or your project's tools? Start from EKKA's recipe, then name your
  image by its exact digest and the build workflow that signed it.

See the [complete example](https://github.com/ekka-labs/ekka-agent-desks/tree/main/examples/desks-repo) with a
developer desk and a review desk, and [every setting](https://github.com/ekka-labs/ekka-agent-desks/blob/main/docs/SERVER.md#7-write-the-desk-file).

<details>
<summary>What each line of desks.toml means</summary>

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

[Every setting, explained](docs/guardrails.md)

</details>

---

# Step 3 · Put it to work

**Workflows put your agents to work.** A workflow lists the steps of a job: what the agent is asked, on which desk,
and what it must bring back. Create as many as you need, one for each job, and together they become your own agentic
solution.

- **People stay in the loop.** A step can stop and ask a person to decide, then go on down the path they chose.
- **A workflow is a small file** in your repository. In commands and files it is called a `plan`.

**It's 2 a.m. and your site is down.** Your monitoring tool raises an alert, and EKKA starts the
[incident workflow](plans/incident.json) on the `investigate` desk the moment the alert arrives. The agent reads your
code, starting from its newest commits, and writes down the likely causes with file and line. Your on-call engineer
opens findings, not a blank screen, and decides what to change.

### Set up once

Your administrator does this one time. After that, every alert New Relic sends starts the workflow by itself.

1. **[Add the workflow](plans/README.md#add-a-workflow-to-your-organization-an-administrator-once)** to your
   organization, and assign the people who may run it.
2. **Register your incident alert,** and link it to the workflow, so each alert starts one investigation. EKKA
   prints the alert's full name, for example `acme.monitoring.incidentOpened`. Use it below.
3. **Give New Relic its own address.** EKKA writes the address's key to a file only you can read. In New Relic, add a
   webhook with that address and key, and send it your critical incidents.
4. **Turn it on.**

```sh
ekka events register monitoring.incidentOpened --contract plans/incident-event.json \
  --starts ekka.example.incident.investigate.v1@1.0.0
ekka webhook add newrelic --provider newrelic --type acme.monitoring.incidentOpened \
  --show-key --key-file newrelic.key
ekka webhook enable newrelic
```

### Try it now

For this test, you play both your team and New Relic.

1. **Add a bug to the demo shop.** In your fork's `live` branch, change the
   [shop's code](https://github.com/ekka-labs/ekka-openshell-example/tree/live/shop) so something breaks, then commit
   and push. For the test, assume that commit is deployed.
2. **Send the alert New Relic would send.** In real use, New Relic sends it when your site fails. Here you send it
   by hand, for incident `INC-1042`.
3. **Confirm the alert started the workflow.** The event's record names the run it started.
4. **Read the workflow's answer.**

```sh
# Step 2: send the alert for incident INC-1042. It prints the event's ID.
ekka events send newrelic --type acme.monitoring.incidentOpened --subject INC-1042

# Step 3: confirm the workflow started. It prints the run's ID.
ekka events show <event-id>

# Step 4: read the answer.
ekka run show --output <run-id>
```

**You can also schedule EKKA workflows,** for example every morning at 6:

```sh
ekka plan schedule ekka.example.incident.investigate.v1@1.0.0 \
  --cron "0 6 * * *" --tz America/New_York --input subject=morning-review
```

**You can also run them by hand:**

```sh
ekka plan run ekka.example.incident.investigate.v1 --input subject=INC-1042
```

### What stays where

| What | Where |
|---|---|
| Your code | The desk's copy stays on your server. Claude Code sends Anthropic the code it needs to answer. |
| Your keys | On your server: kept in its vault, and added only to approved requests by the OpenShell gateway. |
| The agent's answer | On your server: on the desk, and in the run store of EKKA's Enclave there. |
| What EKKA receives | The incident ID (`INC-1042`), and a signed record of the run: what started it, which workflow ran, the outcome, and a fingerprint of the answer. |

---

## What next

- [Write your own workflow](plans/README.md): start from this demo's workflow, and add a person to the loop.
- [Let the agent propose fixes](https://github.com/ekka-labs/ekka-agent-desks/tree/main/examples/desks-repo): a desk
  that may open a pull request, which your engineer reviews and merges.
- [Run your whole delivery with agents](docs/agentic-delivery.md): from a ticket to a release, with people approving
  each step.
- [Security and data handling](https://github.com/ekka-labs/ekka-agent-desks/blob/main/docs/SECURITY.md): the full
  details for your security team.

| Place | What it holds |
|---|---|
| This repository | This walkthrough and one sample workflow. |
| [ekka-agent-desks](https://github.com/ekka-labs/ekka-agent-desks) | The server installer, the desk setup and the full guides. |
| [ekka-backend](https://github.com/ekka-labs/ekka-backend) | The connector between EKKA and OpenShell. |
| [docs.ekka.ai](https://docs.ekka.ai) | EKKA documentation. |

This example is licensed under [Apache-2.0](LICENSE). EKKA services and release binaries have separate terms.

NVIDIA and OpenShell are trademarks of NVIDIA Corporation in the U.S. and other countries. Claude and Claude Code are
trademarks of Anthropic, PBC. EKKA is not affiliated with, sponsored or endorsed by NVIDIA or Anthropic.
