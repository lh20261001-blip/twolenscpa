// Vercel Serverless Webhook: TWOLENS 사전검토 및 뉴스레터 구독 → 노션 CRM DB 자동 적재
// 환경변수 설정:
//   NOTION_TOKEN       : Notion Internal Integration Secret (ntn_... 또는 secret_...)
//   NOTION_CRM_DB_ID   : d35551345f0f4dd2800eed3eed7aee34 (TWOLENS 레터 구독자 · 인바운드 CRM DB)
//   STIBEE_API_KEY     : (선택) 스티비 API 키
//   STIBEE_LIST_ID     : (선택) 스티비 주소록 ID

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'method_not_allowed' });

  const body = req.body || {};
  const notionToken = process.env.NOTION_TOKEN || '';
  const dbId = process.env.NOTION_CRM_DB_ID || 'd35551345f0f4dd2800eed3eed7aee34';
  const today = new Date().toISOString().slice(0, 10);

  const isNewsletter = body.lead_kind === '뉴스레터 구독' || Boolean(body.구독이메일);
  const nameTitle = String(body.성함직책 || body.name || '미기재').slice(0, 120);
  const orgName = String(body.소속기관 || body.org || '').slice(0, 150);
  const email = String(body.구독이메일 || body.회신이메일 || body.email || '').trim();
  const phone = String(body.연락처 || body.phone || '').trim();
  const segment = String(body.세그먼트 || body.segment || '상장·중견 제조').trim();
  const source = String(body.알게된경로 || body.source || '홈페이지 직접 방문').trim();
  const sourceDetail = String(body.유입상세 || body.source_detail || '').slice(0, 200);
  const area = String(body.상담분야 || body.area || (isNewsletter ? 'TWOLENS 격주 레터 구독' : '1차 사전검토')).slice(0, 200);
  const leadKind = isNewsletter ? '뉴스레터 구독' : (area.indexOf('협업') !== -1 ? '세무사·PB 협업' : '1차 사전검토');

  const results = { ok: true, notion: 'skipped', stibee: 'skipped' };

  if (notionToken && dbId) {
    const props = {
      '성함·직책': { title: [{ text: { content: nameTitle } }] },
      '구분': { select: { name: leadKind } },
      '소속 기관명': { rich_text: [{ text: { content: orgName } }] },
      '세그먼트': { select: { name: segment } },
      '유입경로': { select: { name: source } },
      '유입상세(UTM·글)': { rich_text: [{ text: { content: sourceDetail } }] },
      '관심 분야': { rich_text: [{ text: { content: area } }] },
      '상태': { select: { name: isNewsletter ? '구독 활성' : '신규 접수' } },
      '접수일': { date: { start: today } },
    };
    if (email) props['이메일'] = { email };
    if (phone) props['연락처'] = { phone_number: phone };

    const r = await fetch('https://api.notion.com/v1/pages', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + notionToken,
        'Notion-Version': '2022-06-28',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ parent: { database_id: dbId }, properties: props }),
    });
    results.notion = r.ok ? 'created' : 'error_' + r.status;
  }

  // Optional Stibee subscriber sync for newsletter signups
  const stibeeKey = process.env.STIBEE_API_KEY || '';
  const stibeeListId = process.env.STIBEE_LIST_ID || '';
  if (isNewsletter && email && stibeeKey && stibeeListId) {
    const sr = await fetch('https://api.stibee.com/v1/lists/' + stibeeListId + '/subscribers', {
      method: 'POST',
      headers: { AccessToken: stibeeKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventOccuredBy: 'SUBSCRIBER',
        confirmEmailYN: 'N',
        subscribers: [{ email, name: nameTitle, org: orgName, segment }],
      }),
    });
    results.stibee = sr.ok ? 'subscribed' : 'error_' + sr.status;
  }

  return res.status(200).json({ success: true, ...results });
};
