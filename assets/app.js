/* TwoLens CPA v3 — 인터랙션 & 블로그 양방향 연동 스크립트 */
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

  // 2. 절제된 스크롤 리빌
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

  // 3. 플로팅 바
  const floatBar = document.getElementById('floatingBar');
  const scrollTopBtn = document.getElementById('scrollTopBtn');
  if (floatBar) {
    window.addEventListener('scroll', function () {
      floatBar.classList.toggle('visible', window.scrollY > 340);
    }, { passive: true });
  }
  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }

  // 4. 홈페이지 ↔ 네이버 블로그 최신글 동적 피드 (assets/blog_posts.json 연동)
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
                '<a href="' + p.url + '" target="_blank" rel="noopener" class="card-link">네이버 블로그 원문 →</a>' +
                '<span class="small-note">' + p.author + '</span>' +
              '</div>' +
            '</article>'
          );
        }).join('');
      })
      .catch(function () {});
  }

  // 5. 대표 익명 랜드마크 캐러셀 (/track-record)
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

  // 6. 익명 실적 원장 필터 + 4단 상세 모달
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
        if (countLabel) countLabel.textContent = '표시 중인 익명 수행 사례: ' + visible + '건';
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

  // 7. 실무 가이드 검색 · 필터 · 아코디언 (/insights)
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

  // 8. 30초 자가진단 & 비동기 접수 (/diagnose)
  const trackData = {
    enterprise: {
      title: '트랙 A · 법인 · 병원 · 대학 · 교구 · M&A 사전진단',
      docHint: '준비 서류(선택 1부): 최근 1개년 재산세·종부세 과세내역서 1부, 법인세 세무조정계산서(별지 제3·4·8호), 또는 현안 메모',
      checks: [
        '공장·병원·학교·사옥·골프장 등 자가 부동산의 연 보유세가 3,000만 원 이상이거나 최근 5년 내 신·증축 이력이 있다.',
        '7월 건물분 재산세는 감면받는데 9월 토지분은 일반과세로 나오거나, 2027년 6월 법인 부속토지 5% 상향 영향 여부를 점검한 적이 없다.',
        '2027년 정보보호공시 의무화 대상(상장사·상급병원 등)이거나 기말감사에서 IT일반통제(ITGC) 보완을 요구받은 적이 있다.',
        '2027년 K-IFRS 18 영업손익 개편 ERP 매핑, XBRL 주석, 또는 플랫폼·유통 할인·쿠폰 부가세 시효(2027.01.25) 점검이 필요하다.',
        '법인세 고용·투자·R&D 외에 합병·분할·가업승계·지분매각(M&A)의 세후 순현금을 비교하거나 비영리 2027 상시관제 자문이 필요하다.'
      ],
      areas: [
        '보유세·취득세 5개년 진단 및 2027 5% 대비',
        '법인세 세액공제·특수쟁점 5개년 진단',
        '부가세(할인·쿠폰 시효)·관세(FTA 1년) 진단',
        'IT전산감사·2027 정보보호공시(KISA)',
        'K-IFRS 18·XBRL·원가 개선',
        'M&A·가업승계·PEF 포트폴리오 일괄 진단',
        '비영리 2027 상시관제 구독자문 · 실무 특강'
      ]
    },
    growth: {
      title: '트랙 B · 연매출 5~50억 개원의 · 시리즈A~프리IPO 스타트업',
      docHint: '준비 서류(선택 1부): 최근 1개년 종합소득세/법인세 신고서 또는 투자계약·스톡옵션 부여 현황 요약',
      checks: [
        '연매출 5억~50억 원 구간 개인사업자·개원의로 성실신고 부담과 법인전환(영업권 현금 역설·이월과세·취득세) 유불리를 비교하고 싶다.',
        '고용증대·사회보험료·연구인력개발비(R&D) 등 지난 5개년 세액공제 누락과 시제품 추징 경계선을 확인한 적이 없다.',
        '시리즈A 이상 투자 유치 과정에서 RCPS·SAFE 부채 분류, 자본잠식, 스톡옵션 행사 세무 이슈가 생겼다.',
        'TIPS·국고보조금 구분 기장, 임의감사, K-IFRS 전환(PA) 또는 투자자 재무실사(FDD)를 앞두고 있다.',
        '단순 월 기장이 아니라 의사결정과 추징 리스크 분리에 초점을 둔 파트너급 점검이 필요하다.'
      ],
      areas: [
        '개원의·개인사업자 법인전환 및 5개년 경정',
        '스타트업 스톡옵션·RCPS·자본잠식',
        '스타트업 임의감사·K-IFRS 전환(PA)·FDD',
        'R&D·고용 5개년 세액공제 및 추징 경계 점검',
        '스타트업 2027 정보보호공시·ITGC'
      ]
    },
    partner: {
      title: '트랙 C · 중소 세무사 · 법인영업 GA · 은행 RM 협업 파트너',
      docHint: '전달 자료: 1차 무료 선별 희망 고객사 법인명 목록(또는 고객 동의 고지서 1부). 기장·본업 비침범은 약정서로 보장합니다.',
      checks: [
        '관리 중인 고객사 가운데 공장·병원·사옥 보유 법인(연 보유세 3,000만 원 이상)이나 최근 5년 내 부동산 신·증축 법인이 있다.',
        '고용·R&D 경정을 이미 끝낸 매출 200억 원 이상 외감법인 고객에게 추가 점검 가치를 제안하고 싶다.',
        '영업이익 10억 원 이상 법인의 60~70대 오너가 상속세 부담이나 매각·승계 방향을 고민 중이다.',
        '기존 기장·정기조정·보험·여신 본업을 침범하지 않는 회계법인 백오피스 협업 창구를 찾고 있다.'
      ],
      areas: [
        '세무법인·개인 세무사 협업 제휴 (기장 비침범)',
        '법인영업 GA 협업 제휴',
        '은행 RM·증권사 PB 협업 제휴',
        '파일럿 5~10개사 무료 1차 선별 요청'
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
  let currentTrack = 'enterprise';

  function updateScore() {
    if (!checkContainer || !diagScoreTitle || !diagScoreBody) return;
    const checked = checkContainer.querySelectorAll('input[type="checkbox"]:checked').length;
    if (checked === 0) {
      diagScoreTitle.textContent = '해당 항목을 선택하시면 권장 점검 방식과 필요 서류 1부를 안내합니다.';
      diagScoreBody.textContent = '모든 서류를 미리 모으실 필요는 없습니다. 체크 결과에 맞춰 최소 자료 1부로 3영업일 안에 검토 방향을 정리해 드립니다.';
    } else if (checked === 1) {
      diagScoreTitle.textContent = '선택 ' + checked + '개 · 1차 서면 확인 권장 단계';
      diagScoreBody.textContent = '핵심 서류 1부 또는 현안 메모만 전달해 주시면 실제 실익과 추징 위험 구간을 먼저 가려 3영업일 안에 회신드립니다.';
    } else {
      diagScoreTitle.textContent = '선택 ' + checked + '개 · 파트너 2인 3영업일 사전진단 우선 대상';
      diagScoreBody.textContent = '복수 영역이 맞물려 있어 세목 간 연쇄 영향(재산세-종부세 3개월, 법인세-농특세, 원장-공시)을 함께 점검해야 안전합니다.';
    }
  }

  function renderTrack(key) {
    currentTrack = key;
    const cfg = trackData[key];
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
        areaSelect.appendChild(opt);
      });
    }
    updateScore();
  }

  if (trackTabs.length) {
    trackTabs.forEach(function (tab) {
      tab.addEventListener('click', function () { renderTrack(tab.getAttribute('data-track-tab')); });
    });
    const preset = new URLSearchParams(window.location.search).get('track');
    renderTrack(trackData[preset] ? preset : 'enterprise');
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
  const copySummaryBtn = document.getElementById('copySummaryBtn');
  let latestSummaryText = '';

  if (diagForm && feedbackBox && feedbackText) {
    diagForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const hp = diagForm.querySelector('input[name="company_website"]');
      if (hp && hp.value) return;

      const checkedTexts = Array.from(document.querySelectorAll('#diagCheckContainer input:checked')).map(function (c) { return '- ' + c.value; });
      const payload = {
        submitted_at: new Date().toISOString(),
        track: (trackInput ? trackInput.value : currentTrack),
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
        '[TwoLens 3영업일 사전진단 접수]',
        '트랙: ' + payload.track,
        '성함 및 직책: ' + payload.name_title,
        '소속 기관명: ' + payload.org_name,
        '이메일: ' + payload.email,
        '연락처: ' + payload.phone,
        '문의 영역: ' + payload.area,
        '유입 경로: ' + payload.source,
        '서류 전달 방식: ' + payload.doc_ready,
        '자가진단 선택(' + payload.checked_count + '건):',
        checkedTexts.join('\n') || '- 미선택',
        '',
        '현안 메모:',
        payload.memo || '(없음)'
      ];
      latestSummaryText = lines.join('\n');

      const subject = encodeURIComponent('[TwoLens 사전진단 접수] ' + payload.org_name + ' / ' + payload.area);
      if (mailtoBtn) mailtoBtn.setAttribute('href', 'mailto:' + CONTACT_EMAIL + '?subject=' + subject + '&body=' + encodeURIComponent(latestSummaryText));

      feedbackText.textContent = payload.org_name + ' (' + payload.name_title + ') 접수 요약이 정리되었습니다. 메일로 바로 발송하거나 요약을 복사해 전달해 주시면 3영업일 안에 직접 회신드립니다.';
      feedbackBox.classList.add('visible');
      feedbackBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }

  if (copySummaryBtn) {
    copySummaryBtn.addEventListener('click', function () {
      if (!latestSummaryText || !navigator.clipboard) return;
      navigator.clipboard.writeText(latestSummaryText).then(function () {
        copySummaryBtn.textContent = '접수 요약 복사 완료';
        setTimeout(function () { copySummaryBtn.textContent = '접수 요약 텍스트 복사'; }, 2400);
      });
    });
  }

  // 9. 모달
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
      newsMsg.textContent = '구독 신청이 접수되었습니다. 격주 화요일 오전에 핵심 실무 요약과 2027 제도 개편 브리프를 보내드립니다.';
      newsMsg.style.display = 'block';
    });
  }
})();
