# -*- coding: utf-8 -*-
"""
TWOLENS CPA & CTA 모바일 피드 가독성 대표 썸네일 생성기 (1200x750px, 16:10)
- Pretendard + HTML/CSS + Playwright Chromium 정밀 렌더링
- 상/하단 절제형 브랜드 컬러 바 + 은은한 TWOLENS 워터마크 + 2줄 대형 핵심 제목 + 1줄 서브라인
- 단건 CLI 모드(--out) 및 일괄 배치 모드(--batch-json) 동시 지원
"""

from __future__ import annotations

import argparse
import html
import json
import os
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

THEMES = {
    "precedent": {
        "bar": "#051C2C",
        "accent": "#1D5B8C",
        "watermark": "rgba(5, 28, 44, 0.045)",
        "tagline": "대법원 · 조세심판원 판례 정밀분석",
    },
    "reform": {
        "bar": "#1E3A5F",
        "accent": "#1F5E8E",
        "watermark": "rgba(30, 58, 95, 0.045)",
        "tagline": "2027 개정세법 · 결산 실무 가이드",
    },
    "it_ifrs": {
        "bar": "#1B4353",
        "accent": "#1B6B7A",
        "watermark": "rgba(27, 67, 83, 0.045)",
        "tagline": "IT전산감사 · K-IFRS 18 · XBRL",
    },
    "advisory": {
        "bar": "#2B3A4A",
        "accent": "#1D5B8C",
        "watermark": "rgba(43, 58, 74, 0.045)",
        "tagline": "두 개의 시선 · 세무·회계 실무 진단",
    },
}


def build_html(
    line1: str,
    line2: str,
    subtitle: str,
    theme_key: str = "precedent",
    tagline_override: str = "",
) -> str:
    theme = THEMES.get(theme_key, THEMES["precedent"])
    bar = theme["bar"]
    accent = theme["accent"]
    wm = theme["watermark"]
    tagline = html.escape(tagline_override or theme["tagline"])
    e1 = html.escape(line1)
    e2 = html.escape(line2)
    esub = html.escape(subtitle)

    max_len = max(len(line1), len(line2))
    if max_len <= 11:
        title_px = 78
    elif max_len <= 14:
        title_px = 68
    else:
        title_px = 60

    line2_html = f'<div class="title-line">{e2}</div>' if line2.strip() else ""

    return f"""<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8" />
<style>
  @font-face {{
    font-family: 'PretendardLocal';
    src: local('Pretendard Regular'), local('Pretendard');
    font-weight: 400;
  }}
  @font-face {{
    font-family: 'PretendardLocal';
    src: local('Pretendard Medium'), local('Pretendard');
    font-weight: 500;
  }}
  @font-face {{
    font-family: 'PretendardLocal';
    src: local('Pretendard SemiBold'), local('Pretendard');
    font-weight: 600;
  }}
  @font-face {{
    font-family: 'PretendardLocal';
    src: local('Pretendard Bold'), local('Pretendard');
    font-weight: 700;
  }}
  * {{
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }}
  html, body {{
    width: 1200px;
    height: 750px;
    overflow: hidden;
    background: #F7F8FA;
    font-family: 'PretendardLocal', 'Pretendard', 'Noto Sans KR', 'Malgun Gothic', sans-serif;
    -webkit-font-smoothing: antialiased;
  }}
  .card {{
    position: relative;
    width: 1200px;
    height: 750px;
    background: linear-gradient(180deg, #FFFFFF 0%, #F5F7FA 100%);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    align-items: center;
    overflow: hidden;
  }}
  .bar-top, .bar-bottom {{
    width: 100%;
    height: 30px;
    background: {bar};
    flex-shrink: 0;
  }}
  .watermark {{
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -48%);
    font-size: 208px;
    font-weight: 800;
    letter-spacing: 0.09em;
    color: {wm};
    white-space: nowrap;
    pointer-events: none;
    user-select: none;
    z-index: 1;
  }}
  .content {{
    position: relative;
    z-index: 2;
    width: 100%;
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    padding: 40px 72px 46px 72px;
    text-align: center;
  }}
  .brand-header {{
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    margin-bottom: 44px;
  }}
  .tagline-row {{
    display: flex;
    align-items: center;
    gap: 16px;
    color: #5C6B7A;
    font-size: 21px;
    font-weight: 500;
    letter-spacing: -0.01em;
  }}
  .tagline-line {{
    width: 44px;
    height: 1.5px;
    background: #B8C4D0;
  }}
  .brand-wordmark {{
    display: flex;
    align-items: baseline;
    gap: 12px;
  }}
  .brand-main {{
    font-size: 38px;
    font-weight: 700;
    letter-spacing: 0.14em;
    color: {bar};
  }}
  .brand-sub {{
    font-size: 20px;
    font-weight: 600;
    letter-spacing: 0.08em;
    color: {accent};
  }}
  .title-block {{
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    margin-bottom: 42px;
  }}
  .title-line {{
    font-size: {title_px}px;
    font-weight: 700;
    line-height: 1.2;
    letter-spacing: -0.035em;
    color: #141B24;
    word-break: keep-all;
  }}
  .subtitle {{
    font-size: 30px;
    font-weight: 600;
    line-height: 1.35;
    letter-spacing: -0.02em;
    color: {accent};
    word-break: keep-all;
  }}
</style>
</head>
<body>
  <div class="card">
    <div class="bar-top"></div>
    <div class="watermark">TWOLENS</div>
    <div class="content">
      <div class="brand-header">
        <div class="tagline-row">
          <span class="tagline-line"></span>
          <span>{tagline}</span>
          <span class="tagline-line"></span>
        </div>
        <div class="brand-wordmark">
          <span class="brand-main">TWOLENS</span>
          <span class="brand-sub">CPA &amp; CTA</span>
        </div>
      </div>
      <div class="title-block">
        <div class="title-line">{e1}</div>
        {line2_html}
      </div>
      <div class="subtitle">{esub}</div>
    </div>
    <div class="bar-bottom"></div>
  </div>
</body>
</html>
"""


