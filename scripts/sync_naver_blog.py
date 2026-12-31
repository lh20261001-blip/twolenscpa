import json
import subprocess
import sys
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime
from email.utils import parsedate_to_datetime
from html.parser import HTMLParser
from pathlib import Path

RSS_URL = "https://rss.blog.naver.com/twolenscpa.xml"
ROOT_DIR = Path(__file__).resolve().parent.parent
OUT_JSON = ROOT_DIR / "assets" / "blog_posts.json"


class PlainTextExtractor(HTMLParser):
    def __init__(self):
        super().__init__()
        self.parts = []

    def handle_data(self, data):
        if data:
            self.parts.append(data)

    def get_text(self):
        raw = " ".join(self.parts)
        tokens = raw.split()
        return " ".join(tokens)


# V8.1 실물 원문 캡처(law.go.kr 조문 하이라이트 및 실제 엑셀 시트) 고정 매핑
V8_IMAGE_BY_LOGNO = {
    "224538792606": ("all", "공지 · 자체시스템·교차감리", "assets/img/v8/v8_17_system_dual_audit_excel.png", "허세환 · 이다니엘"),
    "224536217384": ("property", "재산세 · 사전진단", "assets/img/v8/v8_02_taxbill5_excel.png", "허세환 회계사·세무사"),
    "224536214744": ("case", "익명 업무사례 · 복합단지", "assets/img/v8/v8_03_clawback_excel.png", "허세환 · 이다니엘"),
    "224536208108": ("property", "재산세 · 취득세 경정", "assets/img/v8/v8_04_law_art38.png", "허세환 · 이다니엘"),
    "224536200021": ("property", "제조업 · 지방세 점검", "assets/img/v8/v8_01_factory_excel.png", "허세환 회계사·세무사"),
    "224536196160": ("property", "2027.06 보유세 개편", "assets/img/v8/v8_05_land5pct_excel.png", "허세환 회계사·세무사"),
    "224535530457": ("property", "병원 · 공장 보유세", "assets/img/v8/v8_06_law_ntba45_2.png", "허세환 회계사·세무사"),
    "224535525974": ("corp", "법인세 · 고용세액공제", "assets/img/v8/v8_07_emp_excel.png", "허세환 · 이다니엘"),
    "224535341897": ("corp", "법인세 · R&D 세액공제", "assets/img/v8/v8_09_law_rnd10.png", "허세환 · 이다니엘"),
    "224535339561": ("property", "학교법인 · 보유세 판례", "assets/img/v8/v8_08_law_art41.png", "허세환 · 이다니엘"),
    "224535333724": ("growth", "법인전환 · 창업감면", "assets/img/v8/v8_10_conv_excel.png", "허세환 · 이다니엘"),
    "224535052736": ("it", "2027 K-IFRS 18 · ERP", "assets/img/v8/v8_11_ifrs18_excel.png", "이다니엘 · 허세환"),
    "224534640380": ("case", "익명 업무사례 · 의료재단", "assets/img/v8/v8_12_law_local106.png", "허세환 · 이다니엘"),
    "224534635096": ("property", "2027 부속토지 5% 개편", "assets/img/v8/v8_13_law_enf101.png", "허세환 회계사·세무사"),
    "224534615372": ("it", "내부회계 · IT전산감사", "assets/img/v8/v8_14_law_extaudit8.png", "허세환 회계사·세무사"),
    "224534608849": ("it", "2027 정보보호공시", "assets/img/v8/v8_15_law_infosec13.png", "허세환 회계사·세무사"),
    "224534570811": ("all", "공지 · 사전진단 안내", "assets/img/v8/v8_16_notice_excel.png", "TWOLENS CPA&CTA"),
}


def infer_category_and_image(raw_cat: str, title: str):
    cat_norm = (raw_cat or "").replace("\xa0", " ").strip()
    t = title or ""
    if "업무사례" in cat_norm or "필지" in t and "사례" in t:
        return "case", cat_norm or "익명 업무사례", "assets/img/v8/v8_03_clawback_excel.png", "허세환 · 이다니엘"
    if "정보보호" in cat_norm or "IT" in cat_norm or "IFRS" in cat_norm or "정보보호" in t or "ITGC" in t:
        return "it", cat_norm or "회계 · IT감사", "assets/img/v8/v8_15_law_infosec13.png", "허세환 회계사·세무사"
    if "법인전환" in cat_norm or "승계" in cat_norm or "법인전환" in t:
        return "growth", cat_norm or "법인전환 · 승계", "assets/img/v8/v8_10_conv_excel.png", "허세환 · 이다니엘"
    if "법인세" in cat_norm or "세액공제" in cat_norm or "고용" in t or "연구" in t:
        return "corp", cat_norm or "법인세 · 세액공제", "assets/img/v8/v8_07_emp_excel.png", "허세환 · 이다니엘"
    if "공지" in cat_norm or "안내" in cat_norm:
        return "all", cat_norm or "공지 · 안내", "assets/img/v8/v8_16_notice_excel.png", "TWOLENS CPA&CTA"
    return "property", cat_norm or "보유세 · 취득세", "assets/img/v8/v8_02_taxbill5_excel.png", "허세환 회계사·세무사"


