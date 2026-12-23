from __future__ import annotations

import argparse
import os
import subprocess
import sys
import xml.etree.ElementTree as ElementTree
from collections.abc import Callable, Mapping, Sequence
from dataclasses import dataclass
from datetime import UTC, datetime
from email.utils import format_datetime
from pathlib import Path

if not __package__:
    sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from tools.packaging.release import ROOT, release_version
from tools.packaging.updates import FEED_NAME, build_number, public_key

NAMESPACE = "http://www.andymatuschak.org/xml-namespaces/sparkle"
MINIMUM_SYSTEM = "14.0"
PRIVATE_KEY = "SPARKLE_PRIVATE_KEY"
SIGNER = Path(ROOT) / "clients/macos/.build/artifacts/sparkle/Sparkle/bin/sign_update"
CHECKER = Path(ROOT) / "tools/packaging/check_update.swift"
Runner = Callable[..., subprocess.CompletedProcess]


@dataclass(frozen=True)
class Update:
    release: str
    address: str
    size: int
    signature: str
    published: datetime


def _named(name: str) -> str:
    return f"{{{NAMESPACE}}}{name}"


def feed(update: Update) -> bytes:
    """The list of versions the app reads: the newest one, where it is and its signature."""
    ElementTree.register_namespace("sparkle", NAMESPACE)
    root = ElementTree.Element("rss", {"version": "2.0"})
    channel = ElementTree.SubElement(root, "channel")
    ElementTree.SubElement(channel, "title").text = "Airflow"
    item = ElementTree.SubElement(channel, "item")
    ElementTree.SubElement(item, "title").text = f"Airflow {update.release}"
    ElementTree.SubElement(item, "pubDate").text = format_datetime(update.published)
    ElementTree.SubElement(item, _named("version")).text = build_number(update.release)
    ElementTree.SubElement(item, _named("shortVersionString")).text = update.release
    ElementTree.SubElement(item, _named("minimumSystemVersion")).text = MINIMUM_SYSTEM
    ElementTree.SubElement(item, "enclosure", {
        "url": update.address, "length": str(update.size), "type": "application/octet-stream",
        _named("edSignature"): update.signature})
    ElementTree.indent(root)

    return ElementTree.tostring(root, encoding="utf-8", xml_declaration=True) + b"\n"


def feed_problems(path: Path, image: Path, release: str) -> list[str]:
    """Whether the list names this release and the exact disk image beside it."""
    try:
        items = ElementTree.parse(path).getroot().findall("./channel/item")
    except (OSError, ElementTree.ParseError):
        return [f"{FEED_NAME} is missing or cannot be read"]
    if len(items) != 1 or (enclosure := items[0].find("enclosure")) is None:
        return [f"{FEED_NAME} must name exactly one version"]

    address = enclosure.get("url", "")
    problems: list[str] = []
    if items[0].findtext(_named("version")) != build_number(release):
        problems.append(f"{FEED_NAME} is not for release {release}")
    if not address.startswith("https://") or not address.endswith(f"/v{release}/{image.name}"):
        problems.append(f"{FEED_NAME} does not point at {image.name} of release {release}")
    if enclosure.get("length") != str(image.stat().st_size):
        problems.append(f"{FEED_NAME} length does not match {image.name}")
    if not enclosure.get(_named("edSignature")):
        problems.append(f"{FEED_NAME} has no signature")

    return problems


def sign(image: Path, private_key: str, runner: Runner) -> str | None:
    """Sign the disk image; the key goes in by standard input, and a refusal is not printed, as it can hold it."""
    result = runner([str(SIGNER), "--ed-key-file", "-", "-p", str(image)],
                    input=private_key, capture_output=True, text=True)

    return result.stdout.strip() if result.returncode == 0 else None


def is_signed_for(key: str, signature: str, image: Path, runner: Runner) -> bool:
    """Whether the key inside the app accepts the signature, so an installed copy can take the update."""
    result = runner(["/usr/bin/xcrun", "swift", str(CHECKER), key, signature, str(image)],
                    capture_output=True, text=True)

    return result.returncode == 0


def main(argv: Sequence[str] | None = None, environment: Mapping[str, str] = os.environ,
         runner: Runner = subprocess.run, key: str | None = None) -> int:
    """Sign the finished disk image and write the list of versions beside it."""
    parser = argparse.ArgumentParser(prog="python tools/packaging/appcast.py",
                                     description="Sign the disk image for the updater and write its list of versions.")
    parser.add_argument("--folder", default="dist")
    parser.add_argument("--release", default=release_version())
    parser.add_argument("--download-url", required=True, help="address of the folder the disk image is served from")
    arguments = parser.parse_args(argv)

    key = key or public_key()
    private_key = environment.get(PRIVATE_KEY, "").strip()
    if key is None or not private_key:
        print(f"::error::updates need tools/packaging/update-key.pub and {PRIVATE_KEY}", file=sys.stderr)
        return 1

    folder = Path(arguments.folder)
    image = folder / f"Airflow-{arguments.release}.dmg"
    signature = sign(image, private_key, runner)
    if not signature:
        print(f"::error::the disk image could not be signed: {PRIVATE_KEY} is not an update key", file=sys.stderr)
        return 1
    if not is_signed_for(key, signature, image, runner):
        print(f"::error::{PRIVATE_KEY} is not the pair of tools/packaging/update-key.pub", file=sys.stderr)
        return 1

    address = f"{arguments.download_url.rstrip('/')}/{image.name}"
    update = Update(arguments.release, address, image.stat().st_size, signature, datetime.now(UTC))
    (folder / FEED_NAME).write_bytes(feed(update))
    print(f"appcast  {folder / FEED_NAME}")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
