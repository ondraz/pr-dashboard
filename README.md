# pr-dashboard

Single-page dashboard listing all your open pull requests across every repository you
have access to, grouped by repository. Like [GitHub Pulls](https://github.com/pulls),
but grouped per repo, aware of stacked PRs, and able to show one change spread over
several repositories as a single set.

Clicking a PR opens it in the dashboard itself (see [PR page](#pr-page)).

A React app that talks to the GitHub API straight from the browser, served by a small local Node
server that signs you in through the dashboard's GitHub App and tells the page which Claude session
made each PR. GitHub data never passes through the server.

## Features

- Your open PRs across all repositories, grouped by repository
- Stacked PRs render as a single connected chain with the base at the bottom, each one
  showing the PR it is based on, including a colleague's PR your stack sits on
- Named stacks: a `Stack: <name>` line on its own in any member's description names the
  stack in its header, so a collapsed stack still says what it is. The member nearest the
  base wins if several declare one; without any, the bottom PR's title stands in, greyed
- Cross-repo changes group into one block, so a feature implemented across several
  repositories reads as one unit (see [Cross-repo grouping](#cross-repo-grouping))
- Review status: approved, changes requested, or pending with the requested reviewers
- Unresolved review threads counted per PR, Copilot's standing verdict included, and
  totalled on every repository and feature header so a collapsed section still shows there
  is work left in it (see [Unresolved comments](#unresolved-comments))
- Auto-merge badge, naming the merge method, on any PR GitHub will land by itself once its
  checks and reviews pass; once the PR enters a merge queue it shows `Merge queue #N` instead
- Conflicts badge on any PR GitHub cannot merge until its conflicts with the base branch are
  resolved; GitHub works mergeability out in the background after a push, so a fresh conflict
  can take one more refresh to appear
- Tabs for your own PRs, PRs waiting for your review, and PRs you have reviewed that are
  not merged yet (grouped by where your review stands, with a stack drawn whole in the section
  of the member that needs you most), each with a count that follows the current filters; the
  selected tab is remembered across reloads
- Draft state, with filters for all / ready / draft
- Age filter: recently updated (last two weeks) or all time
- Author filter on the two review tabs: click names to see only those authors' PRs, or the `×` beside
  a name to see everyone else's; remembered across reloads. The eight authors with the most PRs
  show first, the rest behind **+N more**
- Collapsible feature, repository and stack sections, remembered across reloads
- Live refresh (the default): a cheap check every 15 seconds, and a full refresh only when
  something changed; or a fixed auto-refresh of 1m, 5m, 30m, 1h, or on tab focus
- Every refresh, manual or automatic, shows a progress strip across the top of the window,
  a spinner in the Refresh button, and how far each phase has got
  (`Loading... repositories 3/8 · reviews 12/40 · comments 20/40`) where `Updated ... ago`
  sits; the previous list stays on screen, faded, until it lands
- A `Claude` button on any PR a Claude desktop session created or pushed, which opens that
  session in the desktop app (see [Claude sessions](#claude-sessions))
- Light and dark theme, following the system setting

## PR page

Clicking a PR's title opens it in the dashboard; Cmd/Ctrl-click, or the GitHub icon beside the
title, opens it on GitHub instead. The page lives at the same path as on GitHub
(`/owner/repo/pull/123`, `.../commits`), so swapping `github.com` for `localhost:6789` in a link
opens the PR here, and back, forward and reload work. **Pull requests** goes back to the list,
scrolled where it was, with its tab and collapsed sections as they were. The list keeps
refreshing meanwhile. **Previous** and **Next**, or `[` and `]`, open the PRs either side of this
one in the list as its tab, filters and grouping currently show it.

Coming back to a PR marks what others added since you last had it open: comments, reviews, replies in
threads, commits and events carry **New**, the Conversation tab says how many there are with a link to the
first, and when the branch moved, the Files changed tab offers the changes since the head commit you last
saw (`.../files/<then>..<now>`). Your own comments never count as new, and on a first visit nothing does.
The time and head commit of each visit are kept in `localStorage`, for the 500 PRs opened most recently
within 90 days.

- The header: title, state, `base` from `head`, the author, and the list's badges (stack
  position, auto-merge or merge-queue position, conflicts, unresolved count, cross-repo set,
  Claude session buttons)
- **Conversation**: the description, then everything that happened, in order: comments, reviews
  with the threads they started (diff excerpt, every reply, resolved and outdated ones marked and
  resolved ones folded), commits, force-pushes, review requests, label, title and base changes,
  draft state, closing and merging. Bodies are the HTML GitHub rendered from the Markdown, run
  through DOMPurify once more before they reach the page. **Unresolved** narrows it to what is still
  open: the reviews with unresolved threads, just those threads, and Copilot's verdict when it counts
  as unresolved, the same number as the header's badge; **Everything** brings the rest back. Each comment, review
  and reply in a thread links to itself from its time, under the same `#issuecomment-…`, `#pullrequestreview-…`
  or `#discussion_r…` GitHub gives it, so a GitHub link to a comment opens at that comment here, its resolved
  thread unfolded, and back; beside the time, pointing at the comment shows buttons that copy that link and
  open the comment on GitHub. At the bottom, the merge box: the review
  decision, the checks on the head commit counted by outcome (opening the Checks tab), whether the branch merges cleanly
  (conflicts, out of date, blocked by the base branch's rules, still being worked out), and
  auto-merge or the PR's place in the merge queue, with the actions that land it (see
  [Managing the PR](#managing-the-pr))
- **Commits**: the PR's commits, by day, each opening its own diff
- **Files changed**: the diff, full width, with the changed files as a tree beside it. Typing in the
  tree's filter narrows the tree and the diffs to the paths that contain every word typed. Each
  file shows its path (both paths for a rename), whether it was added, deleted or renamed, its
  added and removed lines and a link to the file on GitHub, and folds away under its header;
  **Collapse all** and **Expand all** fold them all. **Unified** and **Split** switch the view, and
  **Hide whitespace** leaves out changes to whitespace alone, as `git diff -w` does; both choices are
  remembered. GitHub's API has no such option, so the page works it out from the hunks it already has:
  each hunk's lines are compared again with whitespace ignored, a line whose change was only whitespace
  shows as context as it is now, a thread on a line left out shows above the file's hunks, and a file
  with nothing else changed says so. Code is syntax highlighted and changed words within a line are marked, in
  the light or dark theme the system uses. A rename without changes, a mode change, and a binary or
  empty file say so instead of showing hunks. A file with more than 400 changed lines waits for
  **Load diff**. A diff of more than 2,000 changed lines in all draws each file's hunks only as it comes
  within a couple of screens of the window, holding its place meanwhile, so a long PR opens at once. When GitHub leaves a file's patch out of its file list, or cuts it short, the file's
  hunks come from the PR's raw diff instead; when GitHub will not send that either, the file links to
  the diff on GitHub.
  **Load context** reads the file at the diff's last commit, after which the lines between and around
  the hunks unfold from each hunk's edge, or all at once with **Show the whole file**. Each review
  thread sits under the line it was left on, on its side of the diff, with every reply; a thread on a
  whole file sits above it, and the file's header counts them. Outdated threads, and threads on files
  the PR no longer changes, are listed above the diff with the code they were left on.
  The menu above the diff picks what it shows: all changes; the changes since the commit your last
  review was on (`.../files/<reviewed>..<head>`); one commit (`.../files/<sha>`, or
  `.../commits/<sha>` as the Commits tab links it, with its message and steps to the commits either
  side); or a range of commits, from one to another (`.../files/<before>..<last>`, as GitHub writes
  it). These use the same paths as GitHub. When the commit you reviewed is no longer in the branch's
  history, as after a force-push, the diff says that it starts where the two histories meet. Review
  threads show only on all changes, since their lines belong to that diff. The checks' annotations
  show on every diff that ends at the head commit, which they were made on: under the line each one
  ends on when the diff shows it, and above the file's hunks otherwise; the file's header counts them
- **Checks**: the check runs and commit statuses on the head commit, as GitHub's merge box counts
  them: failing first, then those still running, the successful and the skipped ones, each with
  its state, how long it ran, the app that ran it, and whether the base branch requires it. A run
  from GitHub Actions is named by its workflow and job and links to its log (**Logs**); any other
  check links to its own page (**Details**). A failing check opens with its summary and its
  annotations, each linking to its file and lines; the others fold them away. The tab counts the
  checks, in red while one fails
- **Fix with Claude** and **Review with Claude**, beside the tabs of an open PR, hand a prompt built
  from the failing checks and the unresolved threads to a Claude session (see
  [Fix and review with Claude](#fix-and-review-with-claude))
- The side panel, which stays in view while the conversation scrolls: **Unresolved comments**, each
  open thread by file and line with the start of its first comment, a click away from its place in
  the conversation, with a tick that resolves it (and Copilot's verdict when it counts on its own); **Checks** on the head commit,
  failing and running ones first, the rest folded when there are many; reviewers and where each one's
  review stands; the issues the PR closes; the **Stack** the PR sits in (anyone's PRs below it down to
  the base branch and on top of it, each opening here); and **Sessions**: every Claude session that
  made or reviewed the PR, the most recent first

The page refreshes on the list's schedule. In live mode it has a change check of its own, like the
list's, which also notices a check finishing and GitHub working out mergeability; otherwise it
refreshes on the fixed interval, or on returning to the tab for "on access".

### Keyboard shortcuts

`?`, or the `?` button beside **Previous** and **Next**, lists them. They do nothing while you type in a
text box, or with Cmd, Ctrl or Alt held.

| Key | Does |
|---|---|
| `[` / `]` | Previous and next PR in the list |
| `j` / `k` | Next and previous file on **Files changed**, from where the page is scrolled to |
| `n` / `p` | Next and previous unresolved thread, on **Conversation** or **Files changed** |
| `c` | On **Files changed**, comment on the file being read (the one at the top of the window); on **Conversation**, go to the comment box at its foot |
| `v` | Mark the file being read as viewed, or not; a file marked viewed folds, bringing the next one up |
| `?` | List the shortcuts; `Escape` closes the list |

## Reviewing

Signed in through the GitHub App, the PR page reviews as github.com does, and what it posts shows
as you. With a fine-grained token it stays read-only: the actions are hidden and the tab bar says
**Read-only token**. If GitHub refuses a change (the app is not installed on the repository, or
lacks a permission), the page hides the actions for that repository and says why.

- **Comments on the diff.** The `+` beside a line of **All changes** opens a comment on it; drag
  across line numbers first, or pick **Comment on lines from**, to comment on a range within one
  hunk. **Comment on file** comments on the file as a whole. On the new side, **Suggest a change**
  puts the selected lines in a `suggestion` block to edit. A comment goes into your pending review
  (**Start a review**, then **Add review comment**), which nobody else sees until you submit it, and
  which shows in the diff marked **Pending** and counts as unresolved nowhere, the list included.
  **Add single comment** posts one at once instead; as
  on GitHub, it is offered only while no review is pending. Comments are made on the diff at the
  head commit the page shows, so a commit's or a range's diff takes none
- **Review changes** (**Finish your review (N)** while comments are pending) opens the summary, with
  **Comment**, **Approve** or **Request changes**. On your own PR only a comment is possible, and a
  comment or a request for changes needs a summary or a pending comment. **Discard review** throws
  the pending review away, after asking. The button shows on an open PR, and on a closed one while
  your review of it is still pending
- **Comment** at the foot of the Conversation tab comments on the PR itself
- **Threads**, wherever they show: **Reply...** answers in the thread, into the pending review like a
  new comment unless you choose **Add single comment**; **Resolve conversation** and **Unresolve
  conversation** do what they say
- **Your own comments** have **Edit** and **Delete** (after asking), and a review's summary has **Edit**
- **Reactions** on the description, comments and reviews: click one to add yours or take it back,
  or pick another from the `☺+` menu
- **Viewed** beside each file marks it as viewed with GitHub's own per-user state, so it matches
  github.com. Viewed files start folded, the toolbar counts them, and a file changed since you
  viewed it says so
- **Reviewers** in the sidebar: **Re-request** asks someone who reviewed for another review, and
  **Dismiss** dismisses an approval or a request for changes, with the reason GitHub asks for
- Every text box has **Preview**, which GitHub renders (`POST /markdown`), sanitised like any body

Nothing posts by accident: a comment on the diff goes into the pending review unless you choose
otherwise. Every unsent comment, reply and edit is kept in `localStorage` per PR, file and line as
you type, so a refresh or a reload never loses it, and its box reopens where it was. **Cancel**
drops it.

## Managing the PR

With the same sign-in, the PR page also does what GitHub's merge box, header and comment box do. Each
action is offered only where GitHub says you may take it, and GitHub's branch protection and merge queue
apply as they do on github.com; merging over the base branch's rules stays on github.com.

- **Merging.** Once the branch merges cleanly, the merge box offers the repository's allowed methods, the
  one you used last first, and **Merge pull request**, **Squash and merge** or **Rebase and merge**. Nothing
  merges on one click: a confirmation shows the commit headline and message GitHub would write, to edit
  first (a rebase takes none). The merge is made at the head commit the page shows, so GitHub refuses it if
  the branch moved since
- **Merging from the list.** A PR of yours that is approved, with nothing unresolved, no conflicts and not
  already set to merge or a draft, has a **Merge** button in its row if it merges into the default branch. It asks
  GitHub where the PR stands now and shows the same confirmation as the PR page, so landing takes two clicks.
  Confirming asks once more, and merges nothing if the PR is no longer as shown. In a stack only the bottom PR
  has the button
- **Merging a stack.** When two or more PRs from the bottom of a GitHub stack are ready like that, the stack's
  header offers **Merge stack (4)**, or **Merge 2 of 4** when the ones above are not. It lands them together, by
  the merge queue where there is one, and stops below a colleague's PR or one the filters hide. A stack the dashboard only infers from
  branch names has no such button
- **Converting a stack.** A stack GitHub does not know as one, but could, has **Convert to GitHub stack** in its
  header, or **Add to GitHub stack** when GitHub has only its lower PRs. It asks for a confirmation first: from
  then on GitHub holds every PR in it to the base branch's rules. It is offered only for one straight line of
  your own PRs onto the default branch, none of them from a fork
- **Auto-merge.** While reviews or checks still stand in the way, **Enable auto-merge** sets the PR to merge
  by the chosen method once they pass, with the same confirmation; **Disable auto-merge** takes it back
- **Merge queue.** On a base branch with a merge queue, **Add to merge queue** adds a PR that is ready, and
  **Merge when ready** one that is not yet, which joins once it is; the queue decides how it merges.
  **Remove from queue** takes it out
- **Update branch** brings the base branch's new commits in, by a merge commit or by rebasing, when GitHub
  says the branch can be updated
- **Ready for review** and **Convert to draft** move the PR in and out of draft
- **Close pull request** and **Reopen pull request** sit beside **Comment**; with a comment typed, they post
  it first (**Close with comment**)
- **Edit** beside the title renames the PR, and **Edit** on the description changes it, kept as a draft
  until it is saved like any comment
- **Reviewers** in the side panel has **Edit**, a menu of the repository's assignable users (who are also
  who can review), filtered by GitHub's search as you type; ticking one asks for their review and
  unticking withdraws it, at once. The PR's author is never offered. A team asked for a review has
  **Remove**, which withdraws the request
- **Committing suggestions.** A comment with one `suggestion` block, on lines the head commit still has, in
  a thread nobody resolved, has **Commit suggestion**, which commits it to the PR's branch with GitHub's
  default message to edit, and resolves its thread. **Add suggestion to batch** gathers several instead;
  the batch shows above the tabs, survives a reload, and **Commit suggestions** commits them all as one
  commit. The commit is made with the Git Data API on top of the head commit the page shows, and the
  branch only moves forward from it: if anyone pushed since, GitHub refuses and the branch is left as it
  was. Suggestions on a PR from a fork are left to github.com

## Cross-repo grouping

GitHub has no notion of a pull request that spans repositories: one change split over an
API, its consumer and its infrastructure is three unrelated PRs as far as it is concerned.
The dashboard reconstructs the set from signals the PRs already carry, so nothing has to
change about how they are opened.

A PR's group key is the first of these that matches:

1. **`Part-of:` in the body** - `Part-of: camelcase-refactor` on its own line. Free text,
   case-insensitive, and it always wins. This is the escape hatch for a set that shares
   neither a ticket nor a branch name.
2. **A ticket id** at the start of the title (`L-686: emit an ordered timeline`) or at the
   start of a branch segment (`l-686-timeline`, `ondra/ai-624-full-scale`).
3. **The branch name**, when it is identical in both repositories - the usual shape of a
   ticket-less change spread by hand.

Anchoring the ticket pattern keeps version numbers and library names in the middle of a
title from being read as ticket ids, and default branch names (`master`, `main`, ...) are
never used as a key, so two unrelated PRs opened from a fork's default branch stay apart.

A key only forms a group when **your own PRs carry it in two or more repositories** - a key
confined to one repo is just a branch. Once a group exists, a PR by someone else that one of
your PRs is stacked on joins it as muted context when it shares the key. Stacks keep working
inside a group: a chain in one repo renders as a chain.

**By repo** is the default view and is unchanged, except that a PR belonging to a
cross-repo set gets a badge naming the key and the number of repositories; clicking it
switches to **By feature** and jumps to the group. **By feature** puts the cross-repo sets
first, split by repository inside, and collects everything else under Single-repo work.

The grouping is display only and does not gate merges.

## Unresolved comments

A PR carries an `N unresolved` badge counting what it still owes, which is the one thing
that says which PR needs another round of fixes. The badge links to the diff, and the
tooltip breaks the number down. Two things go into it.

**Review threads nobody has resolved**, the same number GitHub shows as unresolved
conversations, whoever wrote them - Copilot's inline comments are threads like anyone
else's. The tooltip also gives how many comments sit inside those threads, so one thread
with a long back-and-forth does not read as five separate things to do.

**Copilot's standing verdict**, when it asks for changes. Copilot reviews every push and
names what it concluded in a heading - `Changes recommended`, `Needs a closer look`,
`Approval recommended` - and only the newest one describes the code as it is now. A verdict
that asked for changes but generated no inline comment leaves no thread to resolve and
would otherwise be invisible, so it counts as one item and the badge links to the review
itself. A verdict that did leave inline comments is left out: while they are open they
already count, and once they are all resolved the verdict has been answered and the badge
drops to zero. `Needs a closer look` asks a human to verify what Copilot could not, not for
a change, so it counts as nothing, like an approval. A review that read no files, or failed
outright, is not a verdict and counts as nothing.

Neither resolution state nor the verdict exists in the REST API, so this is the one part of
the dashboard that goes through GraphQL. The token needs nothing extra: the same
`Pull requests` read access covers it. If the query fails the badge is simply absent, the
rest of the dashboard is unaffected, and the reason is logged to the browser console.

## Setup

There are two ways to sign in. The GitHub App is the one to use; a fine-grained token is the
read-only fallback for anyone the app does not cover.

### Sign in with the GitHub App

Once the app is configured (below), **Sign in with GitHub** shows a code to enter at
[github.com/login/device](https://github.com/login/device). The local server runs GitHub's device
flow, keeps the refresh token in `~/.config/pr-dashboard/auth.json` (readable only by you;
`$XDG_CONFIG_HOME` or `PR_DASHBOARD_AUTH_FILE` move it), and hands the page only the access token,
which expires after 8 hours. The page holds it in memory, asks the server for it on every load,
and asks again shortly before it expires or when GitHub answers 401; the server refreshes it from
the refresh token, which lasts six months and is renewed by every refresh, so you sign in again
only after six months without using the dashboard. GitHub refreshes a token only with the app's
client secret, so without one configured you sign in again each time the access token expires.
**Sign out** deletes the file. GitHub keeps the
authorization until you revoke it under
[Settings > Applications > Authorized GitHub Apps](https://github.com/settings/apps/authorizations).

The app only reaches repositories it is installed on. A PR anywhere else (a personal repository,
an open-source contribution) drops out of the list. A fine-grained token still reaches those, but
only while you are signed out of the app, since the app's token wins when both are there. While a
saved token loads the list, the sign-in form stays hidden, so to move from a token to the app click
**Clear token** first.

**Registering the app** is done once, by an owner of the organization:

1. Under the organization's **Settings > Developer settings > GitHub Apps**, click
   **New GitHub App**
2. Name it (e.g. `pr-dashboard`) and set **Homepage URL** to this repository. Leave **Callback
   URL** empty, keep **Expire user authorization tokens** on, and tick **Enable Device Flow**
3. Under **Webhook**, untick **Active**
4. Under **Repository permissions**, set **Pull requests** and **Contents** to **Read and
   write**, and **Checks**, **Commit statuses** and **Actions** to **Read-only**. The write
   permissions are for reviewing and managing PRs (see [Reviewing](#reviewing) and
   [Managing the PR](#managing-the-pr)); merging needs **Contents** write
5. Under **Where can this GitHub App be installed?**, pick **Only on this account**, then
   **Create GitHub App**
6. Under **Install App**, install it on the organization and choose the repositories to include
7. Share the **Client ID** from the app's **General** page. It is not a secret
8. Under **Client secrets** on the same page, click **Generate a new client secret** and share it
   privately: the server needs it to refresh the 8-hour access token. The app needs no private key

**Configuring it** on each machine: put the client id and secret in `config.local.json` at the
root of this repository (gitignored; `chmod 600` it), or in `PR_DASHBOARD_CLIENT_ID` and
`PR_DASHBOARD_CLIENT_SECRET`, which win, and restart the server.

```json
{ "githubAppClientId": "Iv23li...", "githubAppClientSecret": "..." }
```

Without a client id the page offers only the token below. Without the secret, signing in works but
lasts only until the access token expires.

### Fine-grained token (read-only fallback)

1. Go to [GitHub fine-grained tokens](https://github.com/settings/personal-access-tokens/new)
2. Set **Token name** (e.g. `pr-dashboard`) and **Expiration** (max 366 days)
3. Under **Resource owner**, select yourself or the organization whose PRs you want to see
4. Under **Repository access**, pick the repositories to include
5. Under **Permissions > Repository permissions**, set **Pull requests**, and for the checks
   **Checks** and **Commit statuses**, to **Read-only**. Without **Contents** GitHub's GraphQL API
   withholds the PR's commits, so the page reads them over REST instead (up to 250), and a single
   commit's diff cannot be opened
6. Click **Generate token**. A token scoped to an organization has to be approved by an
   org owner before it works
7. Run `make serve` to open the dashboard, then paste the token

Tick **Remember across sessions** to keep the token in `localStorage`; otherwise it lives
in `sessionStorage` and is gone when the tab closes. **Clear token** removes it. The token
never leaves the browser except in requests to `api.github.com`. When you are signed in through
the app as well, the app's token is used. With the token alone the dashboard is read-only, even
if the token could write.

## Running

Needs Node 24 or newer (the version is pinned in `.nvmrc`), which runs the server's TypeScript
directly. The first `make serve` installs the dependencies with `npm ci`, and every `make serve`
builds the app into `web/dist` first when its sources changed.

```bash
make serve          # serve on http://localhost:6789 and open a browser
make serve PORT=8080
make stop           # stop the server
make dev            # the same server in the foreground, with Vite for hot reload
```

The server binds to `127.0.0.1` and serves the built app, `/sessions.json` and the sign-in routes
under `/auth/`. A path without a file name, or ending in a range of commits (`<sha>..<sha>`), gets
the app's page, so a link into the app survives a reload; any other path that is not a file of the
build is a 404. The page comes with a strict Content Security Policy: only the bundle's own scripts
and styles run, it connects only to the server and `api.github.com`, and it shows images only from
GitHub. The one exception is the handful of fixed inline styles the diff view marks changed words
with, which the policy allows by their hashes (listed in `shared/diffStyles.ts`, and pinned against
the library by a test). Every library is bundled at build time; nothing loads from a CDN. The diff
view and its syntax highlighter load as a separate bundle the first time a diff opens. Under
`make dev` Vite serves the page instead, without that policy, since its hot reload runs inline
scripts.

The app needs the server: opening the build over `file://` does not work.

## Claude sessions

`make serve` runs the server in [server/](server/), which serves the page and also answers
`/sessions.json`: each PR URL mapped to every Claude session that made it, and every one that
reviewed it, the most recently active first. It reads two places:

- The Claude desktop app records, per Code session, the PRs that session created or pushed, in
  `~/Library/Application Support/Claude/claude-code-sessions`. A PR the session only mentioned
  does not count. The **Claude** button links to `claude://claude.ai/epitaxy/<session>`, which
  the desktop app opens; an archived session shows faded.
- Claude Code in VS Code or the terminal writes a transcript per session under
  `~/.claude/projects`, with a `pr-link` line for each PR it notices. A PR counts as made when
  the tool call just before that line ran `git push` or `gh pr create`, and as reviewed when it
  posted a review or a comment. The **VS Code** button links to
  `vscode://anthropic.claude-code/open?session=<id>`. Each transcript is re-read only when it
  changes.

Your own PRs show the latest session that made them; the two review tabs show the latest session
that reviewed them. A PR's page lists them all.

### Fix and review with Claude

On an open PR's page, **Fix with Claude** and **Review with Claude** beside the tabs write a prompt
for a Claude Code session and hand it over. Nothing is sent to GitHub, and no session is started
without you: each step is a link you click.

- **Fix with Claude** names the PR and its branches, then lists each failing check on the head
  commit with its title, its summary, its failure and warning annotations (file, lines and
  message), and the command that prints its log (`gh run view --job <id> --log-failed`) or the
  link to its page; then each unresolved review thread with its file, lines, link and every
  comment, and Copilot's verdict when it asks for changes without inline comments. It asks for the
  checks to pass and the threads to be addressed, on the PR's branch.
- **Review with Claude** asks for a review of the PR: where your last review left off, when you
  reviewed an earlier commit; the failing checks by name; and the unresolved threads, to check
  whether they were addressed.

The prompt shows in full before it goes anywhere. **Copy prompt** copies it, and every link copies
it as well. When the sign-in cannot read the checks (a token without **Checks** access), the prompt
leaves them to the session, which reads them with `gh pr checks`.

- **A new session**, in the desktop app (`claude://code/new?q=<prompt>&folder=<checkout>`) or in
  VS Code (`vscode://anthropic.claude-code/open?prompt=<prompt>`), which opens with the prompt in its
  box. The desktop session opens in your checkout of the PR's repository, the one your most recent
  desktop session there worked in; without one the app asks for a folder.
- **An existing session**: the three most recent that made the PR (for a fix) or reviewed it (for a
  review), then the five most recent other desktop sessions in the PR's repository. The desktop app
  opens a session from its link (`claude://claude.ai/epitaxy/<id>`) but ignores a prompt in it, so
  **Copy & open** copies the prompt and opens the session for you to paste it into its box. A VS Code
  session's **Send** opens it with the prompt in its box.
- A prompt longer than 8,000 characters stays out of every link, to be pasted.

The server finds a desktop session's repository from the `.git` directory the app records for it,
whose `origin` remote names the GitHub repository; the folder above that directory is the checkout.

The list is read on every refresh and only answered to a loopback Host (`localhost`,
`127.0.0.1` or `[::1]`), with no CORS header, so other sites cannot read it. Served any other
way (a plain static server) the request fails quietly and the button is simply absent.

## Collapsing

Every group header - a cross-repo feature, a repository, a repository inside a feature
group, and a stack - is a toggle: click it, or focus it and press Enter or Space. The
repository link in a header still opens GitHub rather than collapsing the section.

Collapsed sections are stored in `localStorage` and survive reloads and refreshes. Only the
collapsed ones are recorded, so anything new - a repository you just opened a PR in, a stack
that grew a member - starts expanded. A repository collapsed in **By repo** stays open
inside a feature group, since there it is one part of a wider change rather than the
heading.

## Notes

Each refresh costs a search call per tab, one details call per PR of yours (stacks need its
branches, reviewers and auto-merge), one lookup per colleague PR a stack of yours sits on, and one
GraphQL query per 10 PRs (yours, and the ones waiting for or reviewed by you) for the unresolved
counts, review state, draft state, head commit and your own reviews. A REST call per PR is what
trips GitHub's secondary rate limit, so everything else comes in those batches. Only your own PRs are fetched, never a repository's whole open-PR list,
so a busy repository costs no more than a quiet one. Once the search returns, the REST calls
and the GraphQL queries run at once, each through its own small pool (12 and 3 requests in
flight). A stack is followed down through at most 5 colleague PRs. At most 500 review threads are counted
per PR, and Copilot's verdict is looked for in that PR's 20 most recent reviews. Cross-repo grouping adds no requests:
titles, branch names and bodies all come from responses already being fetched.

In live mode the change check is one GraphQL query (1 point of the 5,000-an-hour budget) every
15 seconds while the tab is visible, about 240 points an hour. It compares which PRs each tab
holds and each one's last update, head commit, mergeability, review decision, draft state and
merge-queue position; a new or closed PR can take a minute to show, since GitHub's search index
lags behind. A check run finishing does not count as a change, as the dashboard shows no CI.

Opening a PR costs one GraphQL query for its header, side panel, merge box, description, timeline and
review threads, and one more per further 100 timeline events or threads (up to 1,000 of each), plus
the head commit's checks for the side panel, shared with the Checks tab. The Commits tab is one more
query per 100 commits; when GitHub withholds them, one REST read per 100 more, which the conversation
shares. The Files changed tab is one REST read per 100
changed files (GitHub lists up to 3,000), read again with the PR, plus the PR's raw diff once per
head commit when some file's patch is missing or cut. A single commit's diff is one REST read per
300 files and a range one comparison (GitHub lists up to 300 of its files); neither is read again
once loaded. The menu above the diff reads the commit list as the Commits tab does, sharing it.
**Load context** is one read of the file, once per file and commit. The Stack panel costs a REST
read of the PR, one lookup per PR below it and one per level above it, at most 5 each way; with
ETags these cost nothing once unchanged. In live mode an open PR adds its own change check, one more
point every 15 seconds, so about 480 points an hour with the list's.

The Checks tab reads the head commit's checks with one GraphQL query per 50 of them (up to 500),
with each check's first 50 annotations, read again with the PR; the Files changed tab shares that read
for its annotations whenever its diff ends at the head commit, and **Fix with Claude** and **Review
with Claude** share it for their prompts.

The Files changed tab reads which files you viewed with one more GraphQL query per 100 files, read
again with the PR. A review action is one write (two for the first comment of a review, which opens
the review first), after which the PR, or for a viewed mark the viewed state, is read again so the
page shows what GitHub made of it. A preview is one
`POST /markdown` per text previewed. Managing the PR works the same way: one write per action (closing
or reopening with a comment is two), then the PR is read again. A merge's confirmation reads GitHub's
commit message each time it opens and per method picked. From the list it reads each PR it would merge,
their review state and their GitHub stack, for the confirmation (up to five times while GitHub works out
whether they can merge) and once more on confirming. A stack of yours that could be
merged or converted costs one more REST read per refresh, and landing one is asked about every 1.5 seconds
for up to a minute. The reviewer menu reads the repository's users once per filter
typed (after a pause), and each tick is one write. Committing suggestions reads each changed file and its
directory's file modes once, then makes three writes (tree, commit, branch) and resolves each thread.

## Development

```bash
make test           # codegen, lint, type check, tests and build, as CI runs them on every PR
make build          # build the React app into web/dist when its sources changed
make codegen        # regenerate the GraphQL types after changing a query
make e2e            # the Playwright smoke test of the built app, in headless Chromium
make format         # format and fix lint findings with Biome
```

`server/` holds the local server (Hono on `node:http`, run by Node without a build), and
`shared/` the types of the payloads it answers. Its sign-in routes (`/auth/token`, `/auth/start`,
`/auth/poll`, `/auth/sign-out`) are POST only, answer only a loopback `Host`, and refuse any
request whose `Origin` or `Sec-Fetch-Site` says it comes from another site, so no other page can
start a sign-in, sign you out or read the token; their tests run against a scripted stand-in for
GitHub's sign-in endpoints. Tests run with Vitest; the session parsing is
pinned against the fictional session files in `server/fixtures/`. Dependencies are pinned
exactly, and `.npmrc` keeps npm from installing any version less than two weeks old.

`web/` is the React app (Vite, TanStack Query and Router); see
[the plan](docs/review-app-plan.md) for where it is going. `web/src/list/` is the list page and
`web/src/detail/` the PR page; the list's data is loaded above both, so it survives opening a PR.
`web/src/logic/` holds the dashboard's rules - stack building, cross-repo grouping, ticket
parsing, the Copilot verdict, unresolved counts, review standing, filters, the list layout, the
checks and their annotations, and the diff's file tree, filter and raw-diff parsing - as plain TypeScript without React or I/O, each
pinned by unit tests.

`e2e/` holds the Playwright smoke test of the main flows in a real browser: the list, opening a PR,
the Unresolved filter, the diff, a review from a line comment to an approval, the keyboard, hiding
whitespace and drawing a long diff as it scrolls. It builds the app and serves it with the real server on
port 6790 (`E2E_PORT` moves it), reading the fictional sessions in `server/fixtures/` (the server takes
other session directories from `PR_DASHBOARD_DESKTOP_SESSIONS` and `PR_DASHBOARD_CLI_PROJECTS`). The
sign-in and GitHub's API are answered inside the browser, from fictional data, and a test fails on any
request it has no answer for, or on any Content Security Policy violation. It needs Playwright's
Chromium once: `npx playwright install --only-shell chromium`. CI runs it as its own job.

`web/src/github/` is the GitHub API layer the app loads through: Octokit with REST
pagination, typed GraphQL documents whose types GraphQL Code Generator writes into
`web/src/github/gql/` from GitHub's published schema (committed; CI fails when they are stale),
and the loaders for the three tabs. Every GET that returned an ETag is asked for again with
`If-None-Match`, so an unchanged resource comes back as a 304, which does not count against the
rate limit, and each response's rate-limit headers are collected per bucket for the page to
show. Once GitHub refuses a request for a limit, the client sends nothing more until it resets:
an exhausted bucket holds only its own requests, a secondary limit holds all of them. A request
the browser saw fail with no answer at all holds them for 30 seconds, since GitHub's answer to a
request over its secondary limit sometimes lacks the CORS headers the browser needs to read it. Its tests, and the component tests of both pages (Testing Library on jsdom), run against a GitHub API
mocked with MSW; nothing in them reaches GitHub.

## License

[MIT](LICENSE)