def extract_log_no(link: str) -> str:
    base = (link or "").split("?")[0].rstrip("/")
    seg = base.split("/")[-1]
    return seg if seg.isdigit() else ""


def clean_summary(html_desc: str, title: str) -> str:
    parser = PlainTextExtractor()
    parser.feed(html_desc or "")
    txt = parser.get_text()
    if title and txt.startswith(title):
        txt = txt[len(title):].strip()
    if len(txt) > 108:
        txt = txt[:106].rsplit(" ", 1)[0] + "..."
    return txt


def main():
    auto_push = "--auto-push" in sys.argv
    old_posts = []
    if OUT_JSON.exists():
        try:
            old_data = json.loads(OUT_JSON.read_text(encoding="utf-8"))
            old_posts = old_data.get("posts", [])
        except Exception:
            old_posts = []

    req = urllib.request.Request(RSS_URL, headers={"User-Agent": "Mozilla/5.0 (TWOLENS-Blog-Sync)"})
    xml_bytes = urllib.request.urlopen(req, timeout=20).read()
    root = ET.fromstring(xml_bytes)
    channel = root.find("channel")
    items = channel.findall("item") if channel is not None else []

    posts = []
    for it in items[:24]:
        title = (it.findtext("title") or "").strip()
        raw_link = (it.findtext("link") or "").strip()
        raw_cat = (it.findtext("category") or "").replace("\xa0", " ").strip()
        pub_raw = (it.findtext("pubDate") or "").strip()
        desc_raw = it.findtext("description") or ""

        log_no = extract_log_no(raw_link)
        pc_url = f"https://blog.naver.com/twolenscpa/{log_no}" if log_no else "https://blog.naver.com/twolenscpa"

        try:
            dt = parsedate_to_datetime(pub_raw)
            updated_str = dt.strftime("%Y.%m.%d")
        except Exception:
            updated_str = datetime.now().strftime("%Y.%m.%d")

        if log_no in V8_IMAGE_BY_LOGNO:
            cat, badge, img_path, author = V8_IMAGE_BY_LOGNO[log_no]
        else:
            cat, badge, img_path, author = infer_category_and_image(raw_cat, title)

        summary = clean_summary(desc_raw, title)

        posts.append({
            "log_no": log_no,
            "cat": cat,
            "badge": badge,
            "updated": updated_str,
            "title": title,
            "summary": summary,
            "url": pc_url,
            "image": img_path,
            "author": author,
        })

    changed = (posts != old_posts) or (not OUT_JSON.exists())
    if auto_push and not changed:
        print(f"[SYNC NO-OP] {len(posts)} posts unchanged; skipping git commit/push.")
        return

    payload = {
        "updated_at": datetime.now().strftime("%Y-%m-%d %H:%M"),
        "sync_source": RSS_URL,
        "blog_home_url": "https://blog.naver.com/twolenscpa",
        "post_count": len(posts),
        "posts": posts,
    }

    OUT_JSON.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"[SYNC OK] {len(posts)} posts written to {OUT_JSON}")

    if auto_push and changed:
        subprocess.run(["git", "add", "assets/blog_posts.json"], cwd=str(ROOT_DIR), check=True)
        diff_res = subprocess.run(["git", "diff", "--cached", "--quiet"], cwd=str(ROOT_DIR))
        if diff_res.returncode != 0:
            subprocess.run(
                ["git", "commit", "-m", f"chore(blog): sync Naver Blog RSS ({len(posts)} posts)"],
                cwd=str(ROOT_DIR),
                check=True,
            )
            subprocess.run(["git", "push", "origin", "main"], cwd=str(ROOT_DIR), check=True)
            print("[AUTO-PUSH OK] Updated blog_posts.json pushed to origin/main.")


if __name__ == "__main__":
    main()
