(function () {
  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
  function easeOut(t) { var c = clamp01(t); var inv = 1 - c; return 1 - inv * inv * inv; }
  var DUR_Y = 60.0;
  var SCENES_Y = [
    { id: 'scene0', start: 0.0, end: 12.0, subs: [
      [0.0, '보유세·법인세 점검 전부터 5년 치 장부 15종을 모으느라 미루신 적이 있으신가요?'],
      [6.0, 'TWOLENS는 자체 구축 전산시스템으로 초기 검토 서류를 핵심 1부로 줄였습니다.']
    ]},
    { id: 'scene1', start: 12.0, end: 24.0, subs: [
      [12.0, '건축물·토지대장, 공시가격, 전국 246개 지자체 시계열 조례를 먼저 대조합니다.'],
      [18.0, '공적장부로 확인되는 자료는 요청하지 않고, 과세내역서 1부로 3영업일 내 검토합니다.']
    ]},
    { id: 'scene2', start: 24.0, end: 36.0, subs: [
      [24.0, '인용 결정례와 기각 결정례를 양면으로 대조해 안전한 청구 구간만 가려냅니다.'],
      [30.0, '임대·유료주차·가설물이 섞여 현장실사 추징 위험이 큰 필지는 청구 전에 제외합니다.']
    ]},
    { id: 'scene3', start: 36.0, end: 49.0, subs: [
      [36.0, '노션 교차감리 보드에서 회계사·세무사 2인이 원본 서식 합계와 감사 파급을 다시 검수합니다.'],
      [42.5, '재산세 결정 통지 후 3개월 내 종부세 후발적 경정 기한까지 한 보드에서 추적합니다.']
    ]},
    { id: 'scene4', start: 49.0, end: 60.0, subs: [
      [49.0, '삼정회계법인 출신 회계사·세무사 2인이 진단부터 관할청 소명까지 직접 수행합니다.'],
      [54.5, '5페이지 진단 허브에서 30초 자가진단과 서류 1부 예비 검토 절차를 확인해 보십시오.']
    ]}
  ];

  var canvasY = document.getElementById('canvas');
  var shellY = document.getElementById('viewportShell');
  var topRuleY = document.getElementById('topRuleFill');
  var subY = document.getElementById('subtitleBar');
  var scrubY = document.getElementById('scrubber');
  var timeY = document.getElementById('timeDisplay');
  var btnPlayY = document.getElementById('btnPlay');

  function fitY() {
    var availW = Math.max(300, window.innerWidth - 16);
    var availH = Math.max(200, window.innerHeight - 62);
    var scale = Math.min(availW / 1920, availH / 1080);
    canvasY.style.transform = 'scale(' + scale.toFixed(4) + ')';
    shellY.style.width = Math.round(1920 * scale) + 'px';
    shellY.style.height = Math.round(1080 * scale) + 'px';
  }

  function revY(id, p, dyMax) {
    var el = document.getElementById(id);
    if (!el) return;
    var e = easeOut(p);
    var d = dyMax || 20;
    el.style.opacity = e.toFixed(3);
    el.style.transform = 'translateY(' + ((1 - e) * d).toFixed(1) + 'px)';
  }

  window.setMotionTime = function (sec) {
    var t = Number(sec);
    if (isNaN(t) || t < 0) t = 0;
    if (t > DUR_Y) t = DUR_Y;
    topRuleY.style.width = ((t / DUR_Y) * 100).toFixed(2) + '%';

    var activeIdx = 0;
    for (var i = 0; i < SCENES_Y.length; i++) {
      var sc = SCENES_Y[i];
      var el = document.getElementById(sc.id);
      var isLast = i === SCENES_Y.length - 1;
      var active = t >= sc.start && (t < sc.end || (isLast && t <= sc.end));
      var pill = document.getElementById('cp' + i);
      if (pill) pill.classList.toggle('active', active);
      if (!active) { el.style.opacity = '0'; continue; }
      activeIdx = i;
      var local = t - sc.start;
      var dur = sc.end - sc.start;
      var fIn = easeOut(local / 0.5);
      var fOut = isLast ? 1 : easeOut((dur - local) / 0.4);
      el.style.opacity = Math.min(fIn, fOut).toFixed(3);
      el.style.transform = 'translateY(' + ((1 - fIn) * 16).toFixed(1) + 'px)';

      if (i === 0) {
        revY('s1r0', (local - 0.3) / 0.6, 14);
        revY('s1r1', (local - 1.0) / 0.6, 14);
        revY('s1r2', (local - 1.7) / 0.6, 14);
        revY('s1Kpi', (local - 2.3) / 0.7, 22);
      } else if (i === 1) {
        revY('s2c0', (local - 0.3) / 0.7, 20);
        revY('s2c1', (local - 1.3) / 0.7, 20);
        revY('s2c2', (local - 2.3) / 0.7, 20);
      } else if (i === 2) {
        revY('s3b0', (local - 0.3) / 0.7, 20);
        revY('s3b1', (local - 1.5) / 0.8, 22);
      } else if (i === 3) {
        revY('s4k0', (local - 0.3) / 0.7, 18);
        revY('s4k1', (local - 1.5) / 0.7, 18);
        revY('s4k2', (local - 2.7) / 0.8, 18);
      } else if (i === 4) {
        revY('s5Left', (local - 0.3) / 0.7, 20);
        revY('s5Right', (local - 1.2) / 0.7, 20);
      }
    }

    var subList = SCENES_Y[activeIdx].subs;
    var chosen = subList[0][1];
    for (var s = 0; s < subList.length; s++) {
      if (t >= subList[s][0]) chosen = subList[s][1];
    }
    subY.textContent = chosen;
    if (scrubY && timeY) {
      scrubY.value = t.toFixed(1);
      timeY.textContent = t.toFixed(1) + ' / ' + DUR_Y.toFixed(1) + 's';
    }
  };

  fitY();
  window.setMotionTime(0);
  var playY = true;
  var curY = 0;
  var lastY = performance.now();
  window.addEventListener('resize', fitY);
  function tickY(now) {
    var dt = (now - lastY) / 1000;
    lastY = now;
    if (playY) {
      curY = (curY + dt) % DUR_Y;
      window.setMotionTime(curY);
    }
    requestAnimationFrame(tickY);
  }
  requestAnimationFrame(tickY);
  if (btnPlayY) btnPlayY.addEventListener('click', function () {
    playY = !playY;
    btnPlayY.textContent = playY ? '일시정지' : '재생';
  });
  if (scrubY) scrubY.addEventListener('input', function () {
    playY = false;
    if (btnPlayY) btnPlayY.textContent = '재생';
    curY = parseFloat(scrubY.value) || 0;
    window.setMotionTime(curY);
  });
})();
