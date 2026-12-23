import base64
import subprocess
from datetime import UTC, datetime
from pathlib import Path

from tools.packaging import appcast

KEY = base64.b64encode(b"k" * 32).decode()
SIGNATURE = base64.b64encode(b"s" * 64).decode()
DOWNLOADS = "https://github.com/owner/repo/releases/download"


def write_feed(folder: Path, image: str, release: str) -> None:
    """Write the list of versions of a release folder for its disk image."""
    update = appcast.Update(release, f"{DOWNLOADS}/v{release}/{image}", (folder / image).stat().st_size,
                            SIGNATURE, datetime(2026, 12, 23, tzinfo=UTC))
    (folder / "appcast.xml").write_bytes(appcast.feed(update))


class FakeUpdateTools:
    def __init__(self, is_pair: bool = True, is_key: bool = True) -> None:
        self.is_key = is_key
        self.is_pair = is_pair
        self.commands: list[list[str]] = []
        self.inputs: list[str | None] = []

    def __call__(self, command: list[str], **options: object) -> subprocess.CompletedProcess:
        self.commands.append(command)
        self.inputs.append(options.get("input"))
        if command[0] == str(appcast.SIGNER):
            if not self.is_key:
                return subprocess.CompletedProcess(command, 1, "", f"cannot read {options.get('input')}")
            return subprocess.CompletedProcess(command, 0, SIGNATURE + "\n", "")

        return subprocess.CompletedProcess(command, 0 if self.is_pair else 1, "", "")
