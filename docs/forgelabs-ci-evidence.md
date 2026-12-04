# Investigating a DevStart Lab CI failure with ForgeLabs

The [ForgeLabs CI evidence workflow](../.github/workflows/forgelabs-ci.yml) runs when `Qualidade` fails. It reads the failed run's check annotations and uploads a `forgelabs-ci-case` JSON artifact. The workflow has read-only access to Actions and Checks; it does not check out or modify source code.

To verify the integration on a known real failure, open [ForgeLabs CI evidence in Actions](https://github.com/brunnojob/devstart-lab/actions/workflows/forgelabs-ci.yml), choose **Run workflow**, and leave the example URL in place. It points to a [failed typecheck run](https://github.com/brunnojob/devstart-lab/actions/runs/38196511827/attempts/1). Download the artifact, import `case.json` into [ForgeLabs My investigation](https://brunnojob.github.io/ForgeLabs/?lang=en&case=own), and compare the annotation with `src/main.ts:72` at the failing commit.

The case records what GitHub's check reported; it does not prove the cause or fix. If a future failure publishes no check annotations, the artifact can still show the failed step and a link to its job for manual investigation. A successful `Qualidade` run does not launch an evidence job.

Both Actions are pinned to immutable commit SHAs (ForgeLabs v1.1.0 and upload-artifact v4). Missing case output fails the upload instead of silently passing.
