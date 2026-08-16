#!/bin/bash
# RepoMind Session Start Hook
# Initializes the session by checking GitHub API availability

echo "[RepoMind] Session started at $(date -u +%Y-%m-%dT%H:%M:%SZ)"
echo "[RepoMind] Checking GitHub API availability..."

# Check if GITHUB_TOKEN is set for higher rate limits
if [ -n "$GITHUB_TOKEN" ]; then
  echo "[RepoMind] GITHUB_TOKEN detected — using authenticated API requests (5000 req/hr)"
else
  echo "[RepoMind] No GITHUB_TOKEN set — using unauthenticated API requests (60 req/hr)"
  echo "[RepoMind] Tip: Set GITHUB_TOKEN for better rate limits"
fi
