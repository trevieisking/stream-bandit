"""Assemble a loopback-only V11 test archive from independently pinned source directories."""
import argparse
import gzip
import hashlib
import io
import json
from pathlib import Path, PurePosixPath
import subprocess
import tarfile
import tempfile

HERE = Path(__file__).resolve().parent
PINS = HERE / "runtime-package-pins.json"
GROUPS = ("visual", "account", "writes", "playback", "joined", "vendor")

def sha(content):
    return hashlib.sha256(content).hexdigest()

def digest_map(root):
    return {p.relative_to(root).as_posix(): sha(p.read_bytes())
            for p in sorted(root.rglob("*")) if p.is_file()}

def add_generated_clip(root):
    sample = root / "playback" / "sample"
    sample.mkdir()
    subprocess.run([
        "ffmpeg","-nostdin","-hide_banner","-loglevel","error","-f","lavfi","-i","testsrc2=size=426x240:rate=24",
        "-f","lavfi","-i","anullsrc=channel_layout=stereo:sample_rate=48000","-t","8","-threads","1",
        "-c:v","libx264","-pix_fmt","yuv420p","-g","48","-sc_threshold","0","-c:a","aac",
        "-f","hls","-hls_time","2","-hls_playlist_type","vod","-hls_segment_filename","index%d.ts","index.m3u8"
    ], cwd=sample, check=True)

def archive(root, destination):
    with destination.open("xb") as raw, gzip.GzipFile(filename="", mode="wb", fileobj=raw, mtime=0) as gz, \
         tarfile.open(fileobj=gz, mode="w", format=tarfile.USTAR_FORMAT) as tar:
        for relative in digest_map(root):
            data = (root / relative).read_bytes()
            info = tarfile.TarInfo(relative)
            info.size, info.mtime, info.mode = len(data), 0, 0o644
            tar.addfile(info, io.BytesIO(data))

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for group in GROUPS:
        parser.add_argument("--"+group, type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    opt = parser.parse_args()
    pins = json.loads(PINS.read_bytes())
    if pins.get("version") != 1:
        raise SystemExit("Unknown pin manifest")
    with tempfile.TemporaryDirectory(prefix="sb-v11-stage-") as staging:
        staged = Path(staging)
        for crumb, expected in sorted(pins["files"].items()):
            parts = PurePosixPath(crumb).parts
            if len(parts) < 2 or parts[0] not in GROUPS or any(x in {".", ".."} for x in parts):
                raise SystemExit("Unexpected manifest path")
            src = getattr(opt, parts[0]).joinpath(*parts[1:])
            supplied = src.read_bytes()
            if sha(supplied) != expected:
                raise SystemExit("Pinned source mismatch: " + crumb)
            dest = staged.joinpath(*parts)
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(supplied)
        add_generated_clip(staged)
        (staged / "runtime-package-pins.json").write_bytes(PINS.read_bytes())
        for n in ["run-rehearsal-package.mjs","REHEARSAL-PACKAGE.md"]:
            (staged / n).write_bytes((HERE / n).read_bytes())
        manifest = digest_map(staged)
        (staged / "checksums.json").write_text(json.dumps(manifest, indent=2)+"\n", encoding="utf8")
        archive(staged, opt.output)
    print(sha(opt.output.read_bytes()), opt.output.name)

if __name__ == "__main__":
    main()
