# AI Tee repository instructions

This repository publishes the desktop launcher. DDFile maintains the canonical working copy under `ddnet_files/tools/ai-tee-game`.

Build and test releases locally on Windows. Keep the GitHub Actions release workflow disabled so the monthly job budget is available for Discord #changelog. Synchronize the launcher source and lockfile, update the AI Tee FAQ in all four languages, and push the matching version tag. Publish the EXE, blockmap, `latest.yml` and `SHA256SUMS.txt` with GitHub CLI. Run DDFile's release sync script to mirror the verified installer before publishing the FAQ and download update.
