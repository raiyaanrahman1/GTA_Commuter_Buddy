import logging
import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

from routing_engine.src.utils import setup_logger


class TestSetupLogging(unittest.TestCase):
    def tearDown(self) -> None:
        logger = logging.getLogger(setup_logger.LOGGER_NAME)
        for handler in list(logger.handlers):
            handler.close()
            logger.removeHandler(handler)

    def test_file_logging_disabled_attaches_only_console_handler_and_creates_no_files(self) -> None:
        with tempfile.TemporaryDirectory() as tmpdir:
            tmp_root = Path(tmpdir)
            with (
                patch.object(setup_logger, "ROOT_DIR", tmp_root),
                patch.dict(os.environ, {"ENABLE_FILE_LOGGING": "false"}, clear=False),
            ):
                logger = setup_logger.setup_logging()

            file_handlers = [h for h in logger.handlers if isinstance(h, logging.FileHandler)]
            console_handlers = [
                h
                for h in logger.handlers
                if isinstance(h, logging.StreamHandler) and not isinstance(h, logging.FileHandler)
            ]

            self.assertEqual(len(file_handlers), 0)
            self.assertEqual(len(console_handlers), 1)
            self.assertFalse((tmp_root / "logs").exists())

    def test_file_logging_enabled_by_default_creates_four_file_handlers_and_console_handler(
        self,
    ) -> None:
        with tempfile.TemporaryDirectory() as tmpdir:
            tmp_root = Path(tmpdir)
            env_without_toggle = {
                k: v for k, v in os.environ.items() if k != "ENABLE_FILE_LOGGING"
            }
            with (
                patch.object(setup_logger, "ROOT_DIR", tmp_root),
                patch.dict(os.environ, env_without_toggle, clear=True),
            ):
                logger = setup_logger.setup_logging()

            file_handlers = [h for h in logger.handlers if isinstance(h, logging.FileHandler)]
            console_handlers = [
                h
                for h in logger.handlers
                if isinstance(h, logging.StreamHandler) and not isinstance(h, logging.FileHandler)
            ]

            self.assertEqual(len(file_handlers), 4)
            self.assertEqual(len(console_handlers), 1)
            self.assertTrue((tmp_root / "logs").is_dir())


if __name__ == "__main__":
    unittest.main()
