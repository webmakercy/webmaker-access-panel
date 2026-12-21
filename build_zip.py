"""Build dist/webmaker-access-panel.zip for a first (manual) install.

Usage:  python build_zip.py
"""
import zipfile
from pathlib import Path

HERE = Path(__file__).parent
NAME = "webmaker-access-panel"
SKIP_DIRS = {".git", "dev", "dist", "__pycache__"}
SKIP_FILES = {"build_zip.py", ".gitignore"}

out = HERE / "dist" / f"{NAME}.zip"
out.parent.mkdir(exist_ok=True)
count = 0
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
    for p in sorted(HERE.rglob("*")):
        rel = p.relative_to(HERE)
        if p.is_dir() or rel.parts[0] in SKIP_DIRS or rel.name in SKIP_FILES:
            continue
        z.write(p, f"{NAME}/{rel.as_posix()}")
        count += 1
print(f"{out} · {count} files · {out.stat().st_size} bytes")
