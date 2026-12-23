# Roadmap

The [language guide](../README.md#languages-and-control)
describes what the current packs support. This document maps the planned milestones and the
order of work. Items below are future work unless explicitly marked as baseline, and target dates
are planning dates rather than release commitments. See the [baseline](archive/NEXT.md),
[design decisions](DECISIONS.md) and [repository map](ARCHITECTURE.md) for context.

## How work is planned and verified

1. Take work from the active milestone, starting with priority `p0`.
2. Keep each change small and focused on one concern; record relevant design decisions in
   [DECISIONS.md](DECISIONS.md).
3. Use fakes only in tests. Automated tests never touch the real Mac, network, microphone or
   installed apps. Run the suite with `.venv/bin/python -m pytest -q`.
4. Mark a milestone item complete only when its acceptance criteria hold and any measured number is
   recorded with its conditions.
5. Keep the safety gate in `runtime/safety.py` authoritative: sending, deleting, paying, password
   fields and terminal actions are classified by runtime rules, never by a model, and run without
   asking unless `--confirm` says otherwise. Keep local defaults fail closed, avoid telemetry, and
   keep audio on the Mac except in a live conversation the person turned on.

## Measured baseline

The [launch measurements](BENCHMARKS.md#fifteen-live-tasks) of 22 and 23 December 2026 are the
latest: 15 live tasks in four passes, and everyday commands with no model. Use the
[18 December measurements](archive/NEXT.md#baseline-measurements) for historical comparisons. They predate
the expanded command vocabulary and changes to long tasks. Follow [VALIDATION.md](VALIDATION.md) and
[BENCHMARKS.md](BENCHMARKS.md) before publishing new numbers or changing time and cost ceilings.

## Milestones

### M0: Reliable core (target 2026-12-31)

Goal: Airflow never acts after a stop, approvals match the exact action, local privacy defaults
fail closed, and speed numbers are honest. No new platform starts before this foundation holds.
Reliability additions already in the tree have automated tests but still need live verification.

| Area | Planned outcome | Priority |
|---|---|---|
| core | Correct lifecycle behavior for stop, command queue and native app settle | p0 |
| safety | Bind approval to the exact action and close gaps in the confirmation gate | p0 |
| privacy | Fail-closed local defaults and logs without payloads | p0 |
| core | Keep commands in the intended window and tab, and verify transitions before acting | p1 |
| speed | Honest benchmark with timestamps from capture to effect and correct denominators | p1 |
| speed | Run the complete live suite on a Mac and publish real numbers | p0 |
| docs | Organize the repository around contracts, base documentation and templates | p1 |
| core | Complete human control: typed gestures, clipboard, menus and forms | p1 |

### M1: Speed and models (target 2027-01-31)

Goal: a warm local decision near 100 ms, a fast local screen vision model under a permissive
license, and a measured, published Spanish advantage.

| Area | Planned outcome | Priority |
|---|---|---|
| selector | One-pass selector (about 100 ms) with calibrated confidence | p1 |
| action/speed | Warm cache and faster prefilter | p1 |
| core/speed | Accessibility tree diffs between steps and nodes outside the viewport | p1 |
| vision | Local screen vision model (Qwen3.5-2B/4B and UI-Venus) on llama.cpp/MLX | p1 |
| stt | Rioplatense Spanish corpus, Moonshine tiny-es STT and sherpa-onnx | p1 |
| docs | Public ES-GUI benchmark and Spanish evaluation data | p2 |
| vision | Robust screen vision: per-window capture and grounding on macOS, Windows and Linux | p1 |

### M2: Routes and tasks (target 2027-02-15)

Goal: the user can dictate or demonstrate a repetitive task in an app without an API, save it as
a verified local Route, replay it by voice, and let it self-repair when the app changes.

| Area | Planned outcome | Priority |
|---|---|---|
| routes | Route engine with a versioned, signed format and local store | p1 |
| routes | Route recorder, compiler and runner with effect verification | p1 |
| routes/vision | Route self-repair with vision heal, diff and recertification | p1 |

### M3: Multiplatform (target 2027-03-15)

Goal: Windows, Linux X11 and Wayland behind contracts with fakes, plus signed installers.

| Area | Planned outcome | Priority |
|---|---|---|
| platform | Cross-platform contracts (PlatformBackend, PlannerBackend, Machine) and CI matrix | p1 |
| platform | Windows backend: UI Automation, capture, input, DPI and secure fields | p1 |
| platform | Linux X11/XWayland backend: AT-SPI2, capture, input and isolated Xvfb mode | p1 |
| platform | Wayland with consent: ScreenCast and RemoteDesktop portals plus libei | p2 |
| platform | Packaging and signed installers per OS with permission onboarding | p1 |

### M4: Trust and maturity (target 2027-03-31)

Goal: visible trust controls, guided learning, optional worker scaling, and durable licensing and
governance obligations.

| Area | Planned outcome | Priority |
|---|---|---|
| trust/privacy | Trust UX: risk indicator, undo, encrypted local audit log and protected sensitive fields | p1 |
| trust | Shadow learning and opt-in local memory | p2 |
| platform | Optional worker hive/swarm protocol and Linux prototype | p2 |

## Implemented, awaiting live verification

These capabilities are in the tree with automated tests using fakes. They still need a live run on
the Mac before any number or claim about them is published.

| Area | What is in the tree | What a live run must confirm |
|---|---|---|
| Live conversation | A spoken conversation with a live model (`runtime/realtime/`), Gemini Live and OpenAI Realtime backends, barge-in and tools. | Both backends against the live service. See [CONVERSATION.md](CONVERSATION.md). |
| Spoken output | The host `Voice` capability and the reply-reading policy (`runtime/host/speech.py`, `runtime/speak.py`); the live conversation plays the model's audio and the command loop speaks its answers (`runtime/announcing.py`). | The synthesizer on a real Mac. |
| Guide mode | The policy, request detection, step numbering and prompt (`runtime/guide/`, `data/prompts/guide.txt`); the saved mode is enforced before every action (`runtime/guide/gate.py`). | A guide session on a real Mac. |
| Model vendors | Every vendor in `data/providers.yaml`, discovery, the native Anthropic Messages wire and request quirks. | A live call per vendor; only OpenRouter, the `claude` CLI and the `codex` CLI have recorded measurements. |
| Looking | A picture on every turn with `look.strict` off (`runtime/look.py`, `runtime/frames/`). | Capture, encoding and sending on a real Mac, and the effect of `look.strict: true`. |
| Judge | Typed questions with a time limit and a local fallback (`runtime/judge/`, `runtime/judging/`). | The thresholds and the model's answers against the live services. See [JUDGE.md](JUDGE.md). |
| Background | Working in a window that is not in front, now on by default (`background.enabled: true`). | The background task battery with the witness, in both app orders. |
| App notes | Standing per-app preferences the planner follows (`runtime/appnotes/`). | The planner following them in a real app. |
| Things that move | Steering, placing and aiming on the Mac (`runtime/steering/`, `runtime/placing/`, `runtime/aiming/`). They ran live on [four games](BENCHMARKS.md#fifteen-live-tasks). | Repeated runs, and other windows than those games. The larger numbers are simulated. |
| Prepared actions | Lines that wait for words, for a control or for a place (`runtime/wordwait/`, `runtime/moving/`). | The time from the words to the action on the real screen. |
| MCP server | Driving Airflow from another agent (`runtime/mcp/`, [MCP.md](MCP.md)). | A client session on the real Mac. |

## Recommended order now

1. Publish the signed app and the model packs, so that a person can install Airflow without a
   checkout.
2. Re-verify the reliability baseline in the installed app and define targets before optimizing.
3. Run the complete live Mac suite and publish real numbers with their conditions and caveats.
4. Run the new capabilities above on the Mac: the live conversation, the spoken output, guide mode,
   the new vendors, looking with `look.strict` off, the judge and background work.
5. Connect accessibility tree diffs, evaluate local screen vision and complete human control.
6. Freeze cross-platform contracts and implement the Windows and Linux backends.

## Deferred ideas

- Windows (UI Automation) and Linux (AT-SPI2) executors; see [PORTING.md](PORTING.md).
- Spoken confirmation while a confirmation prompt is on screen.
- Warm the local selector's state when the front app changes as well as when speech starts, to avoid
  cold-cache decisions.
- Evaluate Valen-Decision-1.5-2B as a one-pass candidate picker: build its patched llama.cpp
  runtime on macOS and measure it.
- Evaluate Sico-GUI-4B on this Mac as a selector candidate.
- Run the two small speech models side by side as a language detector for the per-language path
  (implemented as `PickByConfidence`; not evaluated).
- Constrained decoding in the selector so it can only emit element ids present in the shortlist.
  A reply with an unknown id or verb becomes `wait` today, but the model can still generate it first.
- Parakeet on the Neural Engine through Core ML so speech and the selector do not share the GPU.
- A single end-to-end streaming model (audio and screen in, actions out). It is a different
  architecture from the current cascade; revisit only if such a model is released with weights and
  a permissive license.
- An external computer-use harness for open-ended tasks. Open-ended activities now route as long
  tasks to the cloud planner (`runtime/routing.py: activity_like`); the external harness stays
  deferred.

## Next pieces of work

1. **Speech**: a language-forced second pass on short uncertain clips, for example Whisper
   large-v3-turbo, measured against the current baseline; collect a separate, consented
   Rioplatense and English corpus before any fine-tune. The 51 existing clips (one speaker: 13.4%
   WER and 88% rule agreement after language fixes, not a population estimate) remain
   evaluation-only.
2. **A signed app** with permission onboarding, per-app consent and tap-health checks.
3. **A one-pass scorer instead of the generating selector.** The selector (Qwen3-0.6B + LoRA)
   writes its answer token by token: 118 ms per decision, 91.0% Spanish / 88.3% English on
   held-out apps. A scorer that reads the shortlist once and ranks candidate/action pairs (plus
   wait, clarify, absent and done) could decide in one forward pass, the audit's route to about
   100 ms per decision ([AUDIT.md](archive/AUDIT.md)). It needs a training run with the prefilter's real
   distractors, repeated labels, numeric labels, targets outside the shortlist and cases where
   doing nothing is right, split by app and by speaker, and has to beat the current numbers on the
   same held-out set before it replaces anything. The selector's prompt is pinned by
   `tests/inference/test_selector_prompt.py`; a new model brings its own prompt and its own pin.

## Delegated multi-step tasks

The first release drove the screen one spoken step at a time. The second release handles delegated
multi-step tasks with an optional cloud planner such as DeepSeek V4.1 Flash, while execution stays
local. It is now in the tree: a task loop that plans, acts, observes and replans when a line cannot
run on the screen it was planned for (`runtime/session.py`, `runtime/longtask.py`); one stateless
message per round, with an optional per-task conversation that sends only what changed shipped off
(`runtime/conversation.py`, `runtime/treediff.py`; `planner_conversation: false`); task-scoped page
read memory that clears at privacy boundaries (`runtime/notebook/`); relevance-selected screen
context on large screens (`runtime/relevance/`), bounded receipt progress and closing hints
(`runtime/planhints.py`, `runtime/taskprogress.py`), repeat and loop guards
(`runtime/loops.py`, `runtime/progress/`), stop-aware background delivery with bounded 60-second
exclusions (`runtime/background/`, `runtime/capabilities.py`), and screen answers that fail closed
on terminal and sensitive screens (`runtime/contextanswer.py`); reading content (the text
of a page) and answering as text on screen; long tasks with turn, time and cost ceilings; and the
judge that checks completion and early completion.
Open-ended activities route as long tasks (`runtime/routing.py: activity_like`).
The goals to validate are unchanged: answer a question about what is on screen; change things that
need several steps; read a page and write from it; carry a task across apps; multi-step shopping;
edits in creative tools. Out of scope: sound triggers such as a finger snap. Writing code: the
agent should know how to hand the work to specialised development tools and use them as a last
resort rather than write code itself. It still needs a live run on the Mac before its numbers are
published.

Where the speed comes from, as engineering goals tied to validation (see
[RESEARCH.md](RESEARCH.md) section 7):

- **The cloud plans, this Mac acts.** The planner streams a short list of intents ("open the mail
  from Lia", "press the link") and the local selector grounds and executes each as its line
  arrives (about 120 ms per decision), while the planner is still writing the next one. One round
  trip per task, not per click. Validate with time to first action and planner round count.
- **No screenshot round trip** for what the accessibility tree already says; pixels only for what
  it does not. Validate the latency saved on each platform.
- **Send one small message per round**: a task ships one stateless message per round
  (`planner_conversation: false`), with relevance-selected screen context (`runtime/relevance/`),
  task-scoped page read memory (`runtime/notebook/`) and one bounded receipt progress line
  (`runtime/taskprogress.py`), so the prompt does not grow without bound; a per-task planner
  conversation that sends only the changes is available and off (`runtime/conversation.py`,
  `runtime/treediff.py`). Confirm the token use of both.
- **A warm, cached prefix**: instructions and screen first, the command last, so only a few tokens
  are new per call; this is already the planner prompt order. Provider route choice matters: an
  early measurement was 442 ms against 1013 ms, and later routing tests measured a 548 ms median
  to the first line for the fastest route against 557 ms for the default.
- **Rules and the local model first, as now**: most steps of a task never need the cloud.
- **Publish both numbers** for every task: time to the first action and time until the task is
  done.

Still to build: additional typed gestures for creative tools, and a hand-off to development tools
for code and to an external computer-use harness for open-ended tasks.

Open decisions: whether answering questions about mail or calendar content may send that content to
the cloud planner (the rule that kept banks, government sites, mail and messages local was removed on
21 December 2026); which workflows define done; how much a task may spend.

## Product direction

The goal is to drive the Mac by voice: open a program or a page and use it, in one window, with the
pointer visibly going to what is touched. Not a set of disconnected shortcuts.

- **Preference memory.** "Open the calendar" should open Google Calendar for someone who uses
  that instead of the Mac's Calendar. Aliases can already be taught by voice and kept on the Mac;
  automatically learning which app or site a person means from what they actually use is future
  work and stays on the Mac.
- **Any app, not only the ones in the examples:** editors, Blender, web apps.

## Open issues (17 Dec 2026)

- **Navigating in process.** Going to a page costs 120-180 ms of `osascript` start-up; the same
  script through NSAppleScript took 45 ms in a test. NSAppleScript requires the main thread and
  actions run on a worker, so it is worth adopting only with a safe way to hand work to the main
  thread.
- **Tasks that leave nothing on the Mac.** The local selector decides one step; it does not plan.
  A local planner is a model choice and a training run.
- **Pointer gesture.** Measure the macOS overlay and physical fallback on real displays, including
  multiple monitors and Reduce Motion. Synthetic tests cover dispatch and cursor positioning.
- **Memory.** 4.9 GB at start on the M3 Pro, 7.3 GB with the third hearing; the 16 GB and 8 GB
  tiers still need measurement. See [MEMORY.md](MEMORY.md).
- **Mercado Libre benchmark task.** Mercado Libre sends some automated visits to an
  account-verification page, and the sort-by-price rule then lands on the home page. There is
  nothing to fix in the rule; the benchmark task is flaky.
