"""Build the no-network Stream Bandit review supplement around the prior V11 bundle."""
import argparse
import gzip
from hashlib import sha256
import io
import json
from pathlib import Path
import re
import tarfile

HERE = Path(__file__).resolve().parent

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--roots", type=Path, required=True, help="Local JSON map from source group to its directory")
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    roots = json.loads(args.roots.read_bytes())
    spec = json.loads((HERE / "REVIEW-PINS.json").read_bytes())
    if spec.get("format") != 1:
        raise SystemExit("Unexpected review manifest")
    bundle = {}
    for name, expected in spec["files"].items():
        if not re.fullmatch(r"[A-Za-z0-9_-]+/[A-Za-z0-9_.-]+", name) or ".." in name:
            raise SystemExit("Unexpected source path")
        group, filename = name.split("/")
        src = Path(roots[group]) / filename
        data = src.read_bytes()
        if sha256(data).hexdigest() != expected:
            raise SystemExit("Pinned source mismatch: " + name)
        bundle[name] = data
    for n in ("REVIEW-PINS.json", "verify-review.mjs", "REVIEW-BUNDLE.md"):
        bundle[n] = (HERE / n).read_bytes()
    checks = {n: sha256(b).hexdigest() for n, b in sorted(bundle.items())}
    bundle["integrity.json"] = (json.dumps(checks, indent=2) + "\n").encode()
    with args.output.open("xb") as out, gzip.GzipFile(filename="", mode="wb", fileobj=out, mtime=0) as zipped, \
         tarfile.open(fileobj=zipped, mode="w", format=tarfile.USTAR_FORMAT) as archive:
        for name, data in sorted(bundle.items()):
            info = tarfile.TarInfo(name)
            info.mode, info.mtime, info.size = 0o644, 0, len(data)
            archive.addfile(info, io.BytesIO(data))
    print(sha256(args.output.read_bytes()).hexdigest(), args.output.name)

if __name__ == "__main__":
    main()
