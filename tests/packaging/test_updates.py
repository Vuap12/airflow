import plistlib
from pathlib import Path

import pytest

from tests.support.update_fakes import DOWNLOADS, KEY, SIGNATURE, FakeUpdateTools, write_feed
from tools.packaging import appcast, build_dmg, preflight, signing, updates

RELEASE = "0.3.0"
IMAGE = "Airflow-0.3.0.dmg"
SECRET = "private-seed"
IDENTITY = "Developer ID Application: Example (TEAM123456)"


@pytest.fixture
def folder(tmp_path: Path) -> Path:
    (tmp_path / IMAGE).write_bytes(b"disk image")

    return tmp_path


def _run(folder: Path, tools: FakeUpdateTools, secret: str = SECRET) -> int:
    arguments = ["--folder", str(folder), "--release", RELEASE, "--download-url", f"{DOWNLOADS}/v{RELEASE}"]

    return appcast.main(arguments, {appcast.PRIVATE_KEY: secret}, tools, KEY)


def test_the_list_of_versions_names_the_signed_image_and_passes_its_own_check(folder: Path) -> None:
    assert _run(folder, FakeUpdateTools()) == 0

    assert SIGNATURE in (folder / updates.FEED_NAME).read_text()
    assert appcast.feed_problems(folder / updates.FEED_NAME, folder / IMAGE, RELEASE) == []


def test_the_private_key_travels_by_standard_input_only(folder: Path) -> None:
    tools = FakeUpdateTools()

    _run(folder, tools)

    assert tools.inputs[0] == SECRET
    assert not any(SECRET in argument for command in tools.commands for argument in command)


def test_a_key_the_app_would_not_accept_writes_no_list(folder: Path, capsys: pytest.CaptureFixture[str]) -> None:
    assert _run(folder, FakeUpdateTools(is_pair=False)) == 1

    assert not (folder / updates.FEED_NAME).exists()
    assert "is not the pair" in capsys.readouterr().err


def test_without_the_private_key_nothing_is_signed(folder: Path) -> None:
    tools = FakeUpdateTools()

    assert _run(folder, tools, secret="") == 1
    assert tools.commands == []


@pytest.mark.parametrize(("before", "after", "problem"), [
    ("<sparkle:version>0.3.0", "<sparkle:version>0.2.0", "not for release"),
    (f"v0.3.0/{IMAGE}", f"v0.2.0/{IMAGE}", "does not point at"),
    ("https://github.com", "http://github.com", "does not point at"),
    ('length="10"', 'length="11"', "length does not match"),
    (f'sparkle:edSignature="{SIGNATURE}"', "", "no signature"),
    ("</channel>", "<item /></channel>", "exactly one version"),
    ("</rss>", "", "cannot be read"),
])
def test_a_list_that_does_not_match_the_release_is_refused(
    folder: Path, before: str, after: str, problem: str
) -> None:
    write_feed(folder, IMAGE, RELEASE)
    path = folder / updates.FEED_NAME
    text = path.read_text()
    assert before in text
    path.write_text(text.replace(before, after))

    assert any(problem in found for found in appcast.feed_problems(path, folder / IMAGE, RELEASE))


@pytest.mark.parametrize("text", ["", "not base64!", "c2hvcnQ=", "clave ñ"])
def test_only_an_update_key_is_taken_for_one(tmp_path: Path, text: str) -> None:
    path = tmp_path / "update-key.pub"
    assert updates.public_key(path) is None

    path.write_text(text, encoding="utf-8")
    assert updates.public_key(path) is None

    path.write_text(KEY + "\n", encoding="ascii")
    assert updates.public_key(path) == KEY


def test_the_app_looks_for_updates_only_when_the_build_says_where(tmp_path: Path) -> None:
    plist = tmp_path / "Info.plist"
    plist.write_bytes(plistlib.dumps({}))
    build_dmg.write_info_plist(str(plist), RELEASE, "https://example.org/")
    assert updates.FEED_KEY not in plistlib.loads(plist.read_bytes())

    build_dmg.write_info_plist(str(plist), RELEASE, "https://example.org/",
                               updates.update_settings("https://example.org/appcast.xml", KEY))
    info = plistlib.loads(plist.read_bytes())
    assert info[updates.FEED_KEY] == "https://example.org/appcast.xml" and info[updates.PUBLIC_KEY] == KEY
    assert info[updates.AUTOMATIC_KEY] is True


def test_the_updater_is_signed_from_the_inside_out_before_the_app(tmp_path: Path) -> None:
    target = build_dmg.DmgTarget(str(tmp_path / "settings.py"), str(tmp_path / IMAGE))
    signed = [command[-1] for command in build_dmg.command_plan(target, IDENTITY, None) if "--sign" in command]

    assert signed == [*signing.UPDATER_PARTS, signing.APP_BUNDLE, target.dmg]


def test_a_release_without_an_update_key_is_refused(tmp_path: Path, capsys: pytest.CaptureFixture[str]) -> None:
    preflight.main(["--root", str(tmp_path)], {}, key_reader=lambda: None)
    assert "update-key.pub is missing" in capsys.readouterr().err

    preflight.main(["--root", str(tmp_path)], {}, key_reader=lambda: KEY)
    assert "update-key.pub" not in capsys.readouterr().err


def test_a_key_that_cannot_sign_is_told_without_showing_it(folder: Path, capsys: pytest.CaptureFixture[str]) -> None:
    assert _run(folder, FakeUpdateTools(is_key=False)) == 1

    printed = "".join(capsys.readouterr())
    assert "could not be signed" in printed and SECRET not in printed


@pytest.mark.parametrize(("release", "number"), [
    ("0.3.0", "0.3.0"), ("0.3.0-rc.1", "0.3.0rc.1"), ("0.3.0-rc-1", "0.3.0rc-1"),
])
def test_a_trial_version_is_written_so_that_the_updater_puts_it_before_the_final_one(
    release: str, number: str
) -> None:
    assert updates.build_number(release) == number
