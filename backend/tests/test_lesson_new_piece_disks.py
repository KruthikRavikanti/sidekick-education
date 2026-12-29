"""A new kit piece is kept when the temp folder and the kit folder are on different disks, as they are on Railway."""
import errno
import json
import os
from pathlib import Path

from backend.lessons import newpiece
from backend.lessons.engine.kit import gate


def two_disks(monkeypatch, kit):
    """Renaming a file into or out of `kit` is refused, as it is between two disks. Copying still works."""
    def refuse(real):
        def move(source, target, *args, **kwargs):
            if Path(source).is_relative_to(kit) != Path(target).is_relative_to(kit):
                raise OSError(errno.EXDEV, 'Invalid cross-device link')
            return real(source, target, *args, **kwargs)
        return move
    monkeypatch.setattr(os, 'replace', refuse(os.replace))
    monkeypatch.setattr(os, 'rename', refuse(os.rename))


def test_a_new_piece_is_kept_when_the_kit_folder_is_on_another_disk(tmp_path, monkeypatch):
    kit, work = tmp_path / 'kit', tmp_path / 'work'
    work.mkdir()
    photo = work / 'photo.png'
    photo.write_bytes(b'a picture')
    two_disks(monkeypatch, kit)
    monkeypatch.setattr(newpiece.catalog, 'refresh', lambda: None)
    verdict = gate.Verdict(True, 'accepted', [], {'ops': {'show': {}}}, {'ops': ['show']}, {'w': 1})
    newpiece.keep(kit, 'twodisks', "KIT.piece('twodisks')", [], verdict, photo)
    assert (kit / 'photos' / 'twodisks.png').read_bytes() == b'a picture'
    assert (kit / 'pieces' / 'twodisks.js').read_text() == "KIT.piece('twodisks')"
    assert json.loads((kit / 'specs.json').read_text())['specs']['twodisks'] == {'ops': {'show': {}}}
    assert [entry['piece'] for entry in json.loads((kit / 'CHANGELOG.json').read_text())] == ['twodisks']
