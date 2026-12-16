#!/usr/bin/env python3
"""Restore original images listed in watermark-rollout-map.csv from Git history."""
import argparse
import csv
import hashlib
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "reports/site-audit/watermark-rollout-map.csv"


def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--apply", action="store_true", help="write the original image bytes to each recorded path")
    args = parser.parse_args()
    if not MANIFEST.exists():
        print(f"Missing manifest: {MANIFEST}", file=sys.stderr)
        return 2
    with MANIFEST.open(newline="", encoding="utf-8-sig") as stream:
        rows = list(csv.DictReader(stream))
    for row in rows:
        path = row["image_path"]
        revision = row["original_git_revision"]
        expected = row["original_sha256"]
        if not path.startswith("images/") or ".." in Path(path).parts:
            raise ValueError(f"Refusing unexpected image path: {path}")
        result = subprocess.run(
            ["git", "show", f"{revision}:{path}"], cwd=ROOT,
            check=True, stdout=subprocess.PIPE
        )
        if sha256(result.stdout) != expected:
            raise ValueError(f"Original checksum mismatch for {path} at {revision}")
        if args.apply:
            target = ROOT / path
            target.write_bytes(result.stdout)
            print(f"Restored {path}")
        else:
            print(f"Would restore {path} from {revision}")
    if not args.apply:
        print("Dry run only. Add --apply to restore originals.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
