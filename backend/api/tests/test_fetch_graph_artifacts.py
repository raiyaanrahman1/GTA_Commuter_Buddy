import hashlib
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch


SCRIPTS_DIR = Path(__file__).resolve().parents[2] / "scripts"
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))


class _FakeHttpResponse:
    def __init__(self, payload: bytes) -> None:
        self._payload = payload
        self._offset = 0

    def read(self, size: int = -1) -> bytes:
        if size < 0:
            chunk = self._payload[self._offset :]
            self._offset = len(self._payload)
            return chunk
        chunk = self._payload[self._offset : self._offset + size]
        self._offset += len(chunk)
        return chunk

    def __enter__(self) -> "_FakeHttpResponse":
        return self

    def __exit__(self, exc_type: object, exc: object, tb: object) -> None:
        return None


class TestFetchGraphArtifacts(unittest.TestCase):
    def test_downloads_and_verifies_all_artifacts_with_valid_checksums(self) -> None:
        import fetch_graph_artifacts

        payloads = {
            "a.graphml": b"graph-a-content",
            "b.json": b'{"ok": true}',
        }
        expected = {
            name: hashlib.sha256(data).hexdigest() for name, data in payloads.items()
        }

        def fake_urlopen(req: object, timeout: float = 60.0) -> _FakeHttpResponse:
            url = getattr(req, "full_url", str(req))
            filename = url.rsplit("/", 1)[-1]
            return _FakeHttpResponse(payloads[filename])

        with tempfile.TemporaryDirectory() as tmpdir:
            out_dir = Path(tmpdir)
            with patch("urllib.request.urlopen", side_effect=fake_urlopen):
                fetch_graph_artifacts.fetch_and_verify_artifacts(
                    base_url="https://artifacts.example.com/graphs/",
                    output_dir=out_dir,
                    artifacts=expected,
                )

            for name, data in payloads.items():
                self.assertEqual((out_dir / name).read_bytes(), data)

    def test_fails_loudly_on_checksum_mismatch_and_leaves_no_corrupted_file(self) -> None:
        import fetch_graph_artifacts

        expected = {"a.graphml": "0" * 64}

        def fake_urlopen(req: object, timeout: float = 60.0) -> _FakeHttpResponse:
            return _FakeHttpResponse(b"tampered-bytes")

        with tempfile.TemporaryDirectory() as tmpdir:
            out_dir = Path(tmpdir)
            with patch("urllib.request.urlopen", side_effect=fake_urlopen):
                with self.assertRaises(fetch_graph_artifacts.ArtifactVerificationError):
                    fetch_graph_artifacts.fetch_and_verify_artifacts(
                        base_url="https://artifacts.example.com",
                        output_dir=out_dir,
                        artifacts=expected,
                    )

            self.assertFalse((out_dir / "a.graphml").exists())
            self.assertEqual(list(out_dir.iterdir()), [])

    def test_fails_loudly_when_base_url_is_missing(self) -> None:
        import fetch_graph_artifacts

        with tempfile.TemporaryDirectory() as tmpdir:
            with self.assertRaises(ValueError):
                fetch_graph_artifacts.fetch_and_verify_artifacts(
                    base_url="",
                    output_dir=Path(tmpdir),
                )

    def test_fails_loudly_when_artifact_download_fails(self) -> None:
        import fetch_graph_artifacts
        from urllib.error import HTTPError

        expected = {"missing.graphml": "a" * 64}

        def fake_urlopen(req: object, timeout: float = 60.0) -> _FakeHttpResponse:
            raise HTTPError(
                url="https://artifacts.example.com/missing.graphml",
                code=404,
                msg="Not Found",
                hdrs=None,  # type: ignore[arg-type]
                fp=None,
            )

        with tempfile.TemporaryDirectory() as tmpdir:
            out_dir = Path(tmpdir)
            with patch("urllib.request.urlopen", side_effect=fake_urlopen):
                with self.assertRaises(fetch_graph_artifacts.ArtifactDownloadError):
                    fetch_graph_artifacts.fetch_and_verify_artifacts(
                        base_url="https://artifacts.example.com",
                        output_dir=out_dir,
                        artifacts=expected,
                    )

            self.assertEqual(list(out_dir.iterdir()), [])


if __name__ == "__main__":
    unittest.main()
