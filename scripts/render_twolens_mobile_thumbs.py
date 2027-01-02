# -*- coding: utf-8 -*-
"""
TWOLENS CPA & CTA 모바일 피드 대표 썸네일 생성기 (1200x675px, 16:9)
- 공식 로고(twolens_master_banner_v12.svg) 및 모션 지침서(90-8-2 딥 잉크 #0D1B2A · 무채색) 100% 일치
- 상/하단 미드나잇 딥 잉크·그라파이트 바 + 공식 이중 렌즈(Vesica Piscis) 제도 워터마크 + 2줄 대형 Pretendard 제목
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

# 공식 TWOLENS 로고 & 영상 기조 팔레트 (twolens_master_banner_v12.svg / twolens_partner_emblem.svg)
THEMES = {
    "precedent": {
        "bar": "#0D1B2A",      # 공식 로고 메인 미드나잇 딥 잉크
        "accent": "#3B5168",   # 딥 슬레이트
        "tagline": "대법원 · 조세심판원 판례 정밀분석",
    },
    "reform": {
        "bar": "#1A2C40",      # 미드나잇 네이비 슬레이트
        "accent": "#435A70",
        "tagline": "2027 개정세법 · 결산 실무 가이드",
    },
    "it_ifrs": {
        "bar": "#243547",      # 아키텍처럴 차콜 네이비
        "accent": "#4A6075",
        "tagline": "IT전산감사 · K-IFRS 18 · XBRL",
    },
    "advisory": {
        "bar": "#303841",      # 공식 로고 렌즈 외곽 그라파이트
        "accent": "#52657A",   # 공식 로고 보조 슬레이트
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
    tagline = html.escape(tagline_override or theme["tagline"])
    e1 = html.escape(line1)
    e2 = html.escape(line2)
    esub = html.escape(subtitle)

    max_len = max(len(line1), len(line2))
    if max_len <= 11:
        title_px = 84
    elif max_len <= 14:
        title_px = 74
    else:
        title_px = 64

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
    height: 675px;
    overflow: hidden;
    background: #F5F6F8;
    font-family: 'PretendardLocal', 'Pretendard', 'Noto Sans KR', 'Malgun Gothic', sans-serif;
    -webkit-font-smoothing: antialiased;
  }}
  .card {{
    position: relative;
    width: 1200px;
    height: 675px;
    background: linear-gradient(180deg, #FFFFFF 0%, #F5F6F8 100%);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    align-items: center;
    overflow: hidden;
  }}
  .bar-top, .bar-bottom {{
    width: 100%;
    height: 32px;
    background: {bar};
    flex-shrink: 0;
  }}
  .bar-accent-line {{
    width: 100%;
    height: 3px;
    background: #D2D7DD;
    flex-shrink: 0;
  }}
  .lens-watermark {{
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 680px;
    height: 440px;
    pointer-events: none;
    user-select: none;
    z-index: 1;
    opacity: 0.42;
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
    padding: 20px 64px 24px 64px;
    text-align: center;
  }}
  .brand-header {{
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    margin-bottom: 30px;
  }}
  .tagline-row {{
    display: flex;
    align-items: center;
    gap: 14px;
    color: #52657A;
    font-size: 20px;
    font-weight: 600;
    letter-spacing: -0.01em;
  }}
  .tagline-line {{
    width: 40px;
    height: 1.5px;
    background: #C2C8D0;
  }}
  .brand-wordmark {{
    display: flex;
    align-items: baseline;
    gap: 10px;
  }}
  .brand-main {{
    font-size: 36px;
    font-weight: 700;
    letter-spacing: 0.16em;
    color: #0D1B2A;
  }}
  .brand-sub {{
    font-size: 18px;
    font-weight: 600;
    letter-spacing: 0.14em;
    color: #52657A;
  }}
  .title-block {{
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    margin-bottom: 28px;
  }}
  .title-line {{
    font-size: {title_px}px;
    font-weight: 700;
    line-height: 1.18;
    letter-spacing: -0.035em;
    color: #0D1B2A;
    word-break: keep-all;
  }}
  .subtitle {{
    font-size: 30px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.02em;
    color: {accent};
    word-break: keep-all;
  }}
</style>
</head>
<body>
  <div class="card">
    <div style="width:100%;">
      <div class="bar-top"></div>
      <div class="bar-accent-line"></div>
    </div>
    <svg class="lens-watermark" viewBox="0 0 680 440" xmlns="http://www.w3.org/2000/svg">
      <circle cx="272" cy="220" r="146" fill="none" stroke="#C2C8D0" stroke-width="1.4"/>
      <circle cx="408" cy="220" r="146" fill="none" stroke="#C2C8D0" stroke-width="1.4"/>
      <line x1="340" y1="54" x2="340" y2="386" stroke="#B6BDC6" stroke-width="1.3"/>
      <line x1="262" y1="220" x2="418" y2="220" stroke="#B6BDC6" stroke-width="1.3"/>
      <line x1="178" y1="312" x2="144" y2="346" stroke="#B6BDC6" stroke-width="1.4"/>
      <line x1="408" y1="44" x2="408" y2="86" stroke="#B6BDC6" stroke-width="1.4"/>
      <line x1="502" y1="128" x2="536" y2="94" stroke="#B6BDC6" stroke-width="1.4"/>
      <circle cx="272" cy="220" r="162" fill="none" stroke="#8C97A4" stroke-width="2.0"/>
      <circle cx="408" cy="220" r="162" fill="none" stroke="#8C97A4" stroke-width="2.0"/>
    </svg>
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
    <div style="width:100%;">
      <div class="bar-accent-line"></div>
      <div class="bar-bottom"></div>
    </div>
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
        page = browser.new_page(viewport={"width": 1200, "height": 675}, device_scale_factor=1)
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
