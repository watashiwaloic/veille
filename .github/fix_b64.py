#!/usr/bin/env python3
"""Apply verified textual fixes so image JSON blobs match the local sources."""
import hashlib
from pathlib import Path

EXPECTED = {
    "images.b64.part7.json": "72e58cc11fe39f571412ac9450b2293f56953811",
}

def blob_sha(data: bytes) -> str:
    return hashlib.sha1(b"blob %d\0" % len(data) + data).hexdigest()

def main() -> None:
    p = Path("images.b64.part7.json")
    text = p.read_text(encoding="utf-8")
    old = "fT2wrSKS4pEUkDmyET1YzumozpBmagcsgiqsQRoUo"
    new = "fT2wrSKS4pEUkDmyET1YyumozpBmagcsgiqsQRoUo"
    old2 = "kpKSkpKSkpKSkpKSkpKSgaT/w/Nhqw6YJ4iPAAAA"
    new2 = "kpKSkpKSkpKSkpKSkpKSkpKSgaT/w/Nhqw6YJ4iPAAAA"
    if text.count(old) != 1 or text.count(old2) != 1:
        raise SystemExit(f"markers missing old={text.count(old)} old2={text.count(old2)}")
    text = text.replace(old, new, 1).replace(old2, new2, 1)
    data = text.encode("utf-8")
    sha = blob_sha(data)
    if sha != EXPECTED[p.name] or len(data) != 17250:
        raise SystemExit(f"sha/size mismatch {sha} {len(data)}")
    p.write_text(text, encoding="utf-8", newline="\n")
    # Drop the helper once the image file is exact.
    Path(".github/fix_b64.py").unlink(missing_ok=True)
    Path(".github/workflows/restore-b64.yml").unlink(missing_ok=True)
    wf = Path(".github/workflows")
    if wf.exists() and not any(wf.iterdir()):
        wf.rmdir()
    gh = Path(".github")
    if gh.exists() and not any(gh.iterdir()):
        gh.rmdir()
    print("part7 ok", sha)

if __name__ == "__main__":
    main()
