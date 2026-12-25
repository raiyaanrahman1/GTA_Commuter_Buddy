import os
from pathlib import Path

# Get the directory where this script (get_directories) is located
UTILS_DIR = Path(__file__).resolve().parent

# Define the repository root (one level up from src/)
ROOT_DIR = UTILS_DIR.parent.parent

# Define the intermediate_results directory (sibling of src/, overridable via env var for container deploys)
_env_intermediate_dir = os.getenv("INTERMEDIATE_RESULTS_DIR")
INTERMEDIATE_RESULTS_DIR = (
    Path(_env_intermediate_dir) if _env_intermediate_dir else ROOT_DIR / "intermediate_results"
)

TEST_OUTPUTS_FOLDER = ROOT_DIR / "testing" / "test_outputs"

SOURCE_DIR = ROOT_DIR / "src"

LIGHTWEIGHT_RATES_DIR = SOURCE_DIR / "public_407_data" / "lightweight_vehicle_rates"

# Ensure the intermediate_results directory exists (create it if needed)
INTERMEDIATE_RESULTS_DIR.mkdir(parents=True, exist_ok=True)
TEST_OUTPUTS_FOLDER.mkdir(parents=True, exist_ok=True)