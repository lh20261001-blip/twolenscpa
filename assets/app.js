/* TwoLens CPA v6: 인터랙션, 서류 1부 미리보기, 스크롤 모션 및 무마찰 상담 전환 스크립트 */
(function () {
  document.documentElement.classList.add('js-ready');
  const CONTACT_EMAIL = 'lh20261001@gmail.com';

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
    if (floatBar) {
      floatBar.classList.toggle('visible', scrollTop > 340);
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
    }, { threshold: 0.16 });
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

  // 4. 첫 화면 "분야별 필요한 서류 1부 미리보기" 인터랙티브 스위처
  const heroDocPresets = {
    property: {
      doc: '최근 1개년 재산세·종부세 과세내역서 1부',
      precheck: '건축물·토지대장, 도시계획 고시문, 전국 246개 지자체 감면조례 선행 확인',
      result: '5개년 안전 환급액 · 제외할 추징 위험 필지 · 2027년 정기 고지 감소액',
      href: 'diagnose.html?type=enterprise&area=' + encodeURIComponent('보유세·취득세 5개년 점검 및 2027년 개편 대비')
    },
    corp: {
      doc: '최근 사업연도 법인세 세무조정계산서 핵심 서식 1부',
      precheck: '감사보고서, 고용·투자·R&D 공제 요건, 농특세·최저한세 연동 구조 점검',
      result: '실수령 기준 추가 환급 가능액 · 시제품·임원 인건비 등 추징 경계선',
      href: 'diagnose.html?type=enterprise&area=' + encodeURIComponent('법인세 세액공제 및 특수 쟁점 5개년 점검')
    },
    it: {
      doc: '전년도 정보보호 투자·인력 집계표 또는 IT감사 지적 메모 1부',
      precheck: 'KISA 정보보호공시 23개 기준 및 결산 계정과목 매핑 기준 대조',
      result: '수정공시·과태료 위험 항목 · 회계원장과 전산 집계 일치 보완안',
      href: 'diagnose.html?type=enterprise&area=' + encodeURIComponent('IT전산감사 및 2027 정보보호공시(KISA) 대응')
    },
    deal: {
      doc: '최근 결산 재무제표(또는 주주 구성 요약 메모) 1부',
      precheck: '감사보고서 기준 정규화 영업현금흐름, 순차입금, 세율 구간 계산',
      result: '상속 · 배당 · 제3자 지분매각 3안의 세후 순현금 비교표',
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

  // 5. 네이버 블로그 최신 글 연동 (assets/blog_posts.json)
  const homeFeed = document.getElementById('homeBlogFeed');
  if (homeFeed) {
    fetch('assets/blog_posts.json')
      .then(function (r) { return r.json(); })
      .then(function (data) {
        const latest = (data.posts || []).slice(0, 3);
        if (!latest.length) return;
        homeFeed.innerHTML = latest.map(function (p) {
          return (
            '<article class="card">' +
              '<div>' +
                '<div class="card-media"><img src="' + p.image + '" alt="' + p.title + '" loading="lazy" width="900" height="600"></div>' +
                '<div class="card-meta"><span>' + p.badge + '</span><span class="update-tag">' + p.updated + '</span></div>' +
                '<h3>' + p.title + '</h3>' +
                '<p>' + p.summary + '</p>' +
              '</div>' +
              '<div class="card-actions">' +
                '<a href="' + p.url + '" target="_blank" rel="noopener" class="card-link">원문 읽기 →</a>' +
                '<span class="small-note">' + p.author + '</span>' +
              '</div>' +
            '</article>'
          );
        }).join('');
      })
      .catch(function () {});
  }

  // 6. 대표 사례 캐러셀 (/track-record)
  const slides = document.querySelectorAll('[data-carousel-slide]');
  const prevBtn = document.getElementById('carouselPrev');
  const nextBtn = document.getElementById('carouselNext');
  const counterEl = document.getElementById('carouselCounter');
  let slideIdx = 0;

  function showSlide(n) {
    if (!slides.length) return;
    slideIdx = (n + slides.length) % slides.length;
    slides.forEach(function (s, i) { s.classList.toggle('active', i === slideIdx); });
    if (counterEl) counterEl.textContent = (slideIdx + 1) + ' / ' + slides.length;
  }
  if (prevBtn) prevBtn.addEventListener('click', function () { showSlide(slideIdx - 1); });
  if (nextBtn) nextBtn.addEventListener('click', function () { showSlide(slideIdx + 1); });

  // 7. 수행 사례 업종 필터 + 상세 모달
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
          card.style.display = show ? '' : 'none';
          if (show) visible += 1;
        });
        if (countLabel) countLabel.textContent = '조회된 수행 사례: ' + visible + '건';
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

  // 8. 칼럼 검색 · 필터 · 아코디언 (/insights 및 메인 FAQ)
  const insightTabs = document.querySelectorAll('[data-insight-tab]');
  const insightSearch = document.getElementById('insightSearch');
  const insightCards = document.querySelectorAll('[data-insight-cat]');
  const insightCount = document.getElementById('insightCount');
  let activeInsightCat = 'all';

  function filterInsights() {
    if (!insightCards.length) return;
    const q = (insightSearch ? insightSearch.value : '').trim().toLowerCase();
    let visible = 0;
    insightCards.forEach(function (card) {
      const cat = card.getAttribute('data-insight-cat') || '';
      const text = (card.textContent || '').toLowerCase();
      const show = (activeInsightCat === 'all' || cat.indexOf(activeInsightCat) !== -1) && (!q || text.indexOf(q) !== -1);
      card.style.display = show ? '' : 'none';
      if (show) visible += 1;
    });
    if (insightCount) insightCount.textContent = '검색 결과: ' + visible + '편';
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

  // 9. 상담 문의 유형 전환 및 무마찰 발송 (/diagnose)
  const groupData = {
    enterprise: {
      title: '기업, 병원, 대학, 재단 자문',
      docHint: '참고 서류(선택 1부): 최근 1개년 재산세·종부세 과세내역서 1부, 법인세 세무조정계산서 핵심 서식, 또는 간단한 현안 메모',
      checks: [
        '공장, 병원, 학교, 사옥 등 보유 부동산의 연간 재산세와 종부세가 3,000만 원 이상이거나 최근 5년 내 신축·증축 이력이 있다.',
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
      title: '개원의 및 성장기업 전담 자문',
      docHint: '참고 서류(선택 1부): 최근 1개년 종합소득세 또는 법인세 신고서, 투자계약·스톡옵션 현황 요약',
      checks: [
        '연매출 5억~50억 원 구간 개인사업자나 개원의로서 성실신고 부담과 법인전환(영업권, 이월과세, 취득세)의 실익을 비교하고 싶다.',
        '고용증대, 사회보험료, 연구인력개발비(R&D) 등 지난 5년간 놓친 세액공제와 추징 경계선을 확인한 적이 없다.',
        '투자 유치 과정에서 RCPS·SAFE 부채 분류에 따른 자본잠식이나 스톡옵션 행사 세무 이슈가 생겼다.',
        'TIPS·국고보조금 정산, 임의감사, K-IFRS 전환(PA) 또는 투자자 재무실사(FDD)를 앞두고 있다.'
      ],
      areas: [
        '개원의·개인사업자 법인전환 및 5개년 경정',
        '스타트업 스톡옵션, RCPS, 자본잠식 해소',
        '임의감사, K-IFRS 전환(PA), 투자 재무실사(FDD)',
        'R&D·고용 5개년 세액공제 및 추징 경계 점검',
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
        '고객사 5~10곳 무료 1차 선별 검토 요청'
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

  if (trackTabs.length) {
    trackTabs.forEach(function (tab) {
      tab.addEventListener('click', function () { renderGroup(tab.getAttribute('data-track-tab')); });
    });
    const params = new URLSearchParams(window.location.search);
    const preset = params.get('type') || params.get('track');
    const presetArea = params.get('area') || '';
    renderGroup(groupData[preset] ? preset : 'enterprise', presetArea);
  }

  const memoField = document.getElementById('inquiryMemo');
  const memoCounter = document.getElementById('memoCounter');
  if (memoField && memoCounter) {
    memoField.addEventListener('input', function () { memoCounter.textContent = memoField.value.length + ' / 500'; });
  }

  const diagForm = document.getElementById('diagnoseForm');
  const feedbackBox = document.getElementById('submitFeedback');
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
        submitted_at: new Date().toISOString(),
        group: (trackInput ? trackInput.value : currentGroup),
        name_title: (document.getElementById('contactName') || {}).value || '',
        org_name: (document.getElementById('orgName') || {}).value || '',
        email: (document.getElementById('contactEmail') || {}).value || '',
        phone: (document.getElementById('contactPhone') || {}).value || '',
        area: (areaSelect || {}).value || '',
        source: (document.getElementById('leadSource') || {}).value || '',
        doc_ready: (document.getElementById('docReady') || {}).value || '',
        memo: (memoField || {}).value || '',
        checked_count: checkedTexts.length,
        checked_items: checkedTexts
      };

      const webhookUrl = diagForm.getAttribute('data-webhook');
      if (webhookUrl && webhookUrl.indexOf('https://') === 0) {
        fetch(webhookUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }).catch(function () {});
      }

      const lines = [
        '[투렌즈 무료 사전검토 신청]',
        '문의 유형: ' + payload.group,
        '성함 및 직책: ' + payload.name_title,
        '소속 기관명: ' + payload.org_name,
        '회신 이메일: ' + payload.email,
        '연락처: ' + payload.phone,
        '상담 분야: ' + payload.area,
        '알게 된 경로: ' + payload.source,
        '서류 전달 방식: ' + payload.doc_ready,
        '체크 항목(' + payload.checked_count + '건):',
        checkedTexts.join('\n') || '- 미선택',
        '',
        '문의 내용:',
        payload.memo || '(없음)'
      ];
      latestSummaryText = lines.join('\n');

      const subjectRaw = '[투렌즈 사전검토] ' + payload.org_name + ' / ' + payload.area;
      const subject = encodeURIComponent(subjectRaw);
      const bodyEnc = encodeURIComponent(latestSummaryText);

      if (mailtoBtn) {
        mailtoBtn.setAttribute('href', 'mailto:' + CONTACT_EMAIL + '?subject=' + subject + '&body=' + bodyEnc);
      }
      if (gmailWebBtn) {
        gmailWebBtn.setAttribute('href', 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(CONTACT_EMAIL) + '&su=' + subject + '&body=' + bodyEnc);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(latestSummaryText).catch(function () {});
      }

      feedbackText.textContent = payload.org_name + ' (' + payload.name_title + ') 상담 신청 내용이 클립보드에도 자동 복사되었습니다. 편하신 메일 방식(기본 메일 앱, Gmail 웹, 또는 사내 웹메일 붙여넣기)으로 보내주시면 3영업일 안에 담당 회계사가 직접 회신드립니다.';
      feedbackBox.classList.add('visible');
      feedbackBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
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

  // 10. 뉴스레터 및 개인정보 모달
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
      newsMsg.textContent = '구독 신청이 완료되었습니다. 격주 화요일 오전에 핵심 실무 해설과 주요 세법 일정을 보내드립니다.';
      newsMsg.style.display = 'block';
    });
  }
})();