def render_items(items: list[dict]) -> None:
    with sync_playwright() as p:
        exe = None
        for cand in (
            r"C:\Program Files\Google\Chrome\Application\chrome.exe",
            r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        ):
            if os.path.exists(cand):
                exe = cand
                break
        browser = p.chromium.launch(headless=True, executable_path=exe) if exe else p.chromium.launch(headless=True)
        page = browser.new_page(viewport={"width": 1200, "height": 750}, device_scale_factor=1)
        for item in items:
            out_path = Path(item["out"])
            out_path.parent.mkdir(parents=True, exist_ok=True)
            html_str = build_html(
                line1=item["line1"],
                line2=item.get("line2", ""),
                subtitle=item["subtitle"],
                theme_key=item.get("theme", "precedent"),
                tagline_override=item.get("tagline", ""),
            )
            page.set_content(html_str, wait_until="load")
            page.screenshot(path=str(out_path), type="png")
            print(f"[OK] {out_path.name} ({out_path.stat().st_size} bytes)")
        browser.close()


def main() -> int:
    parser = argparse.ArgumentParser(description="TWOLENS mobile feed thumbnail renderer")
    parser.add_argument("--batch-json", help="Path to JSON list of thumbnail specs")
    parser.add_argument("--line1", default="")
    parser.add_argument("--line2", default="")
    parser.add_argument("--subtitle", default="")
    parser.add_argument("--theme", default="precedent", choices=list(THEMES.keys()))
    parser.add_argument("--tagline", default="")
    parser.add_argument("--out", default="")
    args = parser.parse_args()

    if args.batch_json:
        items = json.loads(Path(args.batch_json).read_text(encoding="utf-8"))
        render_items(items)
        return 0

    if not args.out or not args.line1:
        print("Error: provide --batch-json or (--line1 and --out)", file=sys.stderr)
        return 1

    render_items([
        {
            "line1": args.line1,
            "line2": args.line2,
            "subtitle": args.subtitle,
            "theme": args.theme,
            "tagline": args.tagline,
            "out": args.out,
        }
    ])
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
