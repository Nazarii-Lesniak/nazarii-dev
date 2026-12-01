# Repository Agent Rules

## Pull Request & CodeRabbit Workflow

- Never merge a pull request while **CI (`verify`)** or **CodeRabbit** is still pending or in progress.
- Before merging, wait until both GitHub Actions (`verify`) and `coderabbitai[bot]` have completed their review on the latest head commit (if the `CodeRabbit` check concludes `success` with a skip notice because all changed files match `path_filters`, treat it as satisfied without an inline review).
- Read all CodeRabbit review summaries and inline comments via GitHub API (`pulls/<N>/reviews`, `pulls/<N>/comments`, `issues/<N>/comments`).
- Critically evaluate each CodeRabbit finding: fix confirmed bugs, accessibility issues, and worthwhile improvements (then push and wait for re-verification); do not blindly apply low-value nitpicks—summarize findings and decisions for the user before merging.
- Use **Squash and merge** into `main` with remote branch deletion (`--squash --delete-branch`), then fast-forward local `main` and prune merged branches.
- Always get user review of the PR description before creating a PR, unless explicitly told otherwise.
- On Windows, if `gh` is not on `PATH`, invoke `& "C:\Program Files\GitHub CLI\gh.exe"`.
