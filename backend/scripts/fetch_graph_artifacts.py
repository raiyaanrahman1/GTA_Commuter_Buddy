"""Download and SHA-256 verify prebuilt GTA and 407 runtime graph artifacts."""

from __future__ import annotations

import argparse
import hashlib
import os
from pathlib import Path
import sys
from typing import Mapping, Optional
from urllib.error import HTTPError, URLError
import urllib.request

EXPECTED_ARTIFACTS: dict[str, str] = {
    "full_toll_graph.graphml": "2e599e8c9d07b13e86067cd608429972628122dcc229de26f215f8376e8fa3ca",
    "major_intersections.graphml": "ea46b58fb2d36b956bdf6e6254d6133cf0d1fe0ed0fd869191a1ff73da9dbf09",
    "major_intersections_simplified.graphml": "ef52b8d358fb26d7c7665505b79ff16b4771452399b7c78cbe44d3efea4da339",
    "intersection_simplification_mapping.json": "b701b5f9a5ed8af9ac21a9d9e8f3f9bfa6e0c497dfe8c3c9cedb7c78bb8f16e4",
}

CHUNK_SIZE_BYTES = 1024 * 1024  # 1 MiB
REQUEST_TIMEOUT_SECONDS = 120.0


class ArtifactDownloadError(RuntimeError):
    """Raised when a required graph artifact cannot be downloaded."""


class ArtifactVerificationError(RuntimeError):
    """Raised when a downloaded graph artifact fails SHA-256 verification."""


def fetch_and_verify_artifacts(
    base_url: str,
    output_dir: Path,
    artifacts: Mapping[str, str] = EXPECTED_ARTIFACTS,
    auth_token: Optional[str] = None,
) -> None:
    normalized_base = base_url.strip().rstrip("/")
    if not normalized_base:
        raise ValueError(
            "GRAPH_ARTIFACTS_BASE_URL is required to download runtime graph artifacts."
        )

    output_dir.mkdir(parents=True, exist_ok=True)

    for filename, expected_sha256 in artifacts.items():
        url = f"{normalized_base}/{filename}"
        target_path = output_dir / filename
        temp_path = output_dir / f".{filename}.part"

        headers: dict[str, str] = {"User-Agent": "gta-commuter-buddy-build/1.0"}
        if auth_token:
            headers["Authorization"] = f"Bearer {auth_token}"

        req = urllib.request.Request(url, headers=headers)
        digest = hashlib.sha256()

        print(f"Downloading {filename} from {url}...")
        try:
            with urllib.request.urlopen(req, timeout=REQUEST_TIMEOUT_SECONDS) as response:
                with open(temp_path, "wb") as tmp_file:
                    while True:
                        chunk = response.read(CHUNK_SIZE_BYTES)
                        if not chunk:
                            break
                        digest.update(chunk)
                        tmp_file.write(chunk)
        except (HTTPError, URLError, OSError) as exc:
            temp_path.unlink(missing_ok=True)
            raise ArtifactDownloadError(
                f"Failed to download required graph artifact '{filename}' from {url}: {exc}"
            ) from exc

        actual_sha256 = digest.hexdigest()
        if actual_sha256 != expected_sha256:
            temp_path.unlink(missing_ok=True)
            raise ArtifactVerificationError(
                f"SHA-256 mismatch for '{filename}': expected {expected_sha256}, got {actual_sha256}"
            )

        temp_path.replace(target_path)
        print(f"Verified {filename} (sha256={actual_sha256})")


def main(argv: Optional[list[str]] = None) -> int:
    parser = argparse.ArgumentParser(
        description="Download and SHA-256 verify runtime graph artifacts from Cloudflare R2."
    )
    parser.add_argument(
        "--base-url",
        default=os.getenv("GRAPH_ARTIFACTS_BASE_URL", ""),
        help="Base URL of the R2 bucket or custom domain hosting the 4 graph artifacts.",
    )
    parser.add_argument(
        "--output-dir",
        type=Path,
        required=True,
        help="Destination directory for verified graph artifacts.",
    )
    parser.add_argument(
        "--auth-token",
        default=os.getenv("GRAPH_ARTIFACTS_AUTH_TOKEN", ""),
        help="Optional Bearer token if the artifact endpoint requires authentication.",
    )
    args = parser.parse_args(argv)

    try:
        fetch_and_verify_artifacts(
            base_url=args.base_url,
            output_dir=args.output_dir,
            auth_token=args.auth_token or None,
        )
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 1

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
