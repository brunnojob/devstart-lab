# DevStart Lab

[![GitHub stars for brunnojob/devstart-lab](https://img.shields.io/github/stars/brunnojob/devstart-lab?style=for-the-badge&logo=github&logoColor=white&label=Community%20stars&color=a9cdb8&labelColor=161b22&cacheSeconds=300)](https://github.com/brunnojob/devstart-lab/stargazers)

[![Animated English tour of DevStart Lab: roadmap, Python exercises, progress tracking, project search, Git commands, achievements, themes, Two Sum and the project catalog](public/media/devstart-lab-tour.gif)](https://brunnojob.github.io/devstart-lab/?lang=en)

**Watch the tour, then [explore the live app in English →](https://brunnojob.github.io/devstart-lab/?lang=en)**
The preview loops automatically. Click it to use the interactive tool. Prefer a still image? [View the static preview](public/media/devstart-lab-preview.png).

The community badge follows this repository's GitHub star count; caching may briefly delay updates.

A free guide to programming basics, small projects and your first GitHub contribution. It starts with Python exercises and continues with Git, publishing a repository and opening a pull request.

[Try it in English](https://brunnojob.github.io/devstart-lab/?lang=en) · [Usar em português](https://brunnojob.github.io/devstart-lab/?lang=pt) · [Watch the walkthrough](https://brunnojob.github.io/devstart-lab/media/devstartlab.mp4)

## Using the guide

If you are starting from scratch, work through the first eight steps: break down a problem, practice Python basics and build a small terminal program. Run the examples in your own Python environment. The algorithm lab also lets you check predicted outputs in the browser and download Python unit tests for your solution.

If you already code, jump to the GitHub steps. They cover creating a repository, writing a README, using branches and proposing a focused change through a pull request.

The app includes:

- 20 learning steps with explanations, tasks and reference links.
- 37 project ideas with requirements, difficulty filters and suggested extensions.
- 8 original algorithm challenges with hints, 26 test cases, downloadable Python tests and links to related LeetCode problems.
- A Git command generator for your own repository or a fork.
- Checklists and saved project ideas, stored in your browser.
- JSON import and export for backing up progress.
- English and Portuguese interfaces, with light and dark themes.

No account, API token or application server is needed. Clearing site data removes saved progress, so export a backup if you want to keep it or switch browsers. The longer [first-PR guide](docs/primeiro-pr.md) and [achievement guide](docs/conquistas.md) are currently in Portuguese.

## Project examples

The separate [project catalog](https://brunnojob.github.io/devstart-lab/proofs/) links to source repositories, recorded test runs and browser demonstrations. These records show the scenarios that were tested, rather than guaranteeing every feature or hardware integration. See [the catalog notes](proofs/README.md) for details.

## Run locally

Requires Node.js 22.12+ and Python 3.

```sh
git clone https://github.com/brunnojob/devstart-lab.git
cd devstart-lab
npm ci --ignore-scripts
npm run dev
```

Open `http://localhost:5173/devstart-lab/`. With Docker Compose instead of a
local Node.js installation:

```sh
docker compose up
```

The development container installs locked dependencies into a separate volume.
See [development troubleshooting](docs/development.md#development-troubleshooting)
for file watching, occupied ports and CSS checks. To check a change:

```sh
npm run typecheck
npm test
npm run test:security
npm run build
```

Build output uses the `/devstart-lab/` base path. For browser checks, the catalog build and security details, read [development notes](docs/development.md) and [SECURITY.md](SECURITY.md).

## Contributing

Found a confusing step or an example that does not work? [Open an issue](https://github.com/brunnojob/devstart-lab/issues) with the step, what you tried and what happened. Corrections to examples, accessibility improvements and translation fixes are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) before submitting a pull request.

## Check a static site in GitHub Actions

The **DevStart Pages Link Check** Action checks local links and assets in a built site before deployment. Add the step after your build on a runner with Python 3.10 or later, and replace the reference with a reviewed commit SHA.

```yaml
- uses: brunnojob/devstart-lab@<commit-sha>
  with:
    site-directory: dist
    base-path: /my-repository/
```

Use `base-path: /` for a site served from the domain root. Set `page-directory` to scan a subdirectory while still resolving links against the full build. The check reports missing `href` and `src` targets and fails if there are any. It skips external URLs and same-page fragments and does not validate fragment targets. It needs no API credentials.

### Check a local build

Run the same check before pushing with Python 3.10 or later. The script uses only the standard library.

```sh
python3 scripts/check-proof-pages.py --site-dir dist --base-path /my-repository/
```

Add `--page-dir guide` to scan HTML under `dist/guide` while still checking links to assets elsewhere in `dist`. With `--site-dir` or `--page-dir`, omitted inputs follow the Action defaults of `./dist`, the entire site and `/`. The script lists each missing target next to its source file and exits with status 1 if any check fails.

Running the script without either directory flag keeps the DevStart proof check used by this repository, scanning `dist/proofs` under `/devstart-lab/`.

## Sponsor

Help keep DevStart Lab free with a contribution on [Buy Me a Coffee](https://buymeacoffee.com/brunnodev). Support includes code reviews, project guidance and collaboration opportunities.

[![Sponsor](https://img.shields.io/badge/Sponsor-brunnojob-8b1538?logo=buymeacoffee&logoColor=white)](https://buymeacoffee.com/brunnodev)

## License and credits

[MIT](LICENSE). Created by **Brunno / BrunnoDev** — [brunnodev.store](https://brunnodev.store/).

THIS IS FREE MATERIAL TO LEARNING, DONT WASTE YOUR TIME.


## LeetCode practice: Two Sum in Python

Practice arrays, hash maps and complexity through the [English challenge guide](public/challenges/two-sum/README.md), a [LeetCode-compatible Python solution](public/challenges/two-sum/solution.py) and edge-case tests. The Pages app links to a standalone English lesson with progressive hints and a worked trace.

```bash
python3 -m unittest discover -s tests -p test_two_sum.py
```

The solution uses expected O(n) time and O(n) auxiliary space. Suggested by notalkonlyxtc in [issue #211](https://github.com/brunnojob/devstart-lab/issues/211). This is independent educational material, not affiliated with LeetCode.
