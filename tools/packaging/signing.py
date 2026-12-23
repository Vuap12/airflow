from __future__ import annotations

import os
import re
import subprocess
from collections.abc import Mapping
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
IDENTITY_FILE = ROOT / ".secrets" / "airflow-signing-identity"
APP_BUNDLE = str(ROOT / "clients" / "macos" / "build" / "Airflow.app")
ENTITLEMENTS = str(ROOT / "tools" / "packaging" / "app.entitlements")
CODESIGN = "/usr/bin/codesign"
UPDATER = f"{APP_BUNDLE}/Contents/Frameworks/Sparkle.framework"
UPDATER_PARTS = (f"{UPDATER}/Versions/B/Autoupdate", f"{UPDATER}/Versions/B/Updater.app", UPDATER)


def signing_identity(environment: Mapping[str, str], setting: Path = IDENTITY_FILE) -> str | None:
    """Prefer a release override, then the certificate fingerprint pinned to this checkout."""
    if identity := environment.get("AIRFLOW_SIGN_IDENTITY"):
        return identity

    try:
        fingerprint = setting.read_text(encoding="ascii").strip()
    except FileNotFoundError:
        return None

    if not re.fullmatch(r"[0-9A-Fa-f]{40}", fingerprint):
        raise ValueError("Expected one Developer ID certificate fingerprint in the local signing file.")
    return fingerprint


def app_build_command() -> list[str]:
    """Defer signing until the release metadata is in place."""
    return ["sh", str(ROOT / "clients" / "macos" / "scripts" / "build-app.sh"), "--defer-signing"]


def local_signing_command() -> list[str]:
    """Sign an unconfigured development build for this Mac only."""
    return [CODESIGN, "--force", "--sign", "-", APP_BUNDLE]


def verifying_command() -> list[str]:
    """Verify the completed app before packaging it."""
    return [CODESIGN, "--verify", "--strict", APP_BUNDLE]


def app_signing_command(identity: str | None) -> list[str]:
    """Use the same signing options for standalone and packaged app builds."""
    if not identity:
        return local_signing_command()
    return [CODESIGN, "--force", "--options", "runtime", "--timestamp",
            "--entitlements", ENTITLEMENTS, "--sign", identity, APP_BUNDLE]


def updater_signing_commands(identity: str | None) -> list[list[str]]:
    """Sign what the updater is made of, from the inside out; a local build signed it already."""
    if not identity:
        return []

    return [[CODESIGN, "--force", "--options", "runtime", "--timestamp", "--sign", identity, part]
            for part in UPDATER_PARTS]


def main() -> None:
    """Sign the standalone Swift app after its resources are in place."""
    identity = signing_identity(os.environ)
    for command in [*updater_signing_commands(identity), app_signing_command(identity)]:
        subprocess.run(command, check=True)
    subprocess.run(verifying_command(), check=True)


if __name__ == "__main__":
    main()
