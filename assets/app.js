/* TwoLens CPA v8: 무로그인 15초 시뮬레이터 2종, 서류 1부 위젯, 1클릭 자동 접수(AJAX) 및 도표 모션 */
(function () {
  document.documentElement.classList.add('js-ready');
  const CONTACT_EMAIL = 'lh20261001@gmail.com';
  const AJAX_SUBMIT_ENDPOINT = 'https://formsubmit.co/ajax/' + CONTACT_EMAIL;

  // 1. 모바일 메뉴
  const menuBtn = document.getElementById('mobileMenuBtn');
  const mainNav = document.getElementById('mainNav');
  if (menuBtn && mainNav) {
    menuBtn.addEventListener('click', function () {
      const opened = mainNav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', opened ? 'true' : 'false');
    });
  }

  // 2. 상단 읽기 진행 바 + 플로팅 바
  const progressBar = document.getElementById('scrollProgress');
  const floatBar = document.getElementById('floatingBar');
  const scrollTopBtn = document.getElementById('scrollTopBtn');

  function onScrollUpdate() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const siteHeader = document.querySelector('.site-header.ms-overlay');
    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', scrollTop > 36);
    }
    if (floatBar) {
      floatBar.classList.toggle('visible', scrollTop > 340);
    }
    if (scrollTopBtn) {
      scrollTopBtn.classList.toggle('visible', scrollTop > 340);
    }
    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      progressBar.style.width = pct.toFixed(1) + '%';
    }
  }
  window.addEventListener('scroll', onScrollUpdate, { passive: true });
  onScrollUpdate();

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }

  // 3. 스크롤 리빌 + 도표 비례 막대 애니메이션
  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    reveals.forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.95) {
        el.classList.add('in-view');
      } else {
        io.observe(el);
      }
    });
  } else {
    reveals.forEach(function (el) { el.classList.add('in-view'); });
  }

  const barContainers = document.querySelectorAll('.impact-card, .compare-strip-card');
  if (barContainers.length && 'IntersectionObserver' in window) {
    const barIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('bars-animated');
          barIo.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14 });
    barContainers.forEach(function (card) {
      if (card.getBoundingClientRect().top < window.innerHeight * 0.92) {
        card.classList.add('bars-animated');
      } else {
        barIo.observe(card);
      }
    });
  } else {
    barContainers.forEach(function (card) { card.classList.add('bars-animated'); });
  }

  // 4. 첫 화면 "분야별 필요한 서류 1부" 스위처
  const heroDocPresets = {
    property: {
      doc: '최근 1개년 재산세·종부세 과세내역서 1부',
      precheck: 'TWOLENS 보유세·취득세 경정 시스템 (대장·246개 조례 선행 대조)',
      result: '5개년 안전 환급액 · 추징 위험 제외 필지 · 정기 감액폭',
      href: 'diagnose.html?type=enterprise&area=' + encodeURIComponent('보유세·취득세 5개년 점검 및 2027년 개편 대비')
    },
    corp: {
      doc: '법인세 세무조정계산서 핵심 서식(별지 3·4·8호) 1부',
      precheck: 'TWOLENS 법인세 자체 시스템 (감사보고서·최저한세·농특세 선행 대조)',
      result: '5개년 실수령 환급액 · 시제품·임원 인건비 추징 위험 분리',
      href: 'diagnose.html?type=enterprise&area=' + encodeURIComponent('법인세 세액공제 및 특수 쟁점 5개년 점검')
    },
    it: {
      doc: '정보보호 투자·인력 집계표 또는 IT감사 지적 메모 1부',
      precheck: 'KISA 정보보호공시 23개 기준 및 결산 계정과목 매핑',
      result: '비보안 8대 오분류 제외 · 회계원장 1:1 일치 보완안',
      href: 'diagnose.html?type=enterprise&area=' + encodeURIComponent('IT전산감사 및 2027 정보보호공시(KISA) 대응')
    },
    deal: {
      doc: '최근 결산 재무제표(또는 주주 구성 요약 메모) 1부',
      precheck: '정규화 영업현금흐름(EBITDA), 순차입금, 세율 구간 계산',
      result: '상속 · 배당 · 제3자 지분매각 3안 세후 순현금 비교표',
      href: 'diagnose.html?type=enterprise&area=' + encodeURIComponent('M&A, 가업승계, 기업구조개편 자문')
    }
  };

  const docSwitchBtns = document.querySelectorAll('[data-doc-switch]');
  const docValInput = document.getElementById('heroDocInput');
  const docValPre = document.getElementById('heroDocPrecheck');
  const docValOut = document.getElementById('heroDocOutput');
  const docCtaLink = document.getElementById('heroDocCta');

  if (docSwitchBtns.length && docValInput && docValPre && docValOut) {
    docSwitchBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const key = btn.getAttribute('data-doc-switch');
        const cfg = heroDocPresets[key];
        if (!cfg) return;
        docSwitchBtns.forEach(function (b) {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        docValInput.textContent = cfg.doc;
        docValPre.textContent = cfg.precheck;
        docValOut.textContent = cfg.result;
        if (docCtaLink) docCtaLink.setAttribute('href', cfg.href);
      });
    });
  }

  // 5. 무로그인 15초 자가 시뮬레이터 2종 (보유세·2027 진단기 / 승계·배당·매각 세후 순현금 비교기)
  const simModeBtns = document.querySelectorAll('[data-sim-mode]');
  const simPanels = document.querySelectorAll('[data-sim-panel]');
  if (simModeBtns.length && simPanels.length) {
    simModeBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const target = btn.getAttribute('data-sim-mode');
        simModeBtns.forEach(function (b) { b.classList.toggle('active', b === btn); });
        simPanels.forEach(function (p) { p.classList.toggle('active', p.getAttribute('data-sim-panel') === target); });
      });
    });
  }

  // 5-A. 보유세 · 2027 부속토지 5% 진단 시뮬레이터 (구체적 금액 구간 실시간 계산)
  const propSimRoot = document.getElementById('propSimPanel');
  if (propSimRoot) {
    const propState = { asset: 'hosp', tax: 'mid', issue: 'split' };
    const assetCfg = {
      hosp: { name: '병원·의료재단', lowM: 1.1, highM: 2.8, riskBase: 68, y27Base: 84, focus: '7월 건물 감면 대 9월 토지 일반과세 단절 복원 및 종부세 3개월 후발 연동' },
      factory: { name: '공장·산업단지', lowM: 0.9, highM: 2.3, riskBase: 48, y27Base: 80, focus: '공장용지 기준면적 0.2% 분리과세 누락 복원 및 산단 감면조례 대조' },
      hq: { name: '사옥·복합시설', lowM: 0.7, highM: 1.9, riskBase: 54, y27Base: 90, focus: '공용면적·부설주차장 별도합산 정정 및 2027년 부속토지 5% 상향 대비' },
      nonprofit: { name: '대학·종교·재단', lowM: 1.2, highM: 3.0, riskBase: 64, y27Base: 86, focus: '고유목적 직접사용 토지 감면 복원 및 관할 구청별 분리 청구' }
    };
    const taxScale = {
      low: { label: '연 5천만~1억 원', annualBase: 0.75 },
      mid: { label: '연 1억~3억 원', annualBase: 2.0 },
      high: { label: '연 5억 원 이상', annualBase: 6.0 }
    };
    const issueCfg = {
      split: { label: '7월 감면 · 9월 토지 과세', factor: 1.25, riskAdd: -8, caution: '과세대장 감면 코드 단절 가능성이 높습니다. 안전 필지부터 5개년 환급과 정기분 감액을 추진합니다.' },
      mixed: { label: '임대 · 가설물 일부 혼재', factor: 0.85, riskAdd: 26, caution: '일괄 청구 시 현장실사 추징 위험이 큽니다. 임대·가설물 필지를 청구 전 먼저 제외하고 안전 필지만 선별합니다.' },
      newbuild: { label: '최근 5년 신·증축 / 넓은 토지', factor: 1.1, riskAdd: 12, caution: '신·증축 취득세 과표 제외 설비 분리와 2027년 6월 법인 부속토지 5% 기준을 함께 점검해야 합니다.' }
    };

    function renderPropSim() {
      const a = assetCfg[propState.asset];
      const t = taxScale[propState.tax];
      const i = issueCfg[propState.issue];
      const estLow = (t.annualBase * a.lowM * i.factor).toFixed(1);
      const estHigh = (t.annualBase * a.highM * i.factor).toFixed(1);
      const wRefund = Math.min(94, Math.max(30, Math.round(58 * i.factor + t.annualBase * 4)));
      const wRisk = Math.min(96, Math.max(24, Math.round(a.riskBase + i.riskAdd)));
      const wY27 = a.y27Base;

      const heroBig = document.getElementById('simPropHeroVal');
      const b1 = document.getElementById('simPropBarRefund');
      const b2 = document.getElementById('simPropBarRisk');
      const b3 = document.getElementById('simPropBarY27');
      const t1 = document.getElementById('simPropTxtRefund');
      const t2 = document.getElementById('simPropTxtRisk');
      const t3 = document.getElementById('simPropTxtY27');
      const badge = document.getElementById('simPropBadge');
      const note = document.getElementById('simPropNote');
      const cta = document.getElementById('simPropCta');

      if (heroBig) heroBig.textContent = '약 ' + estLow + '억 ~ ' + estHigh + '억 원';
      if (b1) b1.style.width = wRefund + '%';
      if (b2) b2.style.width = wRisk + '%';
      if (b3) b3.style.width = wY27 + '%';
      if (t1) t1.textContent = '5개년 환급·정기 감액 점검 구간 (' + estLow + '~' + estHigh + '억 원)';
      if (t2) t2.textContent = wRisk >= 75 ? '높음 · 임대·가설물 필지 사전 제외 필수' : '보통 · 대장·현황 선행 대조 후 청구';
      if (t3) t3.textContent = '2027.06 부속토지 5% 상향 영향 점검 필요';
      if (badge) badge.textContent = a.name + ' · ' + t.label;
      if (note) note.innerHTML = '<strong>검토 초점:</strong> ' + a.focus + '<br><strong>추징 통제:</strong> ' + i.caution;
      if (cta) {
        const memoPreset = '[사전진단기 계산] ' + a.name + ' / 보유세 ' + t.label + ' / ' + i.label + ' (점검구간 ' + estLow + '~' + estHigh + '억)';
        cta.setAttribute('href', 'diagnose.html?type=enterprise&area=' + encodeURIComponent('보유세·취득세 5개년 점검 및 2027년 개편 대비') + '&memo=' + encodeURIComponent(memoPreset));
      }
    }

    propSimRoot.querySelectorAll('[data-prop-group]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const grp = btn.getAttribute('data-prop-group');
        const val = btn.getAttribute('data-prop-val');
        propState[grp] = val;
        propSimRoot.querySelectorAll('[data-prop-group="' + grp + '"]').forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
        renderPropSim();
      });
    });
    renderPropSim();
  }

  // 5-A2. 법인세 · 세액공제 5개년 실수령 사전 계산기 (농특세 20% 대 비과세 R&D 순서 재설계)
  const corpSimRoot = document.getElementById('corpSimPanel');
  if (corpSimRoot) {
    const corpState = { scale: '3', mix: 'both' };
    const mixCfg = {
      emp: { label: '고용·투자공제 위주 신고', ratioLow: 0.22, ratioHigh: 0.48, note: '상시근로자 연중 채용 2년 분할 반영 여부와 사회보험료 공제 중복·누락, 농특세 20% 차감 후 실수령액을 재계산합니다.' },
      both: { label: '고용·투자 + 연구소(R&D) 병행', ratioLow: 0.35, ratioHigh: 0.75, note: '농특세 20% 과세 공제 대신 비과세 R&D(조특법 제10조)를 최저한세 구간에 우선 배정해 통장 실수령 환급액을 높입니다.' },
      proto: { label: '시제품·금형·출연금 일부 포함', ratioLow: 0.18, ratioHigh: 0.42, note: '세무조사 부인 위험이 큰 납품용 시제품·정부출연금 혼재분은 청구 전 먼저 제외하고 안전 인건비·네트워킹 구간만 선별합니다.' }
    };

    function renderCorpSim() {
      const annualTax = parseFloat(corpState.scale) || 3;
      const m = mixCfg[corpState.mix];
      const lowGain = (annualTax * m.ratioLow).toFixed(1);
      const highGain = (annualTax * m.ratioHigh).toFixed(1);

      const heroVal = document.getElementById('simCorpHeroVal');
      const badge = document.getElementById('simCorpBadge');
      const bar1 = document.getElementById('simCorpBar1');
      const bar2 = document.getElementById('simCorpBar2');
      const txt1 = document.getElementById('simCorpTxt1');
      const txt2 = document.getElementById('simCorpTxt2');
      const note = document.getElementById('simCorpNote');
      const cta = document.getElementById('simCorpCta');

      if (heroVal) heroVal.textContent = '약 +' + lowGain + '억 ~ +' + highGain + '억 원';
      if (badge) badge.textContent = '연 법인세 ' + annualTax + '억 원 기준 · 5개년 누적';
      if (bar1) bar1.style.width = (corpState.mix === 'both' ? '88%' : '66%');
      if (bar2) bar2.style.width = (corpState.mix === 'proto' ? '82%' : '46%');
      if (txt1) txt1.textContent = '5개년 순서 재편 추가 실수령 (' + lowGain + '~' + highGain + '억 원 구간)';
      if (txt2) txt2.textContent = corpState.mix === 'proto' ? '높음 · 시제품·출연금 사전 분리 필수' : '보통 · 최저한세·농특세 연동 검증';
      if (note) note.innerHTML = '<strong>재설계 포인트:</strong> ' + m.note;
      if (cta) {
        const memoPreset = '[사전진단기 계산] 연 법인세 ' + annualTax + '억 원 규모 / ' + m.label + ' (5개년 점검 +' + lowGain + '~' + highGain + '억)';
        cta.setAttribute('href', 'diagnose.html?type=enterprise&area=' + encodeURIComponent('법인세 세액공제 및 특수 쟁점 5개년 점검') + '&memo=' + encodeURIComponent(memoPreset));
      }
    }

    corpSimRoot.querySelectorAll('[data-corp-scale]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        corpState.scale = btn.getAttribute('data-corp-scale');
        corpSimRoot.querySelectorAll('[data-corp-scale]').forEach(function (b) { b.classList.toggle('active', b === btn); });
        renderCorpSim();
      });
    });
    corpSimRoot.querySelectorAll('[data-corp-mix]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        corpState.mix = btn.getAttribute('data-corp-mix');
        corpSimRoot.querySelectorAll('[data-corp-mix]').forEach(function (b) { b.classList.toggle('active', b === btn); });
        renderCorpSim();
      });
    });
    renderCorpSim();
  }

  // 5-B. 창업주 승계 · 배당 · 제3자 지분매각 세후 순현금 비교 시뮬레이터
  const exitSimRoot = document.getElementById('exitSimPanel');
  if (exitSimRoot) {
    let evBillion = 100; // 단위: 억 원
    let shareRatio = 1.0; // 대표·가족 지분율

    function renderExitSim() {
      const targetVal = Math.round(evBillion * shareRatio);
      // 법정 최고세율 구간 단순 비교(개별 공제 전 기준): 일반 상속 최고 50%, 종합 배당 최고 49.5%, 중소·중견 대주주 주식 양도세(지방세 포함) 27.5%(3억 이하 22%)
      const netInherit = Math.round(targetVal * 0.50 * 10) / 10;
      const netDividend = Math.round(targetVal * 0.505 * 10) / 10;
      const netSale = Math.round((targetVal * 0.725 + 0.16) * 10) / 10;
      const diffGain = Math.round((netSale - netInherit) * 10) / 10;

      const bInh = document.getElementById('simExitBarInh');
      const bDiv = document.getElementById('simExitBarDiv');
      const bSale = document.getElementById('simExitBarSale');
      const tInh = document.getElementById('simExitTxtInh');
      const tDiv = document.getElementById('simExitTxtDiv');
      const tSale = document.getElementById('simExitTxtSale');
      const badge = document.getElementById('simExitBadge');
      const note = document.getElementById('simExitNote');
      const cta = document.getElementById('simExitCta');

      const heroExit = document.getElementById('simExitHeroVal');
      if (heroExit) heroExit.textContent = '세후 +' + diffGain.toLocaleString() + '억 원 보전';
      if (bInh) bInh.style.width = '50%';
      if (bDiv) bDiv.style.width = '51%';
      if (bSale) bSale.style.width = '74%';
      if (tInh) tInh.textContent = '세후 약 ' + netInherit.toLocaleString() + '억 원 (일반 상속 최고 50% 가정)';
      if (tDiv) tDiv.textContent = '세후 약 ' + netDividend.toLocaleString() + '억 원 (배당 종합과세 최고 49.5%)';
      if (tSale) tSale.textContent = '세후 약 ' + netSale.toLocaleString() + '억 원 (양도세·지방세 22~27.5%)';
      if (badge) badge.textContent = '지분가치 ' + targetVal.toLocaleString() + '억 원 기준';
      if (note) {
        note.innerHTML = '<strong>세후 보유 현금 차이:</strong> 일반 상속 최고세율 구간 대비 제3자 지분매각 시 세후 현금이 <strong>약 +' + diffGain.toLocaleString() + '억 원</strong> 더 보전됩니다. (가업상속공제 5년 사후관리 적격 여부는 최근 재무제표 1부로 함께 판별해 드립니다.)';
      }
      if (cta) {
        const memoPreset = '[시뮬레이터 선택] 예상 기업가치 ' + evBillion + '억 원 (지분율 ' + Math.round(shareRatio * 100) + '%) 승계·배당·매각 세후 순현금 비교 요청';
        cta.setAttribute('href', 'diagnose.html?type=enterprise&area=' + encodeURIComponent('M&A, 가업승계, 기업구조개편 자문') + '&memo=' + encodeURIComponent(memoPreset));
      }
    }

    exitSimRoot.querySelectorAll('[data-ev-val]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        evBillion = parseInt(btn.getAttribute('data-ev-val'), 10) || 100;
        exitSimRoot.querySelectorAll('[data-ev-val]').forEach(function (b) { b.classList.toggle('active', b === btn); });
        renderExitSim();
      });
    });

    exitSimRoot.querySelectorAll('[data-share-val]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        shareRatio = parseFloat(btn.getAttribute('data-share-val')) || 1.0;
        exitSimRoot.querySelectorAll('[data-share-val]').forEach(function (b) { b.classList.toggle('active', b === btn); });
        renderExitSim();
      });
    });
    renderExitSim();
  }

  // 6. 네이버 블로그 V8.1 최신 최종본 자동 연동 (메인 3편 + 실무 칼럼 페이지 전체 동적 바인딩)
  function renderV8BlogCard(p, withFilterAttr) {
    const attr = withFilterAttr ? ' data-insight-cat="' + (p.cat || 'all') + '"' : '';
    return (
      '<a class="ms25-bcard"' + attr + ' href="' + p.url + '" target="_blank" rel="noopener">' +
        '<div class="ms25-bcard-thumb"><img src="' + p.image + '" alt="' + p.title + '" loading="lazy" width="580" height="340"></div>' +
        '<h3>' + p.title + '</h3>' +
        '<p class="ms25-bcard-desc">' + (p.summary || '') + '</p>' +
        '<p class="ms25-bcard-meta"><b>' + p.badge + '</b><span class="pipe">|</span>' + p.updated + '</p>' +
      '</a>'
    );
  }

  const homeFeed = document.getElementById('homeBlogFeed');
  const insightsTrack = document.getElementById('insightsCardTrack');
  const insightsFeatSlider = document.getElementById('insightsFeaturedSlider');
  const syncStampEl = document.getElementById('blogSyncStamp');
  const blogJsonUrl = window.location.pathname.indexOf('/services/') !== -1 ? '../assets/blog_posts.json' : 'assets/blog_posts.json';

  if (homeFeed || insightsTrack) {
    fetch(blogJsonUrl)
      .then(function (r) { return r.json(); })
      .then(function (data) {
        const posts = data.posts || [];
        if (!posts.length) return;
        if (syncStampEl && data.updated_at) {
          syncStampEl.textContent = '네이버 블로그 동기화 기준: ' + data.updated_at + ' (' + posts.length + '편)';
        }
        if (homeFeed) {
          homeFeed.innerHTML = posts.slice(0, 3).map(function (p) { return renderV8BlogCard(p, false); }).join('');
        }
        if (insightsFeatSlider && posts.length >= 4) {
          const top4 = posts.slice(0, 4);
          insightsFeatSlider.innerHTML = top4.map(function (p, i) {
            return (
              '<div class="ms-feat-slide' + (i === 0 ? ' active' : '') + '">' +
                '<div class="ms-feat-left">' +
                  '<div>' +
                    '<span class="ms-en-label">' + p.badge + ' · ' + p.updated + '</span>' +
                    '<h2 style="font-size:1.48rem; margin:0 0 12px; line-height:1.36;">' + p.title + '</h2>' +
                    '<p style="font-size:0.93rem; color:#363F4A; margin:0; line-height:1.72;">' + (p.summary || '') + '</p>' +
                    '<div style="margin-top:16px;"><a href="' + p.url + '" target="_blank" rel="noopener" class="card-link">네이버 블로그 원문 읽기 ↗</a></div>' +
                  '</div>' +
                  '<div class="ms-slider-nav">' +
                    '<button type="button" class="ms-slider-btn" data-feat-prev aria-label="이전 글">‹</button>' +
                    '<span class="ms-slider-count" data-feat-count>' + (i + 1) + ' / ' + top4.length + '</span>' +
                    '<button type="button" class="ms-slider-btn" data-feat-next aria-label="다음 글">›</button>' +
                  '</div>' +
                '</div>' +
                '<div class="ms-feat-doc-panel"><img src="' + p.image + '" alt="' + p.title + '" loading="lazy" width="580" height="340"></div>' +
              '</div>'
            );
          }).join('');
        }
        if (insightsTrack) {
          insightsTrack.innerHTML = posts.map(function (p) { return renderV8BlogCard(p, true); }).join('');
          if (typeof refreshInsightsAfterSync === 'function') {
            refreshInsightsAfterSync();
          }
        }
      })
      .catch(function () {});
  }

  // 6-A. 서브페이지 추천 슬라이더 ([data-feat-slider], 동적 갱신 대응)
  document.querySelectorAll('[data-feat-slider]').forEach(function (slider) {
    let idx = 0;
    function showSlide(nextIdx) {
      const slides = Array.from(slider.querySelectorAll('.ms-feat-slide'));
      if (!slides.length) return;
      idx = (nextIdx + slides.length) % slides.length;
      slides.forEach(function (s, i) {
        s.classList.toggle('active', i === idx);
        if (i === idx) {
          s.querySelectorAll('.impact-card').forEach(function (c) { c.classList.add('bars-animated'); });
        }
      });
      slider.querySelectorAll('[data-feat-count]').forEach(function (c) {
        c.textContent = (idx + 1) + ' / ' + slides.length;
      });
    }
    slider.addEventListener('click', function (e) {
      if (e.target.closest('[data-feat-prev]')) showSlide(idx - 1);
      if (e.target.closest('[data-feat-next]')) showSlide(idx + 1);
    });
    showSlide(0);
  });

  // 6-B. 해시 연동 인플레이스 페이지 뷰 탭 ([data-view-root], 세로 스크롤 벽 제거)
  document.querySelectorAll('[data-view-root]').forEach(function (root) {
    const tabs = Array.from(root.querySelectorAll('[data-view-tab]'));
    const panes = Array.from(root.querySelectorAll('[data-view-pane]'));
    if (!tabs.length || !panes.length) return;

    function activateView(key, scrollIntoViewFlag) {
      const valid = panes.some(function (p) { return p.getAttribute('data-view-pane') === key; });
      const targetKey = valid ? key : tabs[0].getAttribute('data-view-tab');
      tabs.forEach(function (t) {
        const on = t.getAttribute('data-view-tab') === targetKey;
        t.classList.toggle('active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      panes.forEach(function (p) {
        const on = p.getAttribute('data-view-pane') === targetKey;
        p.classList.toggle('active', on);
        if (on) {
          p.querySelectorAll('.reveal').forEach(function (r) { r.classList.add('in-view'); });
          p.querySelectorAll('.impact-card, .compare-strip-card').forEach(function (c) { c.classList.add('bars-animated'); });
        }
      });
      const blogTopSliderSec = document.getElementById('insightsFeaturedSection');
      if (blogTopSliderSec) {
        blogTopSliderSec.style.display = targetKey === 'columns' ? '' : 'none';
      }
      if (scrollIntoViewFlag) {
        const navBar = root.querySelector('.ms-view-nav') || root;
        const y = navBar.getBoundingClientRect().top + (window.scrollY || 0) - 82;
        if ((window.scrollY || 0) > y + 40) {
          window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
        }
      }
    }

    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        const key = t.getAttribute('data-view-tab');
        if (history.replaceState) history.replaceState(null, '', '#' + key);
        activateView(key, true);
      });
    });

    root.querySelectorAll('[data-jump-view]').forEach(function (jmp) {
      jmp.addEventListener('click', function (e) {
        e.preventDefault();
        const key = jmp.getAttribute('data-jump-view');
        if (history.replaceState) history.replaceState(null, '', '#' + key);
        activateView(key, true);
      });
    });

    function syncFromHash() {
      const h = (window.location.hash || '').replace(/^#/, '');
      if (h) activateView(h, false);
    }
    window.addEventListener('hashchange', syncFromHash);
    syncFromHash();
  });

  // 6-C. 마일스톤 스타일 카드 페이지네이션 ([data-paginated-grid], 한 화면 6개 제한)
  function setupPagination(gridId, pagerId, perPage) {
    const grid = document.getElementById(gridId);
    const pager = document.getElementById(pagerId);
    if (!grid || !pager) return null;
    let currentPage = 1;

    function renderPage(page) {
      const allCards = Array.from(grid.children);
      const matched = allCards.filter(function (c) { return c.getAttribute('data-filtered-out') !== '1'; });
      const totalPages = Math.max(1, Math.ceil(matched.length / perPage));
      currentPage = Math.min(totalPages, Math.max(1, page || 1));
      const start = (currentPage - 1) * perPage;
      const end = start + perPage;

      allCards.forEach(function (c) { c.style.display = 'none'; });
      matched.slice(start, end).forEach(function (c) { c.style.display = ''; });

      if (totalPages <= 1) {
        pager.innerHTML = '';
        return;
      }
      let html = '';
      for (let i = 1; i <= totalPages; i += 1) {
        html += '<button type="button" class="ms-page-btn' + (i === currentPage ? ' active' : '') + '" data-pg="' + i + '">' + i + '</button>';
      }
      pager.innerHTML = html;
    }

    pager.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-pg]');
      if (!btn) return;
      renderPage(parseInt(btn.getAttribute('data-pg'), 10) || 1);
      const y = grid.getBoundingClientRect().top + (window.scrollY || 0) - 140;
      if ((window.scrollY || 0) > y) window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    });

    renderPage(1);
    return { renderPage: renderPage };
  }

  const casePager = setupPagination('trIndustryTrack', 'trPagination', 6);
  const insightPager = setupPagination('insightsCardTrack', 'insightsPagination', 6);

  // 6-D. 상담신청 페이지 가로 칩 선택기 ([data-contact-chip])
  document.querySelectorAll('[data-contact-chip]').forEach(function (chip) {
    chip.addEventListener('click', function () {
      const grp = chip.getAttribute('data-chip-group') || 'enterprise';
      const area = chip.getAttribute('data-contact-chip') || '';
      document.querySelectorAll('[data-contact-chip]').forEach(function (c) {
        c.classList.toggle('active', c === chip);
      });
      if (typeof renderGroup === 'function') {
        renderGroup(grp, area);
      }
    });
  });

  // 6-B. 가로 탭 데크 (.ms-tab-btn), 가로 스냅 캐러셀 (‹ › 및 전체 보기 토글), 스티키 섹션 스크롤스파이
  document.querySelectorAll('[data-ms-tabs]').forEach(function (deck) {
    const btns = deck.querySelectorAll('[data-ms-tab]');
    const panes = deck.querySelectorAll('[data-ms-pane]');
    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const key = btn.getAttribute('data-ms-tab');
        btns.forEach(function (b) {
          const on = b === btn;
          b.classList.toggle('active', on);
          b.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        panes.forEach(function (p) {
          p.classList.toggle('active', p.getAttribute('data-ms-pane') === key);
        });
      });
    });
  });

  document.querySelectorAll('[data-h-prev], [data-h-next]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const targetId = btn.getAttribute('data-h-prev') || btn.getAttribute('data-h-next');
      const track = document.getElementById(targetId);
      if (!track) return;
      if (track.classList.contains('is-grid')) {
        track.classList.remove('is-grid');
        const tog = document.querySelector('[data-h-toggle="' + targetId + '"]');
        if (tog) {
          tog.classList.remove('expanded');
          tog.textContent = '전체 펼치기';
        }
      }
      const firstCard = Array.from(track.children).find(function (c) { return c.style.display !== 'none'; });
      const step = firstCard ? firstCard.getBoundingClientRect().width + 22 : Math.round(track.clientWidth * 0.8);
      const dir = btn.hasAttribute('data-h-prev') ? -1 : 1;
      track.scrollBy({ left: dir * step, behavior: 'smooth' });
    });
  });

  document.querySelectorAll('[data-h-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const targetId = btn.getAttribute('data-h-toggle');
      const track = document.getElementById(targetId);
      if (!track) return;
      const expanded = track.classList.toggle('is-grid');
      btn.classList.toggle('expanded', expanded);
      btn.textContent = expanded ? '가로 슬라이드' : '전체 펼치기';
    });
  });

  const subnavLinks = document.querySelectorAll('.sec-subnav-link[href^="#"]');
  if (subnavLinks.length) {
    const sections = Array.from(subnavLinks).map(function (lnk) {
      return document.querySelector(lnk.getAttribute('href'));
    }).filter(Boolean);

    function syncSubnav() {
      const y = (window.scrollY || document.documentElement.scrollTop) + 170;
      let activeId = sections[0] ? sections[0].id : '';
      sections.forEach(function (sec) {
        if (sec.offsetTop <= y) activeId = sec.id;
      });
      subnavLinks.forEach(function (lnk) {
        lnk.classList.toggle('active', lnk.getAttribute('href') === '#' + activeId);
      });
    }
    window.addEventListener('scroll', syncSubnav, { passive: true });
    syncSubnav();
  }

  // 7. 수행 사례 업종 필터 + 페이지네이션 + 상세 모달
  const filterBtns = document.querySelectorAll('[data-filter-btn]');
  const caseCards = document.querySelectorAll('[data-case-cat]');
  const countLabel = document.getElementById('caseCountLabel');

  if (filterBtns.length && caseCards.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const target = btn.getAttribute('data-filter-btn');
        filterBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        let visible = 0;
        caseCards.forEach(function (card) {
          const cats = (card.getAttribute('data-case-cat') || '').split(',');
          const show = target === 'all' || cats.indexOf(target) !== -1;
          card.setAttribute('data-filtered-out', show ? '0' : '1');
          if (show) visible += 1;
        });
        if (countLabel) countLabel.textContent = '조회된 수행 사례: ' + visible + '건';
        if (casePager) {
          casePager.renderPage(1);
        } else {
          caseCards.forEach(function (card) {
            card.style.display = card.getAttribute('data-filtered-out') === '1' ? 'none' : '';
          });
        }
      });
    });
  }

  const caseModal = document.getElementById('caseDetailModal');
  const closeCaseModal = document.getElementById('closeCaseModal');
  document.querySelectorAll('[data-open-case]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (!caseModal) return;
      document.getElementById('cmMeta').textContent = btn.getAttribute('data-meta') || '';
      document.getElementById('cmTitle').textContent = btn.getAttribute('data-title') || '';
      document.getElementById('cmBg').textContent = btn.getAttribute('data-bg') || '';
      document.getElementById('cmGen').textContent = btn.getAttribute('data-gen') || '';
      document.getElementById('cmFocus').textContent = btn.getAttribute('data-focus') || '';
      document.getElementById('cmResult').textContent = btn.getAttribute('data-result') || '';
      caseModal.classList.add('open');
    });
  });
  if (caseModal) {
    if (closeCaseModal) closeCaseModal.addEventListener('click', function () { caseModal.classList.remove('open'); });
    caseModal.addEventListener('click', function (e) { if (e.target === caseModal) caseModal.classList.remove('open'); });
  }

  // 8. 칼럼 검색 · 필터 · 아코디언 (동적 RSS 동기화 반영)
  const insightTabs = document.querySelectorAll('[data-insight-tab]');
  const insightSearch = document.getElementById('insightSearch');
  const insightCount = document.getElementById('insightCount');
  let activeInsightCat = 'all';

  function filterInsights() {
    const liveCards = document.querySelectorAll('#insightsCardTrack [data-insight-cat]');
    if (!liveCards.length) return;
    const q = (insightSearch ? insightSearch.value : '').trim().toLowerCase();
    let visible = 0;
    liveCards.forEach(function (card) {
      const cat = card.getAttribute('data-insight-cat') || '';
      const text = (card.textContent || '').toLowerCase();
      const show = (activeInsightCat === 'all' || cat.indexOf(activeInsightCat) !== -1) && (!q || text.indexOf(q) !== -1);
      card.setAttribute('data-filtered-out', show ? '0' : '1');
      if (show) visible += 1;
    });
    if (insightCount) insightCount.textContent = '조회된 실무 칼럼: ' + visible + '편';
    if (insightPager) {
      insightPager.renderPage(1);
    } else {
      liveCards.forEach(function (card) {
        card.style.display = card.getAttribute('data-filtered-out') === '1' ? 'none' : '';
      });
    }
  }

  function refreshInsightsAfterSync() {
    filterInsights();
  }
  if (insightTabs.length) {
    insightTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        activeInsightCat = tab.getAttribute('data-insight-tab');
        insightTabs.forEach(function (t) { t.classList.remove('active'); });
        tab.classList.add('active');
        filterInsights();
      });
    });
  }
  if (insightSearch) insightSearch.addEventListener('input', filterInsights);

  document.querySelectorAll('[data-accordion-trigger]').forEach(function (trig) {
    trig.addEventListener('click', function () {
      const item = trig.closest('.accordion-item');
      if (!item) return;
      const opened = item.classList.toggle('open');
      const icon = trig.querySelector('.accordion-icon');
      if (icon) icon.textContent = opened ? '−' : '+';
    });
  });

  // v25: Milestone Service Detail FAQ (.ms25-faq-btn) & Blog Flat List Expand (.ms25-flat-btn) & Sub-filters
  document.querySelectorAll('.ms25-faq-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const item = btn.closest('.ms25-faq-item');
      if (!item) return;
      const open = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  document.querySelectorAll('.ms25-flat-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const row = btn.closest('.ms25-flat-row');
      if (!row) return;
      row.classList.toggle('open');
    });
  });

  document.querySelectorAll('[data-flat-filter-group]').forEach(function (bar) {
    const targetListId = bar.getAttribute('data-flat-filter-group');
    const listEl = document.getElementById(targetListId);
    if (!listEl) return;
    const btns = bar.querySelectorAll('[data-flat-cat]');
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        const cat = b.getAttribute('data-flat-cat');
        btns.forEach(function (x) { x.classList.toggle('active', x === b); });
        listEl.querySelectorAll('[data-row-cat]').forEach(function (row) {
          const rcat = row.getAttribute('data-row-cat') || '';
          row.style.display = (cat === 'all' || rcat.indexOf(cat) !== -1) ? '' : 'none';
        });
      });
    });
  });

  if (insightSearch) {
    insightSearch.addEventListener('input', function () {
      const q = (insightSearch.value || '').trim().toLowerCase();
      document.querySelectorAll('#casesFlatList .ms25-flat-row, #qnaFlatList .ms25-flat-row, #insideGrid .ms25-bcard').forEach(function (el) {
        const txt = (el.textContent || '').toLowerCase();
        el.style.display = (!q || txt.indexOf(q) !== -1) ? '' : 'none';
      });
    });
  }

  // 9. 상담 문의 유형 전환 및 1클릭 자동 서버 접수 (AJAX + 웹메일 백업)
  const groupData = {
    enterprise: {
      title: '기업, 병원·의료재단, 대학, 교구·재단 자문',
      docHint: '참고 서류(선택 1부): 최근 1개년 재산세·종부세 과세내역서 1부, 법인세 세무조정계산서 핵심 서식, 또는 간단한 현안 메모',
      checks: [
        '공장, 병원·의료재단, 학교, 교구·사옥 등 보유 부동산의 연간 재산세와 종부세가 3,000만 원 이상이거나 최근 5년 내 신축·증축 이력이 있다.',
        '7월 건물분 재산세는 감면받는데 9월 토지분은 일반과세로 나오거나, 2027년 6월 법인 부속토지 5% 기준 상향 영향을 확인한 적이 없다.',
        '2027년 정보보호공시 의무 대상에 해당하거나, 기말 외부감사에서 전산 일반통제(ITGC) 보완을 안내받은 적이 있다.',
        '2027년 K-IFRS 18 영업손익 개편에 따른 ERP 계정 정비나, 플랫폼·유통 할인 거래 부가세 시효(2027년 1월 25일)를 점검해야 한다.',
        '고용·투자·R&D 세액공제 외에 합병, 분할, 가업승계, 지분매각의 세후 현금을 비교해 보고 싶다.'
      ],
      areas: [
        '보유세·취득세 5개년 점검 및 2027년 개편 대비',
        '법인세 세액공제 및 특수 쟁점 5개년 점검',
        '부가세(할인·쿠폰 시효) 및 관세 사후적용 검토',
        'IT전산감사 및 2027 정보보호공시(KISA) 대응',
        'K-IFRS 18, XBRL, 원가 개선 자문',
        'M&A, 가업승계, 기업구조개편 자문',
        '연간 보유세 상시 관리 및 기업 실무 특강'
      ]
    },
    growth: {
      title: '개인사업자 법인전환 · 병의원 · 성장기업 자문',
      docHint: '참고 서류(선택 1부): 최근 1개년 종합소득세 또는 법인세 신고서, 투자계약·스톡옵션 현황 요약',
      checks: [
        '연매출 5억~50억 원 일반 개인사업자로서 법인전환(일반양수도·세감면 포괄양수도·현물출자) 방식별 현금 부담과 실익을 비교하고 싶다.',
        '병·의원 개원의로서 공동개원, 경영지원회사(MSO), 의료법인 구조 개편 및 고용·사회보험료 세액공제(2021~2025 확정분 + 2026 결산)를 점검하고 싶다.',
        '투자 유치 과정에서 RCPS·SAFE 부채 분류에 따른 자본잠식이나 스톡옵션 행사 세무 이슈가 생겼다.',
        'TIPS·국고보조금 정산, 임의감사, K-IFRS 전환(PA) 또는 투자자 재무실사(FDD)를 앞두고 있다.'
      ],
      areas: [
        '일반 개인사업자 법인전환(3방식 현금비교) 및 5개년 경정',
        '병·의원 MSO·공동개원 세무 및 고용·사보 세액공제 점검',
        '스타트업 스톡옵션, RCPS, 자본잠식 해소',
        '임의감사, K-IFRS 전환(PA), 투자 재무실사(FDD)',
        '성장기업 정보보호공시 및 전산통제(ITGC)'
      ]
    },
    partner: {
      title: '세무사 및 금융기관 협업 문의',
      docHint: '안내: 검토를 원하시는 고객사 법인명 목록(또는 고객 동의 과세내역서 1부)만 전달해 주시면 기존 기장과 본업 영역을 침범하지 않고 1차 검토를 도와드립니다.',
      checks: [
        '관리 중인 고객사 가운데 공장, 병원, 사옥을 보유한 법인(연 보유세 3,000만 원 이상)이나 최근 5년 내 신축·증축 법인이 있다.',
        '고용·R&D 경정을 이미 마친 외감법인 고객에게 보유세나 특수 법인세 점검을 추가로 안내하고 싶다.',
        '영업이익 10억 원 이상 법인의 60~70대 대표님이 상속세 부담이나 매각·승계 방향을 고민 중이다.',
        '기존 기장, 정기 세무조정, 금융·보험 업무를 지키면서 함께 일할 회계·세무 협업 창구를 찾고 있다.'
      ],
      areas: [
        '세무법인·개인 세무사 공동 수행 협업',
        '법인영업 GA 협업 문의',
        '은행 RM·증권사 PB 협업 문의',
        '고객사 5~10곳 1차 예비 선별 검토 요청'
      ]
    }
  };

  const trackTabs = document.querySelectorAll('[data-track-tab]');
  const checkContainer = document.getElementById('diagCheckContainer');
  const diagScoreTitle = document.getElementById('diagScoreTitle');
  const diagScoreBody = document.getElementById('diagScoreBody');
  const docHintEl = document.getElementById('docHintText');
  const areaSelect = document.getElementById('inquiryArea');
  const trackInput = document.getElementById('selectedTrack');
  const memoField = document.getElementById('inquiryMemo');
  const memoCounter = document.getElementById('memoCounter');
  let currentGroup = 'enterprise';

  function updateScore() {
    if (!checkContainer || !diagScoreTitle || !diagScoreBody) return;
    const checked = checkContainer.querySelectorAll('input[type="checkbox"]:checked').length;
    if (checked === 0) {
      diagScoreTitle.textContent = '해당하는 항목을 체크하시면 필요한 참고 서류와 검토 방향을 안내해 드립니다.';
      diagScoreBody.textContent = '서류를 미리 다 모으실 필요는 없습니다. 아래 신청서에 간단한 현안만 남겨주셔도 3영업일 안에 담당 회계사가 직접 답변드립니다.';
    } else if (checked === 1) {
      diagScoreTitle.textContent = checked + '개 항목 해당 · 핵심 서류 1부 사전검토를 권해 드립니다.';
      diagScoreBody.textContent = '관련 서류 1부나 간단한 현안 메모만 보내주시면 실제 절세 실익과 주의해야 할 추징 위험부터 정리해 회신드립니다.';
    } else {
      diagScoreTitle.textContent = checked + '개 항목 해당 · 담당 회계사 2인의 종합 사전검토가 유리합니다.';
      diagScoreBody.textContent = '세목과 전산 원장이 서로 맞물려 있어 재산세와 종부세 연동, 농특세와 최저한세 영향까지 함께 확인하는 편이 안전합니다.';
    }
  }

  function renderGroup(key, presetArea) {
    currentGroup = key;
    const cfg = groupData[key];
    if (!cfg || !checkContainer) return;
    trackTabs.forEach(function (t) { t.classList.toggle('active', t.getAttribute('data-track-tab') === key); });
    if (trackInput) trackInput.value = cfg.title;
    if (docHintEl) docHintEl.textContent = cfg.docHint;
    checkContainer.innerHTML = '';
    cfg.checks.forEach(function (text, idx) {
      const lbl = document.createElement('label');
      lbl.className = 'check-item';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.name = 'diag_check_' + idx;
      cb.value = text;
      cb.addEventListener('change', updateScore);
      const sp = document.createElement('span');
      sp.textContent = text;
      lbl.appendChild(cb);
      lbl.appendChild(sp);
      checkContainer.appendChild(lbl);
    });
    if (areaSelect) {
      areaSelect.innerHTML = '';
      cfg.areas.forEach(function (a) {
        const opt = document.createElement('option');
        opt.value = a;
        opt.textContent = a;
        if (presetArea && a === presetArea) opt.selected = true;
        areaSelect.appendChild(opt);
      });
    }
    updateScore();
  }

  let detectedUtmTrace = '';
  if (trackTabs.length) {
    trackTabs.forEach(function (tab) {
      tab.addEventListener('click', function () { renderGroup(tab.getAttribute('data-track-tab')); });
    });
    const params = new URLSearchParams(window.location.search);
    const preset = params.get('type') || params.get('track');
    const presetArea = params.get('area') || '';
    const presetMemo = params.get('memo') || '';
    const rawSrc = (params.get('utm_source') || params.get('src') || '').toLowerCase();
    const rawCamp = params.get('utm_campaign') || params.get('ep') || params.get('topic') || '';
    renderGroup(groupData[preset] ? preset : 'enterprise', presetArea);
    if (presetMemo && memoField) {
      memoField.value = presetMemo;
      if (memoCounter) memoCounter.textContent = memoField.value.length + ' / 500';
    }

    const leadSourceEl = document.getElementById('leadSource');
    const leadDetailEl = document.getElementById('leadSourceDetail');
    const srcMap = {
      youtube: '유튜브 팟캐스트·쇼츠',
      shorts: '유튜브 팟캐스트·쇼츠',
      podcast: '유튜브 팟캐스트·쇼츠',
      blog: '네이버 블로그',
      naver: '네이버 블로그',
      linkedin: '링크드인·스레드',
      threads: '링크드인·스레드',
      email: '안내 이메일',
      mail: '안내 이메일',
      press: '특강·세미나·뉴스레터',
      newsletter: '특강·세미나·뉴스레터',
      seminar: '특강·세미나·뉴스레터',
      partner: '지인·협업 파트너 추천',
      google: '구글·AI 검색'
    };
    if (leadSourceEl && rawSrc) {
      Object.keys(srcMap).some(function (k) {
        if (rawSrc.indexOf(k) !== -1) {
          leadSourceEl.value = srcMap[k];
          return true;
        }
        return false;
      });
    }
    if (rawSrc || rawCamp) {
      detectedUtmTrace = [rawSrc, rawCamp].filter(Boolean).join(' / ');
      if (leadDetailEl && rawCamp && !leadDetailEl.value) {
        leadDetailEl.value = rawCamp;
      }
    }
  }

  if (memoField && memoCounter) {
    memoField.addEventListener('input', function () { memoCounter.textContent = memoField.value.length + ' / 500'; });
  }

  const diagForm = document.getElementById('diagnoseForm');
  const submitBtn = document.getElementById('diagSubmitBtn');
  const feedbackBox = document.getElementById('submitFeedback');
  const feedbackTitle = document.getElementById('submitFeedbackTitle');
  const feedbackText = document.getElementById('submitFeedbackText');
  const mailtoBtn = document.getElementById('mailtoFallbackBtn');
  const gmailWebBtn = document.getElementById('gmailWebBtn');
  const copySummaryBtn = document.getElementById('copySummaryBtn');
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  let latestSummaryText = '';

  if (diagForm && feedbackBox && feedbackText) {
    diagForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const hp = diagForm.querySelector('input[name="company_website"]');
      if (hp && hp.value) return;

      const checkedTexts = Array.from(document.querySelectorAll('#diagCheckContainer input:checked')).map(function (c) { return '- ' + c.value; });
      const payload = {
        _subject: '[TWOLENS 사전검토 신청] ' + ((document.getElementById('orgName') || {}).value || '') + ' / ' + ((areaSelect || {}).value || ''),
        _template: 'table',
        문의유형: (trackInput ? trackInput.value : currentGroup),
        성함직책: (document.getElementById('contactName') || {}).value || '',
        소속기관: (document.getElementById('orgName') || {}).value || '',
        회신이메일: (document.getElementById('contactEmail') || {}).value || '',
        연락처: (document.getElementById('contactPhone') || {}).value || '',
        상담분야: (areaSelect || {}).value || '',
        알게된경로: (document.getElementById('leadSource') || {}).value || '',
        유입상세: ((document.getElementById('leadSourceDetail') || {}).value || '') || detectedUtmTrace || '(미입력)',
        서류전달: (document.getElementById('docReady') || {}).value || '',
        체크항목: checkedTexts.join(' | ') || '미선택',
        문의내용: (memoField || {}).value || '(없음)'
      };

      const lines = [
        '[TWOLENS 1차 사전검토 신청]',
        '문의 유형: ' + payload.문의유형,
        '성함 및 직책: ' + payload.성함직책,
        '소속 기관명: ' + payload.소속기관,
        '회신 이메일: ' + payload.회신이메일,
        '연락처: ' + payload.연락처,
        '상담 분야: ' + payload.상담분야,
        '알게 된 경로: ' + payload.알게된경로,
        '유입 상세(글·영상·UTM): ' + payload.유입상세,
        '서류 전달 방식: ' + payload.서류전달,
        '체크 항목(' + checkedTexts.length + '건):',
        checkedTexts.join('\n') || '- 미선택',
        '',
        '문의 내용:',
        payload.문의내용
      ];
      latestSummaryText = lines.join('\n');

      const subject = encodeURIComponent(payload._subject);
      const bodyEnc = encodeURIComponent(latestSummaryText);
      if (mailtoBtn) mailtoBtn.setAttribute('href', 'mailto:' + CONTACT_EMAIL + '?subject=' + subject + '&body=' + bodyEnc);
      if (gmailWebBtn) gmailWebBtn.setAttribute('href', 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(CONTACT_EMAIL) + '&su=' + subject + '&body=' + bodyEnc);

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(latestSummaryText).catch(function () {});
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = '접수 전송 중...';
      }

      const customWebhook = diagForm.getAttribute('data-webhook');
      const targetEndpoint = (customWebhook && customWebhook.indexOf('https://') === 0) ? customWebhook : AJAX_SUBMIT_ENDPOINT;

      fetch(targetEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = '접수 완료';
          }
          if (res && (res.success === 'true' || res.success === true)) {
            if (feedbackTitle) feedbackTitle.textContent = '담당 회계사 앞으로 상담 접수가 완료되었습니다';
            feedbackText.textContent = payload.소속기관 + ' (' + payload.성함직책 + ') 신청 내역이 전용 메일(lh20261001@gmail.com)로 자동 전송되었습니다. 과세내역서 등 참고 서류 1부를 바로 첨부해 보내시려면 아래 메일 버튼을 이용해 주십시오.';
          } else {
            if (feedbackTitle) feedbackTitle.textContent = '상담 신청 내용이 정리·자동 복사되었습니다';
            feedbackText.textContent = payload.소속기관 + ' (' + payload.성함직책 + ') 상담 신청 내용이 클립보드에 자동 복사되었습니다. 아래 버튼 중 편하신 방식으로 발송해 주시면 3영업일 안에 담당 회계사가 직접 회신드립니다.';
          }
          feedbackBox.classList.add('visible');
          feedbackBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        })
        .catch(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = '상담 신청하기 →';
          }
          if (feedbackTitle) feedbackTitle.textContent = '상담 신청 내용이 정리·자동 복사되었습니다';
          feedbackText.textContent = payload.소속기관 + ' (' + payload.성함직책 + ') 상담 신청 내용이 클립보드에 자동 복사되었습니다. 아래 버튼(기본 메일 앱, Gmail 웹, 사내 웹메일 붙여넣기)으로 보내주시면 3영업일 안에 담당 회계사가 직접 회신드립니다.';
          feedbackBox.classList.add('visible');
          feedbackBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
    });
  }

  if (copySummaryBtn) {
    copySummaryBtn.addEventListener('click', function () {
      if (!latestSummaryText || !navigator.clipboard) return;
      navigator.clipboard.writeText(latestSummaryText).then(function () {
        copySummaryBtn.textContent = '상담 내용 복사 완료';
        setTimeout(function () { copySummaryBtn.textContent = '상담 내용 복사 (사내 웹메일용)'; }, 2400);
      });
    });
  }

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', function () {
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(CONTACT_EMAIL).then(function () {
        copyEmailBtn.textContent = '이메일 주소 복사 완료';
        setTimeout(function () { copyEmailBtn.textContent = '수신 주소 복사 (lh20261001@gmail.com)'; }, 2400);
      });
    });
  }

  // 10. 인쇄 버튼 (executive-brief.html)
  const printBriefBtn = document.getElementById('printBriefBtn');
  if (printBriefBtn) {
    printBriefBtn.addEventListener('click', function () { window.print(); });
  }

  // 11. 뉴스레터 및 개인정보 모달
  function bindModal(openSelector, modalId, closeId) {
    const modal = document.getElementById(modalId);
    const closeBtn = document.getElementById(closeId);
    if (!modal) return;
    document.querySelectorAll(openSelector).forEach(function (b) {
      b.addEventListener('click', function (e) { e.preventDefault(); modal.classList.add('open'); });
    });
    if (closeBtn) closeBtn.addEventListener('click', function () { modal.classList.remove('open'); });
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.classList.remove('open'); });
  }
  bindModal('[data-open-newsletter]', 'newsletterModal', 'closeNewsletterModal');
  bindModal('[data-open-privacy]', 'privacyModal', 'closePrivacyModal');

  const newsForm = document.getElementById('newsletterForm');
  const newsMsg = document.getElementById('newsletterMsg');
  if (newsForm && newsMsg) {
    newsForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const nlPayload = {
        _subject: '[TWOLENS 레터 구독 신청] ' + ((document.getElementById('nlOrg') || {}).value || ''),
        성함직책: (document.getElementById('nlName') || {}).value || '',
        소속기관: (document.getElementById('nlOrg') || {}).value || '',
        구독이메일: (document.getElementById('nlEmail') || {}).value || ''
      };
      fetch(AJAX_SUBMIT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(nlPayload)
      }).catch(function () {});
      newsMsg.textContent = '구독 신청이 접수되었습니다. 격주 화요일 오전에 핵심 실무 해설과 주요 세법 일정을 보내드립니다.';
      newsMsg.style.display = 'block';
    });
  }

  // 12. v22 초경량 마이크로 모션 (KPI 숫자 카운트업 + 1부 진단 흐름도 SVG 트리거)
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const kpiGroup = document.querySelector('[data-tl-kpi-group]');
  if (kpiGroup && !reduceMotion) {
    const kpiTargets = kpiGroup.querySelectorAll('[data-count-to]');
    function runKpiCount() {
      const duration = 850;
      const startTime = performance.now();
      function step(now) {
        const t = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        kpiTargets.forEach(function (el) {
          const target = parseInt(el.getAttribute('data-count-to'), 10);
          if (isNaN(target)) return;
          const current = target <= 1 ? (t >= 0.45 ? 1 : 0) : Math.round(target * eased);
          el.textContent = String(current);
        });
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    if ('IntersectionObserver' in window) {
      const kpiIo = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            runKpiCount();
            kpiIo.unobserve(entry.target);
          }
        });
      }, { threshold: 0.25 });
      kpiIo.observe(kpiGroup);
    } else {
      runKpiCount();
    }
  }

  const flowWraps = document.querySelectorAll('[data-tl-flow]');
  if (flowWraps.length) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      flowWraps.forEach(function (el) { el.classList.add('tl-flow-active'); });
    } else {
      const flowIo = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('tl-flow-active');
            flowIo.unobserve(entry.target);
          }
        });
      }, { threshold: 0.2 });
      flowWraps.forEach(function (el) { flowIo.observe(el); });
    }
  }
})();
