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

  // 5-A. 재산세 · 종부세 분리 진단기 + 건설·시행사 전용 시나리오 (2022~2026년 5개년 · 기공제 재산세 상계 반영)
  const propSimRoot = document.getElementById('propSimPanel');
  if (propSimRoot) {
    const propState = { asset: 'hosp', propTax: 'p_mid', creTax: 'c_low', issue: 'split' };
    const assetCfg = {
      hosp: {
        name: '병원·의료재단',
        propLowM: 0.90, propHighM: 2.05,
        creLowM: 0.95, creHighM: 2.35,
        riskBase: 62,
        focus: '7월 건물 감면과 9월 부속토지 일반과세 단절을 복원하고, 구청 결정일로부터 3개월 내 종부세 후발적 경정(국세기본법 제45조의2 제2항)까지 연결합니다.'
      },
      factory: {
        name: '공장·산업단지',
        propLowM: 0.80, propHighM: 1.85,
        creLowM: 1.05, creHighM: 2.50,
        riskBase: 46,
        focus: '공장 입지 기준면적 내 0.2% 분리과세 누락과 산단 감면조례를 복원합니다. 분리과세 전환 필지는 종부세 과세대상에서 제외됩니다.'
      },
      const: {
        name: '건설·시행사',
        propLowM: 0.65, propHighM: 1.60,
        creLowM: 1.25, creHighM: 2.85,
        riskBase: 58,
        focus: '공사대금 대물변제·미분양 주택 종부세 합산배제(시행령 제4조), 착공·철거 부지 별도합산 복원(지방세법 시행령 제103조), 신탁사 명의 대납분 및 PF 간접비 취득세 분리를 점검합니다.'
      },
      hq: {
        name: '사옥·복합시설',
        propLowM: 0.62, propHighM: 1.52,
        creLowM: 0.82, creHighM: 1.95,
        riskBase: 54,
        focus: '부설주차장·공용면적 안분과 별도합산 기납부 재산세 공제 산식(시행령 제4조의2·제5조의2)을 검산하고 2027년 부속토지 5% 상향 영향을 점검합니다.'
      },
      nonprofit: {
        name: '대학·종교·재단',
        propLowM: 1.00, propHighM: 2.25,
        creLowM: 1.05, creHighM: 2.45,
        riskBase: 60,
        focus: '고유목적 직접사용 토지 감면과 장기미집행 도시계획시설 감면을 관할 시·군·구 조례별로 분리해 청구합니다.'
      }
    };

    const propTaxScale = {
      p_xs: { label: '3천만 미만', annual: 0.20 },
      p_low: { label: '3천만~1억', annual: 0.65 },
      p_mid: { label: '1~3억', annual: 1.80 },
      p_high: { label: '5억 이상', annual: 4.80 }
    };

    const creTaxScale = {
      c_zero: { label: '종부세 0원', annual: 0 },
      c_low: { label: '3천만~1억', annual: 0.60 },
      c_mid: { label: '1~3억', annual: 1.80 },
      c_high: { label: '5억 이상', annual: 4.80 }
    };

    const generalIssueCfg = {
      split: {
        btnText: '7월 건물 감면 · 9월 토지 과세',
        propFactor: 1.18, creFactor: 1.20, pfBonusLow: 0, pfBonusHigh: 0, riskAdd: -4,
        bar3Text: '안전 필지 우선 청구 및 2027.06 부속토지 5% 대비',
        caution: '7월 건물분과 9월 토지분의 과세대장 감면 단절 가능성이 높습니다. 안전 필지부터 5개년 재산세 환급과 종부세 후발 경정을 순차 진행합니다.'
      },
      mixed: {
        btnText: '임대 · 가설물 · 기숙사 혼재',
        propFactor: 0.80, creFactor: 0.90, pfBonusLow: 0, pfBonusHigh: 0, riskAdd: 24,
        bar3Text: '주의 · 임대·가설물 필지 청구 전 분리 제외 필수',
        caution: '일괄 청구 시 구청 현장실사 추징 위험이 생깁니다. 외부 임대·가설물 혼재 필지는 청구 대상에서 먼저 빼고 안전 필지와 기숙사 합산배제분만 선별합니다.'
      },
      newbuild: {
        btnText: '최근 5년 신·증축 / 넓은 토지',
        propFactor: 1.05, creFactor: 1.08, pfBonusLow: 0, pfBonusHigh: 0, riskAdd: 10,
        bar3Text: '신·증축 설비 과표 점검 및 2027 부속토지 5% 대비',
        caution: '신·증축 취득세 과표 중 분리 가능 설비와 2027년 6월 법인 부속토지 5%(건축물 시가표준액 미달 시 종합합산 전환) 기준을 함께 점검합니다.'
      }
    };

    const constIssueCfg = {
      split: {
        btnText: '미분양 · 대물변제 주택 종부세 과세',
        propFactor: 0.55, creFactor: 1.45, pfBonusLow: 0, pfBonusHigh: 0, riskAdd: -2,
        bar3Text: '대물변제·미분양 합산배제 요건 및 사후관리 점검',
        caution: '시공사·하도급사가 공사대금 대물변제로 취득한 주택과 미분양 재고주택의 종부세 합산배제 누락(시행령 제4조 제1항 제5호)을 5개년 경정합니다.'
      },
      mixed: {
        btnText: '착공·철거 부지 / 신탁사 명의 과세',
        propFactor: 1.28, creFactor: 1.25, pfBonusLow: 0, pfBonusHigh: 0, riskAdd: 12,
        bar3Text: '착공부지 별도합산·신탁 정산서 및 2027 신축토지 점검',
        caution: '기존 건물 철거 후 착공 중인 부지의 종합합산 오부과를 별도합산으로 복원하고, 담보·관리신탁 수탁자 명의 대납분과 2027년 주택신축용 토지 합산배제를 함께 검토합니다.'
      },
      newbuild: {
        btnText: '개발·준공 PF 간접비 취득세 혼입',
        propFactor: 0.92, creFactor: 0.95, pfBonusLow: 0.55, pfBonusHigh: 1.45, riskAdd: 14,
        bar3Text: 'PF수수료·연체이자 등 비건축 간접비 과표 분리',
        caution: '준공 취득세 과세표준에 섞인 PF 대출수수료·미분양 금융비용 등 비건축 간접비를 직접공사비 원가원장과 분리해 경정 범위를 산출합니다.'
      }
    };

    function fmtEokRange(lowVal, highVal) {
      if (highVal <= 0.04) return '0원 (해당 없음)';
      const lo = Math.max(0.1, lowVal);
      const hi = Math.max(lo + 0.1, highVal);
      if (hi < 1.0) {
        const loMan = (Math.round(lo * 100) * 100).toLocaleString('ko-KR');
        const hiMan = (Math.round(hi * 100) * 100).toLocaleString('ko-KR');
        return '약 ' + loMan + '만 ~ ' + hiMan + '만 원';
      }
      return '약 ' + lo.toFixed(1) + '억 ~ ' + hi.toFixed(1) + '억 원';
    }

    function syncIssueButtons() {
      const cfgSet = propState.asset === 'const' ? constIssueCfg : generalIssueCfg;
      const btnSplit = document.getElementById('simIssueBtnSplit');
      const btnMixed = document.getElementById('simIssueBtnMixed');
      const btnNew = document.getElementById('simIssueBtnNew');
      const grpLbl = document.getElementById('simIssueGroupLabel');
      if (btnSplit) btnSplit.textContent = cfgSet.split.btnText;
      if (btnMixed) btnMixed.textContent = cfgSet.mixed.btnText;
      if (btnNew) btnNew.textContent = cfgSet.newbuild.btnText;
      if (grpLbl) {
        grpLbl.textContent = propState.asset === 'const'
          ? '4. 건설 · 시행사 주요 과세 시나리오'
          : '4. 현재 과세 현황 · 핵심 시나리오';
      }
    }

    function renderPropSim() {
      syncIssueButtons();
      const isConst = propState.asset === 'const';
      const a = assetCfg[propState.asset];
      const p = propTaxScale[propState.propTax];
      const c = creTaxScale[propState.creTax];
      const iSet = isConst ? constIssueCfg : generalIssueCfg;
      const i = iSet[propState.issue];

      let propLow = p.annual * a.propLowM * i.propFactor + i.pfBonusLow;
      let propHigh = p.annual * a.propHighM * i.propFactor + i.pfBonusHigh;

      let creLow = 0;
      let creHigh = 0;
      if (c.annual > 0) {
        // 재산세 감액 시 기공제 재산세액 차감(시행령 제4조의2·제5조의2)을 반영한 순증분 계수(0.84) 적용
        const netOffset = 0.84;
        creLow = c.annual * a.creLowM * i.creFactor * netOffset;
        creHigh = c.annual * a.creHighM * i.creFactor * netOffset;
      }

      const totLow = propLow + creLow;
      const totHigh = propHigh + creHigh;

      const wProp = Math.min(94, Math.max(20, Math.round(28 + propHigh * 11)));
      const wCre = c.annual === 0 ? 12 : Math.min(94, Math.max(24, Math.round(26 + creHigh * 12)));
      const wRisk = Math.min(92, Math.max(28, Math.round(a.riskBase + i.riskAdd)));

      const heroBig = document.getElementById('simPropHeroVal');
      const lbl1 = document.getElementById('simPropLbl1');
      const lbl2 = document.getElementById('simPropLbl2');
      const b1 = document.getElementById('simPropBarRefund');
      const b2 = document.getElementById('simPropBarRisk');
      const b3 = document.getElementById('simPropBarY27');
      const t1 = document.getElementById('simPropTxtRefund');
      const t2 = document.getElementById('simPropTxtRisk');
      const t3 = document.getElementById('simPropTxtY27');
      const badge = document.getElementById('simPropBadge');
      const note = document.getElementById('simPropNote');
      const docHint = document.getElementById('simPropDocHint');
      const cta = document.getElementById('simPropCta');

      const isPfCase = isConst && propState.issue === 'newbuild';
      if (lbl1) lbl1.textContent = isPfCase ? '재산·취득' : '재산세 5년';
      if (lbl2) lbl2.textContent = '종부세·농특';

      if (heroBig) heroBig.textContent = fmtEokRange(totLow, totHigh);
      if (b1) b1.style.width = wProp + '%';
      if (b2) {
        b2.style.width = wCre + '%';
        b2.classList.toggle('hi', c.annual > 0);
      }
      if (b3) b3.style.width = wRisk + '%';

      if (t1) {
        t1.textContent = (isPfCase ? '재산세 정정 + PF 간접비 취득세 분리 ' : '재산세·지방교육세·도시지역분 5개년 ') + fmtEokRange(propLow, propHigh);
      }
      if (t2) {
        if (c.annual === 0) {
          t2.textContent = isConst
            ? '현재 종부세 0원 · 2027 주택신축용 별도합산 토지 합산배제 점검'
            : '현재 종부세 0원 · 2027.06 부속토지 5% 상향 시 신규 진입 방어';
        } else if (isConst && propState.issue === 'split') {
          t2.textContent = '미분양·대물변제 합산배제 5개년 ' + fmtEokRange(creLow, creHigh) + ' (농특세 20% 포함)';
        } else {
          t2.textContent = '종부세·농특세 3개월 후발·합산배제 ' + fmtEokRange(creLow, creHigh) + ' (재산세 공제 상계 후)';
        }
      }
      if (t3) t3.textContent = i.bar3Text;
      if (badge) badge.textContent = a.name + ' · 재산세 ' + p.label + ' / ' + (c.annual === 0 ? '종부세 0원' : '종부세 ' + c.label);

      let docText = '참고 서류: 최근 1개년 재산세 과세내역서 1부';
      if (isPfCase) {
        docText = '참고 서류: 취득세 신고서(원가명세) 및 과세내역서 각 1부';
      } else if (isConst && propState.issue === 'mixed') {
        docText = '참고 서류: 토지 과세내역서(또는 신탁사 세금정산서) · 종부세 명세서 1부';
      } else if (c.annual > 0) {
        docText = '참고 서류: 재산세 과세내역서 · 종부세 과세물건명세서 각 1부';
      }
      if (docHint) docHint.textContent = docText;

      if (note) {
        const creLine = c.annual === 0
          ? '종부세 미납부 구간이므로 지방세(재산세·감면조례·분리과세) 환급과 2027년 종합합산 전환 방어에 집중합니다.'
          : '재산세 감액 시 기공제 재산세액 상계(시행령 제4조의2·제5조의2)를 차감한 순수 추가 종부세·농특세 환급분만 합산했습니다.';
        note.innerHTML = '<strong>업종 초점:</strong> ' + a.focus + '<br><strong>시나리오 판정:</strong> ' + i.caution + ' ' + creLine;
      }

      if (cta) {
        const rangeTxt = fmtEokRange(totLow, totHigh);
        const memoPreset = '[사전진단기 계산] ' + a.name + ' / 재산세 ' + p.label + ' / ' + (c.annual === 0 ? '종부세 0원' : '종부세 ' + c.label) + ' / ' + i.btnText + ' (5개년 합산 ' + rangeTxt + ')';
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

  // 5-C. v39 2027 정보보호공시 30초 판정기
  const kisaSimRoot = document.getElementById('kisaSimPanel');
  if (kisaSimRoot) {
    const kisaState = { org: 'listed', method: 'contract', flags: { cctv: true, prepaid: true, outsourcing: false } };
    const kisaOrgMap = {
      listed: { label: '코스피·코스닥 상장법인 · 의무공시 대상', extra: '소기업 한시 유예(2029년) 외 전체 상장법인 2027.6.30 최초 공시 의무' },
      hospital: { label: '상급종합병원 · 의무공시 대상', extra: 'EMR·OCS 내 일반 전산과 보안 기능 안분 기준 내부 결재 문서 필수' },
      univ: { label: '주요 사립대학 · 의무공시 대상', extra: '학사행정시스템 안분 및 산학협력단·부속기관 범위 분리 점검 필요' },
      other: { label: '외감법인 · 자율공시·조달 가점 검토', extra: '대기업 납품·금융권 제휴 및 내부회계(ITGC) 연계 시 공시 신뢰성 확보' }
    };

    function renderKisaSim() {
      const cfg = kisaOrgMap[kisaState.org] || kisaOrgMap.listed;
      const flagCnt = Object.keys(kisaState.flags).filter(function (k) { return kisaState.flags[k]; }).length;
      const isContract = kisaState.method === 'contract';
      const score = (isContract ? 2 : 0) + flagCnt;

      let heroTxt = '원장 정합성 양호 (최종 교차검증 권장)';
      let w1 = '38%', t1 = '결산 시산표 기준 집계 중 · 23개 세부 항목 최종 대조 권장';
      if (score >= 3) {
        heroTxt = '보완 위험 높음 (수정공시 주의)';
        w1 = '88%'; t1 = '계약서 합산·비보안 혼입으로 시산표·발생주의 괴리 위험 높음';
      } else if (score >= 1) {
        heroTxt = '보완 위험 주의 (사전 정정 필요)';
        w1 = '64%'; t1 = '일부 선급비용·외주 공수 증빙 보완 시 사후검증 통과 가능';
      }
      const w2 = kisaState.flags.outsourcing || isContract ? '78%' : '42%';
      const t2 = kisaState.flags.outsourcing ? '비상주 외주 월 160시간 실투입 확인서 확보 필수' : '급여원장 월할·겸직 인력 안분 기준 대조 권장';

      const heroEl = document.getElementById('simKisaHeroVal');
      const badgeEl = document.getElementById('simKisaBadge');
      const b1 = document.getElementById('simKisaBar1');
      const tx1 = document.getElementById('simKisaTxt1');
      const b2 = document.getElementById('simKisaBar2');
      const tx2 = document.getElementById('simKisaTxt2');
      const noteEl = document.getElementById('simKisaNote');
      const ctaEl = document.getElementById('simKisaCta');

      if (heroEl) heroEl.textContent = heroTxt;
      if (badgeEl) badgeEl.textContent = cfg.label;
      if (b1) b1.style.width = w1;
      if (tx1) tx1.textContent = t1;
      if (b2) b2.style.width = w2;
      if (tx2) tx2.textContent = t2;
      if (noteEl) noteEl.innerHTML = '<strong>판정 근거:</strong> ' + cfg.extra + ' KISA 사후검증 보완 요구의 90% 이상이 회계 시산표(부가세 제외·감가상각·선급비용)와 급여·외주 공수 불일치에서 발생합니다.';
      if (ctaEl) {
        const memo = '[2027 정보보호공시 판정기] ' + cfg.label + ' / 집계방식: ' + (isContract ? '계약서 합산' : '시산표 대조') + ' / 위험체크 ' + flagCnt + '건 (' + heroTxt + ')';
        ctaEl.setAttribute('href', 'diagnose.html?src=sim&ep=kisa-2027&type=enterprise&area=' + encodeURIComponent('IT전산감사 및 2027 정보보호공시(KISA) 대응') + '&memo=' + encodeURIComponent(memo));
      }
    }

    kisaSimRoot.querySelectorAll('[data-kisa-org]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        kisaState.org = btn.getAttribute('data-kisa-org');
        kisaSimRoot.querySelectorAll('[data-kisa-org]').forEach(function (b) { b.classList.toggle('active', b === btn); });
        renderKisaSim();
      });
    });
    kisaSimRoot.querySelectorAll('[data-kisa-method]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        kisaState.method = btn.getAttribute('data-kisa-method');
        kisaSimRoot.querySelectorAll('[data-kisa-method]').forEach(function (b) { b.classList.toggle('active', b === btn); });
        renderKisaSim();
      });
    });
    kisaSimRoot.querySelectorAll('[data-kisa-flag]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const k = btn.getAttribute('data-kisa-flag');
        kisaState.flags[k] = !kisaState.flags[k];
        btn.classList.toggle('active', kisaState.flags[k]);
        renderKisaSim();
      });
    });
    renderKisaSim();
  }

  // 5-D. v39 2027 K-IFRS 18 · XBRL 체크기
  const ifrsSimRoot = document.getElementById('ifrsSimPanel');
  if (ifrsSimRoot) {
    const ifrsState = { tier: 'kospi', flags: { fx: true, impair: true, equity: false, mpm: false } };
    const tierMap = {
      kospi: { label: '유가증권 상장법인 · 2026 비교표시·XBRL 필수', xbrl: '2026 하반기 ERP 계정 분리 및 XBRL 5범주 택소노미 사전 매핑 필수' },
      kosdaq: { label: '코스닥 상장법인 · 단계적 XBRL 주석 확대', xbrl: '전기 감사보고서 기준 주석 차원·부호 사전 태깅으로 3월 반려 예방' },
      private: { label: '대형 비상장 · IPO 준비 법인', xbrl: 'K-IFRS 전환(PA)과 K-IFRS 18 손익 표시를 한 번에 설계해 재작업 방지' }
    };

    function renderIfrsSim() {
      const cfg = tierMap[ifrsState.tier] || tierMap.kospi;
      const cnt = Object.keys(ifrsState.flags).filter(function (k) { return ifrsState.flags[k]; }).length;
      let heroTxt = '영업이익 변동 제한적 (계정 확인 권장)';
      let w1 = '42%';
      if (cnt >= 3) {
        heroTxt = '영업이익·약정 영향 큼 (즉시 ERP 매핑 필요)';
        w1 = '90%';
      } else if (cnt >= 2) {
        heroTxt = '영업이익 변동 폭 큼 (ERP 사전 매핑 필요)';
        w1 = '76%';
      } else if (cnt === 1) {
        heroTxt = '일부 항목 재분류 (비교연도 매핑 필요)';
        w1 = '58%';
      }
      const w3 = ifrsState.flags.mpm ? '86%' : '48%';
      const t3 = ifrsState.flags.mpm ? '대주단 차입약정(Covenant) 영업이익 정의 조정·MPM 감사 공시 필수' : 'IR 지표와 손익계산서 중간합계 일치 여부 사전 확인 권장';

      const heroEl = document.getElementById('simIfrsHeroVal');
      const badgeEl = document.getElementById('simIfrsBadge');
      const b1 = document.getElementById('simIfrsBar1');
      const tx2 = document.getElementById('simIfrsTxt2');
      const b3 = document.getElementById('simIfrsBar3');
      const tx3 = document.getElementById('simIfrsTxt3');
      const noteEl = document.getElementById('simIfrsNote');
      const ctaEl = document.getElementById('simIfrsCta');

      if (heroEl) heroEl.textContent = heroTxt;
      if (badgeEl) badgeEl.textContent = cfg.label;
      if (b1) b1.style.width = w1;
      if (tx2) tx2.textContent = cfg.xbrl;
      if (b3) b3.style.width = w3;
      if (tx3) tx3.textContent = t3;
      if (noteEl) noteEl.innerHTML = '<strong>점검 포인트:</strong> ' + cfg.xbrl + '. 외화 매출채권(영업)·외화 차입금(재무)·지분법이익(투자)의 원천 거래 코드를 2026년 비교 표시 연도부터 분리해 두어야 합니다.';
      if (ctaEl) {
        const memo = '[2027 K-IFRS 18·XBRL 체크기] ' + cfg.label + ' / 영향 항목 ' + cnt + '건 (' + heroTxt + ')';
        ctaEl.setAttribute('href', 'diagnose.html?src=sim&ep=ifrs18-2027&type=enterprise&area=' + encodeURIComponent('K-IFRS 18, XBRL, 회계감사(PA)') + '&memo=' + encodeURIComponent(memo));
      }
    }

    ifrsSimRoot.querySelectorAll('[data-ifrs-tier]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ifrsState.tier = btn.getAttribute('data-ifrs-tier');
        ifrsSimRoot.querySelectorAll('[data-ifrs-tier]').forEach(function (b) { b.classList.toggle('active', b === btn); });
        renderIfrsSim();
      });
    });
    ifrsSimRoot.querySelectorAll('[data-ifrs-flag]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const k = btn.getAttribute('data-ifrs-flag');
        ifrsState.flags[k] = !ifrsState.flags[k];
        btn.classList.toggle('active', ifrsState.flags[k]);
        renderIfrsSim();
      });
    });
    renderIfrsSim();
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
            const hTag = i === 0 ? 'h1' : 'h2';
            return (
              '<div class="ms-feat-slide' + (i === 0 ? ' active' : '') + '">' +
                '<div class="ms-feat-left">' +
                  '<div>' +
                    '<span class="ms-en-label">' + p.badge + ' · ' + p.updated + '</span>' +
                    '<' + hTag + ' style="font-size:1.48rem; margin:0 0 12px; line-height:1.36;">' + p.title + '</' + hTag + '>' +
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
    return { renderPage: renderPage, perPage: perPage };
  }

  const casePager = setupPagination('trIndustryTrack', 'trPagination', 10);
  const insightPager = setupPagination('insightsCardTrack', 'insightsPagination', 6);

  // 6-D. 상담신청 페이지 5열 가로 칩 선택기 ([data-contact-chip])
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
      if (areaSelect) {
        areaSelect.value = area;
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
      const step = firstCard ? (firstCard.getBoundingClientRect().width + 16) * 2 : Math.round(track.clientWidth * 0.78);
      const dir = btn.hasAttribute('data-h-prev') ? -1 : 1;
      const maxScroll = track.scrollWidth - track.clientWidth;
      if (dir > 0 && track.scrollLeft >= maxScroll - 12) {
        track.scrollTo({ left: 0, behavior: 'smooth' });
      } else if (dir < 0 && track.scrollLeft <= 12) {
        track.scrollTo({ left: Math.max(0, maxScroll), behavior: 'smooth' });
      } else {
        track.scrollBy({ left: dir * step, behavior: 'smooth' });
      }
    });
  });

  // 마일스톤 동일 가로 스냅 트랙 마우스 드래그 슬라이드 지원 (.ms24-client-track, .ms25-rel-track)
  document.querySelectorAll('.ms24-client-track, .ms25-rel-track').forEach(function (track) {
    let isDown = false;
    let startX = 0;
    let startScrollLeft = 0;
    let moved = false;
    track.addEventListener('mousedown', function (e) {
      isDown = true;
      moved = false;
      startX = e.pageX - track.offsetLeft;
      startScrollLeft = track.scrollLeft;
      track.classList.add('is-dragging');
    });
    window.addEventListener('mouseup', function () {
      if (!isDown) return;
      isDown = false;
      track.classList.remove('is-dragging');
    });
    track.addEventListener('mousemove', function (e) {
      if (!isDown) return;
      const x = e.pageX - track.offsetLeft;
      const walk = (x - startX) * 1.25;
      if (Math.abs(walk) > 6) moved = true;
      if (moved) {
        e.preventDefault();
        track.scrollLeft = startScrollLeft - walk;
      }
    });
    track.addEventListener('click', function (e) {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    }, true);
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

  // v25/v30: Milestone Service Detail FAQ (.ms25-faq-btn) & Stakeholder Role Filter ([data-faq-role-root])
  document.querySelectorAll('.ms25-faq-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const item = btn.closest('.ms25-faq-item');
      if (!item) return;
      const open = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  document.querySelectorAll('[data-faq-role-root]').forEach(function (sec) {
    const roleBtns = sec.querySelectorAll('[data-faq-role]');
    const faqItems = sec.querySelectorAll('[data-faq-target]');
    roleBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const role = btn.getAttribute('data-faq-role');
        roleBtns.forEach(function (b) { b.classList.toggle('active', b === btn); });
        let firstOpened = false;
        faqItems.forEach(function (item) {
          const match = role === 'all' || item.getAttribute('data-faq-target') === role;
          item.style.display = match ? '' : 'none';
          if (match && !firstOpened) {
            item.classList.add('open');
            const fb = item.querySelector('.ms25-faq-btn');
            if (fb) fb.setAttribute('aria-expanded', 'true');
            firstOpened = true;
          }
        });
      });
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
      if (areaSelect.tagName === 'SELECT') {
        areaSelect.innerHTML = '';
        cfg.areas.forEach(function (a) {
          const opt = document.createElement('option');
          opt.value = a;
          opt.textContent = a;
          if (presetArea && a === presetArea) opt.selected = true;
          areaSelect.appendChild(opt);
        });
      } else if (presetArea) {
        areaSelect.value = presetArea;
      }
    }
    updateScore();
  }

  let detectedUtmTrace = '';
  if (trackTabs.length || document.getElementById('diagnoseForm')) {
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
    if (presetArea) {
      if (areaSelect) areaSelect.value = presetArea;
      const chips = Array.from(document.querySelectorAll('[data-contact-chip]'));
      const hitChip = chips.find(function (c) {
        const v = c.getAttribute('data-contact-chip') || '';
        return presetArea.indexOf(v) !== -1 || v.indexOf(presetArea.slice(0, 4)) !== -1;
      });
      if (hitChip) {
        chips.forEach(function (c) { c.classList.toggle('active', c === hitChip); });
      }
    }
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
  const PUBLIC_CHECKLIST_URL = 'https://www.notion.so/faa027614d0b44a082e1b3020df59153';

  function submitNewsletterPayload(payload, msgEl, webhookUrl, stibeeUrl) {
    const endpoint = (webhookUrl && (webhookUrl.indexOf('https://') === 0 || webhookUrl.indexOf('/api/') === 0))
      ? webhookUrl
      : AJAX_SUBMIT_ENDPOINT;
    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload)
    }).catch(function () {});
    if (stibeeUrl && stibeeUrl.indexOf('https://') === 0) {
      window.open(stibeeUrl, '_blank', 'noopener');
    }
    if (msgEl) {
      msgEl.innerHTML = '구독 신청이 접수되었습니다. 격주 화요일 오전에 TWOLENS 레터를 보내드립니다.<br>' +
        '<a href="' + PUBLIC_CHECKLIST_URL + '" target="_blank" rel="noopener" style="font-weight:700; color:#051C2C; text-decoration:underline;">2027 3대 개편 1페이지 자가진단표 바로 열기 ↗</a>';
      msgEl.style.display = 'block';
    }
  }

  if (newsForm && newsMsg) {
    newsForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const nlPayload = {
        _subject: '[TWOLENS 레터 구독 신청] ' + ((document.getElementById('nlOrg') || {}).value || ''),
        lead_kind: '뉴스레터 구독',
        성함직책: (document.getElementById('nlName') || {}).value || '',
        소속기관: (document.getElementById('nlOrg') || {}).value || '',
        세그먼트: (document.getElementById('nlSegment') || {}).value || '상장·중견 제조',
        구독이메일: (document.getElementById('nlEmail') || {}).value || '',
        알게된경로: '홈페이지 뉴스레터 모달'
      };
      submitNewsletterPayload(nlPayload, newsMsg, newsForm.getAttribute('data-newsletter-webhook'), newsForm.getAttribute('data-stibee-url'));
    });
  }

  const homeNewsForm = document.getElementById('homeNewsletterForm');
  const homeNewsMsg = document.getElementById('homeNewsletterMsg');
  if (homeNewsForm && homeNewsMsg) {
    homeNewsForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const hPayload = {
        _subject: '[TWOLENS 레터 구독 신청(홈)] ' + ((document.getElementById('hnlOrg') || {}).value || ''),
        lead_kind: '뉴스레터 구독',
        성함직책: (document.getElementById('hnlName') || {}).value || '',
        소속기관: (document.getElementById('hnlOrg') || {}).value || '',
        세그먼트: (document.getElementById('hnlSegment') || {}).value || '상장·중견 제조',
        구독이메일: (document.getElementById('hnlEmail') || {}).value || '',
        알게된경로: '홈페이지 메인 레터 밴드'
      };
      submitNewsletterPayload(hPayload, homeNewsMsg, homeNewsForm.getAttribute('data-newsletter-webhook'), homeNewsForm.getAttribute('data-stibee-url'));
    });
  }

  // 13. v26 diagnose.html 노출형 8종 유입경로 라디오 (AI 추천 포함) 및 UTM 자동 선택
  const leadRadioGroup = document.getElementById('leadSourceRadioGroup');
  const leadSourceHidden = document.getElementById('leadSource');
  if (leadRadioGroup && leadSourceHidden) {
    const radios = Array.from(leadRadioGroup.querySelectorAll('input[type="radio"]'));
    function syncLeadRadios(selectedVal) {
      radios.forEach(function (r) {
        const pill = r.closest('.ms26-radio-pill');
        if (selectedVal !== undefined) {
          r.checked = r.value === selectedVal;
        }
        if (pill) pill.classList.toggle('is-checked', r.checked);
        if (r.checked) leadSourceHidden.value = r.value;
      });
    }
    radios.forEach(function (r) {
      r.addEventListener('change', function () { syncLeadRadios(); });
    });
    const urlP = new URLSearchParams(window.location.search);
    const srcRaw = (urlP.get('utm_source') || urlP.get('src') || '').toLowerCase();
    const epRaw = urlP.get('utm_campaign') || urlP.get('ep') || urlP.get('topic') || '';
    const detailEl = document.getElementById('leadSourceDetail');
    if (detailEl && epRaw && !detailEl.value) detailEl.value = epRaw;
    if (srcRaw) {
      if (srcRaw.indexOf('ai') !== -1 || srcRaw.indexOf('gpt') !== -1 || srcRaw.indexOf('perplexity') !== -1) {
        syncLeadRadios('AI 추천(ChatGPT·Perplexity)');
      } else if (srcRaw.indexOf('blog') !== -1 || srcRaw.indexOf('naver') !== -1) {
        syncLeadRadios('네이버 블로그');
      } else if (srcRaw.indexOf('newsletter') !== -1 || srcRaw.indexOf('letter') !== -1 || srcRaw.indexOf('seminar') !== -1) {
        syncLeadRadios('TWOLENS 레터·웨비나');
      } else if (srcRaw.indexOf('partner') !== -1 || srcRaw.indexOf('ref') !== -1) {
        syncLeadRadios('지인·세무사/PB 추천');
      } else if (srcRaw.indexOf('press') !== -1) {
        syncLeadRadios('전문지 기고·언론');
      } else if (srcRaw.indexOf('mail') !== -1 || srcRaw.indexOf('email') !== -1) {
        syncLeadRadios('안내 이메일');
      } else if (srcRaw.indexOf('google') !== -1 || srcRaw.indexOf('search') !== -1) {
        syncLeadRadios('구글·네이버 검색');
      }
    }
  }

  // 14. v26/v54 track-record.html #case-01~19 딥링크 자동 필터 해제 · 페이지네이션 이동 및 하이라이트
  function highlightDeepLinkedCase() {
    const h = (window.location.hash || '').replace(/^#/, '');
    if (!h || h.indexOf('case-') !== 0) return;
    const targetRow = document.getElementById(h);
    const track = document.getElementById('trIndustryTrack');
    if (!targetRow || !track) return;
    const allRows = Array.from(track.children);
    allRows.forEach(function (r) { r.setAttribute('data-filtered-out', '0'); });
    const fBtns = document.querySelectorAll('[data-filter-btn]');
    if (fBtns.length) {
      fBtns.forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-filter-btn') === 'all');
      });
    }
    const cLbl = document.getElementById('caseCountLabel');
    if (cLbl) cLbl.textContent = '조회된 수행 사례: ' + allRows.length + '건';
    const idx = allRows.indexOf(targetRow);
    if (idx !== -1 && casePager) {
      const pp = casePager.perPage || 10;
      const targetPage = Math.floor(idx / pp) + 1;
      casePager.renderPage(targetPage);
    }
    const targetDetails = targetRow.querySelector('details.ms58-details');
    if (targetDetails) targetDetails.open = true;
    allRows.forEach(function (r) { r.classList.remove('ms26-case-highlight'); });
    targetRow.classList.add('ms26-case-highlight');
    setTimeout(function () {
      targetRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 120);
  }
  window.addEventListener('hashchange', highlightDeepLinkedCase);
  highlightDeepLinkedCase();

  // 15. v39 insights.html 6영역 통합 검색 (칼럼 · 업무사례 · Q&A · 인사이드 · 레터 · 웨비나/VOD)
  const unifiedBar = document.getElementById('unifiedSearchBar');
  const unifiedLabel = document.getElementById('unifiedSearchLabel');
  if (insightSearch && unifiedBar) {
    function runUnifiedSearch() {
      const q = (insightSearch.value || '').trim().toLowerCase();
      const panes = {
        columns: document.querySelectorAll('#insightsCardTrack [data-insight-cat]'),
        cases: document.querySelectorAll('#casesFlatList .ms25-flat-row'),
        qna: document.querySelectorAll('#qnaFlatList .ms25-flat-row'),
        inside: document.querySelectorAll('#insideGrid [data-row-cat]'),
        newsletter: document.querySelectorAll('#newsletterArchiveGrid [data-letter-item]'),
        webinar: document.querySelectorAll('[data-view-pane="webinar"] [data-webinar-item]')
      };
      const counts = { columns: 0, cases: 0, qna: 0, inside: 0, newsletter: 0, webinar: 0 };

      Object.keys(panes).forEach(function (key) {
        panes[key].forEach(function (el) {
          const hit = !q || (el.textContent || '').toLowerCase().indexOf(q) !== -1;
          if (hit) counts[key] += 1;
          if (key !== 'columns') {
            el.style.display = hit ? '' : 'none';
          }
        });
      });

      if (!q) {
        unifiedBar.classList.remove('visible');
        return;
      }
      const totalHits = counts.columns + counts.cases + counts.qna + counts.inside + counts.newsletter + counts.webinar;
      unifiedBar.classList.add('visible');
      if (unifiedLabel) unifiedLabel.textContent = '"' + insightSearch.value.trim() + '" 통합 검색 결과 총 ' + totalHits + '건';
      const idMap = { columns: 'usCntColumns', cases: 'usCntCases', qna: 'usCntQna', inside: 'usCntInside', newsletter: 'usCntNewsletter', webinar: 'usCntWebinar' };
      Object.keys(idMap).forEach(function (k) {
        const span = document.getElementById(idMap[k]);
        if (span) span.textContent = String(counts[k]);
        const chip = unifiedBar.querySelector('[data-unified-jump="' + k + '"]');
        if (chip) chip.classList.toggle('has-hit', counts[k] > 0);
      });
    }

    insightSearch.addEventListener('input', runUnifiedSearch);
    unifiedBar.querySelectorAll('[data-unified-jump]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const targetTab = btn.getAttribute('data-unified-jump');
        const tabBtn = document.querySelector('[data-view-tab="' + targetTab + '"]');
        if (tabBtn) tabBtn.click();
        unifiedBar.querySelectorAll('[data-unified-jump]').forEach(function (b) { b.classList.toggle('active', b === btn); });
      });
    });
  }

  // 16. v26 partners.html 파트너별 작성·교차검증 칼럼 자동 역방향 연동
  const heoPostsEl = document.getElementById('partnerPostsHeo');
  const leePostsEl = document.getElementById('partnerPostsLee');
  if (heoPostsEl || leePostsEl) {
    fetch(blogJsonUrl)
      .then(function (r) { return r.json(); })
      .then(function (data) {
        const posts = data.posts || [];
        if (!posts.length) return;
        function renderMiniList(el, list) {
          if (!el || !list.length) return;
          el.innerHTML = list.slice(0, 3).map(function (p) {
            return '<li><a href="' + p.url + '" target="_blank" rel="noopener"><span>' + p.title + '</span><span style="white-space:nowrap; color:#666666;">' + p.updated + ' ↗</span></a></li>';
          }).join('');
        }
        renderMiniList(heoPostsEl, posts.filter(function (p) { return (p.author || '').indexOf('허세환') !== -1; }));
        renderMiniList(leePostsEl, posts.filter(function (p) { return (p.author || '').indexOf('이다니엘') !== -1; }));
      })
      .catch(function () {});
  }

  // 18. v39 초청제 웨비나 사전등록 및 48시간 후속 자료집 안내 폼
  document.querySelectorAll('[data-webinar-reg-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const fd = new FormData(form);
      const nameVal = fd.get('name') || '';
      const orgVal = fd.get('org') || '';
      const priorityVal = fd.get('priority') || '2027 3대 개편 웨비나';
      const payload = {
        _subject: '[TWOLENS 웨비나 사전등록] ' + orgVal + ' / ' + priorityVal,
        _template: 'table',
        lead_kind: '웨비나 사전등록',
        성함직책: nameVal,
        소속기관: orgVal,
        회신이메일: fd.get('email') || '',
        관심세그먼트: priorityVal,
        알게된경로: 'TWOLENS 웨비나·VOD'
      };
      const webhook = form.getAttribute('data-webhook');
      const endpoint = (webhook && (webhook.indexOf('https://') === 0 || webhook.indexOf('/api/') === 0)) ? webhook : AJAX_SUBMIT_ENDPOINT;
      const msgEl = form.querySelector('[data-webinar-msg]');
      const btnEl = form.querySelector('button[type="submit"]');
      if (btnEl) { btnEl.disabled = true; btnEl.textContent = '등록 처리 중...'; }
      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      })
        .catch(function () {})
        .finally(function () {
          if (btnEl) { btnEl.disabled = false; btnEl.textContent = '사전등록 완료'; }
          if (msgEl) {
            msgEl.innerHTML = orgVal + ' (' + nameVal + ') 사전등록이 접수되었습니다. 행사 전 Zoom 접속 링크와 종료 후 48시간 내 요약 PDF·30분 비공개 오피스아워 안내를 보내드립니다. <a href="https://www.notion.so/faa027614d0b44a082e1b3020df59153" target="_blank" rel="noopener" style="text-decoration:underline; font-weight:700; color:#051C2C;">2027 1p 체크리스트 먼저 열기 ↗</a>';
            msgEl.style.display = 'block';
          }
        });
    });
  });

  // 17. v26 서비스 상세 및 블로그 하단 인라인 상담 폼 (#consultation) 처리
  document.querySelectorAll('[data-inline-consult-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const fd = new FormData(form);
      const areaVal = fd.get('area') || form.getAttribute('data-default-area') || '1차 사전검토';
      const orgVal = fd.get('org') || '';
      const nameVal = fd.get('name') || '';
      const payload = {
        _subject: '[TWOLENS 인라인 사전검토] ' + orgVal + ' / ' + areaVal,
        _template: 'table',
        lead_kind: '1차 사전검토',
        성함직책: nameVal,
        소속기관: orgVal,
        회신이메일: fd.get('email') || '',
        연락처: fd.get('phone') || '',
        상담분야: areaVal,
        알게된경로: fd.get('source') || '홈페이지 인라인 상담',
        문의내용: fd.get('memo') || ''
      };
      const webhook = form.getAttribute('data-webhook');
      const endpoint = (webhook && (webhook.indexOf('https://') === 0 || webhook.indexOf('/api/') === 0)) ? webhook : AJAX_SUBMIT_ENDPOINT;
      const msgEl = form.querySelector('[data-inline-msg]');
      const submitBtnEl = form.querySelector('button[type="submit"]');
      if (submitBtnEl) { submitBtnEl.disabled = true; submitBtnEl.textContent = '접수 전송 중...'; }
      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      })
        .catch(function () {})
        .finally(function () {
          if (submitBtnEl) { submitBtnEl.disabled = false; submitBtnEl.textContent = '접수 완료'; }
          if (msgEl) {
            msgEl.textContent = orgVal + ' (' + nameVal + ') 사전검토 문의가 담당 회계사 앞으로 접수되었습니다. 3영업일 이내 직접 회신드리겠습니다.';
            msgEl.style.display = 'block';
          }
        });
    });
  });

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

  // 13. v44 8대 세목별 특화 자동분석 엔진 데모 + 미주일기식 육성 구술 스위처
  const TAX_DEMO_MAP = {
    summary: {
      label: '업무 요약',
      src: 'assets/video/twolens_system_signature_16x9.mp4?v=52',
      poster: 'assets/img/poster_sys01_signature.jpg?v=52',
      arch: '공적장부·246개 조례 선행 대조 + 추징 위험 사전 제외 + 회계사·세무사 2인 감리',
      dur: '2인 대담 포함',
      steps: ['공적장부 선행조회', '서류 1부·3영업일', '위험 필지 제외', '2인 교차감리·연동']
    },
    property: {
      label: '보유세(재산·종부)',
      src: 'assets/video/twolens_automation_engine_demo_16x9.mp4?v=50',
      poster: 'assets/img/poster_automation_demo.jpg?v=50',
      arch: '공간·필지 엔진 · 7·9월 감면 단절 + 246개 지자체 조례 + 위험 필지 격리',
      dur: '육성구술 포함',
      steps: ['과세내역서 판독', '246개 조례 대조', '위험 필지 제외', '종부세 연동·감리']
    },
    corporate: {
      label: '법인세·세액공제',
      src: 'assets/video/twolens_demo_corporate_16x9.mp4?v=50',
      poster: 'assets/img/poster_demo_corporate.jpg?v=50',
      arch: '유기적 파이프라인 · 서식스캔 → NPS·병역 FTE 변환 → 5개년 실시간 순서교체',
      dur: '심층 육성구술',
      steps: ['서식 실시간판독', 'NPS→FTE 자동변환', '5개년 순서교체빔', '16종검산·2인감리']
    },
    acquisition: {
      label: '취득세·지방세',
      src: 'assets/video/twolens_demo_acquisition_16x9.mp4?v=50',
      poster: 'assets/img/poster_demo_acquisition.jpg?v=50',
      arch: '3갈래 원가라우터 · 건설중인자산 380억 분해 → 중과·시도조례 → 투자공제 연결',
      dur: '육성구술 포함',
      steps: ['380억 3갈래분해', '중과·17시도조례', '추징유예 자동격리', '법인세연동·감리']
    },
    vat: {
      label: '부가가치세',
      src: 'assets/video/twolens_demo_vat_16x9.mp4?v=50',
      poster: 'assets/img/poster_demo_vat.jpg?v=50',
      arch: '전표스캔·면적변환기 · 전표묶음 기공제 소거 → 확정면적 38%→64.5% 실시간 전환',
      dur: '육성구술 포함',
      steps: ['전표묶음 중복소거', '38→64.5% 면적전환', '보유세 모순잠금', '10개기수·원가감리']
    },
    customs: {
      label: '관세·수입환급',
      src: 'assets/video/twolens_demo_customs_16x9.mp4?v=50',
      poster: 'assets/img/poster_demo_customs.jpg?v=50',
      arch: '4단 상계파이프 · 총수입 620억→실납부 145억 특정 → UNI-PASS 양허·FTA 대조',
      dur: '육성구술 포함',
      steps: ['620→145억 상계', 'ITA 0%·FTA 매칭', '1년시효·TP차단', '세관청구·원가감리']
    },
    fuel: {
      label: '유류세·개소세',
      src: 'assets/video/twolens_demo_fuel_16x9.mp4?v=50',
      poster: 'assets/img/poster_demo_fuel.jpg?v=50',
      arch: '탄력단가 추적·증폭기 · 72개월 고시단가 곡선 매칭 → 본세+교육+주행 ×1.41배 증폭',
      dur: '육성구술 포함',
      steps: ['72개월 단가추적', '내항·구내장비격리', '×1.41배 3세목증폭', '세무서·구청감리']
    },
    income: {
      label: '소득세·원천세',
      src: 'assets/video/twolens_demo_income_16x9.mp4?v=50',
      poster: 'assets/img/poster_demo_income.jpg?v=50',
      arch: '투트랙 분기엔진 · 개인 최저한세(35·45%) 비과세 재편 + 국외 20→5~15% 조약매칭',
      dur: '육성구술 포함',
      steps: ['종소·원천 분기스캔', '최저한세·조세조약', '복지포인트 사전제외', '위택스10%·2인감리']
    },
    transfer: {
      label: '양도·상속증여',
      src: 'assets/video/twolens_demo_transfer_16x9.mp4?v=50',
      poster: 'assets/img/poster_demo_transfer.jpg?v=50',
      arch: '시가 3분기 라우터 · 부동산비율별 3:2/2:3 자동 분기 + 중소 20% 할증취소 + 후발시계',
      dur: '육성구술 포함',
      steps: ['시가산식 3분기', '20%할증·중과배제', '2·6개월 후발관제', '세후순현금·감리']
    }
  };

  let preferUnmutedDemo = false;

  function attachVoiceToggleBtn(barEl, videoEl) {
    if (!barEl || !videoEl || barEl.querySelector('.ms44-voice-btn')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ms44-voice-btn';
    function syncBtn() {
      const isOn = !videoEl.muted && videoEl.volume > 0.01;
      btn.classList.toggle('is-on', isOn);
      btn.textContent = isOn ? '육성 구술 ON' : '육성 구술 켜기';
      btn.setAttribute('aria-pressed', isOn ? 'true' : 'false');
    }
    btn.addEventListener('click', function () {
      if (videoEl.muted) {
        preferUnmutedDemo = true;
        videoEl.muted = false;
        videoEl.volume = 1.0;
        if (videoEl.paused) {
          const p = videoEl.play();
          if (p && typeof p.catch === 'function') p.catch(function () {});
        }
      } else {
        preferUnmutedDemo = false;
        videoEl.muted = true;
      }
      syncBtn();
    });
    videoEl.addEventListener('volumechange', syncBtn);
    const durBadge = barEl.querySelector('.ms41-engine-arch-dur');
    if (durBadge) durBadge.style.display = 'none';
    barEl.appendChild(btn);
    syncBtn();
  }

  document.querySelectorAll('[data-tax-demo-root]').forEach(function (root) {
    const videoEl = root.querySelector('video[data-tax-demo-video]');
    const captionEl = root.querySelector('[data-tax-demo-caption]');
    const archTextEl = root.querySelector('[data-tax-demo-arch]');
    const archDurEl = root.querySelector('[data-tax-demo-dur]');
    const archBarEl = root.querySelector('.ms41-engine-arch-bar');
    const prefix = root.getAttribute('data-asset-prefix') || '';
    const tabs = root.querySelectorAll('[data-tax-demo]');
    if (!videoEl || !tabs.length) return;

    attachVoiceToggleBtn(archBarEl, videoEl);

    tabs.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const key = btn.getAttribute('data-tax-demo');
        const item = TAX_DEMO_MAP[key];
        if (!item) return;

        tabs.forEach(function (b) {
          const isMatch = b === btn;
          b.classList.toggle('active', isMatch);
          b.setAttribute('aria-selected', isMatch ? 'true' : 'false');
        });

        const nextSrc = prefix + item.src;
        const nextPoster = prefix + item.poster;
        const sourceEl = videoEl.querySelector('source');
        videoEl.poster = nextPoster;
        if (sourceEl) {
          sourceEl.setAttribute('src', nextSrc);
        } else {
          videoEl.setAttribute('src', nextSrc);
        }
        videoEl.setAttribute('aria-label', 'TWOLENS ' + item.label + ' 특화 자동분석 엔진 시연');
        videoEl.muted = !preferUnmutedDemo;
        if (preferUnmutedDemo) videoEl.volume = 1.0;
        videoEl.load();
        const playPromise = videoEl.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(function () {});
        }

        if (archTextEl && item.arch) archTextEl.textContent = item.arch;
        if (archDurEl && item.dur) archDurEl.textContent = item.dur;

        if (captionEl && item.steps) {
          const spans = captionEl.querySelectorAll('span');
          item.steps.forEach(function (txt, idx) {
            if (spans[idx]) {
              spans[idx].innerHTML = '<strong>0' + (idx + 1) + '</strong> ' + txt;
            }
          });
        }
      });
    });
  });

  // Standalone service demo players (property-tax.html, acquisition-tax.html)
  document.querySelectorAll('.ms40-svc-demo-sec:not([data-tax-demo-root])').forEach(function (sec) {
    const v = sec.querySelector('video');
    const frame = sec.querySelector('.ms37-console-frame');
    if (!v || !frame) return;
    const bar = document.createElement('div');
    bar.className = 'ms41-engine-arch-bar';
    bar.innerHTML = '<span>허세환 회계사 다큐멘터리식 단계별 구술 해설 포함</span>';
    frame.parentNode.insertBefore(bar, frame);
    attachVoiceToggleBtn(bar, v);
  });

  // Partners 페이지 브리핑 플레이어 세목별 시연 버튼 연동
  const briefingVideo = document.getElementById('briefingVideo');
  const partnerTaxBtns = document.querySelectorAll('[data-partner-tax-demo]');
  if (briefingVideo && partnerTaxBtns.length) {
    partnerTaxBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const key = btn.getAttribute('data-partner-tax-demo');
        const item = TAX_DEMO_MAP[key];
        if (!item) return;
        const box = document.getElementById('briefingFrameWrap');
        if (box) box.style.display = 'block';
        briefingVideo.style.maxWidth = '100%';
        briefingVideo.style.aspectRatio = '16/9';
        briefingVideo.src = item.src;
        briefingVideo.poster = item.poster;
        briefingVideo.dataset.mode = 'demo-' + key;
        briefingVideo.load();
        const p = briefingVideo.play();
        if (p && typeof p.catch === 'function') p.catch(function () {});

        partnerTaxBtns.forEach(function (b) { b.classList.toggle('active', b === btn); });
      });
    });
  }
})();
