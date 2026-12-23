"""The project's own models on a light build: the list, the fetch, the checks (runtime/models.py)."""
import hashlib
import json
import os
from pathlib import Path

import httpx
import pytest

from runtime import models
from runtime.lang import ROOT


class PublishedFiles:
    """Serves a published folder through httpx.MockTransport, continuing downloads with Range."""

    def __init__(self, root: Path) -> None:
        self.root = root
        self.ranges = True
        self.seen: list[tuple[str, str | None]] = []

    def handle(self, request: httpx.Request) -> httpx.Response:
        self.seen.append((request.url.path, request.headers.get("Range")))
        path = self.root / request.url.path.lstrip("/")
        if not path.is_file():
            return httpx.Response(404)

        body = path.read_bytes()
        range_header = request.headers.get("Range")
        if range_header and self.ranges:
            start = int(range_header.split("=")[1].split("-")[0])
            body = body[start:]
            status = 206
        else:
            status = 200

        return httpx.Response(status, content=body, headers={"Content-Length": str(len(body))})


@pytest.fixture
def world(tmp_path, monkeypatch):
    """A published folder with one model of two files, a build that lists it, an empty machine."""
    published = tmp_path / "published"
    (published / "selector" / "sub").mkdir(parents=True)
    big = bytes(range(256)) * 9000                          # 2.3 MB: more than one block
    (published / "selector" / "weights.bin").write_bytes(big)
    (published / "selector" / "sub" / "config.json").write_text('{"a": 1}')
    build = tmp_path / "build"
    (build / "data").mkdir(parents=True)
    models.write_lock({"selector": str(published / "selector")}, str(build / "data" / "models.lock.json"))
    monkeypatch.setattr(models, "ROOT", str(build))
    monkeypatch.setattr(models, "LOCK", str(build / "data" / "models.lock.json"))
    monkeypatch.setattr(models, "CONFIG", str(build / "data" / "models.yaml"))
    monkeypatch.setenv("AIRFLOW_MODELS", str(tmp_path / "machine"))
    monkeypatch.setenv("AIRFLOW_MODELS_URL", "https://models.example.test")
    server = PublishedFiles(published)
    client = httpx.Client(transport=httpx.MockTransport(server.handle))
    yield {"published": published, "build": build, "machine": tmp_path / "machine", "big": big,
           "server": server, "client": client}
    client.close()


def test_the_list_names_every_file_with_its_size_and_digest(world):
    listed = models.lock()["selector"]
    assert set(listed["files"]) == {"weights.bin", "sub/config.json"}
    assert listed["files"]["weights.bin"] == {"bytes": len(world["big"]), "sha256": hashlib.sha256(world["big"]).hexdigest()}
    assert listed["bytes"] == len(world["big"]) + 8


def test_what_is_missing_is_fetched_once_with_its_progress(world):
    assert models.missing() == ["selector"] and models.path("selector") is None
    seen = []
    assert models.ensure(on_progress=lambda done, total, name: seen.append((done, total, name)),
                         client=world["client"]) == ["selector"]
    folder = models.path("selector")
    assert folder == str(world["machine"] / "selector")
    assert open(os.path.join(folder, "weights.bin"), "rb").read() == world["big"]
    assert json.load(open(os.path.join(folder, "sub", "config.json"))) == {"a": 1}
    total = len(world["big"]) + 8
    assert seen[-1] == (total, total, "selector") and [d for d, _, _ in seen] == sorted(d for d, _, _ in seen)
    assert models.missing() == [] and models.ensure(client=world["client"]) == []          # nothing is fetched twice
    assert not [n for n in os.listdir(folder) if n.endswith(".part")]


def test_a_download_that_was_cut_is_taken_up_where_it_stopped(world):
    part = world["machine"] / "selector" / "weights.bin.part"
    part.parent.mkdir(parents=True)
    part.write_bytes(world["big"][:1_000_000])
    models.ensure(client=world["client"])
    assert ("/selector/weights.bin", "bytes=1000000-") in world["server"].seen
    assert (world["machine"] / "selector" / "weights.bin").read_bytes() == world["big"]


def test_a_server_that_does_not_continue_gives_the_whole_file_again(world):
    world["server"].ranges = False
    part = world["machine"] / "selector" / "weights.bin.part"
    part.parent.mkdir(parents=True)
    part.write_bytes(world["big"][:500_000])
    seen = []
    models.ensure(on_progress=lambda done, total, name: seen.append(done), client=world["client"])
    assert (world["machine"] / "selector" / "weights.bin").read_bytes() == world["big"]
    assert seen[-1] == len(world["big"]) + 8                # the count was set back, not doubled


def test_a_file_that_is_not_the_listed_one_is_never_kept(world):
    (world["published"] / "selector" / "weights.bin").write_bytes(b"x" * len(world["big"]))    # same size, other bytes
    with pytest.raises(models.ModelsError, match="not the one this build lists"):
        models.ensure(client=world["client"])
    assert not (world["machine"] / "selector" / "weights.bin").exists()
    assert not (world["machine"] / "selector" / "weights.bin.part").exists()
    assert models.path("selector") is None


def test_a_half_written_folder_does_not_count_as_the_model(world):
    folder = world["machine"] / "selector"
    folder.mkdir(parents=True)
    (folder / "weights.bin").write_bytes(world["big"][:10])
    assert models.path("selector") is None and models.missing() == ["selector"]


def test_a_file_that_is_missing_at_the_address_is_an_error_that_says_so(world):
    os.remove(world["published"] / "selector" / "weights.bin")
    with pytest.raises(models.ModelsError, match="HTTP 404"):
        models.ensure(client=world["client"])


