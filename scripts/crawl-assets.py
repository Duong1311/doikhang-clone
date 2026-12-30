"""Tải các hình được trang nguồn sử dụng và font về local; không tải audio."""
import concurrent.futures
import hashlib
import json
import pathlib
import re
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[1]
BASE = "https://meme-pk.quilbyte.workers.dev/"
NAMES = ["bia", "bia-xanh", "bia-do", "the", "ca-to", "do-xom", "mat-xanh", "anh-do", "meo-choi", "meo-cam", "meo-ca", "hai-ly", "meo-u", "tho-vang", "tho-hong", "cho", "gau", "vit", "cho-rach"]
for stage in ["cho-dem", "san-thuong", "tiem-net", "ruong"]:
    NAMES.extend([f"map-{stage}", f"map-{stage}-net"])


def download(job):
    url, target = job
    request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(request, timeout=45) as response:
        data = response.read(16 * 1024 * 1024 + 1)
    if len(data) > 16 * 1024 * 1024:
        raise ValueError(f"File quá lớn: {url}")
    if target.suffix == ".webp" and not (data[:4] == b"RIFF" and data[8:12] == b"WEBP"):
        raise ValueError(f"Không phải WebP: {url}")
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(data)
    return {"source": url, "file": target.relative_to(ROOT).as_posix(), "bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()}


if __name__ == "__main__":
    jobs = [(BASE + f"art/{name}.webp", ROOT / "public" / "art" / f"{name}.webp") for name in NAMES]
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        records = list(pool.map(download, jobs))
    font_url = "https://fonts.googleapis.com/css2?family=Bungee&family=Be+Vietnam+Pro:wght@500;700&display=swap"
    css = urllib.request.urlopen(urllib.request.Request(font_url, headers={"User-Agent": "Mozilla/5.0"}), timeout=45).read().decode()
    for i, url in enumerate(dict.fromkeys(re.findall(r"url\((https://[^)]+)\)", css))):
        suffix = pathlib.PurePosixPath(url.split("?")[0]).suffix
        if suffix not in {".woff2", ".woff", ".ttf"}:
            raise ValueError(f"Định dạng font chưa hỗ trợ: {suffix}")
        filename = f"font-{i}{suffix}"
        records.append(download((url, ROOT / "public" / "fonts" / filename)))
        css = css.replace(url, filename)
    (ROOT / "public" / "fonts" / "fonts.css").write_text(css, encoding="utf-8")
    for family in ["bungee", "bevietnampro"]:
        records.append(download((f"https://raw.githubusercontent.com/google/fonts/main/ofl/{family}/OFL.txt", ROOT / "public" / "fonts" / f"{family}-OFL.txt")))
    (ROOT / "sources.json").write_text(json.dumps({"source": BASE, "files": records}, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Downloaded {len(records)} images/fonts; manifest: sources.json")
