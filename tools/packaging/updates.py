from __future__ import annotations

import base64
import binascii
from pathlib import Path

from tools.packaging.release import ROOT

PUBLIC_KEY_FILE = Path(ROOT) / "tools" / "packaging" / "update-key.pub"
FEED_NAME = "appcast.xml"
FEED_KEY = "SUFeedURL"
PUBLIC_KEY = "SUPublicEDKey"
AUTOMATIC_KEY = "SUEnableAutomaticChecks"
KEY_BYTES = 32


def public_key(path: Path = PUBLIC_KEY_FILE) -> str | None:
    """The key the app checks an update with, or None when it is absent or not an Ed25519 key."""
    try:
        text = path.read_text(encoding="ascii").strip()
        decoded = base64.b64decode(text, validate=True)
    except (OSError, UnicodeDecodeError, binascii.Error):
        return None

    return text if len(decoded) == KEY_BYTES else None


def build_number(release: str) -> str:
    """The version as the updater orders it: it stops reading at a dash, so 1.0.0-rc.1 becomes 1.0.0rc.1."""
    return release.replace("-", "", 1)


def update_settings(feed_url: str, key: str) -> dict[str, object]:
    """The entries that let the app find a newer version and check that it is ours."""
    return {FEED_KEY: feed_url, PUBLIC_KEY: key, AUTOMATIC_KEY: True}