def test_without_an_address_nothing_is_fetched_and_it_says_why(world, monkeypatch):
    monkeypatch.delenv("AIRFLOW_MODELS_URL")
    monkeypatch.delenv("CHE_MODELS_URL", raising=False)
    with pytest.raises(models.ModelsError, match="no address"):
        models.ensure(client=world["client"])
    assert world["server"].seen == []


def test_a_stop_ends_the_fetch(world):
    with pytest.raises(models.ModelsError, match="stopped"):
        models.ensure(should_stop=lambda: True, client=world["client"])
    assert models.path("selector") is None


def test_the_models_of_a_checkout_are_used_and_nothing_is_fetched(world):
    own = world["build"] / "models" / "selector"
    own.mkdir(parents=True)
    (own / "weights.bin").write_bytes(b"local")
    assert models.path("selector") == str(own)
    assert models.missing() == [] and models.ensure(client=world["client"]) == [] and world["server"].seen == []


def test_a_build_without_a_list_has_nothing_to_fetch(world):
    os.remove(world["build"] / "data" / "models.lock.json")
    assert models.lock() == {} and models.missing() == [] and models.ensure(client=world["client"]) == []


def test_the_user_folder_is_the_systems_own_place_for_it(monkeypatch):
    monkeypatch.delenv("AIRFLOW_MODELS", raising=False)
    monkeypatch.delenv("CHE_MODELS", raising=False)
    assert models.home().endswith(os.path.join("Airflow", "models"))


def test_the_older_models_variable_still_names_the_folder(tmp_path, monkeypatch):
    monkeypatch.delenv("AIRFLOW_MODELS", raising=False)
    monkeypatch.setenv("CHE_MODELS", str(tmp_path / "old"))
    assert models.home() == str(tmp_path / "old")


def test_a_model_fetched_into_the_older_folder_is_still_used_and_nothing_is_fetched(world, tmp_path, monkeypatch):
    import shutil
    monkeypatch.delenv("AIRFLOW_MODELS")
    monkeypatch.delenv("CHE_MODELS", raising=False)
    monkeypatch.setenv("HOME", str(tmp_path / "home"))
    monkeypatch.setenv("XDG_DATA_HOME", str(tmp_path / "home" / "share"))
    legacy = os.path.join(models.legacy_home(), "selector")
    shutil.copytree(world["published"] / "selector", legacy)
    assert models.path("selector") == legacy
    assert models.ensure(client=world["client"]) == [] and world["server"].seen == []
    current = os.path.join(models.home(), "selector")
    shutil.copytree(world["published"] / "selector", current)
    assert models.path("selector") == current
    assert os.path.isdir(legacy)


def _load(rel):
    import importlib.util
    spec = importlib.util.spec_from_file_location(os.path.basename(rel)[:-3], os.path.join(ROOT, rel))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def test_the_packer_writes_the_folder_to_publish_and_its_list(tmp_path):
    p = _load("tools/scripts/pack_models.py")
    root = tmp_path / "root"
    (root / "models" / "prefilter").mkdir(parents=True)
    (root / "models" / "prefilter" / "model.safetensors").write_bytes(b"12345678")
    (root / "models" / "prefilter" / "config.json").write_text("{}")
    (root / "data").mkdir()
    packed = []

    def pack_prefilter(source, destination, bits):
        packed.append((os.path.basename(source), bits))
        os.makedirs(destination)
        open(os.path.join(destination, "model.safetensors"), "wb").write(b"8bit")
        open(os.path.join(destination, "config.json"), "w").write("{}")
    data = p.pack(str(root), pack_prefilter=pack_prefilter)
    files = data["models"]["prefilter"]["files"]
    assert packed == [("prefilter", p.PREFILTER_BITS)] and files["model.safetensors"]["bytes"] == 4
    assert set(files) == {"model.safetensors", "config.json"}
    assert json.load(open(root / "data" / "models.lock.json")) == data


def test_the_packer_copies_a_model_without_its_training_report(tmp_path):
    p = _load("tools/scripts/pack_models.py")
    root = tmp_path / "root"
    (root / "models" / "selector").mkdir(parents=True)
    (root / "models" / "selector" / "config.json").write_text("{}")
    (root / "models" / "selector" / "report.json").write_text("{}")
    (root / "data").mkdir()
    data = p.pack(str(root), out=str(tmp_path / "out"))
    assert set(data["models"]["selector"]["files"]) == {"config.json"}


def test_the_packer_writes_the_speech_pack_when_a_source_is_given(tmp_path):
    p = _load("tools/scripts/pack_models.py")
    root = tmp_path / "root"
    (root / "data").mkdir(parents=True)
    source = tmp_path / "published"
    source.mkdir()
    (source / "config.json").write_text("{}")
    calls = []

    def fake_stt(src, dst, bits):
        calls.append((src, dst, bits))
        os.makedirs(dst)
        open(os.path.join(dst, "model.safetensors"), "wb").write(b"8bit")
    data = p.pack(str(root), out=str(tmp_path / "out"), stt_source_path=str(source), pack_stt=fake_stt)
    assert calls == [(str(source), str(tmp_path / "out" / "stt"), 8)]
    assert data["models"]["stt"]["files"]["model.safetensors"]["bytes"] == 4


def test_the_packer_skips_the_speech_pack_without_a_source(tmp_path):
    p = _load("tools/scripts/pack_models.py")
    root = tmp_path / "root"
    (root / "data").mkdir(parents=True)
    data = p.pack(str(root), out=str(tmp_path / "out"))
    assert data["models"] == {}
