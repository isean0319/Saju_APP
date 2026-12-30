// === saju-study v19 : app.js (UI, Multi-Profile Vault, 4-Tab IA, Learning Deep Links) ===
    function getActiveFamilyData() {
      const pf = state.profile || DEFAULT_PROFILE;
      const rawSelf = calculateSajuFromSolar(pf.self, []);
      const rawSpouse = (pf.spouse && pf.spouse.enabled && pf.spouse.date)
        ? calculateSajuFromSolar(pf.spouse, [])
        : null;
      const commonBranches = getCommonBranchesFromPair(rawSelf, rawSpouse);
      const selfChart = calculateSajuFromSolar(pf.self, commonBranches);
      const spouseChart = rawSpouse ? calculateSajuFromSolar(pf.spouse, commonBranches) : null;
      const childChart = (pf.child && pf.child.enabled && pf.child.date)
        ? calculateSajuFromSolar({ name: pf.child.name || '자녀', date: pf.child.date, time: pf.child.time || '12:00', timeUnknown: pf.child.timeUnknown !== undefined ? !!pf.child.timeUnknown : true, seoulOffset: true }, [])
        : null;
      return { profile: pf, selfChart, spouseChart, childChart, commonBranches };
    }


    function buildIljinTip(iljin) {
      const { selfChart, spouseChart, commonBranches } = getActiveFamilyData();
      const sInfo = CHAR_INFO[iljin.stem];
      const bInfo = CHAR_INFO[iljin.branch];
      let note = `${sInfo.img}(${iljin.stem})과 ${bInfo.img}(${iljin.branch})가 만난 날입니다.`;
      const gwiin = CHEON_EUL_MAP[selfChart.dayStem] || [];
      if (gwiin.includes(iljin.branch)) {
        note += ` ${escapeAttr(selfChart.name)}님의 천을귀인 글자(${iljin.branch})가 찾아온 날이라 따뜻하고 든든한 흐름과 잘 어울립니다.`;
      } else if (commonBranches.includes(iljin.branch)) {
        note += ` 두 사람에게 공통으로 들어 있는 지지(${iljin.branch})가 떠 있는 날이라 서로의 컨디션을 먼저 챙기면 편안합니다.`;
      } else if (iljin.stem === selfChart.dayStem || (spouseChart && iljin.stem === spouseChart.dayStem)) {
        note += ` 명식의 주인공 글자(${iljin.stem})가 떠 있는 날이라 평소보다 내 마음을 차분히 들여다보기 좋습니다.`;
      } else if (STEM_EL[iljin.stem] === selfChart.lowEl || BRANCH_EL[iljin.branch] === selfChart.lowEl) {
        note += ` ${escapeAttr(selfChart.name)}님 원국에 적은 ${EL_NAME[selfChart.lowEl]} 기운을 자연스럽게 보태 주는 반가운 날이에요.`;
      } else {
        note += ' 오늘 하루 중 10분만 온전히 쉬어 가며 천천히 마음을 정리해 보세요.';
      }
      return note;
    }

    function computeTodayFortuneData(iljin, dateStr) {
      const { profile, selfChart, spouseChart, childChart, commonBranches } = getActiveFamilyData();
      const targetDate = dateStr || getTodayKST();
      const ds = selfChart.dayStem;
      const db = selfChart.dayBranch;
      const lowEl = selfChart.lowEl || 'water';
      const sEl = STEM_EL[iljin.stem] || 'wood';
      const bEl = BRANCH_EL[iljin.branch] || 'wood';

      const sGod = (ds && iljin.stem) ? getTenGod(ds, iljin.stem) : '';
      const bMain = BRANCH_MAIN_STEM[iljin.branch];
      const bGod = (ds && bMain) ? getTenGod(ds, bMain) : '';

      const gwiinList = CHEON_EUL_MAP[ds] || [];
      const isGwiin = gwiinList.includes(iljin.branch);
      const isYukhap = !!(db && pairKey(db, iljin.branch, BRANCH_YUKHAP));
      const isBanhap = !!(db && pairKey(db, iljin.branch, BRANCH_BANHAP));
      const isChung = !!(db && pairIn(db, iljin.branch, BRANCH_CHUNG));
      const isWonjin = !!(db && pairIn(db, iljin.branch, BRANCH_WONJIN));
      const isSameStem = iljin.stem === ds;
      const isSameBranch = iljin.branch === db;
      const isCommonBranch = !!(commonBranches && commonBranches.includes(iljin.branch));
      const hasLowEl = (sEl === lowEl || bEl === lowEl);

      const tags = [];
      if (isGwiin) tags.push({ label: '천을귀인', good: true });
      if (isYukhap) tags.push({ label: '일지 육합', good: true });
      else if (isBanhap) tags.push({ label: '일지 반합', good: true });
      if (hasLowEl) tags.push({ label: `${EL_NAME[lowEl]} 보완`, good: true });
      if (isSameStem) tags.push({ label: '일간 동주', good: true });
      if (isCommonBranch) tags.push({ label: '공통 지지', good: false });
      if (isChung) tags.push({ label: '일지 충', good: false });
      if (isWonjin) tags.push({ label: '일지 원진', good: false });

      const godHeadline = {
        '비견': '내 속도를 지키며 차분히 중심을 잡는 날',
        '겁재': '주변 흐름을 살피며 선택과 집중을 챙기는 날',
        '식신': '소소한 즐거움과 표현력이 편안하게 열리는 날',
        '상관': '묵혀 둔 생각과 감각을 가볍게 꺼내기 좋은 날',
        '편재': '움직임이 경쾌하고 새로운 실마리가 보이는 날',
        '정재': '일상의 균형과 현실적인 정리가 잘 맞는 날',
        '편관': '한 박자 늦추면 오히려 단단해지는 정리의 날',
        '정관': '질서와 약속을 차근차근 챙기기 편안한 날',
        '편인': '조용한 관찰과 짧은 공부가 깊이 남는 날',
        '정인': '따뜻한 배려와 든든한 도움이 어울리는 날'
      };
      const headline = godHeadline[sGod] || '마음을 천천히 고르며 하루를 여는 날';

      const clamp = (n) => Math.max(62, Math.min(95, Math.round(n)));
      const workBase = ['정관', '정인', '식신', '편인', '비견'].includes(sGod) ? 84 : (['상관', '편재', '정재'].includes(sGod) ? 81 : 76);
      const relBase = isGwiin ? 88 : (isYukhap ? 86 : (isBanhap ? 83 : (isChung ? 69 : (isWonjin ? 71 : 78))));
      const restBase = hasLowEl ? 85 : (isChung || isWonjin ? 70 : (isSameBranch ? 77 : 79));

      const workScore = clamp(workBase + (hasLowEl ? 4 : 0) + (isGwiin ? 3 : 0) - (isChung ? 4 : 0));
      const relScore = clamp(relBase + (isCommonBranch ? 2 : 0) - (isWonjin ? 2 : 0));
      const restScore = clamp(restBase + (isGwiin ? 3 : 0) + (sEl === bEl ? 2 : 0));
      const totalScore = clamp((workScore + relScore + restScore) / 3);

      const workDesc = {
        '비견': '혼자 집중하는 짧은 시간에 효율이 잘 오릅니다. 할 일을 2~3개로 줄이면 훨씬 가볍습니다.',
        '겁재': '주변 속도에 휩쓸리기 쉬우니 오늘 꼭 끝낼 한 가지만 먼저 챙겨 보세요.',
        '식신': '억지로 밀어붙이기보다 즐겁게 손이 가는 일부터 시작하면 흐름이 부드럽습니다.',
        '상관': '아이디어를 메모하고 표현하기 좋은 날입니다. 중요한 전송 전에는 한 번만 다시 읽어 보세요.',
        '편재': '가벼운 정리·이동·새 정보 탐색에 잘 어울립니다. 큰 결정은 하루 정도 여유를 두어도 좋습니다.',
        '정재': '미뤄 둔 생활 정리나 지출·일정 점검을 차분히 마무리하기 딱 좋은 날입니다.',
        '편관': '부담되는 일은 잘게 쪼개 하나씩 처리하면 긴장이 훨씬 쉽게 풀립니다.',
        '정관': '차례대로 챙기고 약속 시간을 지킬수록 신뢰와 안정감이 편안하게 쌓입니다.',
        '편인': '익숙한 공부에 새로운 관점을 더해 보기 좋은 날입니다. 조용한 환경이 집중에 도움이 됩니다.',
        '정인': '기초를 다시 보거나 도움을 주고받기 좋습니다. 혼자 끌어안지 말고 가볍게 물어보세요.'
      }[sGod] || '서두르지 않고 눈앞의 한 가지부터 차근차근 정리하기 좋은 날입니다.';

      const relDesc = isGwiin
        ? '천을귀인이 머문 날이라 따뜻한 배려와 반가운 대화가 자연스럽게 이어지기 쉽습니다.'
        : isYukhap || isBanhap
          ? '마음을 맞추기 편안한 기운입니다. 먼저 안부 한마디 건네 보면 분위기가 한결 부드러워집니다.'
          : isChung
            ? '생각이나 일정의 온도 차가 생기기 쉬우니, 중요한 대화는 한 박자 쉬어 천천히 나눠 보세요.'
            : isWonjin
              ? '사소한 말투가 길게 남기 쉬운 날입니다. 서운한 점은 짧고 부드럽게 풀면 금방 가벼워집니다.'
              : isCommonBranch
                ? '가까운 사람과 공통 글자가 겹친 날이라 서로의 피로와 컨디션을 먼저 챙기면 편안합니다.'
                : '크게 애쓰지 않아도 무난하게 어울리는 흐름입니다. 가벼운 칭찬이나 고마움을 표현해 보세요.';

      const restDesc = hasLowEl
        ? `내 원국에 적은 ${EL_NAME[lowEl]} 기운이 오늘 자연스럽게 보태집니다. 몸과 마음이 한결 덜 뻑뻑할 수 있어요.`
        : isChung || isWonjin
          ? '감정 소모나 피로가 쌓이기 쉬운 날이니, 저녁에는 자극을 줄이고 일찍 쉬어 가는 편이 좋습니다.'
          : '큰 무리 없이 리듬을 지키기 좋은 날입니다. 식사 사이 물 한 잔과 짧은 스트레칭을 챙겨 보세요.';

      const luckyMap = {
        wood: { color: '올리브 · 세이지 그린', time: '오전 7~9시 (아침 산책·환기)', habit: '창문 열고 크게 숨 고른 뒤 오늘의 책갈피 문장 1줄 읽기' },
        fire: { color: '웜 코랄 · 테라코타', time: '오전 11시~오후 1시 (햇살 휴식)', habit: '고마웠던 일이나 기분 좋은 기억을 짧게 한 줄 메모하기' },
        earth: { color: '오트밀 · 베이지', time: '오후 2~4시 (리듬 정돈)', habit: '책상이나 가방 속 물건 하나만 제자리에 깔끔하게 두기' },
        metal: { color: '아이보리 · 라이트 실버', time: '오후 5~7시 (하루 마무리)', habit: '안 보는 탭·알림을 가볍게 정리하고 머릿속 비우기' },
        water: { color: '딥 네이비 · 슬레이트 블루', time: '오후 9~11시 (조용한 이완)', habit: '따뜻한 물이나 차 한 잔 마시며 화면에서 10분 떨어지기' }
      };
      const lucky = luckyMap[lowEl] || luckyMap.water;

      const familyNotes = [];
      const checkMember = (label, ch) => {
        if (!ch || !ch.dayStem || !ch.dayBranch) return;
        const mg = CHEON_EUL_MAP[ch.dayStem] || [];
        if (mg.includes(iljin.branch)) familyNotes.push(`${escapeAttr(label)}: 천을귀인 날이라 편안하고 든든한 흐름이에요.`);
        else if (pairKey(ch.dayBranch, iljin.branch, BRANCH_YUKHAP)) familyNotes.push(`${escapeAttr(label)}: 일지 육합으로 호흡이 잘 맞는 날이에요.`);
        else if (pairIn(ch.dayBranch, iljin.branch, BRANCH_CHUNG)) familyNotes.push(`${escapeAttr(label)}: 일정·컨디션에 여유를 조금 더 두면 좋아요.`);
        else if (STEM_EL[iljin.stem] === ch.lowEl || BRANCH_EL[iljin.branch] === ch.lowEl) familyNotes.push(`${escapeAttr(label)}: 적은 ${EL_NAME[ch.lowEl]} 기운이 자연스럽게 채워져요.`);
      };
      if (spouseChart) checkMember(spouseChart.name || '배우자', spouseChart);
      const extraChildren = Array.isArray(profile.children) ? profile.children : [];
      if (extraChildren.length > 0) {
        extraChildren.forEach((c, idx) => {
          if (c && c.enabled && c.date) {
            const cc = calculateSajuFromSolar({
              name: c.name || `자녀${idx + 1}`,
              date: c.date,
              time: c.time || '12:00',
              timeUnknown: c.timeUnknown !== undefined ? !!c.timeUnknown : true,
              seoulOffset: true
            }, []);
            checkMember(cc.name || `자녀${idx + 1}`, cc);
          }
        });
      } else if (childChart) {
        checkMember(childChart.name || '자녀', childChart);
      }

      const scoreCards = [
        { label: '총운 흐름', score: totalScore, bar: '#2D6A4F', desc: `일간 ${ds} 기준 ${sGod}·${bGod} 기운이 어우러지는 하루입니다.` },
        { label: '일 · 집중', score: workScore, bar: '#2E5B88', desc: workDesc },
        { label: '관계 · 대화', score: relScore, bar: '#C6922B', desc: relDesc },
        { label: '컨디션 · 휴식', score: restScore, bar: '#C85A32', desc: restDesc }
      ];

      return {
        dateStr: targetDate,
        iljin,
        selfName: selfChart.name || '나',
        ds,
        lowEl,
        sGod,
        bGod,
        isGwiin,
        isYukhap,
        isBanhap,
        isChung,
        isWonjin,
        hasLowEl,
        tags,
        headline,
        totalScore,
        workScore,
        relScore,
        restScore,
        scoreCards,
        lucky,
        familyNotes,
        tipText: buildIljinTip(iljin)
      };
    }

    function getBookmarks() {
      if (!Array.isArray(state.bookmarks)) state.bookmarks = [];
      return state.bookmarks;
    }

    function isBookmarked(key) {
      return getBookmarks().some(b => b.key === key);
    }

    function toggleBookmark(item) {
      const list = getBookmarks();
      const idx = list.findIndex(b => b.key === item.key);
      if (idx >= 0) {
        list.splice(idx, 1);
        saveState();
        return false;
      }
      list.unshift(Object.assign({}, item, { savedAt: getTodayKST() }));
      state.bookmarks = list.slice(0, 120);
      saveState();
      return true;
    }

    // v50: 일진 용어 한 줄 행동 팁 + 관련 강의 자동 매칭 + 접이식 12간지 시간표/오행 흐름 표
    const ILJIN_ACTION_TIPS = {
      '천을귀인': '도움을 청하거나 중요한 대화를 꺼내기 좋은 날입니다.',
      '일지 육합': '마음이 잘 맞는 흐름이라 약속·협업·화해에 유리합니다.',
      '일지 반합': '작은 접점이 커지기 쉬우니 먼저 가볍게 안부를 건네 보세요.',
      '일간 동주': '평소 내 색깔이 또렷해지는 날이라 주도적으로 정리하기 좋습니다.',
      '공통 지지': '가까운 사람과 컨디션·리듬이 겹치기 쉬워 쉬어 가는 배려가 편합니다.',
      '일지 충': '갑작스러운 변동이 생길 수 있으니 일정에 여유를 두고 천천히 답하세요.',
      '일지 원진': '사소한 말투가 신경 쓰이기 쉬워 결론은 한 박자 미루는 편이 낫습니다.'
    };

    function getIljinTagTip(label) {
      if (!label) return '';
      if (ILJIN_ACTION_TIPS[label]) return ILJIN_ACTION_TIPS[label];
      if (label.includes('보완')) return '내 원국에 적은 기운이 보태지는 날이라 몸과 마음이 덜 뻑뻑합니다.';
      return '';
    }

    function findRelatedLessonForIljin(tags) {
      if (typeof LESSONS === 'undefined' || !Array.isArray(LESSONS) || !LESSONS.length) return null;
      const labels = (tags || []).map(t => t.label || '').join(' ');
      const rules = [
        { test: /천을귀인/, kw: ['천을귀인', '귀인'] },
        { test: /일지 육합|일지 반합/, kw: ['육합', '삼합', '반합', '합('] },
        { test: /일지 충|일지 원진/, kw: ['원진', '충(', '형·충'] },
        { test: /일간 동주/, kw: ['일간', '천간'] },
        { test: /보완/, kw: ['오행', '보완'] }
      ];
      for (const r of rules) {
        if (r.test.test(labels)) {
          const hit = LESSONS.find(l => r.kw.some(k => (l.title || '').includes(k) || (l.summary || '').includes(k)));
          if (hit) return hit;
        }
      }
      return LESSONS.find(l => (l.title || '').includes('오행')) || LESSONS[0];
    }

    function getCurrentKSTHourBranchIdx() {
      const now = new Date();
      const kst = new Date(now.getTime() + (9 * 60 + now.getTimezoneOffset()) * 60000);
      const mins = kst.getHours() * 60 + kst.getMinutes();
      return Math.floor((mins + 60) / 120) % 12;
    }

    function buildTodayHourTableAndElFlowHTML(iljin, d) {
      const dayStemIdx = STEMS.indexOf(iljin.stem);
      const dayBranchIdx = BRANCHES.indexOf(iljin.branch);
      const _famV52 = (typeof getActiveFamilyData === 'function') ? getActiveFamilyData() : null;
      const selfChart = (_famV52 && _famV52.selfChart) ? _famV52.selfChart : null;
      const ds = (selfChart && selfChart.dayStem) ? selfChart.dayStem : iljin.stem;
      const nowBIdx = getCurrentKSTHourBranchIdx();
      const hourRanges = ['23~01','01~03','03~05','05~07','07~09','09~11','11~13','13~15','15~17','17~19','19~21','21~23'];
      const dayStemGroup = dayStemIdx >= 0 ? (dayStemIdx % 5) : 0;

      const hourCells = BRANCHES.map((br, bIdx) => {
        const sIdx = (dayStemGroup * 2 + bIdx) % 10;
        const st = STEMS[sIdx];
        const tGod = getTenGod(ds, st);
        const hasLow = (STEM_EL[st] === d.lowEl || BRANCH_EL[br] === d.lowEl);
        const isNow = (bIdx === nowBIdx);
        const boxCls = isNow
          ? 'bg-[#2D6A4F] text-white border-[#2D6A4F]'
          : (hasLow ? 'bg-[#E8F3EE] text-[#1E563E] border-[#B7DEC9]' : 'bg-[#FAF8F3] text-[#1F2421] border-[#E8E2D8]');
        const subCls = isNow ? 'text-white/80' : 'text-[#666E68]';
        return `<div class="rounded-lg border px-1.5 py-1.5 text-center ${boxCls}" data-hour-cell="${bIdx}">
          <div class="text-[9px] font-semibold ${subCls}">${hourRanges[bIdx]}${isNow ? ' · 지금' : ''}</div>
          <div class="hanja text-xs font-bold leading-tight mt-0.5">${st}${br}</div>
          <div class="text-[9px] font-medium mt-0.5 ${subCls}">${tGod}${hasLow && !isNow ? ' · 보완' : ''}</div>
        </div>`;
      }).join('');

      const els = selfChart && selfChart.elements ? selfChart.elements : { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
      const todayAdd = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
      if (STEM_EL[iljin.stem]) todayAdd[STEM_EL[iljin.stem]]++;
      if (BRANCH_EL[iljin.branch]) todayAdd[BRANCH_EL[iljin.branch]]++;
      const elCols = EL_ORDER.map(k => {
        const add = todayAdd[k];
        const isLow = (k === d.lowEl);
        return `<div class="rounded-lg border px-1 py-1.5 text-center ${isLow ? 'bg-[#E8F3EE] border-[#B7DEC9]' : 'bg-[#FAF8F3] border-[#E8E2D8]'}">
          <div class="text-[10px] font-bold ${isLow ? 'text-[#1E563E]' : 'text-[#48504B]'}">${EL_NAME[k]}${isLow ? '★' : ''}</div>
          <div class="text-xs font-bold text-[#1F2421] mt-0.5">${els[k] || 0}${add ? `<span class="text-[#2D6A4F]">+${add}</span>` : ''}</div>
        </div>`;
      }).join('');

      return `
        <details id="v50-hour-el-details" class="rounded-xl bg-white border border-[#E8E2D8] px-3.5 py-2.5">
          <summary class="flex items-center justify-between gap-2 text-xs font-bold text-[#2D6A4F] cursor-pointer">
            <span>12간지 시간표 · 오늘의 오행 흐름 표</span>
            <span class="text-[10px] text-[#666E68]">펼쳐보기 ▾</span>
          </summary>
          <div class="pt-3 mt-2 border-t border-[#E8E2D8] space-y-3">
            <div class="space-y-1.5">
              <div class="flex items-center justify-between gap-2 text-[10px] text-[#666E68]">
                <span class="font-bold text-[#1F2421]">오늘의 오행 흐름 (내 원국 + 오늘 일진)</span>
                <span>★ 보완 오행</span>
              </div>
              <div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;">${elCols}</div>
            </div>
            <div class="space-y-1.5">
              <div class="flex items-center justify-between gap-2 text-[10px] text-[#666E68]">
                <span class="font-bold text-[#1F2421]">12간지 시간표 (오서둔법 · 한국 시각)</span>
                <span>초록: 보완 오행 시간</span>
              </div>
              <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;">${hourCells}</div>
            </div>
            <div class="space-y-1 pt-1 border-t border-[#E8E2D8]">
              <div class="text-[10px] font-bold text-[#1F2421]">오늘의 용어 한 줄 팁</div>
              ${d.tags.length ? d.tags.map(t => `<div class="text-[10px] text-[#48504B] leading-relaxed">· <strong>${t.label}</strong>: ${getIljinTagTip(t.label)}</div>`).join('') : '<div class="text-[10px] text-[#666E68]">오늘은 크게 부딪히지 않는 무난한 평온일입니다.</div>'}
            </div>
          </div>
        </details>`;
    }

    function buildTodayFortuneHTML(iljin) {
      const todayStr = getTodayKST();
      const d = computeTodayFortuneData(iljin, todayStr);
      const bmKey = `fortune:${todayStr}:${d.iljin.stem}${d.iljin.branch}`;
      const bmActive = isBookmarked(bmKey);

      const tagHtml = d.tags.slice(0, 4).map(t =>
        `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${t.good ? 'bg-white/20 text-white' : 'bg-[#FFF0E6] text-[#9E3F24]'}" style="${t.good ? '' : 'background:#FFF0E6;color:#9E3F24;'}">${t.label}</span>`
      ).join('');

      return `
        <article id="today-fortune-card" class="bg-white rounded-2xl border border-[#E8E2D8] overflow-hidden shadow-sm">
          <div class="bg-[#2D6A4F] text-white p-4 sm:p-5 space-y-2">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="w-6 h-6 rounded-full bg-white/20 text-white text-xs font-bold flex items-center justify-center shrink-0">3</span>
              <h3 class="text-sm sm:text-base font-bold">오늘의 운세</h3>
              <span class="text-[11px] font-semibold bg-white/15 px-2 py-0.5 rounded-full ml-auto">${escapeAttr(d.iljin.full)}</span>
            </div>
            <div class="flex items-center gap-2 flex-wrap pt-0.5">
              <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#FAF8F3] text-[#1F2421] text-xs font-bold">
                <span class="hanja">${d.iljin.stem}${d.iljin.branch}</span>
                <span class="text-[10px] font-medium text-[#4A524C]">${d.sGod}${d.bGod ? '·' + d.bGod : ''}</span>
              </span>
              ${tagHtml}
            </div>
            <div class="text-sm sm:text-base font-bold leading-snug pt-0.5">${escapeAttr(d.selfName)}님의 오늘: ${d.headline}</div>
          </div>

          <div class="p-4 sm:p-5 space-y-3.5">
            <div class="flex items-center gap-2 flex-wrap">
              <button type="button" id="btn-open-iljin-cal" class="px-2.5 py-1.5 rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] text-[11px] font-bold text-[#1F2421] cursor-pointer">월간 일진 달력</button>
              <button type="button" id="btn-save-fortune-card" class="px-2.5 py-1.5 rounded-xl bg-[#E8F3EE] border border-[#B7DEC9] text-[11px] font-bold text-[#1E563E] cursor-pointer">책갈피 카드 저장</button>
              <button type="button" id="btn-bm-today-fortune" class="px-2.5 py-1.5 rounded-xl border text-[11px] font-bold cursor-pointer ${bmActive ? 'bg-[#C6922B] text-white border-[#C6922B]' : 'bg-white text-[#666E68] border-[#E8E2D8]'}">${bmActive ? '책갈피됨 ✓' : '운세 책갈피'}</button>
            </div>

            <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed text-[#2C332E]">
              <span class="font-bold text-[#2D6A4F]">오늘 일진 포인트 · </span>${d.tipText}
            </div>

            <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;">
              ${d.scoreCards.map(sc => `
                <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-2.5 space-y-1">
                  <div class="flex items-center justify-between text-[11px] gap-1">
                    <span class="font-bold text-[#1F2421]">${sc.label}</span>
                    <span class="font-bold shrink-0" style="color:${sc.bar};">${sc.score}점</span>
                  </div>
                  <div class="w-full h-1.5 rounded-full bg-[#E8E2D8] overflow-hidden">
                    <div class="h-full rounded-full" style="width:${sc.score}%;background:${sc.bar};"></div>
                  </div>
                  <p class="text-[10px] text-[#48504B] leading-snug">${sc.desc}</p>
                </div>
              `).join('')}
            </div>

            <div class="rounded-xl bg-[#E8F3EE] border border-[#B7DEC9] p-3.5 space-y-2">
              <div class="text-xs font-bold text-[#1E563E]">오늘의 작은 행운 포인트 (${EL_NAME[d.lowEl]} 보완 중심)</div>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] leading-relaxed text-[#2C332E]">
                <div class="rounded-lg bg-white border border-[#B7DEC9] px-2.5 py-2">
                  <div class="text-[10px] font-bold text-[#2D6A4F]">어울리는 색</div>
                  <div class="font-medium mt-0.5">${d.lucky.color}</div>
                </div>
                <div class="rounded-lg bg-white border border-[#B7DEC9] px-2.5 py-2">
                  <div class="text-[10px] font-bold text-[#2D6A4F]">추천 시간대</div>
                  <div class="font-medium mt-0.5">${d.lucky.time}</div>
                </div>
                <div class="rounded-lg bg-white border border-[#B7DEC9] px-2.5 py-2">
                  <div class="text-[10px] font-bold text-[#2D6A4F]">오늘의 10분 습관</div>
                  <div class="font-medium mt-0.5">${d.lucky.habit}</div>
                </div>
              </div>
            </div>

            ${d.familyNotes.length ? `
              <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] px-3.5 py-2.5 space-y-1">
                <div class="text-[11px] font-bold text-[#666E68]">함께 보는 가족 한 줄</div>
                <ul class="space-y-0.5 text-[11px] text-[#343B37] leading-relaxed">
                  ${d.familyNotes.map(fn => `<li>· ${fn}</li>`).join('')}
                </ul>
              </div>
            ` : ''}

            ${buildTodayHourTableAndElFlowHTML(d.iljin, d)}

            <p class="text-[10px] text-[#666E68] text-right">※ 전통 명리 일진 풀이를 일상 리듬으로 풀어낸 참고 가이드입니다.</p>
          </div>
        </article>
      `;
    }

    function wrapCanvasText(ctx, text, maxWidth) {
      const words = String(text || '').split(' ');
      const lines = [];
      let line = '';
      for (const word of words) {
        const test = line ? line + ' ' + word : word;
        if (ctx.measureText(test).width > maxWidth && line) {
          lines.push(line);
          line = word;
        } else {
          line = test;
        }
      }
      if (line) lines.push(line);
      return lines;
    }

    function downloadFortuneBookmarkCard(iljin, dateStr) {
      try {
        const d = computeTodayFortuneData(iljin, dateStr);
        const W = 1080, H = 1600;
        const canvas = document.createElement('canvas');
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext('2d');

        // Outer deep green background
        ctx.fillStyle = '#2D6A4F';
        ctx.fillRect(0, 0, W, H);

        // Cream bookmark paper shape with bottom notch
        const pad = 76;
        const x = pad, y = 76, w = W - pad * 2, h = H - 152;
        const notch = 68;
        ctx.beginPath();
        ctx.moveTo(x + 42, y);
        ctx.lineTo(x + w - 42, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + 42);
        ctx.lineTo(x + w, y + h);
        ctx.lineTo(x + w / 2, y + h - notch);
        ctx.lineTo(x, y + h);
        ctx.lineTo(x, y + 42);
        ctx.quadraticCurveTo(x, y, x + 42, y);
        ctx.closePath();
        ctx.fillStyle = '#FAF8F3';
        ctx.fill();

        // Top bookmark hole
        ctx.beginPath();
        ctx.arc(W / 2, y + 58, 18, 0, Math.PI * 2);
        ctx.fillStyle = '#2D6A4F';
        ctx.fill();

        // Brand title
        ctx.textAlign = 'center';
        ctx.fillStyle = '#2D6A4F';
        ctx.font = 'bold 34px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
        ctx.fillText('사주책갈피', W / 2, y + 135);

        ctx.fillStyle = '#666E68';
        ctx.font = '600 28px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
        ctx.fillText(`${d.dateStr} · ${d.iljin.full}`, W / 2, y + 185);

        // Pillar box
        ctx.fillStyle = '#E8F3EE';
        ctx.fillRect(W / 2 - 210, y + 225, 420, 150);
        ctx.strokeStyle = '#B7DEC9';
        ctx.lineWidth = 3;
        ctx.strokeRect(W / 2 - 210, y + 225, 420, 150);

        ctx.fillStyle = '#1E563E';
        ctx.font = 'bold 84px "Noto Serif CJK KR", "Batang", serif';
        ctx.fillText(`${d.iljin.stem}${d.iljin.branch}`, W / 2, y + 318);
        ctx.font = '600 26px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
        ctx.fillText(`${d.sGod}${d.bGod ? ' · ' + d.bGod : ''}`, W / 2, y + 358);

        // Relation tag strip
        const tagLine = d.tags.slice(0, 3).map(t => `#${t.label}`).join('   ') || '#오늘의일진';
        ctx.fillStyle = '#C85A32';
        ctx.font = 'bold 26px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
        ctx.fillText(tagLine, W / 2, y + 430);

        // Headline
        ctx.fillStyle = '#1F2421';
        ctx.font = 'bold 40px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
        const headLines = wrapCanvasText(ctx, `${d.selfName}님의 오늘`, w - 120);
        let cy = y + 510;
        headLines.forEach(ln => { ctx.fillText(ln, W / 2, cy); cy += 52; });
        ctx.font = 'bold 34px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
        ctx.fillStyle = '#2D6A4F';
        const subLines = wrapCanvasText(ctx, d.headline, w - 120);
        subLines.forEach(ln => { ctx.fillText(ln, W / 2, cy); cy += 48; });

        // Tip paragraph
        cy += 20;
        ctx.fillStyle = '#343B37';
        ctx.font = '500 26px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
        const tipPlain = String(d.tipText || '').replace(/<[^>]+>/g, '');
        wrapCanvasText(ctx, tipPlain, w - 140).slice(0, 4).forEach(ln => {
          ctx.fillText(ln, W / 2, cy);
          cy += 40;
        });

        // Divider
        cy += 24;
        ctx.strokeStyle = '#E8E2D8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + 80, cy);
        ctx.lineTo(x + w - 80, cy);
        ctx.stroke();

        // Score bars
        cy += 54;
        const barX = x + 90;
        const barW = w - 180;
        ctx.textAlign = 'left';
        d.scoreCards.forEach(sc => {
          ctx.fillStyle = '#1F2421';
          ctx.font = 'bold 28px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
          ctx.fillText(sc.label, barX, cy);
          ctx.textAlign = 'right';
          ctx.fillStyle = sc.bar;
          ctx.fillText(`${sc.score}점`, barX + barW, cy);
          ctx.textAlign = 'left';

          ctx.fillStyle = '#E8E2D8';
          ctx.fillRect(barX, cy + 16, barW, 18);
          ctx.fillStyle = sc.bar;
          ctx.fillRect(barX, cy + 16, barW * (sc.score / 100), 18);
          cy += 78;
        });

        // Lucky box
        cy += 18;
        ctx.fillStyle = '#E8F3EE';
        ctx.fillRect(barX, cy, barW, 195);
        ctx.fillStyle = '#1E563E';
        ctx.font = 'bold 26px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
        ctx.fillText(`오늘의 작은 행운 (${EL_NAME[d.lowEl]} 보완)`, barX + 30, cy + 48);
        ctx.fillStyle = '#2C332E';
        ctx.font = '500 24px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
        ctx.fillText(`색: ${d.lucky.color}`, barX + 30, cy + 94);
        ctx.fillText(`시간: ${d.lucky.time}`, barX + 30, cy + 132);
        const habitShort = d.lucky.habit.length > 26 ? d.lucky.habit.slice(0, 26) + '…' : d.lucky.habit;
        ctx.fillText(`습관: ${habitShort}`, barX + 30, cy + 170);

        // Five elements dots at bottom
        const dots = ['#2D6A4F', '#C85A32', '#C6922B', '#9AA5A0', '#2E5B88'];
        dots.forEach((col, i) => {
          ctx.beginPath();
          ctx.arc(W / 2 - 72 + i * 36, y + h - notch - 46, 8, 0, Math.PI * 2);
          ctx.fillStyle = col;
          ctx.fill();
        });

        const filename = `사주책갈피_오늘의운세_${d.dateStr}.png`;
        canvas.toBlob(async (blob) => {
          if (!blob) return showToast('카드 이미지를 만들지 못했어요.');
          try {
            const file = new File([blob], filename, { type: 'image/png' });
            if (navigator.canShare && navigator.canShare({ files: [file] })) {
              await navigator.share({ files: [file], title: '사주책갈피 · 오늘의 운세' });
              return;
            }
          } catch (shareErr) {
            if (shareErr && shareErr.name === 'AbortError') return;
          }
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 1500);
          showToast('오늘의 운세 책갈피 카드를 저장했어요!');
        }, 'image/png');
      } catch (e) {
        console.warn('bookmark card error', e);
        showToast('카드 저장 중 문제가 생겼어요.');
      }
    }

    function openBookmarksModal(filterType) {
      let modal = document.getElementById('bookmarks-modal');
      if (!modal) {
        modal = document.createElement('div');
        modal.id = 'bookmarks-modal';
        modal.style.cssText = 'position:fixed;inset:0;z-index:80;background:rgba(24,30,27,0.5);display:flex;align-items:flex-end;justify-content:center;padding:12px;';
        document.body.appendChild(modal);
      }
      const activeFilter = filterType || 'all';
      const all = getBookmarks();
      const filtered = activeFilter === 'all' ? all : all.filter(b => b.type === activeFilter);
      const counts = {
        all: all.length,
        fortune: all.filter(b => b.type === 'fortune').length,
        lesson: all.filter(b => b.type === 'lesson').length
      };
      const typeLabel = { fortune: '운세', lesson: '강의' };

      modal.innerHTML = `
        <div class="bg-[#FAF8F3] rounded-2xl border border-[#E8E2D8] shadow-sm w-full max-w-lg overflow-hidden" style="max-height:85vh;display:flex;flex-direction:column;">
          <div class="bg-[#2D6A4F] text-white px-4 py-3.5 flex items-center justify-between gap-2">
            <div>
              <div class="text-sm font-bold">내 책갈피 함</div>
              <div class="text-[11px] opacity-90">모아 둔 오늘의 운세와 강의를 언제든 다시 꺼내 보세요.</div>
            </div>
            <button type="button" id="bm-modal-close" class="px-2.5 py-1 rounded-lg bg-white/20 text-white text-xs font-bold cursor-pointer">닫기</button>
          </div>
          <div class="px-4 py-2.5 bg-white border-b border-[#E8E2D8] flex items-center gap-1.5 flex-wrap">
            ${[['all', '전체'], ['fortune', '운세'], ['lesson', '강의']].map(([k, lbl]) => `
              <button type="button" data-bm-filter="${k}" class="px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer ${activeFilter === k ? 'bg-[#2D6A4F] text-white border-[#2D6A4F]' : 'bg-[#FAF8F3] text-[#4A524C] border-[#E8E2D8]'}">${lbl} ${counts[k]}</button>
            `).join('')}
          </div>
          <div class="p-4 space-y-2.5" style="overflow-y:auto;">
            ${filtered.length ? filtered.map(b => `
              <div class="rounded-xl bg-white border border-[#E8E2D8] p-3 space-y-1.5">
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-1.5 min-w-0">
                    <span class="px-1.5 py-0.5 rounded-full text-[10px] font-bold ${b.type === 'fortune' ? 'bg-[#E8F3EE] text-[#1E563E]' : 'bg-[#FAF0E8] text-[#8A5A1A]'}">${typeLabel[b.type] || '기록'}</span>
                    <span class="text-xs font-bold text-[#1F2421] truncate">${escapeAttr(b.title || '')}</span>
                  </div>
                  <button type="button" data-bm-del="${escapeAttr(b.key)}" class="text-[10px] font-bold text-[#C84B31] cursor-pointer shrink-0">삭제</button>
                </div>
                ${b.summary ? `<p class="text-[11px] text-[#48504B] leading-relaxed">${escapeAttr(b.summary)}</p>` : ''}
                <div class="flex items-center justify-between text-[10px] text-[#666E68]">
                  <span>저장일: ${escapeAttr(b.savedAt || '')}</span>
                  ${b.lessonId ? `<button type="button" data-bm-goto="${escapeAttr(b.lessonId)}" class="font-bold text-[#2D6A4F] cursor-pointer">강의 열기 →</button>` : ''}
                </div>
              </div>
            `).join('') : `
              <div class="rounded-xl bg-white border border-[#E8E2D8] p-5 text-center space-y-1">
                <div class="text-xs font-bold text-[#1F2421]">아직 꽂아 둔 책갈피가 없어요.</div>
                <p class="text-[11px] text-[#666E68]">오늘의 운세나 마음에 드는 강의에서 <strong>책갈피</strong> 버튼을 눌러 보세요.</p>
              </div>
            `}
          </div>
        </div>
      `;
      modal.style.display = 'flex';
      modal.querySelector('#bm-modal-close')?.addEventListener('click', () => { modal.style.display = 'none'; });
      modal.addEventListener('click', (ev) => { if (ev.target === modal) modal.style.display = 'none'; }, { once: true });
      modal.querySelectorAll('[data-bm-filter]').forEach(btn => {
        btn.addEventListener('click', () => openBookmarksModal(btn.getAttribute('data-bm-filter')));
      });
      modal.querySelectorAll('[data-bm-del]').forEach(btn => {
        btn.addEventListener('click', () => {
          const key = btn.getAttribute('data-bm-del');
          state.bookmarks = getBookmarks().filter(b => b.key !== key);
          saveState();
          renderToday();
          openBookmarksModal(activeFilter);
        });
      });
      modal.querySelectorAll('[data-bm-goto]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.selectedLessonId = btn.getAttribute('data-bm-goto');
          state.activeTab = 'today';
          modal.style.display = 'none';
          saveState();
          renderToday();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      });
    }

    function openIljinCalendarModal(year, month, selectedDateStr) {
      const todayStr = getTodayKST();
      const [ty, tm] = todayStr.split('-').map(Number);
      const y = year || ty;
      const m = month || tm;
      const selDate = selectedDateStr || todayStr;

      let modal = document.getElementById('iljin-calendar-modal');
      if (!modal) {
        modal = document.createElement('div');
        modal.id = 'iljin-calendar-modal';
        modal.style.cssText = 'position:fixed;inset:0;z-index:80;background:rgba(24,30,27,0.5);display:flex;align-items:flex-end;justify-content:center;padding:12px;';
        document.body.appendChild(modal);
      }

      const firstDow = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
      const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
      const pad2 = (n) => String(n).padStart(2, '0');

      const cells = [];
      for (let i = 0; i < firstDow; i++) cells.push(`<div></div>`);
      for (let day = 1; day <= daysInMonth; day++) {
        const ds = `${y}-${pad2(m)}-${pad2(day)}`;
        const ij = getIljin(ds);
        const fd = computeTodayFortuneData(ij, ds);
        const isToday = ds === todayStr;
        const isSel = ds === selDate;
        const dots = [];
        if (fd.isGwiin || fd.isYukhap || fd.isBanhap) dots.push('#2D6A4F');
        if (fd.hasLowEl) dots.push('#C6922B');
        if (fd.isChung || fd.isWonjin) dots.push('#C84B31');
        cells.push(`
          <button type="button" data-cal-date="${ds}" class="rounded-lg border px-0.5 py-1 text-center cursor-pointer ${isSel ? 'bg-[#2D6A4F] text-white border-[#2D6A4F]' : (isToday ? 'bg-[#E8F3EE] text-[#1E563E] border-[#2D6A4F]' : 'bg-white text-[#1F2421] border-[#E8E2D8]')}">
            <div class="text-[11px] font-bold leading-tight">${day}</div>
            <div class="hanja text-[10px] leading-tight ${isSel ? 'text-white' : 'text-[#4A524C]'}">${ij.stem}${ij.branch}</div>
            <div style="height:7px;display:flex;justify-content:center;align-items:center;gap:2px;margin-top:2px;">
              ${dots.map(dc => `<span data-cal-dot="1" style="width:5px;height:5px;border-radius:999px;background:${isSel ? '#FAF8F3' : dc};display:inline-block;"></span>`).join('')}
            </div>
          </button>
        `);
      }

      const selIljin = getIljin(selDate);
      const selData = computeTodayFortuneData(selIljin, selDate);
      const selBmKey = `fortune:${selDate}:${selIljin.stem}${selIljin.branch}`;
      const selBmActive = isBookmarked(selBmKey);
      const relLesson = findRelatedLessonForIljin(selData.tags);

      const prevM = m === 1 ? { y: y - 1, m: 12 } : { y, m: m - 1 };
      const nextM = m === 12 ? { y: y + 1, m: 1 } : { y, m: m + 1 };

      modal.innerHTML = `
        <div class="bg-[#FAF8F3] rounded-2xl border border-[#E8E2D8] shadow-sm w-full max-w-lg overflow-hidden" style="max-height:90vh;display:flex;flex-direction:column;">
          <div class="bg-[#2D6A4F] text-white px-4 py-3 flex items-center justify-between gap-2">
            <div class="text-sm font-bold">월간 일진 달력 · ${escapeAttr(selData.selfName)}님 기준</div>
            <button type="button" id="cal-modal-close" class="px-2.5 py-1 rounded-lg bg-white/20 text-white text-xs font-bold cursor-pointer">닫기</button>
          </div>
          <div class="p-3.5 space-y-3" style="overflow-y:auto;">
            <div class="flex items-center justify-between gap-2">
              <button type="button" id="cal-prev-m" class="px-2.5 py-1 rounded-lg bg-white border border-[#E8E2D8] text-xs font-bold text-[#1F2421] cursor-pointer">이전 달</button>
              <div class="text-sm font-bold text-[#1F2421]">${y}년 ${m}월</div>
              <button type="button" id="cal-next-m" class="px-2.5 py-1 rounded-lg bg-white border border-[#E8E2D8] text-xs font-bold text-[#1F2421] cursor-pointer">다음 달</button>
            </div>
            <div class="flex items-center gap-2.5 flex-wrap text-[10px] text-[#666E68] justify-center">
              <span class="inline-flex items-center gap-1"><span style="width:7px;height:7px;border-radius:999px;background:#2D6A4F;display:inline-block;"></span>귀인·합</span>
              <span class="inline-flex items-center gap-1"><span style="width:7px;height:7px;border-radius:999px;background:#C6922B;display:inline-block;"></span>보완 오행</span>
              <span class="inline-flex items-center gap-1"><span style="width:7px;height:7px;border-radius:999px;background:#C84B31;display:inline-block;"></span>충·원진 유의</span>
              <span class="inline-flex items-center gap-1"><span style="width:7px;height:7px;border-radius:999px;border:1px solid #CFC9BE;display:inline-block;"></span>점 없음: 평온·무난</span>
            </div>
            <div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;">
              ${['일','월','화','수','목','금','토'].map(w => `<div class="text-center text-[10px] font-bold text-[#666E68] pb-1">${w}</div>`).join('')}
              ${cells.join('')}
            </div>

            <div class="rounded-xl bg-white border border-[#E8E2D8] p-3.5 space-y-2">
              <div class="flex items-center justify-between gap-2 flex-wrap">
                <div class="text-xs font-bold text-[#1F2421]">${selDate} · <span class="hanja">${selIljin.stem}${selIljin.branch}</span> (${selData.sGod}${selData.bGod ? '·' + selData.bGod : ''})</div>
                <span class="text-xs font-bold text-[#2D6A4F]">총운 ${selData.totalScore}점</span>
              </div>
              <div class="text-xs font-bold text-[#2D6A4F]">${selData.headline}</div>
              <p class="text-[11px] text-[#48504B] leading-relaxed">${selData.tipText}</p>
              <div class="flex items-center gap-1.5 flex-wrap pt-1">
                ${selData.tags.map(t => `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${t.good ? 'bg-[#E8F3EE] text-[#1E563E]' : 'bg-[#FFF0E6] text-[#9E3F24]'}" style="${t.good ? '' : 'background:#FFF0E6;color:#9E3F24;'}">${t.label}</span>`).join('')}
              </div>
              ${selData.tags.length ? `<div class="rounded-lg bg-[#FAF8F3] border border-[#E8E2D8] px-2.5 py-2 space-y-0.5">${selData.tags.map(t => `<div class="text-[10px] text-[#48504B] leading-relaxed">· <strong>${t.label}</strong>: ${getIljinTagTip(t.label)}</div>`).join('')}</div>` : `<div class="text-[10px] text-[#666E68]">· 특별한 충돌 없는 평온한 날입니다. 밀린 공부를 가볍게 이어 가 보세요.</div>`}
              <div class="flex items-center gap-2 pt-1 flex-wrap">
                <button type="button" id="cal-save-card" class="px-2.5 py-1.5 rounded-lg bg-[#E8F3EE] border border-[#B7DEC9] text-[11px] font-bold text-[#1E563E] cursor-pointer">이 날 카드 저장</button>
                <button type="button" id="cal-bm-toggle" class="px-2.5 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer ${selBmActive ? 'bg-[#C6922B] text-white border-[#C6922B]' : 'bg-white text-[#666E68] border-[#E8E2D8]'}">${selBmActive ? '책갈피됨 ✓' : '책갈피'}</button>
                ${relLesson ? `<button type="button" id="cal-goto-lesson" data-rel-lesson="${relLesson.id}" class="px-2.5 py-1.5 rounded-lg bg-[#FAF8F3] border border-[#E8E2D8] text-[11px] font-bold text-[#2D6A4F] cursor-pointer">관련 강의 →</button>` : ''}
              </div>
              ${relLesson ? `<div class="text-[10px] text-[#666E68]">추천 복습: ${escapeAttr(formatLessonTag(relLesson.tag, 'short') ? formatLessonTag(relLesson.tag, 'short') + ' · ' : '')}${escapeAttr(relLesson.title)}</div>` : ''}
            </div>
          </div>
        </div>
      `;
      modal.style.display = 'flex';
      modal.querySelector('#cal-modal-close')?.addEventListener('click', () => { modal.style.display = 'none'; });
      modal.addEventListener('click', (ev) => { if (ev.target === modal) modal.style.display = 'none'; }, { once: true });
      modal.querySelector('#cal-prev-m')?.addEventListener('click', () => openIljinCalendarModal(prevM.y, prevM.m, `${prevM.y}-${pad2(prevM.m)}-01`));
      modal.querySelector('#cal-next-m')?.addEventListener('click', () => openIljinCalendarModal(nextM.y, nextM.m, `${nextM.y}-${pad2(nextM.m)}-01`));
      modal.querySelectorAll('[data-cal-date]').forEach(btn => {
        btn.addEventListener('click', () => openIljinCalendarModal(y, m, btn.getAttribute('data-cal-date')));
      });
      modal.querySelector('#cal-save-card')?.addEventListener('click', () => downloadFortuneBookmarkCard(selIljin, selDate));
      modal.querySelector('#cal-bm-toggle')?.addEventListener('click', () => {
        const added = toggleBookmark({
          key: selBmKey,
          type: 'fortune',
          title: `${selDate} ${selIljin.stem}${selIljin.branch}일 (${selData.sGod})`,
          summary: `${selData.headline} · 총운 ${selData.totalScore}점`
        });
        showToast(added ? '이 날의 운세를 책갈피에 꽂았어요!' : '책갈피에서 뺐어요.');
        renderToday();
        openIljinCalendarModal(y, m, selDate);
      });
      modal.querySelector('#cal-goto-lesson')?.addEventListener('click', (ev) => {
        const lid = ev.currentTarget.getAttribute('data-rel-lesson');
        if (!lid) return;
        state.selectedLessonId = lid;
        saveState();
        modal.style.display = 'none';
        if (typeof switchTab === 'function') switchTab('today');
        renderAll();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    function buildPersonalizedLesson(lesson, familyData) {
      const { profile, selfChart, spouseChart, childChart, commonBranches } = familyData;
      const dInfo = CHAR_INFO[selfChart.dayStem];
      const mInfo = CHAR_INFO[selfChart.monthBranch];
      const gwiinList = CHEON_EUL_MAP[selfChart.dayStem] || [];
      const selfGwiinInChart = selfChart.pillars.filter(p => p.branch && gwiinList.includes(p.branch)).map(p => `${p.label} ${p.branch}`);
      const spouseDInfo = spouseChart ? CHAR_INFO[spouseChart.dayStem] : null;
      const topEl = selfChart.topEl;
      const lowEl = selfChart.lowEl;
      const textBlob = `${lesson.title} ${lesson.tag} ${lesson.group}`;

      // Deterministic helper to rotate 3-option MC choices by lesson id
      const lessonNum = parseInt((lesson.id.split('-')[1] || '1'), 10) || 1;
      function makeMC(type, q, correct, distractors, explain) {
        const uniq = [correct, ...distractors.filter(d => d !== correct)].slice(0, 3);
        const shift = (lessonNum + lesson.title.length) % uniq.length;
        const options = uniq.slice(shift).concat(uniq.slice(0, shift));
        const answer = (uniq.length - shift) % uniq.length;
        return { type, q, options, answer, explain };
      }

      // Keep every lesson's own practice guide first, then append relevant personal chart context
      let personalNote = '';
      if (textBlob.includes('4기둥') || textBlob.includes('만세력') || textBlob.includes('생활 자리')) {
        personalNote = `${escapeAttr(selfChart.name)}님의 주인공(일간)은 ${dInfo.img}인 <strong>${selfChart.dayStem}(${dInfo.ko})</strong>이고, 계절(월지)은 <strong>${mInfo.img}(${selfChart.monthBranch})</strong>입니다.`;
        if (spouseChart) {
          personalNote += ` 함께 보는 ${escapeAttr(spouseChart.name)}님은 <strong>${spouseChart.dayStem}(${spouseDInfo.ko})</strong>이며 공통 지지는 <strong>${commonBranches.length ? commonBranches.join('·') : '없음'}</strong>입니다.`;
        }
      } else if (textBlob.includes('천간합') || textBlob.includes('화격')) {
        const stemPairs = [['甲','己','갑기합'],['乙','庚','을경합'],['丙','辛','병신합'],['丁','壬','정임합'],['戊','癸','무계합']];
        const myStems = selfChart.pillars.filter(p => p.stem).map(p => `${p.label} ${p.stem}`);
        const stemChars = selfChart.pillars.filter(p => p.stem).map(p => p.stem);
        const foundHap = stemPairs.filter(([a,b]) => stemChars.includes(a) && stemChars.includes(b)).map(x => `${x[2]}(${x[0]}·${x[1]})`);
        personalNote = `${escapeAttr(selfChart.name)}님의 윗줄 천간은 <strong>${myStems.join(' · ')}</strong>입니다. ${foundHap.length ? `원국 안에 <strong>${foundHap.join(', ')}</strong>이 들어 있어요.` : `원국 안에는 천간합 짝이 없어 운에서 만나는 합을 가볍게 살펴보면 됩니다.`}`;
      } else if (textBlob.includes('천간충')) {
        const chungPairs = [['甲','庚','갑경충'],['乙','辛','을신충'],['丙','壬','병임충'],['丁','癸','정계충']];
        const myStems = selfChart.pillars.filter(p => p.stem).map(p => `${p.label} ${p.stem}`);
        const stemChars = selfChart.pillars.filter(p => p.stem).map(p => p.stem);
        const foundChung = chungPairs.filter(([a,b]) => stemChars.includes(a) && stemChars.includes(b)).map(x => `${x[2]}(${x[0]}·${x[1]})`);
        personalNote = `${escapeAttr(selfChart.name)}님의 윗줄 천간은 <strong>${myStems.join(' · ')}</strong>입니다. ${foundChung.length ? `원국 안에 <strong>${foundChung.join(', ')}</strong>이 있어 생각·일정의 전환감이 있는 편입니다.` : `원국 안에 천간충 짝은 없으며, 일간(${selfChart.dayStem}) 기준 운에서 충이 오는 달만 여유를 두면 좋습니다.`}`;
      } else if (textBlob.includes('대운')) {
        const mPillar = selfChart.pillars.find(p => p.label === '월주');
        const mTxt = mPillar ? `${mPillar.stem}${mPillar.branch}` : `${selfChart.monthBranch}월`;
        personalNote = `${escapeAttr(selfChart.name)}님은 <strong>${mTxt}</strong>(월주)에서 대운 흐름이 출발합니다. 일간 <strong>${selfChart.dayStem}(${dInfo.elName})</strong>과 계절 <strong>${selfChart.monthBranch}(${mInfo.img})</strong>을 함께 놓고 대운의 계절감을 읽어 보세요.`;
      } else if (textBlob.includes('천간') || textBlob.includes('일간')) {
        const myStemsYY = selfChart.pillars.filter(p => p.stem).map(p => `${p.label} ${p.stem}(${CHAR_INFO[p.stem].yy[0]})`).join(' · ');
        personalNote = `${escapeAttr(selfChart.name)}님 일간은 <strong>${selfChart.dayStem}(${dInfo.elName}, ${dInfo.yy})</strong> — ${dInfo.desc} 계절(월지)은 <strong>${selfChart.monthBranch}(${mInfo.img})</strong>, 윗줄 천간 구성은 <strong>${myStemsYY}</strong>입니다.`;
      } else if (textBlob.includes('오행') || textBlob.includes('음양') || textBlob.includes('조후') || textBlob.includes('신강') || textBlob.includes('용신') || textBlob.includes('상생') || textBlob.includes('상극')) {
        personalNote = `${escapeAttr(selfChart.name)}님 원국은 <strong>양 ${selfChart.yinyang.yang} · 음 ${selfChart.yinyang.음}</strong>이고, <strong>${EL_NAME[topEl]}(${selfChart.elements[topEl]}개)</strong>가 가장 많으며 <strong>${EL_NAME[lowEl]}(${selfChart.elements[lowEl]}개)</strong>가 적습니다.`;
      } else if (textBlob.includes('천을귀인') || textBlob.includes('신살') || textBlob.includes('문창') || textBlob.includes('도화') || textBlob.includes('역마') || textBlob.includes('괴강') || textBlob.includes('공망')) {
        personalNote = `${selfChart.dayStem} 일간 기준 천을귀인은 <strong>${gwiinList.join('·')}</strong>이며, ${selfGwiinInChart.length ? `내 원국 <strong>${selfGwiinInChart.join(', ')}</strong> 자리에 들어와 있습니다.` : '운에서 이 글자가 오는 시기를 가볍게 눈여겨보세요.'}`;
      } else if (textBlob.includes('십성') || textBlob.includes('비견') || textBlob.includes('겁재') || textBlob.includes('식신') || textBlob.includes('상관') || textBlob.includes('편재') || textBlob.includes('정재') || textBlob.includes('편관') || textBlob.includes('정관') || textBlob.includes('편인') || textBlob.includes('정인')) {
        const present = selfChart.pillars.filter(p => p.stem && p.label !== '일주').map(p => `${p.label}(${p.stem}: ${p.tenStem})`);
        personalNote = `${escapeAttr(selfChart.name)}님 일간 <strong>${selfChart.dayStem}</strong> 기준 천간 십성은 <strong>${present.join(' · ')}</strong>입니다.`;
      } else {
        personalNote = `${escapeAttr(selfChart.name)}님(${selfChart.dayStem}일간 · ${selfChart.monthBranch}월생) 원국에서 중심 기운은 <strong>${EL_NAME[topEl]}</strong>, 보완 기운은 <strong>${EL_NAME[lowEl]}</strong>입니다.`;
      }

      if (childChart) {
        const childPillars = childChart.pillars.filter(p => p.stem).map(p => `${p.stem}${p.branch}`).join(' ');
        personalNote += ` (${escapeAttr(profile.child.name || '자녀')} 양력 간지: <strong>${childPillars}</strong>)`;
      }

      const coupleText = `${lesson.couple}<br><span class="inline-block mt-2 text-xs text-slate-600">📌 내 명식 메모: ${personalNote}</span>`;

      // Q1: Lesson's own unique concept quiz
      const q1 = lesson.quizzes[0];

      // Q2: Dynamic quiz computed from the current user's live chart, matched to the lesson topic
      const allStems = ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
      const allBranches = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
      const allTenGods = ['비견','겁재','식신','상관','편재','정재','편관','정관','편인','정인'];
      const otherEls = EL_ORDER.filter(e => e !== topEl);
      const otherLowEls = EL_ORDER.filter(e => e !== lowEl);
      // Build a large, diverse pool of personal quiz questions derived from the user's own chart
      const q2Pool = [];
      const validPillars = selfChart.pillars.filter(p => p.stem && p.branch);
      const nonDayPillars = validPillars.filter(p => p.label !== '일주');
      const stageList = ['장생','목욕','관대','건록','제왕','쇠','병','사','묘','절','태','양'];
      const elColorMap = { wood:'초록', fire:'빨강', earth:'노랑', metal:'흰색/회색', water:'파랑/검정' };
      const elSeasonMap = { wood:'봄', fire:'여름', earth:'환절기', metal:'가을', water:'겨울' };
      const elGen = { wood:'fire', fire:'earth', earth:'metal', metal:'water', water:'wood' };
      const gmData = calcGongmang(selfChart);
      const vertList = analyzePillarVertical(selfChart);
      const relList = analyzeChartRelations(selfChart);
      const dwData = calcDaewun(selfChart, profile.self, new Date().getFullYear());
      const tgGroupCounts = { 비겁:0, 식상:0, 재성:0, 관성:0, 인성:0 };
      validPillars.forEach(p => {
        if (p.label !== '일주') { const g1 = getTenGodGroup(getTenGod(selfChart.dayStem, p.stem)); if (g1 && tgGroupCounts[g1] !== undefined) tgGroupCounts[g1]++; }
        const g2 = getTenGodGroup(getTenGod(selfChart.dayStem, BRANCH_MAIN_STEM[p.branch])); if (g2 && tgGroupCounts[g2] !== undefined) tgGroupCounts[g2]++;
      });

      const addOX = (q, isTrue, explain) => q2Pool.push({ type: 'OX', q, options: ['O', 'X'], answer: isTrue ? 0 : 1, explain });
      const addMC = (q, correct, wrongs, explain) => {
        const uniq = [...new Set(wrongs.filter(w => w && w !== correct))];
        while (uniq.length < 2) uniq.push(uniq.length === 0 ? '해당 없음' : '알 수 없음');
        q2Pool.push(makeMC('객관식', q, correct, uniq.slice(0, 2), explain));
      };

      // A. 각 기둥(연·월·일·시주) 천간·지지·오행·음양·12운성·상하 조화·지장간 (매우 다양!)
      validPillars.forEach((p, idx) => {
        const si = CHAR_INFO[p.stem];
        const bi = CHAR_INFO[p.branch];
        const sEl = STEM_EL[p.stem];
        const bEl = BRANCH_EL[p.branch];
        const otherStems = allStems.filter(s => s !== p.stem).map(s => `${s}(${CHAR_INFO[s].ko})`);
        const otherBranches = allBranches.filter(b => b !== p.branch).map(b => `${b}(${CHAR_INFO[b].ko})`);
        const vItem = vertList.find(v => v.label === p.label);
        const stg = calcTwelveStage(selfChart.dayStem, p.branch);
        const jj = (typeof JIJANGGAN !== 'undefined' && JIJANGGAN[p.branch]) ? Array.from(JIJANGGAN[p.branch]) : [];

        addMC(
          `[L${lessonNum}] ${selfChart.name}님의 ${p.label} 윗글자(천간)는?`.replace(/^\[L\d+\] /, ''),
          `${p.stem}(${si.ko})`,
          [otherStems[(lessonNum + idx) % otherStems.length], otherStems[(lessonNum + idx + 3) % otherStems.length]],
          `${selfChart.name}님의 ${p.label}는 ${p.stem}${p.branch}이며, 윗글자(천간)는 ${p.stem}(${si.ko} · ${si.elName})입니다.`
        );
        addMC(
          `${selfChart.name}님의 ${p.label} 아랫글자(지지)는?`,
          `${p.branch}(${bi.ko})`,
          [otherBranches[(lessonNum + idx) % otherBranches.length], otherBranches[(lessonNum + idx + 5) % otherBranches.length]],
          `${selfChart.name}님의 ${p.label} 아랫글자(지지)는 ${p.branch}(${bi.ko} · ${bi.img})입니다.`
        );
        addMC(
          `${selfChart.name}님 ${p.label} 윗글자 ${p.stem}(${si.ko})의 오행은?`,
          EL_NAME[sEl],
          EL_ORDER.filter(e => e !== sEl).map(e => EL_NAME[e]),
          `${p.stem}(${si.ko})은 ${EL_NAME[sEl]} 기운으로, 색으로는 ${elColorMap[sEl]} 계열에 가깝습니다.`
        );
        addMC(
          `${selfChart.name}님 ${p.label} 아랫글자 ${p.branch}(${bi.ko})의 오행은?`,
          EL_NAME[bEl],
          EL_ORDER.filter(e => e !== bEl).map(e => EL_NAME[e]),
          `${p.branch}(${bi.ko})는 ${EL_NAME[bEl]} 기운(${elSeasonMap[bEl]})을 품고 있습니다.`
        );
        addOX(
          `${selfChart.name}님의 ${p.label} 천간 ${p.stem}(${si.ko})은 ‘양(陽)’의 기운이다.`,
          String(si.yy || '').startsWith('양'),
          `${p.stem}(${si.ko})은 ${si.elName}의 ‘${si.yy}’ 기운입니다.`
        );
        addOX(
          `${selfChart.name}님의 ${p.label} 지지 ${p.branch}(${bi.ko})는 ‘음(陰)’의 기운이다.`,
          String(bi.yy || '').startsWith('음'),
          `${p.branch}(${bi.ko})는 ${bi.elName}의 ‘${bi.yy}’ 기운입니다.`
        );
        if (stg) {
          const wrongStages = stageList.filter(s => s !== stg.name);
          addMC(
            `${selfChart.name}님 일간(${selfChart.dayStem}) 기준 ${p.label}(${p.branch})의 12운성은?`,
            stg.name,
            [wrongStages[(lessonNum + idx * 2) % wrongStages.length], wrongStages[(lessonNum + idx * 2 + 5) % wrongStages.length]],
            `${p.label} 지지 ${p.branch}는 ${selfChart.dayStem} 일간 기준 ‘${stg.name}’ 단계(${stg.desc})입니다.`
          );
        }
        if (vItem) {
          const kindChoices = ['비화(같은 기운)', '상생(위→아래)', '상생(아래→위)', '조율(상극)'].filter(k => k !== vItem.kind);
          addMC(
            `${selfChart.name}님 ${p.label}(${p.stem}${p.branch})의 천간↔지지 상하 조화는?`,
            vItem.kind,
            kindChoices,
            `${vItem.label}(${vItem.ganji}): ${vItem.desc}`
          );
          addOX(
            `${selfChart.name}님의 ${p.label}(${p.stem}${p.branch})은 천간과 지지가 서로 같은 오행(비화)이다.`,
            sEl === bEl,
            `${p.stem}(${EL_NAME[sEl]})과 ${p.branch}(${EL_NAME[bEl]})의 관계는 ‘${vItem.kind}’입니다.`
          );
        }
        if (jj.length) {
          const wrongJJ = allStems.filter(s => !jj.includes(s)).map(s => `${s}(${CHAR_INFO[s].ko})`);
          addMC(
            `${selfChart.name}님 ${p.label} 지지 ${p.branch}(${bi.ko})의 지장간에 들어 있는 천간은?`,
            `${jj[0]}(${CHAR_INFO[jj[0]].ko})`,
            [wrongJJ[(lessonNum + idx) % wrongJJ.length], wrongJJ[(lessonNum + idx + 4) % wrongJJ.length]],
            `${p.branch}(${bi.ko}) 안에는 지장간으로 ${jj.join(' · ')} 기운이 숨어 있습니다.`
          );
          addOX(
            `${selfChart.name}님 ${p.label} 지지 ${p.branch}(${bi.ko})의 지장간에는 ‘${jj[jj.length - 1]}’ 기운이 숨어 있다.`,
            true,
            `${p.branch}의 지장간은 ${jj.join(' · ')}입니다.`
          );
        }
      });

      // B. 십성 (비-일주 천간 + 모든 지지 주기)
      nonDayPillars.forEach((p, idx) => {
        const tg = getTenGod(selfChart.dayStem, p.stem);
        const wrongTGs = ['비견','겁재','식신','상관','편재','정재','편관','정관','편인','정인'].filter(t => t !== tg);
        addMC(
          `${selfChart.name}님 일간(${selfChart.dayStem}) 기준 ${p.label} 천간(${p.stem})의 십성은?`,
          tg,
          [wrongTGs[(lessonNum + idx) % wrongTGs.length], wrongTGs[(lessonNum + idx + 4) % wrongTGs.length]],
          `${selfChart.dayStem} 일간에서 ${p.label} 천간 ${p.stem}은 ‘${tg}’입니다.`
        );
      });
      validPillars.forEach((p, idx) => {
        const mainStem = BRANCH_MAIN_STEM[p.branch];
        const tg = getTenGod(selfChart.dayStem, mainStem);
        const wrongTGs = ['비견','겁재','식신','상관','편재','정재','편관','정관','편인','정인'].filter(t => t !== tg);
        addMC(
          `${selfChart.name}님 일간(${selfChart.dayStem}) 기준 ${p.label} 지지(${p.branch}) 본기(${mainStem})의 십성은?`,
          tg,
          [wrongTGs[(lessonNum + idx + 2) % wrongTGs.length], wrongTGs[(lessonNum + idx + 6) % wrongTGs.length]],
          `${p.branch}의 중심 기운은 ${mainStem}이며, ${selfChart.dayStem} 일간 기준 ‘${tg}’입니다.`
        );
      });

      // C. 오행 개수 / 상생 / 색상 / 계절 / 음양 비율
      EL_ORDER.forEach((el, idx) => {
        const cnt = selfChart.elements[el] || 0;
        const wrongs = [String(cnt + 1), String(cnt > 0 ? cnt - 1 : cnt + 2)];
        addMC(
          `${selfChart.name}님 원국(${selfChart.charCount}글자)에서 ${EL_NAME[el]} 기운은 모두 몇 개인가요?`,
          `${cnt}개`,
          wrongs.map(w => `${w}개`),
          `원국 전체에서 ${EL_NAME[el]}은 ${cnt}개 들어 있습니다.`
        );
        addOX(
          `${selfChart.name}님 원국에는 ${EL_NAME[el]} 기운이 1개 이상 들어 있다.`,
          cnt >= 1,
          `원국 내 ${EL_NAME[el]} 기운은 총 ${cnt}개입니다.`
        );
      });
      addMC(
        `${selfChart.name}님 원국에서 가장 많은 오행은?`,
        EL_NAME[topEl],
        otherEls.slice(0, 2).map(e => EL_NAME[e]),
        `가장 많은 오행은 ${EL_NAME[topEl]}(${selfChart.elements[topEl]}개)입니다.`
      );
      addMC(
        `${selfChart.name}님 원국에서 상대적으로 적어 보완하면 좋은 오행은?`,
        EL_NAME[lowEl],
        otherLowEls.slice(0, 2).map(e => EL_NAME[e]),
        `가장 적은 오행은 ${EL_NAME[lowEl]}(${selfChart.elements[lowEl]}개)입니다.`
      );
      addMC(
        `${selfChart.name}님에게 부족한 ${EL_NAME[lowEl]} 기운을 채워 주기 좋은 색 계열은?`,
        elColorMap[lowEl],
        EL_ORDER.filter(e => e !== lowEl).slice(0, 2).map(e => elColorMap[e]),
        `${EL_NAME[lowEl]}은 일상에서 ${elColorMap[lowEl]} 계열 색상으로 가볍게 보완할 수 있어요.`
      );
      addMC(
        `${selfChart.name}님의 ${EL_NAME[lowEl]} 기운을 자연스럽게 낳아 주는(상생) 앞 단계 오행은?`,
        EL_NAME[EL_ORDER.find(e => elGen[e] === lowEl)],
        EL_ORDER.filter(e => elGen[e] !== lowEl).slice(0, 2).map(e => EL_NAME[e]),
        `오행 상생에서 ${EL_NAME[EL_ORDER.find(e => elGen[e] === lowEl)]}이 ${EL_NAME[lowEl]}을 돕습니다.`
      );
      addOX(
        `${selfChart.name}님 원국의 양(陽) 글자 개수는 음(陰) 글자 개수보다 많다.`,
        selfChart.yinyang.yang > selfChart.yinyang.음,
        `원국 전체 음양은 양 ${selfChart.yinyang.yang}개 · 음 ${selfChart.yinyang.음}개입니다.`
      );
      addOX(
        `${selfChart.name}님 원국의 양(陽)과 음(陰) 글자 개수는 같다.`,
        selfChart.yinyang.yang === selfChart.yinyang.음,
        `원국 전체 음양은 양 ${selfChart.yinyang.yang}개 · 음 ${selfChart.yinyang.음}개입니다.`
      );

      // D. 5그룹 십성 분포
      Object.entries(tgGroupCounts).forEach(([grp, cnt]) => {
        addOX(
          `${selfChart.name}님 원국에 ‘${grp}’ 그룹 십성은 2개 이상 있다.`,
          cnt >= 2,
          `천간·지지 본기 기준 ‘${grp}’ 그룹은 총 ${cnt}개입니다.`
        );
      });

      // E. 공망 · 천을귀인 · 원국 합·충·원진 · 대운
      const gmStr = gmData.branches.join('·');
      const gmAlts = ['戌·亥', '申·酉', '午·未', '辰·巳', '寅·卯', '子·丑'].filter(x => x !== gmStr);
      addMC(
        `${selfChart.name}님 일주(${selfChart.dayStem}${selfChart.dayBranch}) 기준 공망(空亡) 두 글자는?`,
        gmStr,
        gmAlts.slice(0, 2),
        `${selfChart.dayStem}${selfChart.dayBranch} 일주 기준 공망은 ${gmStr}이며, ${gmData.hitPillars.length ? `원국 중 ${gmData.hitPillars.join(', ')}에 해당합니다.` : '원국에는 해당 기둥이 없습니다.'}`
      );
      addOX(
        `${selfChart.name}님 원국에는 일주 기준 공망(${gmStr})에 해당하는 기둥이 있다.`,
        gmData.hitPillars.length > 0,
        gmData.hitPillars.length > 0 ? `원국 중 ${gmData.hitPillars.join(', ')}이 공망에 해당합니다.` : `원국에는 공망(${gmStr})에 해당하는 기둥이 없습니다.`
      );
      const gPair = gwiinList.join('·');
      const altPairs = ['丑·未', '子·申', '亥·酉', '卯·巳', '寅·午'].filter(pair => pair !== gPair);
      addMC(
        `${selfChart.name}님 일간(${selfChart.dayStem}) 기준 ‘천을귀인’ 지지 짝은?`,
        gPair,
        altPairs.slice(0, 2),
        `${selfChart.dayStem} 일간의 천을귀인은 ${gPair}입니다.`
      );
      addOX(
        `${selfChart.name}님 원국에는 일간(${selfChart.dayStem}) 기준 천을귀인 글자가 이미 들어 있다.`,
        selfGwiinInChart.length > 0,
        selfGwiinInChart.length > 0 ? `원국(${selfGwiinInChart.join(', ')})에 천을귀인이 들어 있습니다.` : `원국에는 없으며, 운에서 ${gPair}이 올 때 살펴볼 수 있어요.`
      );
      const adjRel = relList.filter(r => r.dist === 1);
      addOX(
        `${selfChart.name}님 원국에는 바로 옆(인접) 기둥끼리 만나는 합·충·원진이 있다.`,
        adjRel.length > 0,
        adjRel.length > 0 ? `인접 상호작용: ${adjRel.slice(0, 2).map(r => `${r.kind} ${r.pair}(${r.where})`).join(', ')}` : '바로 옆 기둥끼리 두드러지는 합·충·원진은 없습니다.'
      );
      addOX(
        `${selfChart.name}님 원국에는 ‘육합’ 또는 ‘반합’ 관계가 1개 이상 있다.`,
        relList.some(r => r.kind === '육합' || r.kind === '반합' || r.kind === '삼합 완성'),
        `원국 내 발견된 관계 수: ${relList.length}건.`
      );
      if (dwData) {
        addOX(
          `${selfChart.name}님의 대운(10년 큰 흐름)은 ‘순행’ 방향으로 흐른다.`,
          dwData.direction === '순행',
          `${selfChart.name}님의 대운은 ‘${dwData.direction}’이며, 정밀 절입 기준 약 ${dwData.startAgeExact}(반올림 ${dwData.startAge}세)부터 시작합니다.`
        );
        const curDw = dwData.list.find(d => d.isCurrent);
        if (curDw) {
          const otherDw = dwData.list.filter(d => d !== curDw).slice(0, 2);
          addMC(
            `${selfChart.name}님이 현재 지나고 있는 대운(10년 주기) 글자는?`,
            `${curDw.stem}${curDw.branch}(${curDw.ageStart}~${curDw.ageEnd}세)`,
            otherDw.map(d => `${d.stem}${d.branch}(${d.ageStart}~${d.ageEnd}세)`),
            `만 ${dwData.curAge}세 기준 현재 대운은 ${curDw.stem}${curDw.branch}(${curDw.tenGod} · ${curDw.stage})입니다.`
          );
        }
      }
      if (spouseChart) {
        addOX(
          `${selfChart.name}님(${selfChart.dayStem})과 ${spouseChart.name}님(${spouseChart.dayStem})의 원국에는 공통 지지가 있다.`,
          commonBranches.length > 0,
          commonBranches.length > 0 ? `두 분 모두 ${commonBranches.join('·')} 글자를 함께 품고 있습니다.` : '겹치는 지지 없이 서로 다른 결을 보완합니다.'
        );
      }

      // F. 8개 대운(10년 주기) 전체 심화 (약 24~32문항)
      if (dwData && Array.isArray(dwData.list) && dwData.list.length) {
        dwData.list.forEach((d, di) => {
          const sInfo = CHAR_INFO[d.stem];
          const bInfo = CHAR_INFO[d.branch];
          const nextD = dwData.list[(di + 1) % dwData.list.length];
          const prevD = dwData.list[(di + 2) % dwData.list.length];
          addMC(
            `${selfChart.name}님의 ${d.ageStart}~${d.ageEnd}세 대운(10년 주기) 간지는?`,
            `${d.stem}${d.branch}(${sInfo.ko}${bInfo.ko})`,
            [`${nextD.stem}${nextD.branch}(${CHAR_INFO[nextD.stem].ko}${CHAR_INFO[nextD.branch].ko})`, `${prevD.stem}${prevD.branch}(${CHAR_INFO[prevD.stem].ko}${CHAR_INFO[prevD.branch].ko})`],
            `${d.ageStart}~${d.ageEnd}세 구간은 ${d.stem}${d.branch}(${d.tenGod} · ${d.stage}) 대운입니다.`
          );
          const otherTgs = ['비견','겁재','식신','상관','편재','정재','편관','정관','편인','정인'].filter(t => t !== d.tenGod);
          addMC(
            `${selfChart.name}님 일간(${selfChart.dayStem}) 기준 ${d.ageStart}~${d.ageEnd}세 대운(${d.stem})의 천간 십성은?`,
            d.tenGod,
            [otherTgs[(di * 3) % otherTgs.length], otherTgs[(di * 3 + 4) % otherTgs.length]],
            `${d.stem}(${sInfo.ko}) 천간은 일간 ${selfChart.dayStem} 기준으로 ‘${d.tenGod}’입니다.`
          );
          const otherStgs = stageList.filter(st => st !== d.stage);
          addMC(
            `${selfChart.name}님 일간(${selfChart.dayStem}) 기준 ${d.ageStart}~${d.ageEnd}세 대운(${d.branch})의 12운성은?`,
            d.stage,
            [otherStgs[(di * 5) % otherStgs.length], otherStgs[(di * 5 + 3) % otherStgs.length]],
            `${d.stem}${d.branch} 대운의 지지 ${d.branch}(${bInfo.ko})는 12운성으로 ‘${d.stage}’입니다.`
          );
          addOX(
            `${selfChart.name}님의 ${d.ageStart}~${d.ageEnd}세 대운 천간 ${d.stem}(${sInfo.ko})은 ‘양(陽)’의 기운이다.`,
            String(sInfo.yy || '').startsWith('양'),
            `${d.stem}(${sInfo.ko})은 ${sInfo.elName}의 ‘${sInfo.yy}’ 기운입니다.`
          );
        });
      }

      // G. 각 기둥(연·월·일·시주) 추가 심화 — 오행·음양 반대·계절·자리 의미 (약 28~36문항)
      const pillarArea = { '연주':'초년·뿌리·집안 배경', '월주':'청년·계절·생활 환경', '일주':'나 자신·가장 가까운 관계', '시주':'말년·결실·돌봄과 미래' };
      validPillars.forEach((p, idx) => {
        const si = CHAR_INFO[p.stem];
        const bi = CHAR_INFO[p.branch];
        const sEl = STEM_EL[p.stem];
        const bEl = BRANCH_EL[p.branch];
        const wrongEl1 = EL_ORDER[(EL_ORDER.indexOf(sEl) + 1) % 5];
        const wrongEl2 = EL_ORDER[(EL_ORDER.indexOf(bEl) + 2) % 5];
        const testSEl = (idx % 2 === 0) ? sEl : wrongEl1;
        const testBEl = (idx % 2 === 0) ? wrongEl2 : bEl;
        addOX(
          `${selfChart.name}님 ${p.label} 천간 ${p.stem}(${si.ko})은 ‘${EL_NAME[testSEl]}’ 기운이다.`,
          sEl === testSEl,
          `${p.stem}(${si.ko})은 ‘${EL_NAME[sEl]}’ 기운입니다.`
        );
        addOX(
          `${selfChart.name}님 ${p.label} 지지 ${p.branch}(${bi.ko})는 ‘${EL_NAME[testBEl]}’ 기운이다.`,
          bEl === testBEl,
          `${p.branch}(${bi.ko})는 ‘${EL_NAME[bEl]}’ 기운입니다.`
        );
        addOX(
          `${selfChart.name}님 ${p.label} 천간 ${p.stem}(${si.ko})은 ‘음(陰)’의 기운이다.`,
          String(si.yy || '').startsWith('음'),
          `${p.stem}(${si.ko})은 ${si.elName}의 ‘${si.yy}’ 기운입니다.`
        );
        addOX(
          `${selfChart.name}님 ${p.label} 지지 ${p.branch}(${bi.ko})는 ‘양(陽)’의 기운이다.`,
          String(bi.yy || '').startsWith('양'),
          `${p.branch}(${bi.ko})는 ${bi.elName}의 ‘${bi.yy}’ 기운입니다.`
        );
        const areaAlts = Object.values(pillarArea).filter(v => v !== pillarArea[p.label]);
        addMC(
          `${selfChart.name}님 ${p.label}(${p.stem}${p.branch})가 주로 상징하는 삶의 시기와 영역은?`,
          pillarArea[p.label],
          areaAlts.slice(0, 2),
          `${p.label}는 사주에서 주로 ‘${pillarArea[p.label]}’의 영역을 비춰 줍니다.`
        );
        addOX(
          `${selfChart.name}님 ${p.label} 지지 ${p.branch}(${bi.ko})의 계절 이미지는 ‘${elSeasonMap[bEl]}’ 결이다.`,
          true,
          `${p.branch}(${bi.ko})는 ${EL_NAME[bEl]} 기운으로 계절상 ‘${elSeasonMap[bEl]}’ 결에 해당합니다.`
        );
        addOX(
          `${selfChart.name}님 ${p.label} 천간 ${p.stem}(${si.ko})과 지지 ${p.branch}(${bi.ko})는 서로 같은 오행이다.`,
          sEl === bEl,
          `천간 ${p.stem}(${EL_NAME[sEl]})과 지지 ${p.branch}(${EL_NAME[bEl]})는 ${sEl === bEl ? '같은 오행(비화)' : '서로 다른 오행'}입니다.`
        );
      });

      // H. 기둥 간 관계(모든 쌍) 거리 및 오행 상호작용 (약 6~12문항)
      for (let i = 0; i < validPillars.length; i++) {
        for (let j = i + 1; j < validPillars.length; j++) {
          const pA = validPillars[i];
          const pB = validPillars[j];
          const meta = getPillarPairMeta(pA.label, pB.label);
          const aEl = BRANCH_EL[pA.branch];
          const bEl = BRANCH_EL[pB.branch];
          addOX(
            `${selfChart.name}님 원국에서 ${pA.label}(${pA.stem}${pA.branch})와 ${pB.label}(${pB.stem}${pB.branch})는 바로 옆(인접) 기둥이다.`,
            meta.dist === 1,
            `${pA.label}↔${pB.label}의 거리는 ‘${meta.distLabel}’입니다.`
          );
          addOX(
            `${selfChart.name}님 ${pA.label} 지지(${pA.branch})와 ${pB.label} 지지(${pB.branch})는 같은 오행이다.`,
            aEl === bEl,
            `${pA.branch}(${EL_NAME[aEl]})와 ${pB.branch}(${EL_NAME[bEl]})는 ${aEl === bEl ? '같은 오행' : '서로 다른 오행'}입니다.`
          );
        }
      }

      // I. 10천간 · 12지지 원국 포함 여부 (최대 22문항)
      const myStemSet = new Set(validPillars.map(p => p.stem));
      const myBranchSet = new Set(validPillars.map(p => p.branch));
      allStems.forEach(st => {
        const si = CHAR_INFO[st];
        const hasIt = myStemSet.has(st);
        const where = validPillars.filter(p => p.stem === st).map(p => p.label).join('·');
        addOX(
          `${selfChart.name}님 원국의 천간(윗줄)에는 ‘${st}(${si.ko})’ 글자가 들어 있다.`,
          hasIt,
          hasIt ? `${where} 천간에 ${st}(${si.ko})가 들어 있습니다.` : `원국 윗줄(천간)에는 ${st}(${si.ko}) 글자가 없습니다.`
        );
      });
      allBranches.forEach(br => {
        const bi = CHAR_INFO[br];
        const hasIt = myBranchSet.has(br);
        const where = validPillars.filter(p => p.branch === br).map(p => p.label).join('·');
        addOX(
          `${selfChart.name}님 원국의 지지(아랫줄)에는 ‘${br}(${bi.ko})’ 글자가 들어 있다.`,
          hasIt,
          hasIt ? `${where} 지지에 ${br}(${bi.ko})가 들어 있습니다.` : `원국 아랫줄(지지)에는 ${br}(${bi.ko}) 글자가 없습니다.`
        );
      });

      // J & K. 부부 교차 궁합 / 아이 포함 3자 간 상호 궁합 전용 풀
      const relPool = [];
      const addRelOX = (q, isTrue, explain) => relPool.push({ type: 'OX', q, options: ['O', 'X'], answer: isTrue ? 0 : 1, explain });
      const addRelMC = (q, correct, wrongs, explain) => {
        const uniq = [correct, ...wrongs.filter(w => w !== correct)];
        if (uniq.length < 3) return;
        relPool.push(makeMC('객관식', q, correct, uniq.slice(0, 2), explain));
      };
      const pairBranchSet = (cA, cB) => {
        const bA = new Set(cA.pillars.filter(p => p.branch).map(p => p.branch));
        return Array.from(new Set(cB.pillars.filter(p => p.branch && bA.has(p.branch)).map(p => p.branch)));
      };
      const getPairRelationHits = (cA, cB) => {
        const hits = { stemHap: [], stemChung: [], yukHap: [], chung: [], wonjin: [] };
        cA.pillars.filter(p => p.stem && p.branch).forEach(pA => {
          cB.pillars.filter(p => p.stem && p.branch).forEach(pB => {
            if (inPairList(pA.stem, pB.stem, STEM_HAP)) hits.stemHap.push(`${pA.stem}${pB.stem}`);
            if (inPairList(pA.stem, pB.stem, STEM_CHUNG)) hits.stemChung.push(`${pA.stem}${pB.stem}`);
            if (inPairList(pA.branch, pB.branch, BRANCH_YUKHAP)) hits.yukHap.push(`${pA.branch}${pB.branch}`);
            if (inPairList(pA.branch, pB.branch, BRANCH_CHUNG)) hits.chung.push(`${pA.branch}${pB.branch}`);
            if (inPairList(pA.branch, pB.branch, BRANCH_WONJIN)) hits.wonjin.push(`${pA.branch}${pB.branch}`);
          });
        });
        return hits;
      };

      // J. 부부 교차 궁합 (spouseChart가 있을 때)
      if (spouseChart) {
        const spDInfo = CHAR_INFO[spouseChart.dayStem];
        const spMInfo = CHAR_INFO[spouseChart.monthBranch];
        const spTopEl = spouseChart.topEl;
        const spLowEl = spouseChart.lowEl;
        const spStemsOther = allStems.filter(s => s !== spouseChart.dayStem).map(s => `${s}(${CHAR_INFO[s].ko})`);
        const spBranchesOther = allBranches.filter(b => b !== spouseChart.monthBranch).map(b => `${b}(${CHAR_INFO[b].ko})`);
        const spRel = getPairRelationHits(selfChart, spouseChart);
        const selfDayP = selfChart.pillars.find(p => p.label === '일주');
        const spDayP = spouseChart.pillars.find(p => p.label === '일주');
        const selfHourP = selfChart.pillars.find(p => p.label === '시주' && p.branch);
        const spHourP = spouseChart.pillars.find(p => p.label === '시주' && p.branch);
        const spGwiin = CHEON_EUL_MAP[spouseChart.dayStem] || [];
        const selfHasSpGwiin = selfChart.pillars.filter(p => p.branch && spGwiin.includes(p.branch)).map(p => `${p.label} ${p.branch}`);
        const spHasSelfGwiin = spouseChart.pillars.filter(p => p.branch && gwiinList.includes(p.branch)).map(p => `${p.label} ${p.branch}`);

        addRelMC(
          `함께 보는 ${spouseChart.name}님의 주인공 글자(일간)는?`,
          `${spouseChart.dayStem}(${spDInfo.ko})`,
          spStemsOther.slice(0, 2),
          `${spouseChart.name}님의 일간은 ${spouseChart.dayStem}(${spDInfo.ko}, ${spDInfo.elName}·${spDInfo.yy})입니다.`
        );
        addRelOX(
          `${spouseChart.name}님의 일간 ${spouseChart.dayStem}(${spDInfo.ko})은 ${selfChart.name}님 일간(${selfChart.dayStem})과 같은 오행이다.`,
          STEM_EL[spouseChart.dayStem] === STEM_EL[selfChart.dayStem],
          `${selfChart.name}님(${EL_NAME[STEM_EL[selfChart.dayStem]]})과 ${spouseChart.name}님(${EL_NAME[STEM_EL[spouseChart.dayStem]]})의 일간 오행 비교입니다.`
        );
        addRelOX(
          `${selfChart.name}님(${dInfo.yy[0]})과 ${spouseChart.name}님(${spDInfo.yy[0]})의 일간은 서로 다른 음양을 이룬다.`,
          String(dInfo.yy || '')[0] !== String(spDInfo.yy || '')[0],
          `${selfChart.dayStem}(${dInfo.yy})과 ${spouseChart.dayStem}(${spDInfo.yy})은 ${String(dInfo.yy || '')[0] !== String(spDInfo.yy || '')[0] ? '음양이 서로 달라 균형을 이룹니다.' : '같은 음양 결을 공유합니다.'}`
        );
        addRelMC(
          `${spouseChart.name}님의 계절 글자(월지)는?`,
          `${spouseChart.monthBranch}(${spMInfo.ko})`,
          spBranchesOther.slice(0, 2),
          `${spouseChart.name}님의 월지는 ${spouseChart.monthBranch}(${spMInfo.ko}, ${spMInfo.elName})입니다.`
        );
        addRelOX(
          `${selfChart.name}님(${selfChart.dayStem})과 ${spouseChart.name}님(${spouseChart.dayStem})의 원국에는 공통 지지가 1개 이상 있다.`,
          commonBranches.length > 0,
          commonBranches.length > 0 ? `두 분 모두 ${commonBranches.join('·')} 글자를 함께 품고 있습니다.` : '겹치는 지지 없이 서로 다른 결을 보완합니다.'
        );
        addRelOX(
          `${spouseChart.name}님 원국에 가장 많은 오행은 ‘${EL_NAME[spTopEl]}’이다.`,
          true,
          `${spouseChart.name}님 원국 오행 중 ${EL_NAME[spTopEl]} 기운이 ${spouseChart.elements[spTopEl]}개로 가장 많습니다.`
        );
        addRelOX(
          `${spouseChart.name}님 원국은 ${selfChart.name}님에게 가장 적은 오행(${EL_NAME[lowEl]})을 1개 이상 품고 있다.`,
          (spouseChart.elements[lowEl] || 0) >= 1,
          `${spouseChart.name}님 원국에 ${EL_NAME[lowEl]} 기운이 ${spouseChart.elements[lowEl] || 0}개 들어 있습니다.`
        );
        addRelOX(
          `${selfChart.name}님 원국은 ${spouseChart.name}님에게 가장 적은 오행(${EL_NAME[spLowEl]})을 1개 이상 품고 있다.`,
          (selfChart.elements[spLowEl] || 0) >= 1,
          `${selfChart.name}님 원국에 ${EL_NAME[spLowEl]} 기운이 ${selfChart.elements[spLowEl] || 0}개 들어 있습니다.`
        );
        addRelOX(
          `${selfChart.name}님과 ${spouseChart.name}님의 원국 사이에는 ‘천간합’ 짝이 있다.`,
          spRel.stemHap.length > 0,
          spRel.stemHap.length > 0 ? `발견된 천간합: ${Array.from(new Set(spRel.stemHap)).join(', ')}` : '두 사람 원국 천간 사이에 천간합은 없습니다.'
        );
        addRelOX(
          `${selfChart.name}님과 ${spouseChart.name}님의 원국 사이에는 지지 ‘육합’ 짝이 있다.`,
          spRel.yukHap.length > 0,
          spRel.yukHap.length > 0 ? `발견된 지지 육합: ${Array.from(new Set(spRel.yukHap)).join(', ')}` : '두 사람 원국 지지 사이에 육합은 없습니다.'
        );
        addRelOX(
          `${selfChart.name}님과 ${spouseChart.name}님의 원국 사이에는 지지 ‘충(沖)’이 있다.`,
          spRel.chung.length > 0,
          spRel.chung.length > 0 ? `발견된 지지 충: ${Array.from(new Set(spRel.chung)).join(', ')} (서로 다른 속도를 조율하는 포인트)` : '두 사람 원국 지지 사이에 충은 없습니다.'
        );
        addRelOX(
          `${selfChart.name}님과 ${spouseChart.name}님의 일지(${selfDayP.branch}·${spDayP.branch})는 같은 오행이다.`,
          BRANCH_EL[selfDayP.branch] === BRANCH_EL[spDayP.branch],
          `${selfChart.name}님 일지 ${selfDayP.branch}(${EL_NAME[BRANCH_EL[selfDayP.branch]]})와 ${spouseChart.name}님 일지 ${spDayP.branch}(${EL_NAME[BRANCH_EL[spDayP.branch]]}) 비교입니다.`
        );
        addRelOX(
          `${selfChart.name}님 원국에는 ${spouseChart.name}님 일간(${spouseChart.dayStem})의 천을귀인 글자가 들어 있다.`,
          selfHasSpGwiin.length > 0,
          selfHasSpGwiin.length > 0 ? `${selfChart.name}님 원국의 ${selfHasSpGwiin.join(', ')}이 ${spouseChart.name}님의 천을귀인에 해당합니다.` : `${spouseChart.name}님의 천을귀인(${spGwiin.join('·')})은 ${selfChart.name}님 원국엔 없습니다.`
        );
        addRelOX(
          `${spouseChart.name}님 원국에는 ${selfChart.name}님 일간(${selfChart.dayStem})의 천을귀인 글자가 들어 있다.`,
          spHasSelfGwiin.length > 0,
          spHasSelfGwiin.length > 0 ? `${spouseChart.name}님 원국의 ${spHasSelfGwiin.join(', ')}이 ${selfChart.name}님의 천을귀인에 해당합니다.` : `${selfChart.name}님의 천을귀인(${gwiinList.join('·')})은 ${spouseChart.name}님 원국엔 없습니다.`
        );
        if (selfHourP && spHourP) {
          addRelOX(
            `두 분의 시지(${selfHourP.branch}·${spHourP.branch})는 서로 같은 글자다.`,
            selfHourP.branch === spHourP.branch,
            `${selfChart.name}님 시지 ${selfHourP.branch}(${CHAR_INFO[selfHourP.branch].ko})와 ${spouseChart.name}님 시지 ${spHourP.branch}(${CHAR_INFO[spHourP.branch].ko}) 비교입니다.`
          );
        }
        addRelMC(
          `${selfChart.name}님과 ${spouseChart.name}님의 원국에 없는 오행을 먼저 채워 주고 싶을 때, 두 분 중 ${selfChart.name}님에게 가장 적은 오행은?`,
          EL_NAME[lowEl],
          EL_ORDER.filter(e => e !== lowEl).slice(0, 2).map(e => EL_NAME[e]),
          `${selfChart.name}님 원국에 가장 적은 오행은 ${EL_NAME[lowEl]}(${selfChart.elements[lowEl] || 0}개)입니다.`
        );
      }

      // K. 아이 정보 입력 시: 본인↔아이 · 배우자↔아이 · 3자 간 상호 궁합 퀴즈
      if (childChart) {
        const chName = childChart.name || '아이';
        const chDInfo = CHAR_INFO[childChart.dayStem];
        const chMInfo = CHAR_INFO[childChart.monthBranch];
        const chStemsOther = allStems.filter(s => s !== childChart.dayStem).map(s => `${s}(${CHAR_INFO[s].ko})`);
        const chBranchesOther = allBranches.filter(b => b !== childChart.monthBranch).map(b => `${b}(${CHAR_INFO[b].ko})`);
        const selfChCommon = pairBranchSet(selfChart, childChart);
        const selfChRel = getPairRelationHits(selfChart, childChart);
        const chGwiin = CHEON_EUL_MAP[childChart.dayStem] || [];
        const selfHasChGwiin = selfChart.pillars.filter(p => p.branch && chGwiin.includes(p.branch)).map(p => `${p.label} ${p.branch}`);

        addRelMC(
          `${chName}의 일간(주인공 글자)은?`,
          `${childChart.dayStem}(${chDInfo.ko})`,
          chStemsOther.slice(0, 2),
          `${chName}의 일간은 ${childChart.dayStem}(${chDInfo.ko}, ${chDInfo.elName}·${chDInfo.yy})입니다.`
        );
        addRelMC(
          `${chName}의 계절 글자(월지)는?`,
          `${childChart.monthBranch}(${chMInfo.ko})`,
          chBranchesOther.slice(0, 2),
          `${chName}의 월지는 ${childChart.monthBranch}(${chMInfo.ko}, ${chMInfo.elName})입니다.`
        );
        addRelOX(
          `${selfChart.name}님과 ${chName}의 원국에는 공통으로 들어 있는 지지가 있다.`,
          selfChCommon.length > 0,
          selfChCommon.length > 0 ? `두 분 모두 ${selfChCommon.join('·')} 글자를 함께 가지고 있습니다.` : '겹치는 지지 없이 서로 다른 기운으로 채워 줍니다.'
        );
        addRelOX(
          `${chName} 원국은 ${selfChart.name}님에게 가장 적은 오행(${EL_NAME[lowEl]})을 1개 이상 품고 있다.`,
          (childChart.elements[lowEl] || 0) >= 1,
          `${chName} 원국에 ${EL_NAME[lowEl]} 기운이 ${childChart.elements[lowEl] || 0}개 들어 있습니다.`
        );
        addRelOX(
          `${selfChart.name}님 원국은 ${chName}에게 가장 적은 오행(${EL_NAME[childChart.lowEl]})을 1개 이상 품고 있다.`,
          (selfChart.elements[childChart.lowEl] || 0) >= 1,
          `${selfChart.name}님 원국에 ${EL_NAME[childChart.lowEl]} 기운이 ${selfChart.elements[childChart.lowEl] || 0}개 들어 있습니다.`
        );
        addRelOX(
          `${selfChart.name}님(${selfChart.dayStem})과 ${chName}(${childChart.dayStem})의 원국 사이에는 지지 ‘육합’ 또는 ‘천간합’이 있다.`,
          (selfChRel.yukHap.length + selfChRel.stemHap.length) > 0,
          (selfChRel.yukHap.length + selfChRel.stemHap.length) > 0
            ? `합 연결: ${[...new Set(selfChRel.stemHap), ...new Set(selfChRel.yukHap)].join(', ')}`
            : '원국 간 직접 합 대신 각자의 기운으로 균형을 이룹니다.'
        );
        addRelOX(
          `${selfChart.name}님 원국에는 ${chName} 일간(${childChart.dayStem})의 천을귀인 글자가 있다.`,
          selfHasChGwiin.length > 0,
          selfHasChGwiin.length > 0 ? `${selfChart.name}님 원국의 ${selfHasChGwiin.join(', ')}이 ${chName}의 천을귀인에 해당합니다.` : `${chName}의 천을귀인(${chGwiin.join('·')})은 ${selfChart.name}님 원국엔 없습니다.`
        );
        addRelOX(
          `${selfChart.name}님과 ${chName}의 일간 오행은 서로 같다.`,
          STEM_EL[selfChart.dayStem] === STEM_EL[childChart.dayStem],
          `${selfChart.name}님(${EL_NAME[STEM_EL[selfChart.dayStem]]})과 ${chName}(${EL_NAME[STEM_EL[childChart.dayStem]]}) 비교입니다.`
        );

        // 3자 간 상호 궁합 (본인 + 배우자 + 아이)
        if (spouseChart) {
          const spChCommon = pairBranchSet(spouseChart, childChart);
          const spChRel = getPairRelationHits(spouseChart, childChart);
          const triSet = commonBranches.filter(b => childChart.pillars.some(p => p.branch === b));
          const triEls = {};
          EL_ORDER.forEach(e => {
            triEls[e] = (selfChart.elements[e] || 0) + (spouseChart.elements[e] || 0) + (childChart.elements[e] || 0);
          });
          const triTopEl = EL_ORDER.reduce((a, b) => triEls[b] > triEls[a] ? b : a, EL_ORDER[0]);
          const triLowEl = EL_ORDER.reduce((a, b) => triEls[b] < triEls[a] ? b : a, EL_ORDER[0]);
          const allFiveFilled = EL_ORDER.every(e => triEls[e] >= 1);
          const triDayEls = new Set([STEM_EL[selfChart.dayStem], STEM_EL[spouseChart.dayStem], STEM_EL[childChart.dayStem]]);
          const spHasChGwiin = spouseChart.pillars.filter(p => p.branch && chGwiin.includes(p.branch)).map(p => `${p.label} ${p.branch}`);

          addRelOX(
            `세 식구(${selfChart.name}·${spouseChart.name}·${chName}) 모두의 원국을 합치면 오행(목·화·토·금·수) 5가지가 모두 1개 이상 채워진다.`,
            allFiveFilled,
            `세 명 합산 오행: ${EL_ORDER.map(e => `${EL_NAME[e].split('(')[0]} ${triEls[e]}`).join(' · ')}.`
          );
          addRelMC(
            `세 식구(${selfChart.name}·${spouseChart.name}·${chName}) 원국을 모두 합쳤을 때 가장 많은 오행은?`,
            EL_NAME[triTopEl],
            EL_ORDER.filter(e => e !== triTopEl).slice(0, 2).map(e => EL_NAME[e]),
            `세 명 합산 기준 ${EL_NAME[triTopEl]} 기운이 ${triEls[triTopEl]}개로 가장 많습니다.`
          );
          addRelMC(
            `세 식구(${selfChart.name}·${spouseChart.name}·${chName}) 원국을 모두 합쳤을 때 가장 적은 오행은?`,
            EL_NAME[triLowEl],
            EL_ORDER.filter(e => e !== triLowEl).slice(0, 2).map(e => EL_NAME[e]),
            `세 명 합산 기준 ${EL_NAME[triLowEl]} 기운이 ${triEls[triLowEl]}개로 가장 적어 함께 챙기면 좋습니다.`
          );
          addRelOX(
            `세 식구(${selfChart.name}·${spouseChart.name}·${chName}) 원국에 3명 모두 공통으로 들어 있는 지지가 있다.`,
            triSet.length > 0,
            triSet.length > 0 ? `세 식구 모두 ${triSet.join('·')} 글자를 공통으로 품고 있습니다.` : '3명 모두에 겹치는 단일 지지는 없으며, 서로 다른 글자로 균형을 이룹니다.'
          );
          addRelOX(
            `${spouseChart.name}님과 ${chName}의 원국에는 공통으로 들어 있는 지지가 있다.`,
            spChCommon.length > 0,
            spChCommon.length > 0 ? `두 분 모두 ${spChCommon.join('·')} 글자를 함께 가지고 있습니다.` : '겹치는 지지 없이 서로 다른 기운으로 채워 줍니다.'
          );
          addRelOX(
            `${spouseChart.name}님 원국은 ${chName}에게 가장 적은 오행(${EL_NAME[childChart.lowEl]})을 1개 이상 품고 있다.`,
            (spouseChart.elements[childChart.lowEl] || 0) >= 1,
            `${spouseChart.name}님 원국에 ${EL_NAME[childChart.lowEl]} 기운이 ${spouseChart.elements[childChart.lowEl] || 0}개 들어 있습니다.`
          );
          addRelOX(
            `${spouseChart.name}님(${spouseChart.dayStem})과 ${chName}(${childChart.dayStem}) 원국 사이에는 천간합 또는 지지 육합이 있다.`,
            (spChRel.yukHap.length + spChRel.stemHap.length) > 0,
            (spChRel.yukHap.length + spChRel.stemHap.length) > 0
              ? `합 연결: ${[...new Set(spChRel.stemHap), ...new Set(spChRel.yukHap)].join(', ')}`
              : '원국 간 직접 합 대신 각자의 기운으로 균형을 이룹니다.'
          );
          addRelOX(
            `${spouseChart.name}님 원국에는 ${chName} 일간(${childChart.dayStem})의 천을귀인 글자가 있다.`,
            spHasChGwiin.length > 0,
            spHasChGwiin.length > 0 ? `${spouseChart.name}님 원국의 ${spHasChGwiin.join(', ')}이 ${chName}의 천을귀인에 해당합니다.` : `${chName}의 천을귀인(${chGwiin.join('·')})은 ${spouseChart.name}님 원국엔 없습니다.`
          );
          addRelOX(
            `세 식구(${selfChart.name}·${spouseChart.name}·${chName})의 일간 오행이 3명 모두 서로 다르다.`,
            triDayEls.size === 3,
            `일간 오행: ${selfChart.name}(${EL_NAME[STEM_EL[selfChart.dayStem]]}) · ${spouseChart.name}(${EL_NAME[STEM_EL[spouseChart.dayStem]]}) · ${chName}(${EL_NAME[STEM_EL[childChart.dayStem]]}).`
          );
          addRelOX(
            `두 분(${selfChart.name}·${spouseChart.name}) 중 한 명이라도 ${chName}의 천을귀인(${chGwiin.join('·')})을 원국에 품고 있다.`,
            (selfHasChGwiin.length + spHasChGwiin.length) > 0,
            (selfHasChGwiin.length + spHasChGwiin.length) > 0
              ? `귀인 연결: ${[...selfHasChGwiin.map(x => `${selfChart.name} ${x}`), ...spHasChGwiin.map(x => `${spouseChart.name} ${x}`)].join(', ')}`
              : '부모님 원국엔 없지만, 세운·대운에서 귀인 글자가 올 때 반갑게 만나게 됩니다.'
          );
        }
      }

      // Deterministic shuffle helper
      const shuffleWithSeed = (arr, seedInit) => {
        const out = [...arr];
        let s = seedInit >>> 0;
        for (let i = out.length - 1; i > 0; i--) {
          s = (s * 1664525 + 1013904223) >>> 0;
          const j = s % (i + 1);
          const t = out[i]; out[i] = out[j]; out[j] = t;
        }
        return out;
      };

      // Deduplicate solo pool & rel pool
      const seenQ = new Set();
      const uniqueSoloPool = [];
      q2Pool.forEach(item => {
        if (!seenQ.has(item.q)) {
          seenQ.add(item.q);
          uniqueSoloPool.push(item);
        }
      });
      const uniqueRelPool = [];
      relPool.forEach(item => {
        if (!seenQ.has(item.q)) {
          seenQ.add(item.q);
          uniqueRelPool.push(item);
        }
      });

      const shSolo = shuffleWithSeed(uniqueSoloPool, 20261224);
      const shRel = shuffleWithSeed(uniqueRelPool, 20270423);

      // Interleave relationship questions evenly across the 140 lessons while keeping 140/140 UNIQUE!
      const mergedPool = [];
      if (shRel.length > 0) {
        const step = Math.max(2, Math.floor(140 / shRel.length));
        let ri = 0, si = 0;
        for (let slot = 0; slot < 140; slot++) {
          if (ri < shRel.length && (slot % step === Math.min(2, step - 1))) {
            mergedPool.push(shRel[ri++]);
          } else if (si < shSolo.length) {
            mergedPool.push(shSolo[si++]);
          } else if (ri < shRel.length) {
            mergedPool.push(shRel[ri++]);
          }
        }
      } else {
        for (let i = 0; i < shSolo.length; i++) mergedPool.push(shSolo[i]);
      }

      // Global 0..139 lesson index guarantees 140/140 UNIQUE Q2 (maxRepeat = 1) in EVERY mode!
      const globalLessonIdx = Math.max(0, LESSONS.findIndex(x => x.id === lesson.id));
      const q2 = mergedPool[globalLessonIdx % mergedPool.length];

// Build compact mini 4-pillar highlight card for Step 2
      const focusChars = new Set();
      const focusPillars = new Set();
      const stems10 = ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
      const branches12 = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
      stems10.forEach(ch => { if (lesson.title.includes(ch)) focusChars.add(ch); });
      branches12.forEach(ch => { if (lesson.title.includes(ch)) focusChars.add(ch); });
      if (textBlob.includes('일간') || textBlob.includes('주인공')) { focusChars.add(selfChart.dayStem); focusPillars.add('일주'); }
      if (textBlob.includes('월지') || textBlob.includes('계절') || textBlob.includes('조후') || textBlob.includes('격국')) focusPillars.add('월주');
      if (textBlob.includes('일주') || textBlob.includes('일지')) focusPillars.add('일주');
      if (textBlob.includes('연주')) focusPillars.add('연주');
      if (textBlob.includes('시주')) focusPillars.add('시주');
      if (focusChars.size === 0 && focusPillars.size === 0 && (textBlob.includes('천을귀인') || textBlob.includes('신살'))) {
        selfGwiinInChart.forEach(lbl => focusPillars.add(lbl.split(' ')[0]));
      }
      if (focusChars.size === 0 && focusPillars.size === 0) {
        focusPillars.add('일주');
      }

      // Check real hidden stems (지장간) for month branch when relevant
      let extraMemo = '';
      if (textBlob.includes('지장간') || textBlob.includes('숨은') || textBlob.includes('격국')) {
        const jg = (typeof JIJANGGAN !== 'undefined' && JIJANGGAN[selfChart.monthBranch]) ? JIJANGGAN[selfChart.monthBranch] : null;
        if (jg) {
          extraMemo += `<br><span class="text-xs text-[#666E68]">· 월지 ${selfChart.monthBranch} 속 숨은 글자(지장간): <strong>${Array.isArray(jg) ? jg.join(' · ') : jg}</strong></span>`;
        }
      }
      // Check Hanja name resource elements if entered
      if (profile.self && profile.self.hanjaName && (textBlob.includes('오행') || textBlob.includes('균형') || textBlob.includes('용신') || textBlob.includes('조후') || textBlob.includes('완주'))) {
        const resEls = (typeof getNameResourceElements === 'function') ? Array.from(getNameResourceElements(profile.self.hanjaName)) : [];
        if (resEls && resEls.length) {
          extraMemo += `<br><span class="text-xs text-[#666E68]">· 내 한자 이름(${escapeAttr(profile.self.hanjaName)}) 자원오행: <strong>${resEls.map(e => EL_NAME[e] || e).join(' · ')}</strong></span>`;
        }
      }
      // Easy habit tip based on strongest/lowest element
      if (textBlob.includes('오행') || textBlob.includes('신강') || textBlob.includes('신약') || textBlob.includes('용신') || textBlob.includes('조후') || textBlob.includes('균형')) {
        const habitMap = {
          wood: '아침 햇볕 쬐며 가벼운 산책이나 새 취미 한 줄 시작하기',
          fire: '따뜻한 차·햇살·밝은 대화로 기분 환기하기',
          earth: '정해진 시간에 밥 먹고 쉬는 작은 일상 루틴 지키기',
          metal: '주변을 깔끔히 정돈하고 오늘 할 일 한두 개만 추려 끝내기',
          water: '물 한 잔 천천히 마시고 충분한 수면으로 열 식히기'
        };
        if (habitMap[lowEl]) {
          extraMemo += `<br><span class="text-xs text-[#666E68]">· 일상 균형 팁 (${EL_NAME[lowEl]} 보완): ${habitMap[lowEl]}</span>`;
        }
      }
      // Explicit character check when studying a specific stem/branch
      const namedChars = [];
      stems10.forEach(ch => { if (lesson.title.includes(ch)) namedChars.push(ch); });
      branches12.forEach(ch => { if (lesson.title.includes(ch)) namedChars.push(ch); });
      if (namedChars.length === 1) {
        const ch = namedChars[0];
        const hits = [];
        selfChart.pillars.forEach(p => {
          if (p.stem === ch) hits.push(`${p.label} 천간`);
          if (p.branch === ch) hits.push(`${p.label} 지지`);
        });
        if (hits.length) {
          extraMemo += `<br><span class="text-xs text-[#2D6A4F]">· 내 원국에 <strong>${ch}</strong> 글자가 <strong>${hits.join(', ')}</strong>에 들어 있어요!</span>`;
        } else {
          extraMemo += `<br><span class="text-xs text-[#666E68]">· 내 원국엔 <strong>${ch}</strong> 글자가 없으니, 운(해·달·날)에서 만날 때 느껴 보는 글자로 익혀 두세요.</span>`;
        }
      }

      const orderedPillars = (selfChart.pillars[0] && selfChart.pillars[0].label === '연주') ? [...selfChart.pillars].reverse() : [...selfChart.pillars]; // 시주 · 일주 · 월주 · 연주
      const miniChartHtml = `
        <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-2.5">
          <div class="flex items-center justify-between mb-1.5 px-1">
            <span class="text-[11px] font-bold text-[#666E68]">${escapeAttr(selfChart.name)}님의 4기둥 한눈에 보기</span>
            <span class="text-[10px] text-[#2D6A4F] font-medium">강조된 칸 주목</span>
          </div>
          <div class="grid grid-cols-4 gap-1.5 text-center">
            ${orderedPillars.map(p => {
              const sHit = focusChars.has(p.stem) || (focusPillars.has(p.label) && focusChars.size === 0);
              const bHit = focusChars.has(p.branch) || (focusPillars.has(p.label) && focusChars.size === 0);
              const isAny = sHit || bHit || focusPillars.has(p.label);
              const sInfo = CHAR_INFO[p.stem];
              const bInfo = CHAR_INFO[p.branch];
              return `<div class="rounded-lg border px-1 py-1.5 ${isAny ? 'bg-[#E8F3EE] border-[#2D6A4F]/60 ring-1 ring-[#2D6A4F]/30' : 'bg-white border-[#E8E2D8]'}">
                <div class="text-[10px] text-[#666E68] mb-0.5">${p.label}</div>
                <div class="hanja text-sm font-bold ${sHit ? 'text-[#2D6A4F]' : 'text-[#1F2421]'}">${p.stem || '-'}<span class="text-[10px] font-sans font-normal text-[#666E68] ml-0.5">${sInfo ? sInfo.ko : ''}</span></div>
                <div class="hanja text-sm font-bold ${bHit ? 'text-[#2D6A4F]' : 'text-[#1F2421]'}">${p.branch || '-'}<span class="text-[10px] font-sans font-normal text-[#666E68] ml-0.5">${bInfo ? bInfo.ko : ''}</span></div>
              </div>`;
            }).join('')}
          </div>
        </div>`;

      return {
        miniChartHtml,
        coupleText: `${coupleText}${extraMemo}`,
        quizzes: [q1, q2]
      };
    }

    // ---------- Lessons Curriculum ----------

    const STORE_KEY = 'saju_study_progress_v1';
    let state = {
      activeTab: 'today',
      selectedLessonId: null,
      completed: {}, // { lessonId: true }
      quizAnswers: {}, // { lessonId: { qIdx: choiceIdx } }
      showCommon: true,
      onboarded: false,
      profile: JSON.parse(JSON.stringify(DEFAULT_PROFILE)),
      selectedChar: { person: 'self', stemOrBranch: '甲', role: '일간(나)', label: '일간(나)' },
      curriculumFilter: '전체',
      glossaryCat: '전체',
      glossaryQuery: '',
      studyDays: [],
      startDate: '',
      reviewQueue: {},
      dstAuto: true,
      yajasiMode: 'joja',
      bookmarks: []
    };

    try {
      const saved = localStorage.getItem(STORE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          state.completed = parsed.completed || {};
          state.quizAnswers = parsed.quizAnswers || {};
          state.studyDays = Array.isArray(parsed.studyDays) ? parsed.studyDays : [];
          state.reviewQueue = (parsed.reviewQueue && typeof parsed.reviewQueue === 'object') ? parsed.reviewQueue : {};
          if (typeof parsed.selectedLessonId === 'string' && parsed.selectedLessonId) {
            state.selectedLessonId = parsed.selectedLessonId;
          }
          if (typeof parsed.dstAuto === 'boolean') state.dstAuto = parsed.dstAuto;
          if (parsed.yajasiMode === 'yaja' || parsed.yajasiMode === 'joja') state.yajasiMode = parsed.yajasiMode;
          if (Array.isArray(parsed.bookmarks)) state.bookmarks = parsed.bookmarks.slice(0, 120);
          window.__sajuCalcOpts = { dstAuto: state.dstAuto !== false, yajasiMode: state.yajasiMode === 'yaja' ? 'yaja' : 'joja' };
          if (typeof parsed.startDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.startDate)) {
            state.startDate = parsed.startDate;
          }
          if (parsed.profile && parsed.profile.self && parsed.profile.self.name && parsed.profile.self.date) {
            state.profile = parsed.profile;
          }
          if (parsed.onboarded === true && state.profile.self.name) {
            state.onboarded = true;
          }
        }
      }
    } catch (e) {}

    function syncCalcOpts() {
      window.__sajuCalcOpts = {
        dstAuto: state.dstAuto !== false,
        yajasiMode: state.yajasiMode === 'yaja' ? 'yaja' : 'joja'
      };
    }
    syncCalcOpts();

    function saveState() {
      syncCalcOpts();
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify({
          completed: state.completed,
          quizAnswers: state.quizAnswers,
          profile: state.profile,
          onboarded: state.onboarded,
          studyDays: state.studyDays || [],
          startDate: state.startDate || '',
          reviewQueue: state.reviewQueue || {},
          selectedLessonId: state.selectedLessonId || null,
          dstAuto: state.dstAuto !== false,
          yajasiMode: state.yajasiMode === 'yaja' ? 'yaja' : 'joja',
          bookmarks: Array.isArray(state.bookmarks) ? state.bookmarks.slice(0, 120) : []
        }));
      } catch (e) {}
    }

    function applyStartDateSchedule() {
      const baseStr = /^\d{4}-\d{2}-\d{2}$/.test(state.startDate || '') ? state.startDate : '2026-12-21';
      const [y, m, d] = baseStr.split('-').map(Number);
      const base = new Date(Date.UTC(y, m - 1, d));
      const span = Math.max(1, LESSONS.length - 1);
      for (let i = 0; i < LESSONS.length; i++) {
        const offset = Math.round(i * 391 / span);
        const dt = new Date(base.getTime() + offset * 86400000);
        LESSONS[i].date = dt.toISOString().slice(0, 10);
        LESSONS[i].week = Math.floor(offset / 7) + 1;
        LESSONS[i].season = Math.floor((LESSONS[i].week - 1) / 2) + 1;
      }
    }
    if (state.onboarded && !state.startDate) {
      state.startDate = getTodayKST();
    }
    applyStartDateSchedule();

    function recordStudyDay() {
      const d = new Date();
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      if (!Array.isArray(state.studyDays)) state.studyDays = [];
      if (!state.studyDays.includes(key)) {
        state.studyDays.push(key);
        if (state.studyDays.length > 365) state.studyDays = state.studyDays.slice(-365);
      }
    }

    function getStudyStreak() {
      const set = new Set(Array.isArray(state.studyDays) ? state.studyDays : []);
      if (!set.size) return 0;
      let streak = 0;
      const cur = new Date();
      const fmt = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
      if (!set.has(fmt(cur))) {
        cur.setDate(cur.getDate() - 1);
      }
      while (set.has(fmt(cur))) {
        streak += 1;
        cur.setDate(cur.getDate() - 1);
      }
      return streak;
    }

    function showToast(msg) {
      const t = document.getElementById('toast');
      t.textContent = msg;
      t.classList.remove('opacity-0');
      clearTimeout(showToast._timer);
      showToast._timer = setTimeout(() => t.classList.add('opacity-0'), 2200);
    }

    function getDefaultLesson() {
      const firstUnfinished = LESSONS.find(l => !state.completed[l.id]);
      if (firstUnfinished) return firstUnfinished;
      const today = getTodayKST();
      const exact = LESSONS.find(l => l.date === today);
      return exact || LESSONS[0];
    }

    function getActiveLesson() {
      if (state.selectedLessonId) {
        const found = LESSONS.find(l => l.id === state.selectedLessonId);
        if (found) return found;
      }
      return getDefaultLesson();
    }

    // ---------- Rendering ----------
    function renderHeader() {
      const todayStr = getTodayKST();
      const iljin = getIljin(todayStr);
      document.getElementById('header-date-iljin').textContent =
        `${iljin.y}.${iljin.m}.${iljin.d}(${iljin.weekday}) · ${iljin.yearPillar} ${iljin.monthPillar} ${iljin.full}`;

      const doneCount = Object.values(state.completed).filter(Boolean).length;
      document.getElementById('streak-text').textContent = `${doneCount}/${LESSONS.length} 완료`;

      const { spouseChart } = getActiveFamilyData();
      const chartLabel = spouseChart ? '부부 명식' : '내 명식';
      const navLabelEl = document.getElementById('nav-charts-label');
      const mnavLabelEl = document.getElementById('mnav-charts-label');
      if (navLabelEl) navLabelEl.textContent = chartLabel;
      if (mnavLabelEl) mnavLabelEl.textContent = chartLabel;

      document.querySelectorAll('.nav-btn').forEach(btn => {
        const active = btn.dataset.tab === state.activeTab;
        btn.className = active
          ? 'nav-btn px-3 py-1.5 rounded-lg text-sm font-semibold bg-[#2D6A4F] text-white transition'
          : 'nav-btn px-3 py-1.5 rounded-lg text-sm font-semibold text-[#666E68] hover:bg-[#FAF8F3] transition';
      });
      document.querySelectorAll('.mnav-btn').forEach(btn => {
        const active = btn.dataset.tab === state.activeTab;
        btn.className = active
          ? 'mnav-btn flex flex-col items-center gap-0.5 py-1 px-3 rounded-xl text-[11px] font-bold text-[#2D6A4F] bg-[#E8F3EE] transition'
          : 'mnav-btn flex flex-col items-center gap-0.5 py-1 px-3 rounded-xl text-[11px] font-semibold text-[#666E68] transition';
      });
    }

    function renderToday() {
      const container = document.getElementById('tab-today');
      const familyData = getActiveFamilyData();
      const { selfChart, spouseChart } = familyData;
      const lesson = getActiveLesson();
      const personalized = buildPersonalizedLesson(lesson, familyData);
      const todayStr = getTodayKST();
      const iljin = getIljin(todayStr);
      const isDone = !!state.completed[lesson.id];
      const idx = LESSONS.findIndex(l => l.id === lesson.id);
      const prevLesson = idx > 0 ? LESSONS[idx - 1] : null;
      const nextLesson = idx < LESSONS.length - 1 ? LESSONS[idx + 1] : null;
      const lAnswers = state.quizAnswers[lesson.id] || {};

      const quizHtml = personalized.quizzes.map((quiz, qi) => {
        const picked = lAnswers[qi];
        const answered = picked !== undefined;
        const isCorrect = answered && picked === quiz.answer;
        return `
          <div class="p-4 rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] space-y-2.5">
            <div class="flex items-start gap-2">
              <span class="shrink-0 text-[11px] font-bold px-2 py-0.5 rounded-full bg-white border border-[#E8E2D8] text-[#2D6A4F]">${quiz.type} ${qi + 1}</span>
              <p class="text-sm font-semibold leading-snug">${escapeAttr(quiz.q)}</p>
            </div>
            <div class="flex flex-wrap gap-2">
              ${quiz.options.map((opt, oi) => {
                let cls = 'bg-white border-[#E8E2D8] text-[#1F2421] hover:border-[#2D6A4F]';
                if (answered) {
                  if (oi === quiz.answer) cls = 'bg-[#E8F3EE] border-[#2D6A4F] text-[#1E563E] font-bold';
                  else if (oi === picked) cls = 'bg-[#FBECE9] border-[#C84B31] text-[#A63621] font-bold';
                  else cls = 'bg-white/60 border-[#E8E2D8] text-[#99A19B]';
                }
                return `<button type="button" data-quiz="${lesson.id}|${qi}|${oi}" class="quiz-opt px-3.5 py-2 rounded-xl border text-xs sm:text-sm transition ${cls}">${escapeAttr(opt)}</button>`;
              }).join('')}
            </div>
            ${answered ? `
              <div class="text-xs sm:text-sm rounded-lg px-3 py-2 ${isCorrect ? 'bg-[#E8F3EE] text-[#1E563E]' : 'bg-[#FBECE9] text-[#A63621]'}">
                <strong>${isCorrect ? '정답입니다!' : '아쉽지만 다시 확인해요.'}</strong> ${escapeAttr(quiz.explain)}
              </div>
            ` : ''}
          </div>
        `;
      }).join('');

      container.innerHTML = `
        <!-- Top Banner -->
        <div class="bg-white rounded-2xl border border-[#E8E2D8] p-4 sm:p-5 shadow-sm">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span class="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full bg-[#E8F3EE] text-[#1E563E]">
              <span>${formatLessonLevelLabel(lesson.levelLabel)}</span> <span class="opacity-60">·</span> <span>${formatLessonTag(lesson.tag, 'short')}</span>
              <span class="opacity-60">·</span>
              <span>${lesson.date.slice(5).replace('-', '/')}</span>
            </span>
            <button type="button" id="toggle-complete-btn" class="px-3 py-1.5 rounded-full text-xs font-bold border transition ${isDone ? 'bg-[#2D6A4F] text-white border-[#2D6A4F]' : 'bg-white text-[#2D6A4F] border-[#2D6A4F] hover:bg-[#E8F3EE]'}">
              ${isDone ? '✓ 학습 완료됨' : '완료 표시하기'}
            </button>
          </div>
          <h2 class="text-lg sm:text-xl font-bold leading-snug">${lesson.title}</h2>
          <p class="text-xs text-[#666E68] mt-1">약 10분 분량 · 완벽히 외우지 않고 60%만 이해해도 충분해요</p>
          ${(() => {
            const st = getStudyStreak();
            const wrongCount = personalized.quizzes.filter((q, qi) => {
              const p = (state.quizAnswers[lesson.id] || {})[qi];
              return p !== undefined && p !== q.answer;
            }).length;
            const totalAnswered = Object.entries(state.quizAnswers || {}).reduce((acc, [lid, ans]) => acc + Object.keys(ans || {}).length, 0);
            const totalCorrect = Object.entries(state.quizAnswers || {}).reduce((acc, [lid, ans]) => {
              const ls = LESSONS.find(x => x.id === lid);
              if (!ls || !Array.isArray(ls.quizzes)) return acc;
              return acc + Object.entries(ans || {}).filter(([qi, ch]) => ls.quizzes[Number(qi)] && ls.quizzes[Number(qi)].answer === ch).length;
            }, 0);
            const accPct = totalAnswered ? Math.round((totalCorrect / totalAnswered) * 100) : null;
            const chips = [];
            if (st > 0) chips.push(`<span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#E8F3EE] text-[#2D6A4F]">연속 ${st}일 학습 중</span>`);
            if (accPct !== null) chips.push(`<span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#E8F0F8] text-[#184478]">퀴즈 정답률 ${accPct}% (${totalCorrect}/${totalAnswered})</span>`);
            if (wrongCount > 0) chips.push(`<span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FBECE9] text-[#A63621]">오답 복습 ${wrongCount}문제</span>`);
            const _todayKey = getTodayKST();
            const _dueItems = Object.entries(state.reviewQueue || {}).filter(([k,v]) => v && v.nextDue && v.nextDue <= _todayKey);
            if (_dueItems.length > 0) chips.push(`<button type="button" data-review-open="${_dueItems[0][0]}" class="review-jump text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FAF2E1] text-[#8A5E19] border border-[#E8D2A6]">간격 복습(1·3·7일) ${_dueItems.length}강 대기 →</button>`);
            return chips.length ? `<div class="flex flex-wrap gap-1.5 mt-2">${chips.join('')}</div>` : '';
          })()}

          <!-- Prev / Next Lesson -->
          <div class="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-[#E8E2D8]">
            <button type="button" id="prev-lesson-btn" ${prevLesson ? '' : 'disabled'} class="text-xs font-semibold px-3 py-1.5 rounded-lg border border-[#E8E2D8] ${prevLesson ? 'bg-[#FAF8F3] hover:bg-[#E8F3EE] text-[#1F2421]' : 'opacity-40 cursor-not-allowed text-[#666E68]'}">← 이전 수업</button>
            <span class="text-[11px] text-[#666E68] font-medium">${idx + 1} / ${LESSONS.length}</span>
            <button type="button" id="next-lesson-btn" ${nextLesson ? '' : 'disabled'} class="text-xs font-semibold px-3 py-1.5 rounded-lg border border-[#E8E2D8] ${nextLesson ? 'bg-[#FAF8F3] hover:bg-[#E8F3EE] text-[#1F2421]' : 'opacity-40 cursor-not-allowed text-[#666E68]'}">다음 수업 →</button>
          </div>
        </div>

        ${prevLesson ? `
        <!-- 1분 복습 카드 -->
        <details class="bg-white rounded-2xl border border-[#E8E2D8] shadow-sm overflow-hidden">
          <summary class="cursor-pointer px-4 py-3 flex items-center justify-between gap-2 text-xs sm:text-sm font-bold text-[#2D6A4F] select-none hover:bg-[#FAF8F3]">
            <span>↻ 1분 복습 카드 · 지난 수업 떠올리기</span>
            <span class="text-[11px] font-medium text-[#666E68]">펼쳐보기</span>
          </summary>
          <div class="px-4 pb-3.5 pt-1 border-t border-[#E8E2D8] space-y-2 text-xs sm:text-sm text-[#3A423C]">
            <div class="font-semibold text-[#1F2421]">${escapeAttr(formatLessonTag(prevLesson.tag, 'short'))} · ${escapeAttr(prevLesson.title)}</div>
            <p class="leading-relaxed">${escapeAttr(prevLesson.tip || prevLesson.concept.split('.')[0] + '.')}</p>
            <button type="button" id="review-prev-btn" class="text-[11px] font-bold text-[#2D6A4F] hover:underline">← 이전 수업 다시 보기</button>
          </div>
        </details>
        ` : ''}

        <!-- Step 1 -->
        <article class="bg-white rounded-2xl border border-[#E8E2D8] p-4 sm:p-5 shadow-sm space-y-2.5">
          <div class="flex items-center gap-2">
            <span class="w-6 h-6 rounded-full bg-[#1F2421] text-white text-xs font-bold flex items-center justify-center">1</span>
            <h3 class="text-sm sm:text-base font-bold">명리학적 정의 · 핵심 개념</h3>
            <span class="ml-auto text-[11px] text-[#666E68]">약 4분</span>
          </div>
          <p class="text-sm leading-relaxed text-[#2C332E] whitespace-pre-line">${lesson.concept}</p>
          ${lesson.analogy ? `
            <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3.5 text-sm leading-relaxed text-[#3A423C]">
              <div class="text-[11px] font-bold text-[#8A5E19] mb-1">쉬운 비유 (정의와 구분)</div>
              <div>${lesson.analogy}</div>
              ${(() => {
                const _anMap = {
                  1: ['자연의 낮·밤과 계절 리듬을 직관적으로 떠올리기 좋아요.', '음양·오행 개수만으로 외향·내향이나 길흉을 단정할 수는 없어요.'],
                  2: ['하늘 글자(천간)의 이미지와 색감을 빠르게 익히는 데 좋아요.', '일간 한 글자가 성격이나 삶 전체를 고정하지는 않아요.'],
                  3: ['계절과 시간대의 분위기를 공간감 있게 기억하기 좋아요.', '지지 한 글자만으로 현실 사건을 단정할 수는 없어요.'],
                  4: ['관계와 역할의 방향성을 일상 감각으로 잡기 좋아요.', '십성 이름 하나가 직업이나 성향을 딱 잘라 말해주지는 않아요.'],
                  5: ['겉글자 뒤에 숨은 기운(지장간)과 계절 무게를 이해하기 좋아요.', '겉글자 개수만 세고 통근·투출을 빼면 강약 판단이 어긋나요.'],
                  6: ['계절의 온도·습도와 균형 감각을 떠올리는 데 좋아요.', '부족한 오행이 곧 용신과 같은 개념은 아니에요.'],
                  7: ['글자 사이의 결합·충돌 방향을 쉽게 파악하기 좋아요.', '충·원진이라고 해서 무조건 나쁜 일만 생기지는 않아요.'],
                  8: ['기운의 오르내림과 순환 단계를 감으로 잡기 좋아요.', '병(病)·사(死) 같은 이름은 실제 질병이나 죽음을 뜻하지 않아요.'],
                  9: ['대운·세운이 만드는 시간 흐름을 입체적으로 보기 좋아요.', '운의 한 글자만으로 특정 사건을 확정할 수는 없어요.'],
                  10: ['원국에 덧붙는 보조 색채와 디테일을 이해하기 좋아요.', '원국 구조 없이 신살 이름 하나만으로 사람을 판단하면 안 돼요.']
                };
                const [_fit, _brk] = _anMap[lesson.level] || _anMap[1];
                return `
                  <details class="mt-2 pt-2 border-t border-[#E8E2D8] text-[11px] leading-relaxed">
                    <summary class="cursor-pointer font-semibold text-[#7A6F5E] select-none">비유 주의점 보기 (맞는 점 · 깨지는 점)</summary>
                    <div class="mt-1.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      <div class="rounded-lg bg-[#E8F3EE] text-[#1E563E] px-2.5 py-1.5"><strong>맞는 점:</strong> ${_fit}</div>
                      <div class="rounded-lg bg-[#FBECE9] text-[#A63621] px-2.5 py-1.5"><strong>깨지는 점:</strong> ${_brk}</div>
                    </div>
                  </details>
                `;
              })()}
            </div>
          ` : ''}
          ${lesson.tip ? `
            <div class="rounded-xl bg-[#E8F3EE] border border-[#B7DEC9] p-3.5 text-sm leading-relaxed text-[#1E563E]">
              <div class="text-[11px] font-bold text-[#2D6A4F] mb-1">실제 적용과 한계 · 딱 이것만 기억하기</div>
              <div class="font-medium">${lesson.tip}</div>
            </div>
          ` : ''}
        </article>

        <!-- Step 2 -->
        <article class="bg-white rounded-2xl border border-[#E8E2D8] p-4 sm:p-5 shadow-sm space-y-3">
          <div class="flex items-center gap-2">
            <span class="w-6 h-6 rounded-full bg-[#2D6A4F] text-white text-xs font-bold flex items-center justify-center">2</span>
            <h3 class="text-sm sm:text-base font-bold">${spouseChart ? '우리 명식에 대입' : '내 명식에 대입'}</h3>
            <span class="ml-auto text-[11px] text-[#666E68]">약 3분</span>
          </div>
          ${personalized.miniChartHtml || ''}
          <p class="text-sm leading-relaxed text-[#2C332E] whitespace-pre-line">${personalized.coupleText}</p>
          <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] px-3.5 py-2.5 text-xs leading-relaxed text-[#4A524C]">
            <span class="font-bold text-[#2D6A4F]">내 사주 8글자에서 찾기 · 오해 방지 팁:</span>
            위 명식에서 오늘 개념에 해당하는 글자를 직접 짚어 보세요. 글자 개수나 단일 특징만으로 성격을 단정하지 말고, 계절(월령)·오행의 강약·십성과 합충의 조합을 함께 살펴야 정확해요.
          </div>
          <div class="grid grid-cols-1 ${spouseChart ? 'sm:grid-cols-2' : ''} gap-2.5 pt-1">
            ${[selfChart, spouseChart].filter(Boolean).map(ch => `
              <div class="p-3 rounded-xl bg-[#FAF8F3] border border-[#E8E2D8]">
                <div class="text-[11px] font-bold text-[#666E68] mb-1">${escapeAttr(ch.name)} <span class="font-normal">(${escapeAttr(ch.birth)})</span></div>
                <div class="flex items-center gap-1.5 hanja text-sm font-bold flex-wrap">
                  ${ch.pillars.map(pl => pl.stem
                    ? `<span class="px-2 py-0.5 rounded border el-${CHAR_INFO[pl.stem].el}">${pl.stem}${pl.branch}</span>`
                    : `<span class="px-2 py-0.5 rounded border border-dashed border-[#CFC9BE] text-[#8E9690] text-xs font-sans">시각미상</span>`
                  ).join('')}
                </div>
              </div>
            `).join('')}
          </div>
        </article>

        <!-- Step 3 -->
        ${buildTodayFortuneHTML(iljin)}

        <!-- Step 4 -->
        <article class="bg-white rounded-2xl border border-[#E8E2D8] p-4 sm:p-5 shadow-sm space-y-3">
          <div class="flex items-center gap-2">
            <span class="w-6 h-6 rounded-full bg-[#1D4E89] text-white text-xs font-bold flex items-center justify-center">4</span>
            <h3 class="text-sm sm:text-base font-bold">가벼운 미니 퀴즈</h3>
            <span class="ml-auto text-[11px] text-[#666E68]">약 2분</span>
          </div>
          <div class="space-y-3">${quizHtml}</div>
          <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3.5 space-y-1.5 text-xs sm:text-sm">
            <div><strong class="text-[#2D6A4F]">오늘의 1줄 정리:</strong> ${escapeAttr(lesson.tip || lesson.concept.split('.')[0] + '.')}</div>
            ${nextLesson ? `<div class="text-[#4A524C]"><strong class="text-[#1D4E89]">다음 수업 예고:</strong> ${escapeAttr(formatLessonTag(nextLesson.tag, 'short'))} · ${escapeAttr(nextLesson.title)}</div>` : `<div class="text-[#4A524C]"><strong class="text-[#1D4E89]">전체 완주:</strong> 56주 · 140강을 모두 마쳤어요! 오늘의 일진과 미니 사전으로 가볍게 복습해 보세요.</div>`}
          </div>
          <p class="text-xs text-center text-[#666E68] pt-1">완벽히 외우지 않고 60%만 이해해도 오늘 수업은 충분히 성공이에요. 편안한 하루 보내세요.</p>
        </article>
      `;

      document.getElementById('toggle-complete-btn').addEventListener('click', () => {
        state.selectedLessonId = lesson.id;
        state.completed[lesson.id] = !state.completed[lesson.id];
        if (state.completed[lesson.id]) recordStudyDay();
        saveState();
        renderHeader();
        renderToday();
        showToast(state.completed[lesson.id] ? '오늘 수업을 완료로 기록했어요!' : '완료 표시를 해제했어요.');
      });
      if (prevLesson) {
        const goPrev = () => {
          state.selectedLessonId = prevLesson.id;
          saveState();
          renderToday();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        };
        document.getElementById('prev-lesson-btn').addEventListener('click', goPrev);
        const revBtn = document.getElementById('review-prev-btn');
        if (revBtn) revBtn.addEventListener('click', goPrev);
      }
      if (nextLesson) {
        document.getElementById('next-lesson-btn').addEventListener('click', () => {
          state.selectedLessonId = nextLesson.id;
          saveState();
          renderToday();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      }
      container.querySelectorAll('.review-jump').forEach(btn => {
        btn.addEventListener('click', () => {
          state.selectedLessonId = btn.dataset.reviewOpen;
          saveState();
          renderToday();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      });
      container.querySelectorAll('.quiz-opt').forEach(btn => {
        btn.addEventListener('click', () => {
          const [lid, qi, oi] = btn.dataset.quiz.split('|');
          state.selectedLessonId = lid;
          if (!state.quizAnswers[lid]) state.quizAnswers[lid] = {};
          state.quizAnswers[lid][Number(qi)] = Number(oi);
          if (!state.reviewQueue || typeof state.reviewQueue !== 'object') state.reviewQueue = {};
          const _qObj = personalized.quizzes[Number(qi)];
          if (_qObj) {
            const _todayIso = getTodayKST();
            const _addDays = (iso, days) => {
              const [y,m,d] = iso.split('-').map(Number);
              const dt = new Date(Date.UTC(y, m - 1, d + days));
              return dt.toISOString().slice(0, 10);
            };
            const _isCorrect = Number(oi) === _qObj.answer;
            if (!_isCorrect) {
              const prev = state.reviewQueue[lid];
              const nextStep = prev ? Math.min(prev.step, 2) : 0;
              const gaps = [1, 3, 7];
              state.reviewQueue[lid] = { step: nextStep, nextDue: _addDays(_todayIso, gaps[nextStep]), wrongAt: _todayIso };
            } else if (state.reviewQueue[lid]) {
              const nextStep = state.reviewQueue[lid].step + 1;
              if (nextStep >= 3) delete state.reviewQueue[lid];
              else {
                const gaps = [1, 3, 7];
                state.reviewQueue[lid] = { step: nextStep, nextDue: _addDays(_todayIso, gaps[nextStep]), wrongAt: state.reviewQueue[lid].wrongAt };
              }
            }
          }
          recordStudyDay();
          // Auto-mark complete if both quizzes answered
          if (Object.keys(state.quizAnswers[lid]).length >= personalized.quizzes.length) {
            state.completed[lid] = true;
          }
          saveState();
          renderHeader();
          renderToday();
        });
      });
    }

    // ---------- Rich Offline Chart Analysis Helpers ----------

    function buildLuckComparison(p) {
      const todayStr = getTodayKST();
      const todayCalc = calculateSajuFromSolar({ name: '오늘', date: todayStr, time: '12:00', timeUnknown: false, seoulOffset: true }, []);
      const todayIljin = getIljin(todayStr);
      const yearP = todayCalc.pillars.find(x => x.label === '연주');
      const monthP = todayCalc.pillars.find(x => x.label === '월주');
      const gwiin = CHEON_EUL_MAP[p.dayStem] || [];

      const describeLuck = (title, s, b) => {
        const tg = getTenGod(p.dayStem, s);
        const notes = [];
        if (gwiin.includes(b)) notes.push('천을귀인');
        if (pairKey(p.dayBranch, b, BRANCH_YUKHAP)) notes.push('일지와 육합');
        if (pairKey(p.dayBranch, b, BRANCH_BANHAP)) notes.push('일지와 반합');
        if (pairIn(p.dayBranch, b, BRANCH_CHUNG)) notes.push('일지와 충');
        if (pairIn(p.dayBranch, b, BRANCH_WONJIN)) notes.push('일지와 원진');
        if (p.dayBranch === b) notes.push('일지와 같은 글자');
        return {
          title,
          gz: `${s}${b}`,
          tg,
          sEl: STEM_EL[s],
          bEl: BRANCH_EL[b],
          note: notes.length ? notes.join(' · ') : '무난하고 자연스러운 흐름'
        };
      };

      return [
        describeLuck(`${todayStr.slice(0, 4)}년 세운`, yearP.stem, yearP.branch),
        describeLuck(`${Number(todayStr.slice(5, 7))}월 월운`, monthP.stem, monthP.branch),
        describeLuck('오늘 일진', todayIljin.stem, todayIljin.branch)
      ];
    }

    // Track active relation explanation chip per person card
    state.selectedRel = state.selectedRel || {};


    // Offline Hanja Stroke (원획) & Resource Element Map (성씨·인명용 자주 쓰는 글자)

    function buildNameInsightHtml(p, commonBranches) {
      const hj = (p.hanjaName || '').trim();
      if (!hj) return '';
      const chars = Array.from(hj);
      const esc = (s) => String(s || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
      const elShort = { wood:'목(木)', fire:'화(火)', earth:'토(土)', metal:'금(金)', water:'수(水)' };

      // 1. Char cards (meaning + strokes + yy + resource element)
      const details = chars.map(ch => {
        const st = HANJA_STROKE_EL[ch];
        const m = getHanjaMeaning(ch);
        const strokes = st ? st[0] : null;
        const el = st ? st[1] : '';
        const yy = strokes ? (strokes % 2 === 1 ? '양(홀)' : '음(짝)') : '미등록';
        return { ch, strokes, el, yy, ko: m ? m.ko : '', meaning: m ? m.meaning : '' };
      });

      const charGrid = details.map(d => `
        <div class="rounded-xl bg-white border border-[#E8E2D8] p-2.5 text-center space-y-0.5">
          <div class="hanja text-xl font-bold text-[#1F2421] leading-none">${esc(d.ch)}</div>
          <div class="text-[10px] font-semibold text-[#48504B]">${d.meaning ? `${esc(d.meaning)} ${esc(d.ko)}` : (d.ko || '뜻 미등록')}</div>
          <div class="text-[9px] text-[#666E68]">${d.strokes ? `${d.strokes}획 · ${d.yy}` : '획수 미등록'}</div>
          ${d.el ? `<span class="inline-block text-[9px] font-bold px-1.5 py-0.5 rounded el-${d.el} border">${elShort[d.el]}</span>` : ''}
        </div>
      `).join('');

      // 2. Suri 4-gyeok (원·형·이·정)
      let suriHtml = '';
      if (details.length >= 2 && details.every(d => d.strokes)) {
        const s0 = details[0].strokes;
        const s1 = details[1].strokes;
        const total = details.reduce((a, b) => a + b.strokes, 0);
        let won, hyung, yi, jung;
        if (details.length === 3) {
          const s2 = details[2].strokes;
          won = s1 + s2; hyung = s0 + s1; yi = s0 + s2; jung = total;
        } else if (details.length === 2) {
          won = s1 + 1; hyung = s0 + s1; yi = s0 + 1; jung = total;
        } else {
          const s2 = details[2].strokes, s3 = details[3].strokes;
          won = s2 + s3; hyung = s0 + s1 + s2; yi = s0 + s1 + s3; jung = total;
        }
        const cells = [
          ['초년(원격)', won],
          ['청년(형격)', hyung],
          ['중년(이격)', yi],
          ['말년(정격)', jung]
        ];
        suriHtml = `
          <div class="space-y-1.5">
            <div class="text-[10px] font-bold text-[#666E68]">수리 4격 참고 (원획 기준)</div>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              ${cells.map(([lb, num]) => `
                <div class="rounded-lg bg-white border border-[#EDE7DC] px-2 py-1.5 text-center">
                  <div class="text-[9px] text-[#666E68]">${lb}</div>
                  <div class="text-sm font-bold text-[#2D6A4F]">${num}수</div>
                  <div class="text-[9px] text-[#555D58]">${getSuriKeyword(num)}</div>
                </div>
              `).join('')}
            </div>
          </div>`;
      }

      // 3. Name element x Saju low element complement check
      const nameEls = getNameResourceElements(hj);
      const minCount = Math.min(...Object.values(p.elements));
      const lowEls = Object.keys(p.elements).filter(e => p.elements[e] === minCount);
      const matchedLow = lowEls.filter(e => nameEls.has(e));
      const complementHtml = nameEls.size ? `
        <div class="text-[11px] text-[#48504B] bg-white rounded-lg border border-[#EDE7DC] px-2.5 py-2">
          <span class="font-bold text-[#2D6A4F]">사주 보완 체크 ·</span>
          이름 자원오행: <strong>${Array.from(nameEls).map(e => elShort[e]).join(' · ')}</strong>
          ${matchedLow.length
            ? ` — 원국에서 적은 <strong>${matchedLow.map(e => elShort[e]).join('·')}</strong> 기운을 함께 보태 주어요.`
            : ` — 원국에서 가장 적은 ${lowEls.map(e => elShort[e]).join('·')} 외의 기운으로 균형을 더합니다.`}
        </div>` : '';

      // 4. Hangul pronunciation element & yy (reference)
      const pron = analyzeHangulPronunciation(p.name);
      const pronHtml = pron.length ? `
        <div class="text-[10px] text-[#666E68] bg-white/80 rounded-lg border border-dashed border-[#DFD8CC] px-2.5 py-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span class="font-bold text-[#555D58]">한글 발음 참고(다른 학파):</span>
          <span>${pron.map(x => `${x.ch}(${x.elKo}·${x.yy})`).join(' → ')}</span>
        </div>` : '';

      // 5. Direct overlap with chart stems/branches or commonBranches
      const pillarChars = new Set();
      p.pillars.forEach(pl => {
        if (pl.stem) pillarChars.add(pl.stem);
        if (pl.branch) pillarChars.add(pl.branch);
      });
      const sharedInChart = chars.filter(ch => pillarChars.has(ch));
      const sharedInCommon = (commonBranches || []).filter(ch => chars.includes(ch));
      const linkHtml = (sharedInChart.length || sharedInCommon.length) ? `
        <div class="flex flex-wrap gap-1.5">
          ${sharedInChart.map(ch => `<span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EAF4EE] text-[#2D6A4F] border border-[#CBE0D4]">원국 연결 · <span class="hanja">${esc(ch)}</span></span>`).join('')}
          ${sharedInCommon.map(ch => `<span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FAF2E1] text-[#8A5E19] border border-[#E8D5B0]">공통 글자 · <span class="hanja">${esc(ch)}</span></span>`).join('')}
        </div>` : '';

      return `
        <div class="pt-2 border-t border-[#F0ECE4] space-y-2.5">
          <div class="rounded-xl bg-[#FAF8F3] border border-[#EDE7DC] p-3 space-y-2.5">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[11px] font-bold text-[#2D6A4F]">한자 이름 · 성명학 참고</span>
              <span class="hanja text-xs font-bold text-[#1F2421]">${esc(hj)}</span>
            </div>
            <div class="grid grid-cols-${Math.min(Math.max(details.length, 2), 4)} gap-1.5">
              ${charGrid}
            </div>
            ${suriHtml}
            ${complementHtml}
            ${linkHtml}
            ${pronHtml}
          </div>
        </div>`;
    }

    function renderPersonCard(key, p, commonBranches) {
      const nameEls = getNameResourceElements(p.hanjaName);
      const maxVal = Math.max(3, ...Object.values(p.elements));
      const elRows = ['wood', 'fire', 'earth', 'metal', 'water'].map(el => {
        const count = p.elements[el];
        const pct = Math.round((count / maxVal) * 100);
        const hasNameBoost = nameEls.has(el);
        return `
          <div class="flex items-center gap-2 text-xs">
            <span class="w-12 font-semibold text-[#666E68]">${EL_NAME[el]}</span>
            <div class="flex-1 h-2 bg-[#F0ECE4] rounded-full overflow-hidden">
              <div class="h-full rounded-full bar-${el}" style="width:${pct}%"></div>
            </div>
            <span class="w-5 text-right font-bold">${count}</span>
            ${hasNameBoost ? `<span class="text-[9px] font-bold px-1 py-0.5 rounded bg-[#EAF4EE] text-[#2D6A4F] shrink-0">+이름</span>` : ''}
          </div>
        `;
      }).join('');

      // Ten-god 5-group counts
      const tgCounts = { '비겁': 0, '식상': 0, '재성': 0, '관성': 0, '인성': 0 };
      p.pillars.forEach(pl => {
        if (!pl.stem) return;
        if (pl.label !== '일주') {
          const g1 = getTenGodGroup(pl.tenStem);
          if (g1) tgCounts[g1]++;
        }
        const g2 = getTenGodGroup(pl.tenBranch);
        if (g2) tgCounts[g2]++;
      });
      const tgMax = Math.max(2, ...Object.values(tgCounts));
      const tgColors = { '비겁': 'bg-[#4E7A65]', '식상': 'bg-[#C86D51]', '재성': 'bg-[#C59B3F]', '관성': 'bg-[#6F7C8C]', '인성': 'bg-[#5E7FA3]' };
      const tgRows = Object.entries(tgCounts).map(([gName, cnt]) => {
        const pct = Math.round((cnt / tgMax) * 100);
        return `
          <div class="flex items-center gap-2 text-xs">
            <span class="w-10 font-semibold text-[#666E68]">${gName}</span>
            <div class="flex-1 h-2 bg-[#F0ECE4] rounded-full overflow-hidden">
              <div class="h-full rounded-full ${tgColors[gName]}" style="width:${pct}%"></div>
            </div>
            <span class="w-4 text-right font-bold">${cnt}</span>
          </div>
        `;
      }).join('');

      const commonSet = new Set(commonBranches || []);
      const dInfo = CHAR_INFO[p.dayStem];
      const climate = getSeasonClimate(p.monthBranch);
      const strength = analyzeStrength(p);
      const rels = detectRelations(p);
      const shinsal = detectShinsal(p);
      const luck = buildLuckComparison(p);
      const activeRelIdx = state.selectedRel && typeof state.selectedRel[key] === 'number' ? state.selectedRel[key] : -1;
      const activeRel = activeRelIdx >= 0 && rels[activeRelIdx] ? rels[activeRelIdx] : null;

      return `
        <div class="bg-white rounded-2xl border border-[#E8E2D8] p-4 sm:p-5 shadow-sm space-y-4">
          <div class="space-y-2">
            <div class="flex items-start justify-between gap-2">
              <div>
                <h3 class="text-base font-bold flex items-baseline flex-wrap gap-1.5"><span>${escapeAttr(p.name)}</span>${p.hanjaName ? `<span class="hanja text-xs font-medium text-[#666E68]">(${p.hanjaName.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))})</span>` : ''}</h3>
                <p class="text-[11px] text-[#666E68] mt-0.5">${p.birth}</p>
              </div>
              <span class="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#FAF8F3] border border-[#E8E2D8] text-[#1F2421] shrink-0">
                양 ${p.yinyang.yang} · 음 ${p.yinyang.음}
              </span>
            </div>
            <div class="px-3 py-2 rounded-xl bg-[#FAF8F3] border border-[#EDE7DC] text-xs text-[#2E3631]">
              <span class="font-bold text-[#2D6A4F]">한 줄 물상 ·</span>
              <strong>${climate.season}(${p.monthBranch}월)</strong>의 ${dInfo.img} — <strong>${p.dayStem}(${dInfo.ko})</strong>
            </div>
          </div>

          <div class="grid grid-cols-4 gap-2">
            ${p.pillars.map(pl => {
              if (!pl.stem) {
                return `
                  <div class="text-center space-y-1.5">
                    <div class="text-[11px] font-bold text-[#666E68]">${pl.label}</div>
                    <div class="text-[10px] text-[#8E9690] -mt-1">미상</div>
                    <div class="w-full py-2.5 rounded-xl border border-dashed border-[#D6D0C6] bg-[#FAF8F3] text-[#9AA29C]">
                      <div class="text-xl font-bold leading-none">?</div>
                      <div class="text-[10px] mt-1">모름</div>
                    </div>
                    <div class="w-full py-2.5 rounded-xl border border-dashed border-[#D6D0C6] bg-[#FAF8F3] text-[#9AA29C]">
                      <div class="text-xl font-bold leading-none">?</div>
                      <div class="text-[10px] mt-1">모름</div>
                    </div>
                    <div class="text-[10px] text-[#8E9690]">-</div>
                    <div class="text-[9px] text-[#9AA29C] pt-0.5">지장간 -</div>
                    <div class="text-[9px] text-[#9AA29C]">12운성 -</div>
                    <div class="h-4"></div>
                  </div>
                `;
              }
              const sInfo = CHAR_INFO[pl.stem];
              const bInfo = CHAR_INFO[pl.branch];
              const isCommonB = state.showCommon && commonSet.has(pl.branch);
              const shortName = p.name.split(' ')[0];
              const sLabel = `${shortName} ${pl.label} 천간`;
              const bLabel = `${shortName} ${pl.label} 지지`;
              const sSelected = state.selectedChar.person === key && state.selectedChar.stemOrBranch === pl.stem && state.selectedChar.label === sLabel;
              const bSelected = state.selectedChar.person === key && state.selectedChar.stemOrBranch === pl.branch && state.selectedChar.label === bLabel;
              const jj = JIJANGGAN[pl.branch] || '-';
              const stage = get12Stage(p.dayStem, pl.branch);
              return `
                <div class="text-center space-y-1.5">
                  <div class="text-[11px] font-bold text-[#666E68]">${pl.label}</div>
                  <div class="text-[10px] text-[#8E9690] -mt-1">${pl.tenStem}</div>
                  <button type="button" data-char="${key}|${pl.stem}|${pl.tenStem}|${sLabel}" class="pillar-cell w-full py-2.5 rounded-xl border el-${sInfo.el} ${sSelected ? 'selected-cell' : ''}">
                    <div class="hanja text-2xl font-bold leading-none">${pl.stem}</div>
                    <div class="text-[10px] mt-1 font-medium">${sInfo.ko} · ${sInfo.yy[0]}</div>
                  </button>
                  <button type="button" data-char="${key}|${pl.branch}|${pl.tenBranch}|${bLabel}" class="pillar-cell w-full py-2.5 rounded-xl border el-${bInfo.el} ${isCommonB ? 'common-glow' : ''} ${bSelected ? 'selected-cell' : ''}">
                    <div class="hanja text-2xl font-bold leading-none">${pl.branch}</div>
                    <div class="text-[10px] mt-1 font-medium">${bInfo.ko} · ${bInfo.yy[0]}</div>
                  </button>
                  <div class="text-[10px] text-[#666E68] font-medium">${pl.tenBranch}</div>
                  <div class="rounded-lg bg-[#FAF8F3] border border-[#EFEAE0] px-1 py-1 space-y-0.5">
                    <div class="text-[9px] text-[#666E68] leading-tight"><span class="hanja">${jj}</span>${jj !== '-' ? `<div class="text-[8px] text-[#8E9690]">${Array.from(jj).map(c => getTenGod(p.dayStem, c).slice(0,1)).join('·')}</div>` : ''}</div>
                    <div class="text-[9px] font-bold text-[#2D6A4F] leading-tight">${stage}</div>
                  </div>
                  ${pl.badge ? `<div class="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#FAF2E1] text-[#8A5E19] truncate">${pl.badge}</div>` : '<div class="h-4"></div>'}
                </div>
              `;
            }).join('')}
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#F0ECE4]">
            <div class="space-y-1.5">
              <div class="text-[11px] font-bold text-[#666E68]">오행 분포</div>
              ${elRows}
            </div>
            <div class="space-y-1.5">
              <div class="text-[11px] font-bold text-[#666E68]">십성 분포 (일지·연월시)</div>
              ${tgRows}
            </div>
          </div>

          ${buildNameInsightHtml(p, commonBranches)}

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-[#F0ECE4]">
            <div class="rounded-xl bg-[#FAF8F3] border border-[#EDE7DC] p-3 space-y-1">
              <div class="flex items-center justify-between gap-2">
                <span class="text-[11px] font-bold text-[#666E68]">조후 (계절 온도)</span>
                <span class="text-[11px] font-bold text-[#2D6A4F]">${climate.season}</span>
              </div>
              <div class="text-xs font-semibold text-[#1F2421]">${climate.temp}</div>
              <p class="text-[11px] text-[#555D58] leading-relaxed">${climate.tip}</p>
            </div>
            <div class="rounded-xl bg-[#FAF8F3] border border-[#EDE7DC] p-3 space-y-1">
              <div class="flex items-center justify-between gap-2">
                <span class="text-[11px] font-bold text-[#666E68]">에너지 균형</span>
                <span class="text-[11px] font-bold text-[#2D6A4F]">${strength.label}</span>
              </div>
              <div class="flex items-center gap-1.5 text-[10px] font-semibold">
                <span class="px-1.5 py-0.5 rounded ${strength.deukRyeong ? 'bg-[#E8F3EE] text-[#1F563E]' : 'bg-[#EFECE6] text-[#8E9690]'}">득령 ${strength.deukRyeong ? '○' : '×'}</span>
                <span class="px-1.5 py-0.5 rounded ${strength.deukJi ? 'bg-[#E8F3EE] text-[#1F563E]' : 'bg-[#EFECE6] text-[#8E9690]'}">득지 ${strength.deukJi ? '○' : '×'}</span>
                <span class="px-1.5 py-0.5 rounded ${strength.deukSe ? 'bg-[#E8F3EE] text-[#1F563E]' : 'bg-[#EFECE6] text-[#8E9690]'}">득세 ${strength.deukSe ? '○' : '×'}</span>
              </div>
              <p class="text-[11px] text-[#555D58] leading-relaxed">${strength.desc}</p>
            </div>
          </div>

          <div class="pt-2 border-t border-[#F0ECE4] space-y-2">
            <div class="flex items-center justify-between">
              <span class="text-[11px] font-bold text-[#666E68]">원국 내 합·충·형·파·해 · 원진</span>
              <span class="text-[10px] text-[#8E9690]">칩을 눌러 설명 보기</span>
            </div>
            ${rels.length ? `
              <div class="flex flex-wrap gap-1.5">
                ${rels.map((r, i) => `
                  <button type="button" data-rel="${key}|${i}" class="px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${r.tone} ${activeRelIdx === i ? 'ring-2 ring-[#2D6A4F]/40' : ''}">
                    ${r.label}
                  </button>
                `).join('')}
              </div>
              ${activeRel ? `
                <div class="text-xs text-[#3F4742] bg-[#FAF8F3] border border-[#E8E2D8] rounded-xl px-3 py-2 leading-relaxed">
                  <strong class="text-[#1F2421]">${activeRel.label}:</strong> ${activeRel.explain}
                </div>
              ` : ''}
            ` : `<p class="text-xs text-[#8E9690]">뚜렷하게 맞물리는 합·충·형·원진이 없어 비교적 고요한 구조입니다.</p>`}
          </div>

          <div class="pt-2 border-t border-[#F0ECE4] space-y-2">
            <div class="text-[11px] font-bold text-[#666E68]">주요 신살 · 공망</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              ${shinsal.map(s => `
                <div class="rounded-xl border px-2.5 py-2 ${s.tone}">
                  <div class="flex items-center justify-between gap-2 text-[11px] font-bold">
                    <span>${s.name}</span>
                    <span class="text-[10px] opacity-80">${s.where}</span>
                  </div>
                  <div class="text-[10px] opacity-90 mt-0.5 leading-snug">${s.desc}</div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="pt-2 border-t border-[#F0ECE4] space-y-2">
            <div class="text-[11px] font-bold text-[#666E68]">세운 · 월운 · 오늘 일진과의 반응</div>
            <div class="grid grid-cols-3 gap-2">
              ${luck.map(lk => `
                <div class="rounded-xl bg-[#FAF8F3] border border-[#EDE7DC] p-2.5 text-center space-y-1">
                  <div class="text-[10px] font-bold text-[#666E68]">${lk.title}</div>
                  <div class="hanja text-lg font-bold text-[#1F2421] leading-none">${lk.gz}</div>
                  <div class="text-[10px] font-semibold text-[#2D6A4F]">${lk.tg}</div>
                  <div class="text-[9px] text-[#5B635E] leading-tight">${lk.note}</div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;
    }

    function renderCharts() {
      const container = document.getElementById('tab-charts');
      const { profile, selfChart, spouseChart, childChart, commonBranches } = getActiveFamilyData();
      const sc = state.selectedChar;
      const activeChar = CHAR_INFO[sc.stemOrBranch] ? sc.stemOrBranch : selfChart.dayStem;
      const info = CHAR_INFO[activeChar];
      const commonLabel = commonBranches.length ? commonBranches.join('·') : '없음';

      const childCardHtml = childChart ? `
        <div class="bg-white rounded-2xl border border-[#E8E2D8] p-4 sm:p-5 shadow-sm space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#FAF2E1] text-[#8A5E19]">${profile.child.memo || '자녀 · 출산 예정'}</span>
              <h3 class="text-base font-bold mt-1">${escapeAttr(profile.child.name || '자녀')} ${profile.child.sub ? `<span class="text-xs font-normal text-[#666E68]">(${escapeAttr(profile.child.sub)})</span>` : ''}</h3>
            </div>
            <span class="text-[11px] font-semibold text-[#666E68]">${profile.child.date.replace(/-/g, '.')}${profile.child.timeUnknown === false && profile.child.time ? ' ' + profile.child.time : ' · 시각 미상'}</span>
          </div>
          <div class="flex flex-wrap items-center gap-2 hanja text-sm font-bold">
            ${childChart.pillars.filter(p => p.stem).map(p => `<span class="px-2.5 py-1 rounded-xl border el-${CHAR_INFO[p.stem].el}">${p.label} ${p.stem}${p.branch}</span>`).join('')}
          </div>
          <p class="text-xs sm:text-sm text-[#48504B] leading-relaxed">${childChart.summary}</p>
        </div>
      ` : '';

      container.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2 bg-white rounded-2xl border border-[#E8E2D8] px-4 py-3">
          <div>
            <h2 class="text-sm sm:text-base font-bold">${spouseChart ? '우리 부부 만세력' : `${escapeAttr(selfChart.name)}님의 만세력`}</h2>
            <p class="text-xs text-[#666E68]">아무 글자나 눌러 뜻을 확인해 보세요.</p>
          </div>
          <div class="flex items-center gap-1.5 flex-wrap">
            ${(spouseChart || childChart) ? `
              <button type="button" id="toggle-common-btn" class="px-3 py-1.5 rounded-full text-xs font-bold border transition ${state.showCommon ? 'bg-[#FBECE9] border-[#C84B31] text-[#A63621]' : 'bg-white border-[#E8E2D8] text-[#666E68]'}">
                ${state.showCommon ? `● 공통 지지(${commonLabel}) 강조 중` : `○ 공통 지지(${commonLabel}) 강조`}
              </button>
            ` : ''}
            <button type="button" id="open-profile-inline-btn" class="px-3 py-1.5 rounded-full text-xs font-bold border border-[#2D6A4F] text-[#2D6A4F] bg-white hover:bg-[#E8F3EE] transition cursor-pointer">
              정보 변경
            </button>
          </div>
        </div>

        <div class="bg-white rounded-2xl border border-[#E8E2D8] p-4 shadow-sm flex items-start gap-3.5">
          <div class="w-14 h-14 shrink-0 rounded-2xl border el-${info.el} flex flex-col items-center justify-center">
            <span class="hanja text-3xl font-bold leading-none">${activeChar}</span>
            <span class="text-[10px] font-bold mt-0.5">${info.ko}</span>
          </div>
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="text-xs font-bold text-[#2D6A4F]">${sc.label || '선택한 글자'}</span>
              <span class="text-[11px] px-2 py-0.5 rounded-full bg-[#FAF8F3] border border-[#E8E2D8] text-[#666E68]">${info.yy} · ${info.elName} · ${sc.role}</span>
            </div>
            <p class="text-sm font-bold mt-1">${info.img}</p>
            <p class="text-xs sm:text-sm text-[#48504B] mt-0.5 leading-relaxed">${info.desc}</p>
          </div>
        </div>

        <div class="grid grid-cols-1 ${spouseChart ? 'md:grid-cols-2' : ''} gap-4">
          ${renderPersonCard('self', selfChart, commonBranches)}
          ${spouseChart ? renderPersonCard('spouse', spouseChart, commonBranches) : ''}
        </div>

        ${childCardHtml}
      `;

      const toggleCommon = document.getElementById('toggle-common-btn');
      if (toggleCommon) {
        toggleCommon.addEventListener('click', () => {
          state.showCommon = !state.showCommon;
          renderCharts();
        });
      }
      document.getElementById('open-profile-inline-btn').addEventListener('click', openProfileModal);
      container.querySelectorAll('[data-rel]').forEach(btn => {
        btn.addEventListener('click', () => {
          const [person, idxStr] = btn.dataset.rel.split('|');
          const idx = Number(idxStr);
          state.selectedRel = state.selectedRel || {};
          state.selectedRel[person] = state.selectedRel[person] === idx ? -1 : idx;
          renderCharts();
        });
      });

      container.querySelectorAll('.pillar-cell').forEach(btn => {
        btn.addEventListener('click', () => {
          const [person, stemOrBranch, role, label] = btn.dataset.char.split('|');
          state.selectedChar = { person, stemOrBranch, role, label };
          renderCharts();
        });
      });
    }

    function renderCurriculum() {
      const container = document.getElementById('tab-curriculum');
      const filters = ['전체', '1단계 · 음양·오행', '2단계 · 천간', '3단계 · 지지', '4단계 · 십성(천간)', '5단계 · 지장간·월령', '6단계 · 조후·균형', '7단계 · 합충', '8단계 · 12운성', '9단계 · 운·실전', '10단계 · 신살', '완료'];
      const doneCount = Object.values(state.completed).filter(Boolean).length;
      const pct = Math.round((doneCount / LESSONS.length) * 100);

      const levelColors = {
        1: 'bg-[#E8F3EE] text-[#1E563E]',
        2: 'bg-[#E8F0F8] text-[#184478]',
        3: 'bg-[#EEF4EC] text-[#2A5934]',
        4: 'bg-[#FAF2E1] text-[#8A5E19]',
        5: 'bg-[#FBECE9] text-[#A63621]',
        6: 'bg-[#F2ECF8] text-[#5B3E7A]',
        7: 'bg-[#E6F4F1] text-[#1F5E5B]',
        8: 'bg-[#F4EFE6] text-[#6B5436]',
        9: 'bg-[#EAF0F6] text-[#2C4F6E]',
        10: 'bg-[#EEF0F3] text-[#3E4650]'
      };

      const list = LESSONS.filter(l => {
        if (state.curriculumFilter === '전체') return true;
        if (state.curriculumFilter === '완료') return !!state.completed[l.id];
        return l.group === state.curriculumFilter;
      });

      container.innerHTML = `
        <div class="bg-white rounded-2xl border border-[#E8E2D8] p-4 sm:p-5 shadow-sm space-y-3">
          <div class="flex items-center justify-between gap-2">
            <div>
              <h2 class="text-base font-bold">2주 시즌 × 28시즌 (56주) · 총 ${LESSONS.length}강</h2>
              <p class="text-xs text-[#666E68] mt-0.5">기초부터 실전까지 10단계로 차근차근 익히는 학습 로드맵</p>
            </div>
            <span class="text-lg font-bold text-[#2D6A4F] shrink-0">${pct}%</span>
          </div>
          <div class="h-2.5 bg-[#F0ECE4] rounded-full overflow-hidden">
            <div class="h-full bg-[#2D6A4F] rounded-full transition-all" style="width:${pct}%"></div>
          </div>
          <div class="flex gap-1.5 overflow-x-auto no-scrollbar pt-1">
            ${filters.map(f => {
              const active = state.curriculumFilter === f;
              return `<button type="button" data-filter="${f}" class="cur-filter shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition ${active ? 'bg-[#1F2421] text-white border-[#1F2421]' : 'bg-white text-[#666E68] border-[#E8E2D8]'}">${f}</button>`;
            }).join('')}
          </div>
        </div>

        <div class="space-y-2">
          ${list.length ? list.map(l => {
            const done = !!state.completed[l.id];
            const badgeCls = levelColors[l.level] || 'bg-[#FAF8F3] text-[#666E68]';
            return `
              <button type="button" data-open="${l.id}" class="cur-item w-full text-left bg-white rounded-2xl border border-[#E8E2D8] p-3.5 sm:p-4 hover:border-[#2D6A4F] transition flex items-center gap-3 shadow-sm">
                <span class="w-7 h-7 rounded-full shrink-0 flex items-center justify-center text-xs font-bold ${done ? 'bg-[#2D6A4F] text-white' : 'bg-[#FAF8F3] text-[#666E68] border border-[#E8E2D8]'}">${done ? '✓' : l.week}</span>
                <div class="min-w-0 flex-1">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${badgeCls}">${l.levelLabel}</span>
                    <span class="text-[11px] font-semibold text-[#666E68]">${formatLessonTag(l.tag, 'season')}</span>
                    <span class="text-[11px] text-[#9AA29C]">${l.date.replace(/-/g, '.')}</span>
                  </div>
                  <div class="text-sm font-bold truncate mt-1">${l.title}</div>
                </div>
                <span class="text-[#8E9690] text-sm shrink-0">→</span>
              </button>
            `;
          }).join('') : `<div class="bg-white rounded-2xl border border-[#E8E2D8] p-8 text-center text-sm text-[#666E68]">아직 해당하는 수업이 없어요.</div>`}
        </div>
      `;

      container.querySelectorAll('.cur-filter').forEach(btn => {
        btn.addEventListener('click', () => {
          state.curriculumFilter = btn.dataset.filter;
          renderCurriculum();
        });
      });
      container.querySelectorAll('.cur-item').forEach(btn => {
        btn.addEventListener('click', () => {
          state.selectedLessonId = btn.dataset.open;
          state.activeTab = 'today';
          saveState();
          renderAll();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      });
    }

    let glossaryInitialized = false;

    function updateGlossaryResults() {
      const resultsEl = document.getElementById('glossary-results');
      const countEl = document.getElementById('glossary-count');
      const clearBtn = document.getElementById('glossary-clear');
      if (!resultsEl) return;

      const q = String(state.glossaryQuery || '').trim().toLowerCase();
      if (clearBtn) clearBtn.classList.toggle('hidden', !q);

      const items = GLOSSARY.filter(item => {
        const activeCat = state.glossaryCat || '전체';
        const matchCat = activeCat === '전체' || item.cat === activeCat;
        const matchQ = !q
          || item.term.toLowerCase().includes(q)
          || item.def.toLowerCase().includes(q)
          || item.badge.toLowerCase().includes(q)
          || item.cat.toLowerCase().includes(q);
        return matchCat && matchQ;
      });

      if (countEl) countEl.textContent = `${items.length}개 용어 (전체 ${GLOSSARY.length}개)`;

      resultsEl.innerHTML = items.length ? items.map(item => `
        <div class="bg-white rounded-2xl border border-[#E8E2D8] p-4 shadow-sm space-y-1.5">
          <div class="flex items-start justify-between gap-2">
            <h3 class="text-sm font-bold hanja leading-snug">${item.term}</h3>
            <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FAF8F3] border border-[#E8E2D8] text-[#2D6A4F] shrink-0">${item.badge}</span>
          </div>
          <p class="text-[10px] font-semibold text-[#8E9690]">${item.cat}</p>
          <p class="text-xs sm:text-sm text-[#48504B] leading-relaxed">${item.def}</p>
        </div>
      `).join('') : `<div class="col-span-full bg-white rounded-2xl border border-[#E8E2D8] p-8 text-center text-sm text-[#666E68]">검색 결과가 없어요. 다른 단어로 찾아보세요.</div>`;
    }

    function updateGlossaryCatButtons() {
      document.querySelectorAll('.g-cat').forEach(btn => {
        const active = btn.dataset.gcat === state.glossaryCat;
        btn.className = active
          ? 'g-cat shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition bg-[#2D6A4F] text-white border-[#2D6A4F]'
          : 'g-cat shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition bg-white text-[#666E68] border-[#E8E2D8]';
      });
    }

    function renderGlossary() {
      const container = document.getElementById('tab-glossary');
      if (!container) return;
      container.classList.remove('hidden');
      const cats = ['전체', '기초·운', '오행·음양', '천간', '지지', '십성', '12운성', '합·충·형·파·해', '신살'];

      if (!glossaryInitialized || !container.querySelector('#glossary-results')) {
        container.innerHTML = `
          <div class="bg-white rounded-2xl border border-[#E8E2D8] p-4 sm:p-5 shadow-sm space-y-3">
            <div class="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 class="text-base font-bold">명리학 미니 사전</h2>
                <p class="text-xs text-[#666E68] mt-0.5">헷갈리는 글자나 용어를 일상 말로 바로 찾아보세요.</p>
              </div>
              <span id="glossary-count" class="text-[11px] font-semibold text-[#2D6A4F]"></span>
            </div>
            <div class="relative">
              <input type="search" id="glossary-search" autocomplete="off" placeholder="예: 천을귀인, 자오충, 갑목, 장생, 인성..." class="w-full pl-3.5 pr-9 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] text-base outline-none focus:border-[#2D6A4F]" />
              <button type="button" id="glossary-clear" aria-label="검색어 지우기" class="hidden absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#E8E2D8] text-[#48504B] text-xs font-bold flex items-center justify-center">×</button>
            </div>
            <div class="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              ${cats.map(c => `<button type="button" data-gcat="${c}" class="g-cat shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition bg-white text-[#666E68] border-[#E8E2D8]">${c}</button>`).join('')}
            </div>
          </div>
          <div id="glossary-results" class="grid grid-cols-1 sm:grid-cols-2 gap-3"></div>
        `;

        const input = document.getElementById('glossary-search');
        const clearBtn = document.getElementById('glossary-clear');

        // Keep input node alive during Korean IME composition (prevents ㄱㅏ splitting)
        let isComposing = false;
        input.addEventListener('compositionstart', () => { isComposing = true; });
        input.addEventListener('compositionend', (e) => {
          isComposing = false;
          state.glossaryQuery = e.target.value;
          updateGlossaryResults();
        });
        input.addEventListener('input', (e) => {
          state.glossaryQuery = e.target.value;
          if (!isComposing) updateGlossaryResults();
        });

        clearBtn.addEventListener('click', () => {
          state.glossaryQuery = '';
          input.value = '';
          input.focus();
          updateGlossaryResults();
        });

        container.querySelectorAll('.g-cat').forEach(btn => {
          btn.addEventListener('click', () => {
            state.glossaryCat = btn.dataset.gcat;
            updateGlossaryCatButtons();
            updateGlossaryResults();
          });
        });

        glossaryInitialized = true;
      }

      updateGlossaryCatButtons();
      updateGlossaryResults();
    }


    // ---------- Premium Deep-Dive Saju Report (내 사주 정밀 리포트) ----------

    let reportSelectedPerson = 'self';
    let reportSelectedYear = new Date().getFullYear();


    function buildYongsinDetailHtml(chart, strength, climate) {
      const elName = { wood: '목(木)', fire: '화(火)', earth: '토(土)', metal: '금(金)', water: '수(水)' };
      const dayEl = STEM_EL[chart.dayStem];
      const genMap = { wood: 'water', fire: 'wood', earth: 'fire', metal: 'earth', water: 'metal' };
      const ctrlMap = { wood: 'metal', fire: 'water', earth: 'wood', metal: 'fire', water: 'earth' };
      const drainMap = { wood: 'fire', fire: 'earth', earth: 'metal', metal: 'water', water: 'wood' };
      const wealthMap = { wood: 'earth', fire: 'metal', earth: 'water', metal: 'wood', water: 'fire' };
      const supportEl = genMap[dayEl];

      const e = chart.elements || {};
      const _elSubj = (k) => (k === 'wood' || k === 'metal') ? '이' : '가';
      const _pickCaution = (preferred) => {
        const blocked = new Set([strength.primaryEl, strength.secondaryEl]);
        if (preferred && !blocked.has(preferred) && (e[preferred] || 0) > 0) return preferred;
        const ranked = ['wood', 'fire', 'earth', 'metal', 'water']
          .filter(k => !blocked.has(k) && (e[k] || 0) > 0)
          .sort((a, b) => (e[b] || 0) - (e[a] || 0));
        if (ranked.length) return ranked[0];
        const fallback = ['wood', 'fire', 'earth', 'metal', 'water']
          .filter(k => (e[k] || 0) > 0)
          .sort((a, b) => (e[b] || 0) - (e[a] || 0));
        return fallback[0] || chart.topEl || preferred || drainMap[dayEl];
      };

      // 1. 억부 용신 설명
      let eokbuReason = '';
      let cautionEl = _pickCaution(ctrlMap[dayEl]);
      if (strength.label.includes('신강')) {
        eokbuReason = `원국에서 내 힘(${elName[dayEl]}·${elName[supportEl]})이 넉넉한 편이라, 기운을 부드럽게 흘려보내거나 다듬는 <strong>${elName[strength.primaryEl]}</strong>${_elSubj(strength.primaryEl)} 억부 용신 역할을 해 줘요.`;
        cautionEl = _pickCaution(chart.topEl && (e[chart.topEl] || 0) >= 3 ? chart.topEl : supportEl);
      } else if (strength.label.includes('신약')) {
        eokbuReason = `바깥 기운이 상대적으로 강한 편이라, 먼저 나를 돕고 쉬게 해 주는 <strong>${elName[strength.primaryEl]}</strong>${_elSubj(strength.primaryEl)} 억부 용신으로 중심을 잡아 줘요.`;
        cautionEl = _pickCaution(ctrlMap[dayEl]);
      } else {
        eokbuReason = `안팎의 힘이 고르게 균형을 이뤄서, 원국에서 가장 적은 <strong>${elName[strength.primaryEl]}</strong>을 가볍게 보태 주면 순환이 훨씬 매끄러워져요.`;
        cautionEl = _pickCaution(chart.topEl || drainMap[dayEl]);
      }

      // 2. 조후 용신 (월지 계절 온도·습도 기준, 원국 과다·기신 충돌 방지)
      const mb = chart.monthBranch;
      let johuEl = 'fire', johuDesc = '';
      if (['亥','子','丑'].includes(mb)) {
        johuEl = 'fire';
        johuDesc = '겨울에 태어난 명식이라 따뜻한 온기를 더하는 화(火) 기운이 조후 용신으로 마음과 활력을 데워 줘요.';
      } else if (['巳','午','未'].includes(mb)) {
        johuEl = 'water';
        johuDesc = '여름에 태어난 명식이라 열기를 식히고 촉촉함을 더하는 수(水) 기운이 조후 용신으로 여유를 지켜 줘요.';
      } else if (['寅','卯','辰'].includes(mb)) {
        johuEl = (e.fire || 0) === 0 ? 'fire' : 'metal';
        johuDesc = johuEl === 'fire'
          ? '초봄의 아직 서늘한 기운을 펴 주기 위해 따뜻한 햇살 같은 화(火) 기운이 보조 조후로 잘 맞아요.'
          : '봄의 생기가 넘치는 계절이라 질서를 잡아 주는 금(金) 기운이 조후 균형을 깔끔하게 다듬어 줘요.';
      } else {
        johuEl = (e.water || 0) === 0 ? 'water' : 'fire';
        johuDesc = johuEl === 'water'
          ? '가을의 건조함을 부드럽게 적셔 주는 수(水) 기운이 조후 균형을 편안하게 맞춰 줘요.'
          : '선선해지는 가을 기운에 따뜻한 화(火) 기운을 살짝 곁들이면 생기가 오래 유지돼요.';
      }
      if ((e[johuEl] || 0) >= 4 || johuEl === cautionEl) {
        const altJohu = ['water', 'fire', 'metal', 'wood', 'earth']
          .filter(k => k !== cautionEl && (e[k] || 0) < 3)
          .sort((a, b) => (e[a] || 0) - (e[b] || 0))[0];
        if (altJohu && altJohu !== johuEl) {
          johuEl = altJohu;
          johuDesc = `원국에서 이미 치우친 기운이 있어, 상대적으로 여유를 더해 주는 ${elName[johuEl]} 기운이 조후 보조로 더 편안하게 맞아요.`;
        }
      }
      const activeElCount = ['wood', 'fire', 'earth', 'metal', 'water'].filter(k => (e[k] || 0) > 0).length;
      const extremeNote = activeElCount <= 2
        ? `<div class="rounded-lg bg-[#FAF2E1] border border-[#E8E2D8] p-2.5 text-[11px] text-[#8A5E19]"><strong>극단 집중 명식 참고:</strong> 오행이 ${activeElCount}개에만 크게 모인 구조라, 전문 명리에서는 일반 억부·조후와 함께 종격·전왕격 가능성도 함께 살핍니다.</div>`
        : '';

      // 3. 통관 오행 (서로 충돌하는 큰 두 기운 사이를 잇는 다리)
      const tongPairs = [
        { a: 'metal', b: 'wood', bridge: 'water', msg: '금(金)과 목(木)이 함께 도드라져 긴장감이 생기기 쉬울 때, 수(水) 기운이 중간 다리(통관) 역할을 하며 부드럽게 이어 줘요.' },
        { a: 'water', b: 'fire', bridge: 'wood', msg: '수(水)와 화(火)의 온도 차가 클 때, 목(木) 기운이 물의 차분함을 불의 활력으로 자연스럽게 연결해 줘요.' },
        { a: 'wood', b: 'earth', bridge: 'fire', msg: '목(木)과 토(土)가 팽팽할 때, 화(火) 기운이 생각과 현실 사이를 따뜻하게 매개해 줘요.' },
        { a: 'earth', b: 'water', bridge: 'metal', msg: '토(土)와 수(水)가 부딪힐 때, 금(金) 기운이 기준과 흐름을 깔끔하게 정리해 줘요.' },
        { a: 'fire', b: 'metal', bridge: 'earth', msg: '화(火)와 금(金)이 맞설 때, 토(土) 기운이 열기를 받아 안정적으로 식혀 주는 완충재가 돼요.' }
      ];
      const topPair = tongPairs
        .filter(p => (e[p.a] || 0) >= 2 && (e[p.b] || 0) >= 2)
        .sort((x, y) => ((e[y.a] || 0) + (e[y.b] || 0)) - ((e[x.a] || 0) + (e[x.b] || 0)))[0];

      return `
        <div class="rounded-xl bg-[#E8F3EE]/70 border border-[#B7DEC9] p-3.5 space-y-2 text-xs leading-relaxed text-[#1E563E]">
          <div class="font-bold text-[#2D6A4F]">심층 용신(用神) · 조후(調候) · 균형 포인트</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div class="rounded-lg bg-white/80 border border-[#B7DEC9]/60 p-2.5">
              <div class="font-bold text-[#1F2421] mb-0.5">억부 용신 · 희신</div>
              <div class="text-[#48504B]">${eokbuReason} 2순위 희신은 <strong>${elName[strength.secondaryEl]}</strong>이에요.</div>
            </div>
            <div class="rounded-lg bg-white/80 border border-[#B7DEC9]/60 p-2.5">
              <div class="font-bold text-[#1F2421] mb-0.5">조후 용신 (${elName[johuEl]})</div>
              <div class="text-[#48504B]">${johuDesc}</div>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#2D6A4F]">
            <span><strong>우선 보완(용신):</strong> ${elName[strength.primaryEl]}</span>
            <span><strong>보조(희신):</strong> ${elName[strength.secondaryEl]}</span>
            <span><strong>과열 주의(기신 참고):</strong> ${elName[cautionEl]}</span>
          </div>
          ${topPair ? `<div class="rounded-lg bg-[#FAF8F3] border border-[#E8E2D8] p-2.5 text-[11px] text-[#48504B]"><strong>통관(通關) 포인트 · ${elName[topPair.bridge]}:</strong> ${topPair.msg}</div>` : ''}
          ${extremeNote}
        </div>`;
    }

    function getElementHabitPack(el) {
      const packs = {
        wood: {
          title: '목(木 · 나무) 채우기',
          color: '초록·올리브·민트',
          space: '작은 화분 하나 두기, 창문 열어 환기하기',
          routine: '아침 햇볕 받으며 15분 걷기, 오늘의 새 아이디어 한 줄 적기',
          care: '몸이 뻣뻣할 땐 어깨·목 가볍게 스트레칭하기'
        },
        fire: {
          title: '화(火 · 온기) 채우기',
          color: '코랄·버건디·따뜻한 베이지',
          space: '따뜻한 색 스탠드 조명, 해 잘 드는 자리 활용하기',
          routine: '따뜻한 차·식사 챙기기, 웃음이 나는 가벼운 대화 나누기',
          care: '마음이 가라앉을 땐 밝은 음악과 햇살로 기분 환기하기'
        },
        earth: {
          title: '토(土 · 안정감) 채우기',
          color: '머스터드·카멜·아이보리',
          space: '자주 쓰는 물건을 정해진 자리에 두는 단정한 동선',
          routine: '일정한 식사·수면 시간 지키기, 천천히 씹고 쉬어 가기',
          care: '생각이 들뜰 땐 할 일을 3개 이내로 줄여 중심 잡기'
        },
        metal: {
          title: '금(金 · 정돈) 채우기',
          color: '화이트·실버·차콜',
          space: '책상·식탁 위 하루 한 번 3분만 깔끔히 정돈하기',
          routine: '우선순위 한두 가지를 정해 마무리 짓는 성취감 느끼기',
          care: '완벽하게 하려 하기보다 80%에서 깔끔히 멈추기'
        },
        water: {
          title: '수(水 · 휴식) 채우기',
          color: '네이비·블루·블랙',
          space: '조용한 물가 산책, 잠들기 전 어둡고 차분한 침실',
          routine: '미지근한 물 자주 마시기, 충분한 수면과 족욕으로 열 식히기',
          care: '밤에 생각이 많을 땐 노트에 짧게 적고 그대로 덮어 두기'
        }
      };
      return packs[el] || packs.earth;
    }

    function buildYearReading(chart, year) {
      const yg = getYearGanjiExact(year);
      const tenS = getTenGod(chart.dayStem, yg.stem);
      const tenB = getTenGod(chart.dayStem, BRANCH_MAIN_STEM[yg.branch]);
      const grpS = getTenGodGroup(tenS);
      const grpNote = {
        비겁: '내 중심을 단단히 세우고 비슷한 결의 사람들과 호흡을 맞추기 좋은 흐름입니다.',
        식상: '표현력·취미·새로운 아이디어가 활발히 피어나는 해입니다. 말과 글로 부드럽게 풀어 보세요.',
        재성: '현실적인 살림·수확·안정된 결실에 마음이 가는 해입니다. 무리한 확장보다 알찬 정리가 어울립니다.',
        관성: '약속·역할·책임감이 또렷해지는 해입니다. 혼자 다 짊어지지 말고 여유 시간을 미리 확보하세요.',
        인성: '배움·돌봄·휴식으로 내 안의 힘을 채우기 좋은 해입니다. 좋은 글과 충분한 잠이 큰 힘이 됩니다.'
      };
      const notes = [];
      const gwiinList = CHEON_EUL_MAP[chart.dayStem] || [];
      if (gwiinList.includes(yg.branch)) notes.push({ tone: 'good', text: `천을귀인(${yg.branch}) 해 — 도움과 반가운 인연이 닿기 쉬운 타이밍이에요.` });
      const sHap = pairKey(chart.dayStem, yg.stem, STEM_HAP);
      if (sHap) notes.push({ tone: 'good', text: `일간과 ${sHap[0]} 천간합 — 마음이 이어지거나 관심이 자연스럽게 모입니다.` });
      if (inPairList(chart.dayStem, yg.stem, STEM_CHUNG)) notes.push({ tone: 'warn', text: `일간과 천간충(${chart.dayStem}${yg.stem}) — 일정·생각을 유연하게 바꾸면 편안합니다.` });
      chart.pillars.forEach(p => {
        if (!p.branch) return;
        const bYuk = pairKey(p.branch, yg.branch, BRANCH_YUKHAP);
        if (bYuk) notes.push({ tone: 'good', text: `${p.label}(${p.branch})와 육합 — ${p.label} 영역에 따뜻한 화합 흐름이 옵니다.` });
        if (inPairList(p.branch, yg.branch, BRANCH_CHUNG)) notes.push({ tone: 'warn', text: `${p.label}(${p.branch})와 충 — 생활 환경이나 리듬에 변화가 생기기 쉬워요.` });
        if (inPairList(p.branch, yg.branch, BRANCH_WONJIN)) notes.push({ tone: 'warn', text: `${p.label}(${p.branch})와 원진 — 피곤할 때 사소한 서운함만 먼저 다독여 주세요.` });
      });
      return { year, yg, tenS, tenB, grpS, summary: grpNote[grpS] || '흐름을 차분히 살피며 균형을 잡기 좋은 해입니다.', notes: notes.slice(0, 5) };
    }

    function buildRealLifeGuideSection(chart, topGrp, lowGrp, climate) {
      const dInfo = CHAR_INFO[chart.dayStem] || {};
      const dayEl = dInfo.el || 'earth';
      const lowEl = chart.lowEl || 'water';
      const topName = (topGrp && topGrp[0]) ? topGrp[0] : '비겁';
      const lowName = (lowGrp && lowGrp[0]) ? lowGrp[0] : '인성';
      const season = (climate && climate.season) ? climate.season : '봄';

      const CAREER_BY_EL = {
        wood: {
          title: '성장 · 기획 · 교육의 결',
          fields: ['교육·강의·코칭', '콘텐츠 기획·출판', '디자인·건축·조경', '상담·심리·육성', '친환경·라이프스타일 브랜드'],
          workMode: '처음 씨앗을 심고 키워 가는 단계에서 에너지가 크게 올라요.'
        },
        fire: {
          title: '표현 · 소통 · 무대의 결',
          fields: ['미디어·영상·방송', '마케팅·홍보·브랜딩', '공연·예능·스토리텔링', 'IT 서비스·트렌드 기획', '조명·미식·카페/공간 연출'],
          workMode: '사람의 시선이 모이거나 분위기를 환하게 바꾸는 활동에서 빛나요.'
        },
        earth: {
          title: '신뢰 · 연결 · 기반의 결',
          fields: ['부동산·공간 운영·인테리어', '프로젝트 조율·운영 관리', '상담·중재·커뮤니티 운영', '요리·건강·웰니스 케어', '아카이브·기록·플랫폼 기획'],
          workMode: '흩어진 조각을 모아 오래 가는 토대를 다지는 데 강점이 있어요.'
        },
        metal: {
          title: '분석 · 완성 · 기준의 결',
          fields: ['데이터·금융·회계·세무', '개발·엔지니어링·품질 설계', '법무·규정·전문 컨설팅', '의료·정밀 기술·장인 공예', '편집·비평·프로덕트 고도화'],
          workMode: '복잡한 문제를 깔끔한 기준으로 정리해 완성도를 높이는 일에 잘 맞아요.'
        },
        water: {
          title: '통찰 · 유연 · 흐름의 결',
          fields: ['연구·전략·리서치', '글쓰기·번역·지식 큐레이션', '여행·무역·글로벌 교류', '예술·음악·감성 콘텐츠', '네트워크·유통·아이디어 중개'],
          workMode: '경계를 자유롭게 넘나들며 숨은 흐름과 맥락을 읽어 내는 데 탁월해요.'
        }
      };

      const CAREER_BY_GRP = {
        비겁: {
          style: '내 속도로 주도권을 쥐고 움직이는 독립형',
          addFields: ['1인 브랜드·창업·프리랜서', '스포츠·액티비티·현장 리더십'],
          tip: '누군가의 지시만 따르기보다 작은 영역이라도 직접 결정할 수 있을 때 몰입도가 2배로 올라가요.'
        },
        식상: {
          style: '만들고 표현하며 즐거움을 나누는 창작형',
          addFields: ['크리에이터·스튜디오·공방', '기획·개발·실전 제작'],
          tip: '머릿속 아이디어를 글, 그림, 말, 결과물로 바로 꺼내 보는 활동이 가장 오래 가는 원동력이에요.'
        },
        재성: {
          style: '현실 감각으로 결과를 연결하는 실행형',
          addFields: ['커머스·비즈니스·매장 운영', '자산 관리·실용 서비스'],
          tip: '눈에 보이는 성과나 누군가에게 실제로 도움이 되는 가치가 분명할수록 꾸준히 힘이 붙어요.'
        },
        관성: {
          style: '약속과 신뢰를 지켜 품격을 쌓는 조율형',
          addFields: ['전문 자격·공공·제도 설계', '운영 총괄·품질·신뢰 관리'],
          tip: '분명한 목표와 기준이 있는 환경에서 책임감을 발휘할 때 주변의 두터운 신뢰가 자연스럽게 따라와요.'
        },
        인성: {
          style: '깊이 탐구하고 따뜻하게 품는 연구·돌봄형',
          addFields: ['지식 연구·자격 취득·아카이브', '치유·교육·문서/기획 자문'],
          tip: '서둘러 결론을 내리기보다 충분히 읽고 소화할 시간이 주어질 때 가장 빛나는 통찰이 나와요.'
        }
      };

      const STUDY_BY_GRP = {
        비겁: '혼자만의 목표와 데드라인을 정하고, 직접 손으로 풀며 부딪쳐 익히는 실전 방식이 잘 맞아요.',
        식상: '읽고 끝내기보다 블로그·노트·말로 누군가에게 설명해 보며 아웃풋을 낼 때 기억이 오래 남아요.',
        재성: '목표 점수·자격·실생활 활용처처럼 “어디에 쓰이는지”가 뚜렷하면 집중력이 단숨에 올라가요.',
        관성: '주간 계획표와 체크리스트를 만들어 정해진 시간에 꾸준히 반복하는 루틴형 공부가 강점이에요.',
        인성: '원리와 큰 흐름부터 차분히 이해하고, 조용한 공간에서 깊이 파고들수록 실력이 단단하게 쌓여요.'
      };

      const LOW_GRP_NUDGE = {
        비겁: '가끔은 주변 의견을 잠시 끄고 “내가 진짜 원하는 선택” 하나를 먼저 정해 보세요.',
        식상: '완벽한 준비를 기다리기보다 60%만 된 아이디어라도 가볍게 꺼내 표현해 보면 길이 열려요.',
        재성: '멋진 생각 뒤에 “언제, 얼마만큼, 어떻게 마무리할지” 한 줄만 덧붙여 보면 실행력이 살아나요.',
        관성: '스스로를 조이기보다 지키기 쉬운 작은 약속 하루 1개부터 시작해 리듬을 잡아 보세요.',
        인성: '계속 달리기만 하기보다 아무것도 하지 않고 멍때리는 회복 시간을 일정표에 꼭 넣어 주세요.'
      };

      const MONEY_BY_GRP = {
        비겁: '마음에 꽂히면 과감히 쓰는 편이라, 자동이체로 먼저 묶어 두고 남은 금액을 자유롭게 쓰는 구조가 편해요.',
        식상: '취향·경험·배움에 돈을 아끼지 않는 편이에요. 즐거움 예산과 저축 통장을 따로 나누면 죄책감 없이 즐길 수 있어요.',
        재성: '가격 대비 효용과 흐름을 잘 읽는 감각이 있어요. 큰 그림의 목표 자산을 정해 두면 불필요한 지출이 자연히 줄어요.',
        관성: '계획적이고 안정적인 관리를 선호해요. 고정 지출과 비상금을 단단히 세워 두면 마음이 가장 편안해져요.',
        인성: '소유보다 안정과 여유를 중시해요. 지출 내역을 가볍게 기록만 해 두어도 흐름이 한눈에 정리돼요.'
      };

      const MONEY_BY_EL = {
        wood: '성장·강의·도구처럼 나를 키우는 투자에 특히 보람을 느껴요.',
        fire: '분위기·만남·기분 전환 지출이 늘기 쉬워 “기쁜 지출 한도”를 정해 두면 좋아요.',
        earth: '집·건강·생활 기반을 단단히 하는 소비가 장기적으로 만족도가 높아요.',
        metal: '질 좋은 물건 하나를 오래 쓰는 미니멀·정선 소비가 잘 어울려요.',
        water: '여행·경험·유연한 현금 흐름을 확보해 둘수록 마음의 여유가 커져요.'
      };

      const HOBBY_BY_LOW_EL = {
        wood: {
          hobby: '식물 가꾸기 · 숲길 산책 · 스트레칭 · 드로잉/글쓰기',
          exercise: '요가, 필라테스, 가벼운 조깅처럼 몸을 길게 펴고 호흡을 키우는 움직임',
          rest: '아침 햇살 아래 창문을 열고 기지개를 켜는 5분 루틴'
        },
        fire: {
          hobby: '햇볕 산책 · 사진 찍기 · 요리/베이킹 · 공연·전시 관람',
          exercise: '댄스, 유산소, 배드민턴처럼 땀이 살짝 나며 기분이 밝아지는 운동',
          rest: '저녁에 따뜻한 조명과 좋아하는 음악을 켜고 하루를 환기하는 시간'
        },
        earth: {
          hobby: '도예/손공예 · 집밥 만들기 · 정리정돈 · 동네 산책',
          exercise: '걷기, 등산, 코어·맨몸 근력처럼 땅을 단단히 딛는 안정적인 운동',
          rest: '따뜻한 차 한 잔과 규칙적인 식사·수면으로 몸의 중심을 맞추는 휴식'
        },
        metal: {
          hobby: '악기·정밀 공예 · 독서 메모 · 퍼즐/체스 · 미니멀 정리',
          exercise: '웨이트, 복싱, 호흡 명상처럼 리듬과 집중이 또렷한 운동',
          rest: '책상 위를 비우고 조용한 소음을 줄여 머릿속을 선명하게 정리하는 시간'
        },
        water: {
          hobby: '반신욕/스파 · 바다/호수 보기 · 수채화/음악 감상 · 멍때리기',
          exercise: '수영, 아쿠아로빅, 밤 산책, 유연성 중심 스트레칭',
          rest: '스마트폰을 잠시 멀리 두고 따뜻한 물로 긴장을 천천히 녹여 주는 저녁'
        }
      };

      const SPACE_BY_LOW_EL = {
        wood: {
          travel: '초록 숲이 깊은 산자락 · 수목원 · 정원 카페',
          desk: '작은 화분 하나, 우드 톤 소품, 햇살이 스며드는 창가 자리'
        },
        fire: {
          travel: '햇빛이 밝은 해안 마을 · 활기 있는 시장과 야경 명소',
          desk: '따뜻한 전구색 스탠드, 포인트 소품, 시야가 탁 트인 밝은 벽면'
        },
        earth: {
          travel: '고즈넉한 한옥 마을 · 탁 트인 들판 · 온천과 힐링 숙소',
          desk: '베이지·아이보리 톤 패브릭, 안정감 있는 머그잔, 묵직한 수납함'
        },
        metal: {
          travel: '모던한 미술관·건축 여행 · 공기 맑은 고지대 전망대',
          desk: '여백을 남긴 깔끔한 상판, 메탈/화이트 톤 필기구, 선 정리 클립'
        },
        water: {
          travel: '조용한 바다·강변 · 물소리 들리는 계곡 · 비 오는 날의 북카페',
          desk: '네이비·블루 톤 소품, 물컵이나 텀블러 상시 배치, 은은한 디퓨저'
        }
      };

      const SEASON_VIBE = {
        봄: '새로운 시작과 호기심이 살아나는 계절의 기운이라, 가볍게 시도해 볼 수 있는 작은 프로젝트가 특히 잘 맞아요.',
        여름: '열정과 생기가 넘치는 계절의 기운이라, 중간중간 시원하게 식혀 주는 휴식 타이밍이 완성도를 지켜 줘요.',
        가을: '결실과 정리가 돋보이는 계절의 기운이라, 이것저것 벌이기보다 핵심 하나를 깊게 다듬을 때 빛나요.',
        겨울: '내면의 지혜가 깊어지는 계절의 기운이라, 조용히 충전하며 쌓아 둔 실력이 결정적인 순간에 힘을 발휘해요.'
      };
      const seasonKey = Object.keys(SEASON_VIBE).find(k => season.includes(k)) || '봄';

      const cEl = CAREER_BY_EL[dayEl];
      const cGrp = CAREER_BY_GRP[topName];
      const mergedFields = [...new Set([...cEl.fields.slice(0, 3), ...cGrp.addFields])];
      const hb = HOBBY_BY_LOW_EL[lowEl];
      const sp = SPACE_BY_LOW_EL[lowEl];

      return `
        <!-- 실생활 접목 가이드 -->
        <article class="bg-white rounded-2xl border border-[#E8E2D8] p-4 sm:p-5 space-y-3.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="text-sm font-bold text-[#2D6A4F]">실생활 접목 · 적성 · 활동 · 라이프스타일</h3>
            <span class="text-[11px] text-[#666E68]">${dInfo.elName ? dInfo.elName.split('(')[0] : EL_NAME[dayEl]} 일간 × ${topName} 중심 × ${seasonKey} 계절</span>
          </div>

          <div class="rounded-xl bg-[#E8F3EE] border border-[#B7DEC9] p-3.5 space-y-2 text-xs leading-relaxed text-[#1E563E]">
            <div class="flex flex-wrap items-center justify-between gap-1">
              <span class="font-bold text-sm">어울리는 진로 · 활동 분야</span>
              <span class="px-2 py-0.5 rounded-full bg-white/80 text-[10px] font-bold text-[#2D6A4F]">${cEl.title}</span>
            </div>
            <div class="flex flex-wrap gap-1.5">
              ${mergedFields.map(f => `<span class="px-2.5 py-1 rounded-lg bg-white border border-[#B7DEC9]/80 text-[11px] font-semibold text-[#1E563E]">${f}</span>`).join('')}
            </div>
            <p>${cEl.workMode} 특히 <strong>${cGrp.style}</strong> 성향이 더해져, ${cGrp.tip}</p>
            <p class="text-[11px] text-[#2D6A4F]/90">${SEASON_VIBE[seasonKey]}</p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs leading-relaxed">
            <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3 space-y-1.5 text-[#48504B]">
              <div class="font-bold text-[#1F2421]">몰입 · 공부 스타일</div>
              <p>${STUDY_BY_GRP[topName]}</p>
              <p class="text-[11px] text-[#666E68]">보완 팁(${lowName}): ${LOW_GRP_NUDGE[lowName]}</p>
            </div>
            <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3 space-y-1.5 text-[#48504B]">
              <div class="font-bold text-[#1F2421]">돈 · 소비 리듬</div>
              <p>${MONEY_BY_GRP[topName]}</p>
              <p class="text-[11px] text-[#666E68]">${MONEY_BY_EL[dayEl]}</p>
            </div>
            <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3 space-y-1 text-[#48504B]">
              <div class="font-bold text-[#1F2421]">${EL_NAME[lowEl]} 채우는 취미 · 운동 & 휴식</div>
              <div><strong>취미:</strong> ${hb.hobby}</div>
              <div><strong>운동:</strong> ${hb.exercise}</div>
              <div><strong>휴식:</strong> ${hb.rest}</div>
            </div>
            <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3 space-y-1 text-[#48504B]">
              <div class="font-bold text-[#1F2421]">추천 여행 분위기 & 공간 포인트</div>
              <div><strong>여행:</strong> ${sp.travel}</div>
              <div><strong>책상·집:</strong> ${sp.desk}</div>
              <div class="text-[11px] text-[#666E68] pt-0.5">부족한 ${EL_NAME[lowEl]} 기운을 억지로 채우기보다 기분 좋은 배경처럼 살짝 곁들여 보세요.</div>
            </div>
          </div>
          <p class="text-[11px] text-[#666E68]">※ 적성과 라이프스타일 제안은 사주의 기질 조합을 일상 언어로 풀어낸 참고 지도예요. 지금 마음이 끌리는 활동 하나부터 가볍게 실험해 보세요.</p>
        </article>`;
    }

    function buildStoryEssayHtml(chart, dInfo, climate, strength, topGrp, lowGrp, shinsal, relations, activeYr) {
      const STEM_STORY = {
        '甲': '하늘을 향해 곧게 뿌리를 내린 큰 나무처럼, 한 번 세운 원칙과 방향을 묵묵히 지켜 가는 품이 있습니다. 겉은 단단해 보여도 속에는 새로운 시작을 꿈꾸는 순수한 생명력이 흐르며, 비바람이 불수록 뿌리를 더 깊이 내리는 저력을 지녔어요.',
        '乙': '어떤 바위 틈에서도 부드럽게 줄기를 뻗어 꽃을 피우는 풀과 덩굴처럼, 환경에 유연하게 적응하면서도 쉽게 꺾이지 않는 질긴 생명력을 품었습니다. 다정한 말씨 속에 분명한 고집과 자기만의 미적 감각이 단단히 자리하고 있어요.',
        '丙': '온 세상을 차별 없이 밝히는 한낮의 태양처럼, 숨김없고 시원한 솔직함과 따뜻한 활기를 타고났습니다. 어두운 자리도 자연스럽게 밝혀 주는 힘이 있지만, 가끔은 빛을 잠시 접고 조용한 그늘에서 쉬는 시간이 꼭 필요해요.',
        '丁': '깊은 밤 책상 위를 은은하게 비추는 촛불·등불처럼, 필요한 곳만 정확하게 밝혀 주는 섬세하고 집중력 있는 온기를 지녔습니다. 겉으로는 차분해 보여도 마음속엔 오래 타오르는 열정과 남다른 통찰이 조용히 빛나고 있어요.',
        '戊': '묵직하게 자리 잡은 큰 산처럼, 주변 사람들이 자연스럽게 기대어 쉴 수 있는 든든한 포용력과 중심을 타고났습니다. 급하게 흔들리지 않는 안정감이 큰 장점이지만, 마음을 열기까지는 충분히 지켜보는 시간이 필요할 수 있어요.',
        '己': '씨앗을 받아 부드럽게 싹 틔우는 비옥한 밭과 정원처럼, 작은 것도 세심하게 돌보고 실속 있게 키워 내는 따뜻함을 지녔습니다. 겉으로 드러나지 않는 배려와 현실 감각으로 주변의 빈틈을 조용히 채워 주는 사람이에요.',
        '庚': '아직 벼려지지 않은 단단한 원석이자 힘찬 도끼처럼, 군더더기 없는 결단력과 정의감, 한 번 정한 일은 끝까지 밀어붙이는 뚝심을 품었습니다. 투박해 보일 때도 있지만 그 안에 누구보다 의리 있고 맑은 중심이 있어요.',
        '辛': '세월의 손길로 정교하게 다듬어진 보석처럼, 예리한 안목과 단정한 품격, 작은 디테일도 놓치지 않는 섬세함을 타고났습니다. 남다른 기준을 가진 만큼 스스로를 다그치기 쉬워, 따뜻한 응원과 여유가 가장 큰 힘이 됩니다.',
        '壬': '넓은 대지를 감싸며 유유히 흐르는 큰 강과 바다처럼, 막힘없는 포용력과 큰 그림을 읽어 내는 지혜를 지녔습니다. 한곳에 묶이기보다 자유로운 흐름 속에서 생각이 깊어지며, 위기에도 유연하게 길을 찾는 능력이 돋보여요.',
        '癸': '메마른 땅에 조용히 스며드는 단비와 새벽 이슬처럼, 맑은 감수성과 타인의 마음을 읽어 내는 섬세한 공감력을 품었습니다. 요란하지 않게 주변을 적시고 변화시키는 조용한 힘이 시간이 갈수록 크게 빛나요.'
      };
      const GRP_BRIDGE = {
        비겁: '이런 기질이 일상에서는 자기만의 리듬과 주체성을 지키는 힘으로 자연스럽게 이어집니다. 남과 비교하기보다 어제의 나보다 한 걸음 나아가는 순간에 가장 큰 자부심을 느끼죠.',
        식상: '이런 기질이 일상에서는 생각을 말·글·만들기·표현으로 꺼낼 때 가장 생기 있게 살아납니다. 즐거움과 호기심이 삶의 훌륭한 나침반이 되어 주죠.',
        재성: '이런 기질이 일상에서는 뚜렷한 현실 감각과 실행력으로 이어집니다. 추상적인 이상보다 손에 잡히는 결과와 일상의 안정을 가꾸는 데 뛰어난 재능을 발휘하죠.',
        관성: '이런 기질이 일상에서는 약속과 신뢰, 질서를 소중히 여기는 반듯한 품격으로 드러납니다. 맡은 바를 깔끔하게 해낼수록 주변의 두터운 믿음이 자연스럽게 쌓이죠.',
        인성: '이런 기질이 일상에서는 깊이 배우고 사유하며 나를 돌보는 내면의 힘으로 이어집니다. 조용히 충전하는 시간을 가질수록 누구보다 맑은 지혜와 통찰이 우러나오죠.'
      };
      const LOW_GRP_STORY = {
        비겁: '다만 타인의 시선을 맞추다 내 바람을 뒤로 미루기 쉬우니, 하루에 한 번은 “내가 진짜 원하는 것”을 먼저 챙겨 주면 훨씬 편안해집니다.',
        식상: '완벽하게 다듬기 전엔 꺼내기 망설여질 수 있지만, 작은 생각이라도 가볍게 나눠 볼 때 의외의 행운이 따라오곤 해요.',
        재성: '좋은 생각과 감정이 넘치는 만큼, 마무리를 “언제·어떻게”로 가볍게 적어 두면 결과물이 훨씬 단단하게 남아요.',
        관성: '자유로운 숨결을 사랑하는 만큼, 지키기 쉬운 아주 작은 루틴 하나만 곁들이면 안정감이 배가 됩니다.',
        인성: '늘 부지런히 움직이는 편이라, 아무것도 하지 않고 멍하니 쉬는 회복 시간을 일부러 예약해 두는 게 보약이에요.'
      };
      const EL_KO = { wood: '목(木 · 나무)', fire: '화(火 · 불)', earth: '토(土 · 흙)', metal: '금(金 · 쇠)', water: '수(水 · 물)' };
      const EL_COPULA = { wood: '예요', fire: '이에요', earth: '이에요', metal: '예요', water: '이에요' };
      const highElKey = EL_ORDER.reduce((a, b) => ((chart.elements[b] || 0) > (chart.elements[a] || 0) ? b : a), 'wood');
      const topName = (topGrp && topGrp[0]) ? topGrp[0] : '비겁';
      const lowName = (lowGrp && lowGrp[0]) ? lowGrp[0] : '인성';
      const EL_SCENE = {
        wood: '푸르게 뻗어 나가는 숲의 생명력이 곁을 채우는 가운데,',
        fire: '환하게 타오르는 빛과 온기가 시선을 먼저 끌어당기는 가운데,',
        earth: '묵직하고 너른 대지가 바닥을 단단하게 받쳐 주는 가운데,',
        metal: '맑고 단단한 쇠의 결이 또렷한 윤곽을 잡아 주는 가운데,',
        water: '깊고 고요한 물결이 구석구석을 잔잔히 적시는 가운데,'
      };
      const GRP_BY_EL = {
        관성_metal: '또렷한 원칙과 정교한 기준으로 매듭을 짓는 반듯함이 돋보여요. 주변의 기대와 책임감을 스스로 무겁게 떠안기 쉬운 만큼, 마음의 여백을 의식적으로 남겨 두면 훨씬 편안해집니다.',
        관성_fire: '따뜻한 책임감과 생기 있는 추진력으로 제 몫을 야무지게 챙기는 결이 살아나요. 다만 겉으로 밝고 의연하게 버티느라 속으로 피로가 쌓이기 쉬우니, 속도를 늦추는 쉼표가 큰 힘이 됩니다.',
        관성_water: '고요하게 상황을 읽고 합리적인 질서를 찾아내는 침착한 신뢰감이 강점이에요. 머릿속으로 변수까지 꼼꼼히 따지다 긴장이 길어지지 않도록 몸을 먼저 풀어 주는 게 좋아요.',
        관성_wood: '올곧은 기준을 세우고 끝까지 자라나듯 신뢰를 쌓는 성품이에요. 한 번 맡은 약속을 쉽게 놓지 못해 스스로를 조일 때가 있으니 가끔은 느슨해도 괜찮다고 다독여 주세요.',
        관성_earth: '한결같은 성실함과 든든한 책임감으로 주변의 믿음을 모으는 타입이에요. 변화를 재촉받기보다 차분히 다지는 리듬을 지킬 때 본래의 단단함이 빛납니다.'
      };
      const LOW_BY_EL = {
        비겁_wood: '스스로 뿌리를 내리고 뻗어 갈 나만의 작은 목표와 휴식 시간을 챙길수록, 바깥의 기준 앞에서도 흔들림이 훨씬 줄어듭니다.',
        비겁_metal: '완벽하게 해내려 애쓰기보다 “이 정도면 충분해”라고 스스로의 편을 들어 줄 때, 내면의 중심이 한결 단단하게 서게 돼요.',
        비겁_fire: '주변 온도에 맞추다 내 열정을 식히지 않도록, 기분이 살아나는 작은 취미와 혼자만의 시간을 먼저 확보해 주세요.',
        비겁_earth: '환경이 바뀔 때마다 흔들리지 않게 매일 반복되는 소소한 일상 루틴 하나가 든든한 버팀목이 되어 줍니다.',
        비겁_water: '남의 부탁을 들어주기 전에 지금 내 마음의 수위가 어떤지 먼저 살펴 주는 습관이 가장 큰 보호막이에요.'
      };
      const isWeak = strength.label && strength.label.includes('신약');
      const waterDrain = isWeak && (chart.elements.water || 0) >= 2 && highElKey === 'fire';
      const metalPress = isWeak && (chart.elements.metal || 0) >= 3 && highElKey === 'metal';
      const strengthFlavor = metalPress
        ? '주변의 단단한 기준과 책임감이 겹겹이 얹혀 있어, 내 속도를 지켜 줄 숨 고르기와 회복의 시간이 유독 소중합니다.'
        : waterDrain
          ? '따뜻한 긴장감과 함께 생각·표현으로 에너지를 흘려보내는 결이 겹쳐, 차분히 중심을 모아 주는 안정감이 꼭 필요해요.'
          : strength.desc;
      const grpSentence = GRP_BY_EL[`${topName}_${highElKey}`] || GRP_BRIDGE[topName];
      const lowSentence = LOW_BY_EL[`${lowName}_${chart.lowEl}`] || LOW_GRP_STORY[lowName];
      const hasList = (shinsal || []).filter(s => s.has).slice(0, 3).map(s => s.name.split('(')[0]);
      const relSummary = (relations && relations.length)
        ? ` 여기에 원국 안의 <strong>${relations.slice(0, 2).map(r => `${r.kind}(${r.pair})`).join(' · ')}</strong> 흐름까지 맞물려, 일상 속에서 변화와 조율의 감각이 자연스럽게 살아납니다.`
        : ' 원국 안에 크게 부딪히는 합·충도 적어, 전반적으로 잔잔하고 고른 호흡으로 하루를 가꾸기 좋은 구조예요.';
      const shinsalLine = hasList.length
        ? `그 곁에는 <strong>${hasList.join(' · ')}</strong>의 결이 함께 자리해, 사람과 기회가 부드럽게 이어지는 순간이 자주 찾아옵니다.`
        : '특정한 신살에 매이지 않고 오행 본연의 담백한 균형으로 길을 열어 가는 깔끔한 명식이에요.';
      const seasonRaw = (climate && climate.season) ? climate.season : '봄';
      const tipClean = (climate && climate.tip) ? climate.tip.replace(/\.$/, '') : '';
      const secEl = strength.secondaryEl || strength.primaryEl;
      const safeName = escapeAttr(chart.name);
      const zEls = ['wood', 'fire', 'earth', 'metal', 'water'].filter(k => (chart.elements[k] || 0) === 0);
      const highCnt = chart.elements[highElKey] || 0;
      const lowClause = zEls.length
        ? `<strong>${zEls.map(k => EL_KO[k]).join('·')}</strong> 기운은 원국에 0개로 비어 있어요.`
        : `<strong>${EL_KO[chart.lowEl]}</strong> 기운은 상대적으로 적은 편이에요.`;
      const stemOrder = '甲乙丙丁戊己庚辛壬癸';
      const brOrder = '子丑寅卯辰巳午未申酉戌亥';
      const seed = (Math.max(0, stemOrder.indexOf(chart.dayStem)) * 3 + Math.max(0, brOrder.indexOf(chart.monthBranch)) + zEls.length) % 4;
      const relLead = (relations && relations.length)
        ? `원국 안의 <strong>${relations.slice(0, 2).map(r => `${r.kind}(${r.pair})`).join(' · ')}</strong> 작용 덕분에 환경이 바뀔 때마다 몸과 마음이 빠르게 감을 잡습니다.`
        : '원국 안에 크게 부딪히는 합·충이 적어, 요란함보다 한결같은 리듬을 오래 지켜 가는 힘이 큽니다.';
      const shinsalCore = hasList.length
        ? `함께 자리한 <strong>${hasList.join(' · ')}</strong>의 기운은 사람 사이의 인연과 전환점마다 은근한 도움의 결로 이어집니다.`
        : '복잡한 신살보다 오행의 담백한 짜임새 자체가 이 명식의 가장 깔끔한 바탕이 됩니다.';

      const archetypes = [
        {
          // 0: 계절 풍경형
          sub: '계절과 물상으로 읽는 내 사주',
          title: `${seasonRaw}에 놓인 ${dInfo.img} — ${topName}의 결`,
          p1: `${safeName}님의 이야기는 <strong>${seasonRaw}(${chart.monthBranch}월)</strong> 풍경 속 <strong>${dInfo.img}(${chart.dayStem})</strong>에서 열립니다. ${STEM_STORY[chart.dayStem] || ''}`,
          p2: `${EL_SCENE[highElKey]} <strong>${EL_KO[highElKey]}</strong>(${highCnt}개) 기운이 도드라지고 ${lowClause} ${strengthFlavor} ${grpSentence}`,
          p3: `${lowSentence} ${shinsalLine}${relSummary}`,
          closing: `이 명식의 중심을 편안하게 지켜 주는 열쇠는 1순위 <strong>${EL_KO[strength.primaryEl]}</strong>, 2순위 <strong>${EL_KO[secEl]}</strong>${EL_COPULA[secEl]}. ${climate.tip} ${activeYr.year}년(${activeYr.yg.stem}${activeYr.yg.branch}년)에는 “${activeYr.summary}”라는 결이 곁에 오니, 내 속도에 맞는 선택부터 차근히 쌓아 가 보세요.`
        },
        {
          // 1: 기질 선제시형
          sub: '성향의 중심부터 읽는 내 사주',
          title: `${topName}의 리듬으로 살아가는 ${dInfo.img}`,
          p1: `${safeName}님을 가장 먼저 설명하는 분위기는 <strong>${topName}</strong>의 결입니다. ${grpSentence} 여기에 <strong>${dInfo.img}(${chart.dayStem})</strong>의 기질이 얹혀 ${STEM_STORY[chart.dayStem] || ''}`,
          p2: `배경이 되는 계절은 <strong>${seasonRaw}(${chart.monthBranch}월)</strong>입니다. 원국에서는 <strong>${EL_KO[highElKey]}</strong> 기운이 ${highCnt}개로 가장 뚜렷하고, ${lowClause} ${strengthFlavor}`,
          p3: `${shinsalCore} ${relLead} ${lowSentence}`,
          closing: `${seasonRaw}의 공기를 다듬는 실천 힌트는 분명합니다. ${climate.tip} 우선 챙길 균형 오행은 <strong>${EL_KO[strength.primaryEl]}</strong>(보조 <strong>${EL_KO[secEl]}</strong>)이며, ${activeYr.year}년(${activeYr.yg.stem}${activeYr.yg.branch}년)에는 “${activeYr.summary}” 흐름에 맞춰 호흡을 고르시면 한결 수월합니다.`
        },
        {
          // 2: 오행 대비형
          sub: '기운의 농담(濃淡)으로 읽는 내 사주',
          title: `${EL_KO[highElKey].split('(')[0]} 기운이 짙은 ${seasonRaw}의 명식`,
          p1: `한눈에 들어오는 대비는 분명합니다. <strong>${EL_KO[highElKey]}</strong> 기운이 ${highCnt}개로 중심을 잡는 반면, ${lowClause} ${EL_SCENE[highElKey]} ${strengthFlavor}`,
          p2: `이런 지형 한가운데 <strong>${seasonRaw}(${chart.monthBranch}월)</strong>에 태어난 <strong>${dInfo.img}(${chart.dayStem})</strong>이 서 있습니다. ${STEM_STORY[chart.dayStem] || ''} 그래서 일상에서는 자연스럽게 ${topName}의 결이 먼저 드러납니다.`,
          p3: `${lowSentence} ${relLead} ${shinsalCore}`,
          closing: `${safeName}님에게 균형의 스위치는 <strong>${EL_KO[strength.primaryEl]}</strong>, 그리고 곁을 받쳐 주는 <strong>${EL_KO[secEl]}</strong>${EL_COPULA[secEl]}. ${climate.tip} 특히 ${activeYr.year}년(${activeYr.yg.stem}${activeYr.yg.branch}년)은 “${activeYr.summary}”라는 메시지가 흐르는 해이니, 비어 있는 감각을 무리하지 않고 일상 습관으로 조금씩 더해 보세요.`
        },
        {
          // 3: 관계·흐름형
          sub: '결의 움직임으로 읽는 내 사주',
          title: `${(relations && relations.length) ? '변화와 조율이 살아 있는' : '잔잔한 호흡이 돋보이는'} ${dInfo.img}의 길`,
          p1: `${safeName}님의 사주는 겉으로 요란하게 설명하기보다 결의 움직임으로 읽을수록 선명합니다. ${relLead} ${shinsalCore}`,
          p2: `그 흐름의 주인은 <strong>${seasonRaw}(${chart.monthBranch}월)</strong>의 <strong>${dInfo.img}(${chart.dayStem})</strong>입니다. ${STEM_STORY[chart.dayStem] || ''}`,
          p3: `오행 분포를 보면 <strong>${EL_KO[highElKey]}</strong>(${highCnt}개) 기운이 또렷하게 힘을 싣고, ${lowClause} ${grpSentence} ${lowSentence}`,
          closing: `하루의 균형을 잡는 가장 쉬운 기준은 <strong>${EL_KO[strength.primaryEl]}</strong>을 1순위, <strong>${EL_KO[secEl]}</strong>을 2순위로 두는 거예요. ${climate.tip} 다가오는 ${activeYr.year}년(${activeYr.yg.stem}${activeYr.yg.branch}년)의 핵심인 “${activeYr.summary}” 흐름을 마음에 가볍게 담아 두세요.`
        }
      ];
      const story = archetypes[seed];

      return `
        <article class="rounded-2xl bg-[#FFFDF9] border border-[#E8E2D8] p-4 sm:p-6 space-y-3.5 shadow-sm">
          <div class="flex flex-wrap items-start justify-between gap-2 border-b border-[#E8E2D8] pb-3">
            <div>
              <div class="text-[11px] font-bold text-[#2D6A4F] tracking-wide">내 명식 이야기 · ${story.sub}</div>
              <h3 class="text-base sm:text-lg font-bold text-[#1F2421] mt-1 leading-snug">${story.title}</h3>
            </div>
            <span class="px-2.5 py-1 rounded-full bg-[#E8F3EE] text-[#2D6A4F] text-[10px] font-bold">${strength.label}</span>
          </div>

          <div class="space-y-3 text-xs sm:text-sm leading-relaxed text-[#2C332E]">
            <p>${story.p1}</p>
            <p>${story.p2}</p>
            <p>${story.p3}</p>
            <p class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3.5 text-xs sm:text-sm leading-relaxed text-[#2C332E]">${story.closing}</p>
          </div>
        </article>`;
    }
    function buildCompatibilitySection(selfChart, spouseChart, commonBranches) {
      if (!spouseChart) return '';
      const selfPack = getElementHabitPack(selfChart.lowEl);
      const spPack = getElementHabitPack(spouseChart.lowEl);
      const sGives = spouseChart.elements[selfChart.lowEl] || 0;
      const aGives = selfChart.elements[spouseChart.lowEl] || 0;

      const crossChips = [];
      const selfByLabel = Object.fromEntries(selfChart.pillars.map(p => [p.label, p]));
      const spByLabel = Object.fromEntries(spouseChart.pillars.map(p => [p.label, p]));

      // 핵심 교차 체크: 일주↔일주, 시주↔시주
      const keyPairs = [
        { a: selfByLabel['일주'], b: spByLabel['일주'], title: '일주 ↔ 일주 (일상·배우자궁)' },
        { a: selfByLabel['시주'], b: spByLabel['시주'], title: '시주 ↔ 시주 (자녀·말년궁)' },
        { a: selfByLabel['월주'], b: spByLabel['월주'], title: '월주 ↔ 월주 (계절·생활리듬)' }
      ].filter(kp => kp.a && kp.b && kp.a.stem && kp.b.stem);

      const pairCards = keyPairs.map(kp => {
        const notes = [];
        const sh = pairKey(kp.a.stem, kp.b.stem, STEM_HAP);
        if (sh) notes.push(`천간합 ${sh[0]}(${sh[1]})`);
        if (inPairList(kp.a.stem, kp.b.stem, STEM_CHUNG)) notes.push(`천간충 ${kp.a.stem}${kp.b.stem}`);
        if (kp.a.branch === kp.b.branch) notes.push(`같은 지지 ${kp.a.branch}`);
        const by = pairKey(kp.a.branch, kp.b.branch, BRANCH_YUKHAP);
        if (by) notes.push(`육합 ${by[0]}(${by[1]})`);
        const bb = pairKey(kp.a.branch, kp.b.branch, BRANCH_BANHAP);
        if (bb) notes.push(`반합 ${bb[0]}(${bb[1]})`);
        if (inPairList(kp.a.branch, kp.b.branch, BRANCH_CHUNG)) notes.push(`충 ${kp.a.branch}${kp.b.branch} (리듬 조율)`);
        if (inPairList(kp.a.branch, kp.b.branch, BRANCH_WONJIN)) notes.push(`원진 ${kp.a.branch}${kp.b.branch} (감정 배려)`);
        const badgeText = notes.length ? notes.join(' · ') : '무난하고 편안한 호흡';
        const isGood = notes.some(n => n.includes('합') || n.includes('같은 지지'));
        return `
          <div class="rounded-xl border p-2.5 text-xs leading-relaxed ${isGood ? 'bg-[#E8F3EE] border-[#B7DEC9] text-[#1E563E]' : 'bg-[#FAF8F3] border-[#E8E2D8] text-[#48504B]'}">
            <div class="flex flex-wrap items-center justify-between gap-1 font-bold">
              <span>${kp.title}</span>
              <span class="hanja font-bold">${kp.a.stem}${kp.a.branch} ↔ ${kp.b.stem}${kp.b.branch}</span>
            </div>
            <div class="mt-0.5 text-[11px]">${badgeText}</div>
          </div>`;
      }).join('');

      // 전체 기둥 간 추가 교차 인연 (상위 4개)
      selfChart.pillars.forEach(ap => {
        spouseChart.pillars.forEach(bp => {
          if (!ap.stem || !bp.stem || ap.label === bp.label) return;
          const by = pairKey(ap.branch, bp.branch, BRANCH_YUKHAP);
          if (by) crossChips.push(`${escapeAttr(selfChart.name)} ${ap.label}(${ap.branch}) ↔ ${escapeAttr(spouseChart.name)} ${bp.label}(${bp.branch}) 육합`);
          if (ap.branch === bp.branch) crossChips.push(`${escapeAttr(selfChart.name)} ${ap.label} = ${escapeAttr(spouseChart.name)} ${bp.label} (${ap.branch} 공유)`);
          if (inPairList(ap.branch, bp.branch, BRANCH_CHUNG)) crossChips.push(`${escapeAttr(selfChart.name)} ${ap.label}(${ap.branch}) ↔ ${escapeAttr(spouseChart.name)} ${bp.label}(${bp.branch}) 충`);
        });
      });
      const extraCross = [...new Set(crossChips)].slice(0, 4);

      return `
        <article class="bg-white rounded-2xl border border-[#E8E2D8] p-4 sm:p-5 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <h3 class="text-sm font-bold text-[#2D6A4F]">두 사람 인연 · 교차 리포트</h3>
            <span class="text-[11px] text-[#666E68]">${escapeAttr(selfChart.name)} · ${escapeAttr(spouseChart.name)}</span>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs leading-relaxed">
            <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3">
              <div class="font-bold text-[#1F2421] mb-1">공통 지지(아랫줄 닮은꼴)</div>
              <div>${commonBranches.length ? `<span class="hanja font-bold text-[#2D6A4F]">${commonBranches.join(' · ')}</span> — 비슷한 감각과 생활 온도를 나누는 연결 고리예요.` : '겹치는 지지가 없어 서로 다른 시야로 빈틈을 채워 주는 조합이에요.'}</div>
            </div>
            <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3">
              <div class="font-bold text-[#1F2421] mb-1">오행 상호 보완</div>
              <div>${escapeAttr(selfChart.name)}님이 적은 <strong>${EL_NAME[selfChart.lowEl]}</strong> 기운이 상대 원국에 <strong>${sGives}개</strong>, ${escapeAttr(spouseChart.name)}님이 적은 <strong>${EL_NAME[spouseChart.lowEl]}</strong> 기운이 본인 원국에 <strong>${aGives}개</strong> 들어 있어요.</div>
            </div>
          </div>
          <div class="space-y-1.5">
            <div class="text-[11px] font-bold text-[#666E68]">핵심 기둥 1:1 교차 연결</div>
            <div class="space-y-2">${pairCards}</div>
          </div>
          ${extraCross.length ? `<div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3 text-xs leading-relaxed text-[#48504B] space-y-1"><div class="text-[11px] font-bold text-[#666E68] mb-0.5">다른 기둥끼리 만나는 인연</div>${extraCross.map(h => `<div>· ${h}</div>`).join('')}</div>` : ''}
          <p class="text-xs text-[#666E68] leading-relaxed">함께 지낼 때는 ${escapeAttr(selfChart.name)}님의 보완(${selfPack.title})과 ${escapeAttr(spouseChart.name)}님의 보완(${spPack.title})을 가끔씩 번갈아 챙겨 주면 훨씬 편안해집니다.</p>
        </article>`;
    }

    function buildElementBalanceBars(charts) {
      const totals = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
      let grand = 0;
      charts.forEach(c => {
        EL_ORDER.forEach(el => {
          const v = c.elements[el] || 0;
          totals[el] += v;
          grand += v;
        });
      });
      const zeroEls = EL_ORDER.filter(el => totals[el] === 0);
      const maxEl = EL_ORDER.reduce((a, b) => totals[b] > totals[a] ? b : a, 'wood');
      const minEl = EL_ORDER.reduce((a, b) => totals[b] < totals[a] ? b : a, 'wood');
      const barsHtml = EL_ORDER.map(el => {
        const cnt = totals[el];
        const pct = grand ? Math.round((cnt / grand) * 100) : 0;
        const colorCls = el === 'wood' ? 'bg-[#2D6A4F]' : el === 'fire' ? 'bg-[#C85A32]' : el === 'earth' ? 'bg-[#C6922B]' : el === 'metal' ? 'bg-[#7A8288]' : 'bg-[#2E5B88]';
        return `<div class="flex items-center gap-2 text-xs">
          <span class="w-12 font-semibold text-[#48504B]">${EL_NAME[el]}</span>
          <div class="flex-1 h-2.5 rounded-full bg-[#F1ECE3] overflow-hidden"><div class="h-full ${colorCls} rounded-full" style="width:${pct}%"></div></div>
          <span class="w-10 text-right tabular-nums text-[#666E68]">${cnt}개</span>
        </div>`;
      }).join('');
      return { totals, grand, zeroEls, maxEl, minEl, barsHtml };
    }

    function buildDuoReportHtml(selfChart, spouseChart, commonBranches) {
      const dA = CHAR_INFO[selfChart.dayStem];
      const dB = CHAR_INFO[spouseChart.dayStem];
      const cross = analyzePairCross(selfChart, spouseChart);
      const bal = buildElementBalanceBars([selfChart, spouseChart]);
      const pA = getElementHabitPack(selfChart.lowEl);
      const pB = getElementHabitPack(spouseChart.lowEl);
      const gwiinLine = [];
      if (cross.gwiinAFromB.length) gwiinLine.push(`${escapeAttr(spouseChart.name)}님 원국에 ${escapeAttr(selfChart.name)}님의 천을귀인(<span class="hanja font-bold">${cross.gwiinAFromB.join('·')}</span>)이 들어 있어요.`);
      if (cross.gwiinBFromA.length) gwiinLine.push(`${escapeAttr(selfChart.name)}님 원국에 ${escapeAttr(spouseChart.name)}님의 천을귀인(<span class="hanja font-bold">${cross.gwiinBFromA.join('·')}</span>)이 들어 있어요.`);

      return `
        <article class="rounded-2xl bg-[#FFFDF9] border border-[#E8E2D8] p-4 sm:p-6 space-y-3.5 shadow-sm">
          <div class="border-b border-[#E8E2D8] pb-3">
            <div class="text-[11px] font-bold text-[#2D6A4F] tracking-wide">둘의 인연 이야기 · 교차 에세이</div>
            <h3 class="text-base sm:text-lg font-bold text-[#1F2421] mt-1 leading-snug">${dA.img} × ${dB.img}</h3>
          </div>
          <p class="text-xs sm:text-sm leading-relaxed text-[#2C332E]">
            <strong>${escapeAttr(selfChart.name)}님(${selfChart.dayStem})</strong>과 <strong>${escapeAttr(spouseChart.name)}님(${spouseChart.dayStem})</strong>이 만나면 서로 다른 계절과 온도가 한 집에 어우러집니다. ${cross.sharedBranches.length ? `두 사람 모두 아랫줄(지지)에 <strong class="hanja">${cross.sharedBranches.join(' · ')}</strong> 글자를 공통으로 품고 있어 비슷한 생활 온도를 나누기 좋아요.` : '겹치는 지지가 없어 오히려 서로의 시야를 넓혀 주는 상호 보완형 조합이에요.'} ${bal.zeroEls.length === 0 ? '두 사람의 기운을 합치면 <strong>오행 5가지가 모두 완비</strong>되어 집안의 흐름이 고르게 순환합니다.' : `두 사람을 합쳐도 <strong>${bal.zeroEls.map(e => EL_NAME[e]).join('·')}</strong> 기운이 조용한 편이라 함께 가볍게 챙기면 한층 편안해져요.`}
          </p>
          ${gwiinLine.length ? `<div class="rounded-xl bg-[#E8F3EE] border border-[#B7DEC9] p-3 text-xs text-[#1E563E] leading-relaxed">${gwiinLine.join('<br/>')}</div>` : ''}
        </article>

        <article class="bg-white rounded-2xl border border-[#E8E2D8] p-4 sm:p-5 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <h3 class="text-sm font-bold text-[#2D6A4F]">두 사람 오행 합산 밸런스</h3>
            <span class="text-[11px] text-[#666E68]">총 ${bal.grand}글자 · ${bal.zeroEls.length === 0 ? '오행 완비' : `${bal.zeroEls.length}개 여백`}</span>
          </div>
          <div class="space-y-2">${bal.barsHtml}</div>
          <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3 text-xs leading-relaxed text-[#48504B]">
            <strong>상호 보완 체크:</strong> ${escapeAttr(selfChart.name)}님에게 적은 <strong>${EL_NAME[selfChart.lowEl]}</strong> 기운이 ${escapeAttr(spouseChart.name)}님 원국에 <strong>${cross.bGivesA}개</strong>, ${escapeAttr(spouseChart.name)}님에게 적은 <strong>${EL_NAME[spouseChart.lowEl]}</strong> 기운이 ${escapeAttr(selfChart.name)}님 원국에 <strong>${cross.aGivesB}개</strong> 들어 있어요.
          </div>
        </article>

        <article class="bg-white rounded-2xl border border-[#E8E2D8] p-4 sm:p-5 space-y-3">
          <h3 class="text-sm font-bold text-[#2D6A4F]">핵심 기둥 1:1 교차 연결</h3>
          <div class="space-y-2">
            ${cross.keyPairs.map(kp => `
              <div class="rounded-xl border p-3 text-xs leading-relaxed ${kp.isGood ? 'bg-[#E8F3EE] border-[#B7DEC9] text-[#1E563E]' : 'bg-[#FAF8F3] border-[#E8E2D8] text-[#48504B]'}">
                <div class="flex flex-wrap items-center justify-between gap-1 font-bold">
                  <span>${kp.title}</span>
                  <span class="hanja font-bold">${kp.ganjiA} ↔ ${kp.ganjiB}</span>
                </div>
                <div class="mt-0.5 text-[11px]">${kp.badge}</div>
              </div>`).join('')}
          </div>
        </article>

        <article class="bg-white rounded-2xl border border-[#E8E2D8] p-4 sm:p-5 space-y-3">
          <h3 class="text-sm font-bold text-[#2D6A4F]">서로를 바라보는 십성 · 일상 리듬</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs leading-relaxed">
            <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3 space-y-1 text-[#48504B]">
              <div class="font-bold text-[#1F2421]">${escapeAttr(selfChart.name)}님 → ${escapeAttr(spouseChart.name)}님</div>
              <div>일간 기준 <strong>${cross.aSeesB}</strong> 관계 · ${escapeAttr(selfChart.name)}님 보완 팁: <strong>${pA.title}</strong></div>
            </div>
            <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3 space-y-1 text-[#48504B]">
              <div class="font-bold text-[#1F2421]">${escapeAttr(spouseChart.name)}님 → ${escapeAttr(selfChart.name)}님</div>
              <div>일간 기준 <strong>${cross.bSeesA}</strong> 관계 · ${escapeAttr(spouseChart.name)}님 보완 팁: <strong>${pB.title}</strong></div>
            </div>
          </div>
          <p class="text-[11px] text-[#666E68]">※ 궁합은 맞고 틀림을 가르는 점수가 아니라, 서로 다른 리듬을 미리 알고 배려하기 위한 따뜻한 참고 지도예요.</p>
        </article>`;
    }


    function buildMultiFamilyReportHtml(selfChart, spouseChart, childCharts, commonBranches) {
      const allCharts = [selfChart, ...(spouseChart ? [spouseChart] : []), ...childCharts];
      const bal = buildElementBalanceBars(allCharts);
      const getBSet = c => new Set(c.pillars.filter(p => p.branch).map(p => p.branch));
      const allShared = [...getBSet(selfChart)].filter(b => allCharts.every(c => getBSet(c).has(b)));
      const famPack = getElementHabitPack(bal.minEl);

      const pairRow = (label, a, b) => {
        const data = analyzePairCross(a, b);
        const dayPair = data.keyPairs[0];
        return `
          <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3.5 space-y-1.5 text-xs leading-relaxed">
            <div class="flex flex-wrap items-center justify-between gap-1 font-bold text-[#1F2421]">
              <span>${label}</span>
              <span class="hanja text-[#2D6A4F]">${a.dayStem}${a.dayBranch || ''} ↔ ${b.dayStem}${b.dayBranch || ''}</span>
            </div>
            <div class="text-[#48504B]"><strong>공통 지지:</strong> ${data.sharedBranches.length ? `<span class="hanja font-bold text-[#2D6A4F]">${data.sharedBranches.join(' · ')}</span>` : '서로 다른 글자로 빈틈 보완'} &nbsp;|&nbsp; <strong>일주 호흡:</strong> ${dayPair ? dayPair.badge : '무난한 흐름'}</div>
            <div class="text-[11px] text-[#666E68]">오행 보완: ${escapeAttr(a.name)} 부족(${EL_NAME[a.lowEl]}) ← ${escapeAttr(b.name)} <strong>${data.bGivesA}개</strong> · ${escapeAttr(b.name)} 부족(${EL_NAME[b.lowEl]}) ← ${escapeAttr(a.name)} <strong>${data.aGivesB}개</strong></div>
          </div>`;
      };

      const childParentCards = childCharts.map((cc, idx) => {
        const label = idx === 0 ? '첫째' : idx === 1 ? '둘째' : `${idx + 1}째`;
        const aC = analyzePairCross(selfChart, cc);
        const bC = spouseChart ? analyzePairCross(spouseChart, cc) : null;
        const gwiinNotes = [];
        if (aC.gwiinAFromB.length) gwiinNotes.push(`${escapeAttr(cc.name)} 원국에 ${escapeAttr(selfChart.name)}님의 천을귀인(${aC.gwiinAFromB.join('·')})`);
        if (bC && bC.gwiinAFromB.length) gwiinNotes.push(`${escapeAttr(cc.name)} 원국에 ${escapeAttr(spouseChart.name)}님의 천을귀인(${bC.gwiinAFromB.join('·')})`);
        if (aC.gwiinBFromA.length) gwiinNotes.push(`${escapeAttr(selfChart.name)}님 원국에 ${escapeAttr(cc.name)}의 천을귀인(${aC.gwiinBFromA.join('·')})`);
        if (bC && bC.gwiinBFromA.length) gwiinNotes.push(`${escapeAttr(spouseChart.name)}님 원국에 ${escapeAttr(cc.name)}의 천을귀인(${bC.gwiinBFromA.join('·')})`);
        return `
          <div class="rounded-xl border border-[#E8E2D8] bg-white p-3.5 space-y-2">
            <div class="flex items-center justify-between gap-2">
              <div class="font-bold text-xs text-[#1F2421]">${label} · ${escapeAttr(cc.name)}${cc.hanjaName ? ` <span class="hanja font-normal text-[#666E68]">(${escapeAttr(cc.hanjaName)})</span>` : ''}</div>
              <button type="button" data-rchild-idx="${idx}" class="text-[11px] font-bold text-[#2D6A4F] bg-[#EAF4EE] px-2.5 py-0.5 rounded-lg border border-[#CBE0D4] cursor-pointer">자세히 보기</button>
            </div>
            ${pairRow(`${escapeAttr(selfChart.name)} ↔ ${escapeAttr(cc.name)}`, selfChart, cc)}
            ${spouseChart ? pairRow(`${escapeAttr(spouseChart.name)} ↔ ${escapeAttr(cc.name)}`, spouseChart, cc) : ''}
            ${gwiinNotes.length ? `<div class="rounded-lg bg-[#E8F3EE] px-3 py-2 text-[11px] text-[#1E563E]">· ${gwiinNotes.join(' / ')}</div>` : ''}
          </div>`;
      }).join('');

      const siblingCards = [];
      for (let i = 0; i < childCharts.length; i++) {
        for (let j = i + 1; j < childCharts.length; j++) {
          siblingCards.push(pairRow(`${escapeAttr(childCharts[i].name)} ↔ ${escapeAttr(childCharts[j].name)}`, childCharts[i], childCharts[j]));
        }
      }

      return `
        <article class="rounded-2xl bg-[#FFFDF9] border border-[#E8E2D8] p-4 sm:p-6 space-y-3.5 shadow-sm">
          <div class="flex flex-wrap items-start justify-between gap-2 border-b border-[#E8E2D8] pb-3">
            <div>
              <div class="text-[11px] font-bold text-[#2D6A4F] tracking-wide">우리 가족 인연 이야기 · ${allCharts.length}명 통합 리포트</div>
              <h3 class="text-base sm:text-lg font-bold text-[#1F2421] mt-1 leading-snug">${allCharts.map(c => escapeAttr(c.name)).join(' · ')} 가족의 하모니</h3>
            </div>
            <span class="px-2.5 py-1 rounded-full bg-[#E8F3EE] text-[#2D6A4F] text-[10px] font-bold">자녀 ${childCharts.length}명 반영</span>
          </div>
          <p class="text-xs sm:text-sm leading-relaxed text-[#2C332E]">
            온 가족 ${allCharts.length}명의 명식을 함께 놓으면 ${bal.zeroEls.length === 0 ? '<strong>목·화·토·금·수 오행이 모두 채워져</strong> 서로의 빈틈을 자연스럽게 감싸는 균형 잡힌 구도입니다.' : `합산했을 때 <strong>${bal.zeroEls.map(e => EL_NAME[e]).join('·')}</strong> 기운이 비교적 조용하니, 함께 즐기는 취미와 일상 루틴으로 살짝 보태 주면 편안해요.`} ${allShared.length ? `특히 <strong class="hanja">${allShared.join(' · ')}</strong> 글자가 모든 가족에게 공통으로 들어 있어요.` : '각자 다른 결을 타고나서 대화가 풍성해지고 시야가 넓어지는 가족입니다.'}
          </p>
        </article>

        <article class="bg-white rounded-2xl border border-[#E8E2D8] p-4 sm:p-5 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <h3 class="text-sm font-bold text-[#2D6A4F]">우리 가족 오행 합산 밸런스</h3>
            <span class="text-[11px] text-[#666E68]">총 ${bal.grand}글자 · ${bal.zeroEls.length === 0 ? '오행 완비' : `${bal.zeroEls.length}개 여백`}</span>
          </div>
          <div class="space-y-2">${bal.barsHtml}</div>
          <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3 text-xs text-[#48504B]">
            <strong>가족 공통 개운 루틴 (${EL_NAME[bal.minEl]}):</strong> ${famPack.routine} · 공간: ${famPack.space}
          </div>
        </article>

        <article class="bg-white rounded-2xl border border-[#E8E2D8] p-4 sm:p-5 space-y-3">
          <h3 class="text-sm font-bold text-[#2D6A4F]">자녀별 부모 궁합 요약</h3>
          <div class="space-y-3">${childParentCards}</div>
        </article>

        ${siblingCards.length ? `
        <article class="bg-white rounded-2xl border border-[#E8E2D8] p-4 sm:p-5 space-y-3">
          <h3 class="text-sm font-bold text-[#2D6A4F]">형제 · 자매 궁합 비교</h3>
          <div class="space-y-2.5">${siblingCards.join('')}</div>
        </article>` : ''}
      `;
    }

    function buildTriFamilyReportHtml(selfChart, spouseChart, childChart, commonBranches) {
      const bal = buildElementBalanceBars([selfChart, spouseChart, childChart]);
      const pairAB = analyzePairCross(selfChart, spouseChart);
      const pairAC = analyzePairCross(selfChart, childChart);
      const pairBC = analyzePairCross(spouseChart, childChart);

      const getBSet = c => new Set(c.pillars.filter(p => p.branch).map(p => p.branch));
      const bA = getBSet(selfChart), bB = getBSet(spouseChart), bC = getBSet(childChart);
      const triShared = [...bA].filter(b => bB.has(b) && bC.has(b));
      const childTimeNote = childChart.charCount === 8 ? '출생시간 반영 · 4기둥 8글자' : '출생시간 미반영 · 3기둥 6글자';

      const pairCard = (label, a, b, data) => {
        const dayPair = data.keyPairs[0];
        return `
          <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3.5 space-y-1.5 text-xs leading-relaxed">
            <div class="flex flex-wrap items-center justify-between gap-1 font-bold text-[#1F2421]">
              <span>${label}</span>
              <span class="hanja text-[#2D6A4F]">${a.dayStem}${a.dayBranch || ''} ↔ ${b.dayStem}${b.dayBranch || ''}</span>
            </div>
            <div class="text-[#48504B]"><strong>공통 지지:</strong> ${data.sharedBranches.length ? `<span class="hanja font-bold text-[#2D6A4F]">${data.sharedBranches.join(' · ')}</span>` : '서로 다른 글자로 빈틈 보완'} &nbsp;|&nbsp; <strong>일주 호흡:</strong> ${dayPair ? dayPair.badge : '무난한 흐름'}</div>
            <div class="text-[11px] text-[#666E68]">오행 보완: ${escapeAttr(a.name)} 부족(${EL_NAME[a.lowEl]}) ← ${escapeAttr(b.name)} <strong>${data.bGivesA}개</strong> · ${escapeAttr(b.name)} 부족(${EL_NAME[b.lowEl]}) ← ${escapeAttr(a.name)} <strong>${data.aGivesB}개</strong></div>
          </div>`;
      };

      const gwiinNotes = [];
      if (pairAC.gwiinAFromB.length) gwiinNotes.push(`${escapeAttr(childChart.name)} 원국에 ${escapeAttr(selfChart.name)}님의 천을귀인(${pairAC.gwiinAFromB.join('·')})이 있어요.`);
      if (pairBC.gwiinAFromB.length) gwiinNotes.push(`${escapeAttr(childChart.name)} 원국에 ${escapeAttr(spouseChart.name)}님의 천을귀인(${pairBC.gwiinAFromB.join('·')})이 있어요.`);
      if (pairAC.gwiinBFromA.length) gwiinNotes.push(`${escapeAttr(selfChart.name)}님 원국에 ${escapeAttr(childChart.name)}의 천을귀인(${pairAC.gwiinBFromA.join('·')})이 있어요.`);
      if (pairBC.gwiinBFromA.length) gwiinNotes.push(`${escapeAttr(spouseChart.name)}님 원국에 ${escapeAttr(childChart.name)}의 천을귀인(${pairBC.gwiinBFromA.join('·')})이 있어요.`);

      const famPack = getElementHabitPack(bal.minEl);

      return `
        <article class="rounded-2xl bg-[#FFFDF9] border border-[#E8E2D8] p-4 sm:p-6 space-y-3.5 shadow-sm">
          <div class="flex flex-wrap items-start justify-between gap-2 border-b border-[#E8E2D8] pb-3">
            <div>
              <div class="text-[11px] font-bold text-[#2D6A4F] tracking-wide">세 가족 인연 이야기 · 3자 교차 에세이</div>
              <h3 class="text-base sm:text-lg font-bold text-[#1F2421] mt-1 leading-snug">${escapeAttr(selfChart.name)} · ${escapeAttr(spouseChart.name)} · ${escapeAttr(childChart.name)} 세 식구의 하모니</h3>
            </div>
            <span class="px-2.5 py-1 rounded-full bg-[#E8F3EE] text-[#2D6A4F] text-[10px] font-bold">${childTimeNote}</span>
          </div>
          <p class="text-xs sm:text-sm leading-relaxed text-[#2C332E]">
            세 사람의 명식을 나란히 펼쳐 보면 <strong>${CHAR_INFO[selfChart.dayStem].img}(${selfChart.dayStem})</strong>, <strong>${CHAR_INFO[spouseChart.dayStem].img}(${spouseChart.dayStem})</strong>, 그리고 <strong>${CHAR_INFO[childChart.dayStem].img}(${childChart.dayStem})</strong>이 한 울타리 안에 모여 있습니다. ${bal.zeroEls.length === 0 ? '세 식구의 기운을 합치면 <strong>목·화·토·금·수 오행이 모두 채워져</strong> 가족 전체가 자연스럽게 균형을 이룹니다.' : `합쳐 보았을 때 <strong>${bal.zeroEls.map(e => EL_NAME[e]).join('·')}</strong> 기운이 비교적 조용하니, 함께 즐기는 취미와 집안 분위기로 살짝 채워 주면 좋아요.`} ${triShared.length ? `특히 <strong class="hanja">${triShared.join(' · ')}</strong> 글자가 세 사람 모두에게 공통으로 들어 있는 특별한 연결 고리예요.` : '세 사람 모두 각자의 개성이 또렷해 서로 빈자리를 채워 주는 입체적인 가족 구도입니다.'}
          </p>
          ${gwiinNotes.length ? `<div class="rounded-xl bg-[#E8F3EE] border border-[#B7DEC9] p-3 text-xs text-[#1E563E] leading-relaxed space-y-0.5">${gwiinNotes.map(n => `<div>· ${n}</div>`).join('')}</div>` : ''}
        </article>

        <article class="bg-white rounded-2xl border border-[#E8E2D8] p-4 sm:p-5 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <h3 class="text-sm font-bold text-[#2D6A4F]">세 가족 오행 합산 밸런스</h3>
            <span class="text-[11px] text-[#666E68]">총 ${bal.grand}글자 · ${bal.zeroEls.length === 0 ? '오행 완비' : `${bal.zeroEls.length}개 여백`}</span>
          </div>
          <div class="space-y-2">${bal.barsHtml}</div>
          <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3 text-xs text-[#48504B]">
            가장 넉넉한 가족 기운은 <strong>${EL_NAME[bal.maxEl]}(${bal.totals[bal.maxEl]}개)</strong>이고, 함께 살짝 보태면 편안해지는 기운은 <strong>${EL_NAME[bal.minEl]}(${bal.totals[bal.minEl]}개)</strong>이에요.
          </div>
        </article>

        <article class="bg-white rounded-2xl border border-[#E8E2D8] p-4 sm:p-5 space-y-2.5">
          <h3 class="text-sm font-bold text-[#2D6A4F]">3각 상호 교차 연결</h3>
          ${pairCard(`${escapeAttr(selfChart.name)} ↔ ${escapeAttr(spouseChart.name)}`, selfChart, spouseChart, pairAB)}
          ${pairCard(`${escapeAttr(selfChart.name)} ↔ ${escapeAttr(childChart.name)}`, selfChart, childChart, pairAC)}
          ${pairCard(`${escapeAttr(spouseChart.name)} ↔ ${escapeAttr(childChart.name)}`, spouseChart, childChart, pairBC)}
        </article>

        <article class="bg-white rounded-2xl border border-[#E8E2D8] p-4 sm:p-5 space-y-2.5">
          <h3 class="text-sm font-bold text-[#2D6A4F]">세 가족이 함께 챙기는 균형 리듬</h3>
          <div class="rounded-xl bg-[#E8F3EE] border border-[#B7DEC9] p-3.5 text-xs leading-relaxed text-[#1E563E] space-y-1">
            <div class="font-bold">우리 가족 공통 추천 · ${famPack.title}</div>
            <div><strong>공간:</strong> ${famPack.space}</div>
            <div><strong>주말 습관:</strong> ${famPack.routine}</div>
            <div><strong>분위기:</strong> ${famPack.care}</div>
          </div>
          <p class="text-[11px] text-[#666E68]">※ 아이의 예정일이나 출생시간이 아직 확정되지 않았다면, 정보가 바뀔 때마다 상단 ‘정보 수정’에서 고치면 세 가족 궁합도 즉시 다시 계산돼요.</p>
        </article>`;
    }

    function buildRelationMapHtml(orderedPillars, relations) {
      if (!relations || !relations.length) {
        return `<div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3 text-xs text-[#666E68]">원국 안에 두드러지는 합·충·원진이 없어 전반적으로 차분하고 고른 흐름을 지녔어요.</div>`;
      }
      const pCols = orderedPillars.filter(p => p.stem && p.branch);
      const colIdx = {};
      pCols.forEach((p, i) => { colIdx[p.label] = i; });
      const n = pCols.length;
      const W = 320;
      const step = n > 1 ? W / n : W;
      const cx = i => step * i + step / 2;

      const goodCount = relations.filter(r => r.tone === 'good').length;
      const warnCount = relations.filter(r => r.tone === 'warn').length;
      const adjCount = relations.filter(r => r.dist === 1).length;

      // Separate top (천간) and bottom (지지) arcs
      const topArcs = [];
      const botArcs = [];
      relations.forEach((r, ri) => {
        const parts = (r.where || '').split('·').map(s => s.trim());
        const i1 = colIdx[parts[0]];
        const i2 = colIdx[parts[1]];
        if (i1 === undefined || i2 === undefined || i1 === i2) return;
        const isStem = r.kind.includes('천간');
        const x1 = cx(Math.min(i1, i2));
        const x2 = cx(Math.max(i1, i2));
        const mx = (x1 + x2) / 2;
        const span = Math.abs(i2 - i1);
        const color = r.tone === 'good' ? '#2D6A4F' : '#B45309';
        const dash = r.dist === 1 ? '' : 'stroke-dasharray="4 3"';
        const sw = r.dist === 1 ? '2.2' : '1.4';
        if (isStem) {
          const y = 46;
          const h = 14 + span * 11 + (topArcs.length % 2) * 5;
          topArcs.push(`<path d="M ${x1} ${y} Q ${mx} ${y - h} ${x2} ${y}" fill="none" stroke="${color}" stroke-width="${sw}" ${dash} opacity="0.9"/>`);
        } else {
          const y = 104;
          const h = 14 + span * 11 + (botArcs.length % 2) * 5;
          botArcs.push(`<path d="M ${x1} ${y} Q ${mx} ${y + h} ${x2} ${y}" fill="none" stroke="${color}" stroke-width="${sw}" ${dash} opacity="0.9"/>`);
        }
      });

      const nodeSvg = pCols.map((p, i) => {
        const x = cx(i);
        const isDay = p.label === '일주';
        const role = p.label === '시주' ? '자녀·말년' : p.label === '일주' ? '나·배우자' : p.label === '월주' ? '환경·계절' : '초년·뿌리';
        return `
          <g>
            <rect x="${x - 31}" y="46" width="62" height="58" rx="12" fill="${isDay ? '#E8F3EE' : '#FAF8F3'}" stroke="${isDay ? '#2D6A4F' : '#DCD5C8'}" stroke-width="${isDay ? '1.8' : '1'}"/>
            <text x="${x}" y="61" text-anchor="middle" font-size="9.5" font-weight="700" fill="${isDay ? '#2D6A4F' : '#666E68'}">${p.label}</text>
            <text x="${x}" y="80" text-anchor="middle" font-size="14" font-weight="700" fill="#1F2421">${p.stem}${p.branch}</text>
            <text x="${x}" y="95" text-anchor="middle" font-size="8.5" fill="#778079">${role}</text>
          </g>`;
      }).join('');

      // Deduplicate identical kind+pair across distances so user doesn't read the same sentence twice
      const grouped = [];
      const seen = new Map();
      relations.forEach(r => {
        const key = `${r.kind}|${r.pair}`;
        if (seen.has(key)) {
          const item = seen.get(key);
          item.wheres.push(r.where);
          if (r.dist < item.dist) {
            item.dist = r.dist;
            item.distLabel = r.distLabel;
            item.stageDesc = r.stageDesc;
          }
          if (!item.distLabels.includes(r.distLabel)) item.distLabels.push(r.distLabel);
        } else {
          const obj = { ...r, wheres: [r.where], distLabels: [r.distLabel] };
          seen.set(key, obj);
          grouped.push(obj);
        }
      });

      const nearList = grouped.filter(g => g.dist === 1);
      const farList = grouped.filter(g => g.dist !== 1);

      const renderItem = g => `
        <div class="rounded-xl border p-2.5 text-xs leading-relaxed ${g.tone === 'good' ? 'bg-[#E8F3EE]/80 border-[#B7DEC9] text-[#1E563E]' : g.tone === 'warn' ? 'bg-[#FFFBEB] border-[#FDE68A] text-[#78350F]' : 'bg-[#FAF8F3] border-[#E8E2D8] text-[#48504B]'}">
          <div class="flex flex-wrap items-center justify-between gap-1">
            <span class="font-bold">${g.kind} · ${g.pair} <span class="font-normal opacity-80">(${g.wheres.join(', ')})</span></span>
            <span class="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-white/80 text-[#1F2421]">${g.distLabels.join(' · ')}</span>
          </div>
          <div class="mt-0.5 text-[11px] opacity-90">${g.desc}</div>
        </div>`;

      return `
        <div class="space-y-3">
          <div class="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
            <span class="px-2.5 py-1 rounded-full bg-[#E8F3EE] text-[#1E563E]">합·조화 ${goodCount}건</span>
            <span class="px-2.5 py-1 rounded-full bg-[#FFFBEB] text-[#92400E] border border-[#FDE68A]">변화·조율 ${warnCount}건</span>
            <span class="px-2.5 py-1 rounded-full bg-[#FAF8F3] text-[#48504B] border border-[#E8E2D8]">바로 옆(인접) ${adjCount}건</span>
          </div>

          <div class="rounded-xl bg-white border border-[#E8E2D8] px-2 py-2.5">
            <div class="flex items-center justify-between text-[10px] text-[#666E68] px-1 mb-0.5">
              <span>위쪽 선: 천간(생각)</span>
              <span>아래쪽 선: 지지(일상)</span>
            </div>
            <svg viewBox="0 0 ${W} 152" class="w-full h-auto" role="img" aria-label="사주 네 기둥 합·충·원진 연결도">
              ${topArcs.join('')}
              ${botArcs.join('')}
              ${nodeSvg}
            </svg>
            <div class="flex flex-wrap items-center justify-center gap-3 text-[10px] text-[#666E68] mt-1">
              <span><strong style="color:#2D6A4F">━━</strong> 합·조화</span>
              <span><strong style="color:#B45309">━━</strong> 충·원진(조율)</span>
              <span>실선: 인접 · 점선: 떨어짐</span>
            </div>
          </div>

          ${nearList.length ? `
            <div class="space-y-1.5">
              <div class="text-[11px] font-bold text-[#1F2421]">바로 옆 기둥 · 먼저 체감해요</div>
              ${nearList.map(renderItem).join('')}
            </div>` : ''}
          ${farList.length ? `
            <div class="space-y-1.5">
              <div class="text-[11px] font-bold text-[#666E68]">떨어진 기둥 · 배경처럼 은근히 작용해요</div>
              ${farList.map(renderItem).join('')}
            </div>` : ''}
        </div>`;
    }


    function renderReport() {
      const container = document.getElementById('tab-report');
      if (!container) return;
      const fam = getActiveFamilyData();
      const { profile, selfChart, spouseChart, childChart, commonBranches } = fam;
      const childCharts = Array.isArray(fam.childCharts) && fam.childCharts.length ? fam.childCharts : (childChart ? [childChart] : []);
      const isMultiChild = childCharts.length >= 2;
      // v32: 보기 명식 드롭다운을 단일 인물 기준으로 고정 (배너 버튼은 보기 모드 전환 전용)
      if (reportSelectedPerson === 'spouse') reportSelectedPerson = 'self';
      if (!spouseChart && reportSelectedPerson === 'duo') reportSelectedPerson = 'self';
      if (!spouseChart && !childChart && reportSelectedPerson === 'tri') reportSelectedPerson = 'self';
      if (!childChart && reportSelectedPerson === 'tri') reportSelectedPerson = spouseChart ? 'duo' : 'self';
      const activeProfile = profile.self;
      const chart = selfChart;
      const dInfo = CHAR_INFO[chart.dayStem];
      const mInfo = CHAR_INFO[chart.monthBranch];
      const climate = getSeasonClimateInfo(chart.monthBranch);
      const strength = calcStrengthEstimate(chart);
      const relations = analyzeChartRelations(chart);
      const verticals = analyzePillarVertical(chart);
      const gongmang = calcGongmang(chart);
      const daewun = calcDaewun(chart, activeProfile, new Date().getFullYear());
      const stageCards = chart.pillars.filter(p => p.stem && p.branch).map(p => ({
        label: p.label,
        ganji: `${p.stem}${p.branch}`,
        stage: calcTwelveStage(chart.dayStem, p.branch),
        isGongmang: p.label !== '일주' && gongmang.branches.includes(p.branch)
      }));
      const shinsal = analyzeShinsal(chart);
      const gyeokguk = calcGyeokguk(chart);
      const elKoShort = { wood:'목(木)', fire:'화(火)', earth:'토(土)', metal:'금(金)', water:'수(水)' };
      const topElEntry = Object.entries(chart.elements || {}).sort((a,b) => b[1]-a[1])[0] || ['wood', 0];
      const prioritySummaryHtml = `
        <div class="rounded-2xl bg-[#FAF8F3] border border-[#E8E2D8] p-3.5 sm:p-4 space-y-1.5 text-xs sm:text-sm text-[#2C332E]">
          <div class="text-[11px] font-bold text-[#2D6A4F]">핵심 3줄 우선순위 요약 (카드보다 먼저 보기)</div>
          <div><strong>주인공(일간):</strong> ${chart.dayStem} (${dInfo ? dInfo.ko : ''} · ${dInfo ? dInfo.desc : ''})</div>
          <div><strong>계절 배경(월령):</strong> ${chart.monthBranch}월 (${mInfo ? mInfo.ko : ''} · ${climate ? climate.season : '계절 균형'})</div>
          <div><strong>가장 강한 기운:</strong> ${elKoShort[topElEntry[0]] || topElEntry[0]} ${topElEntry[1]}개 · ${strength.label}</div>
        </div>`;
      const shinsalBasisHtml = `
        <details class="mt-2 rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] px-3 py-2 text-[11px] text-[#4C554F]">
          <summary class="cursor-pointer font-bold text-[#2D6A4F]">판정 근거 · 공식 · 학파 차이 보기</summary>
          <div class="mt-1.5 space-y-1 leading-relaxed">
            <div>· <strong>도화·역마·화개:</strong> 본 앱은 원국 카드와 리포트 모두 <strong>일지(${chart.dayBranch}) 삼합 기준</strong>으로 통일했습니다. (寅午戌→卯/申/戌 · 申子辰→酉/寅/辰 · 亥卯未→子/巳/未 · 巳酉丑→午/亥/丑)</div>
            <div>· <strong>학파 차이:</strong> 연지 기준을 쓰거나, 삼합 없이 子午卯酉·寅申巳亥·辰戌丑未 4글자 전체를 넓게 보는 앱에서는 결과가 다르게 표시될 수 있습니다.</div>
            <div>· <strong>합·충·원진·12운성:</strong> 충·원진·사(死)는 단정적 흉조가 아니라 환경 변화·예민함·내면 사유 등 <strong>긴장과 조절이 필요한 신호</strong>로 함께 읽습니다.</div>
          </div>
        </details>`;
      const habitMain = getElementHabitPack(strength.primaryEl);
      const habitSec = getElementHabitPack(strength.secondaryEl);
      const curYear = new Date().getFullYear();
      const yrA = buildYearReading(chart, curYear);
      const yrB = buildYearReading(chart, curYear + 1);
      if (reportSelectedYear !== curYear && reportSelectedYear !== curYear + 1) reportSelectedYear = curYear;
      const activeYr = reportSelectedYear === curYear ? yrA : yrB;
      const yrNotes = [];
      if (chart.dayBranch) {
        if (inPairList(activeYr.yg.branch, chart.dayBranch, BRANCH_CHUNG)) yrNotes.push(`일지(${chart.dayBranch})와 충(${activeYr.yg.branch}${chart.dayBranch}) — 환경·리듬 변화가 큰 해`);
        if (pairKey(activeYr.yg.branch, chart.dayBranch, BRANCH_YUKHAP)) yrNotes.push(`일지(${chart.dayBranch})와 육합 — 가까운 관계·협업이 잘 맞물리는 해`);
        if (inPairList(activeYr.yg.branch, chart.dayBranch, BRANCH_WONJIN)) yrNotes.push(`일지(${chart.dayBranch})와 원진 — 피로 시 예민함·대화 속도 조절 권장`);
      }
      if (daewun && daewun.current && daewun.current.branch) {
        if (inPairList(activeYr.yg.branch, daewun.current.branch, BRANCH_CHUNG)) yrNotes.push(`현재 대운(${daewun.current.stem}${daewun.current.branch})과 세운 충 — 큰 방향 전환·새 선택에 여유 두기`);
        else if (activeYr.yg.branch === daewun.current.branch) yrNotes.push(`현재 대운(${daewun.current.stem}${daewun.current.branch})과 같은 지지 중첩 — 해당 주제가 또렷하게 드러나는 해`);
      }

      // 십성 5그룹 집계 (일간 제외)
      const groups = { '비겁': 0, '식상': 0, '재성': 0, '관성': 0, '인성': 0 };
      chart.pillars.forEach(p => {
        if (p.stem && p.label !== '일주') groups[getTenGodGroup(p.tenStem)]++;
        if (p.branch) groups[getTenGodGroup(p.tenBranch)]++;
      });
      const grpMeta = {
        비겁: '나와 비슷한 동료 · 자주성',
        식상: '말 · 표현 · 손재주 · 취미',
        재성: '현실 감각 · 살림 · 결실',
        관성: '약속 · 책임 · 규칙 · 질서',
        인성: '배움 · 돌봄 · 휴식 · 생각'
      };
      const sortedGrps = Object.entries(groups).sort((a,b) => b[1] - a[1]);
      const topGrp = sortedGrps[0];
      const lowGrp = sortedGrps[sortedGrps.length - 1];

      const orderedPillars = (chart.pillars[0] && chart.pillars[0].label === '연주') ? [...chart.pillars].reverse() : [...chart.pillars];
      const totalChars = chart.charCount || 8;
      const monthsHtml = Array.from({ length: 12 }, (_, idx) => {
        const m = idx + 1;
        const mg = getMonthGanjiForYear(activeYr.year, m);
        const tS = getTenGod(chart.dayStem, mg.stem);
        const gS = getTenGodGroup(tS);
        const isChung = chart.pillars.some(p => p.branch && inPairList(p.branch, mg.branch, BRANCH_CHUNG));
        const isYuk = chart.pillars.some(p => p.branch && pairKey(p.branch, mg.branch, BRANCH_YUKHAP));
        const isGwi = (CHEON_EUL_MAP[chart.dayStem] || []).includes(mg.branch);
        const badge = isGwi ? '<span class="text-[10px] px-1.5 py-0.5 rounded bg-[#E8F3EE] text-[#2D6A4F] font-semibold">귀인</span>'
                    : isYuk ? '<span class="text-[10px] px-1.5 py-0.5 rounded bg-[#E8F3EE] text-[#2D6A4F] font-semibold">육합</span>'
                    : isChung ? '<span class="text-[10px] px-1.5 py-0.5 rounded bg-[#FEF3C7] text-[#92400E] font-semibold">충 주의</span>'
                    : `<span class="text-[10px] px-1.5 py-0.5 rounded bg-[#FAF8F3] text-[#666E68]">${gS}</span>`;
        return `<div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-2.5 flex flex-col gap-1">
          <div class="flex items-center justify-between"><span class="text-xs font-bold text-[#1F2421]">${m}월</span>${badge}</div>
          <div class="hanja text-base font-bold text-[#1F2421] leading-none">${mg.stem}${mg.branch}</div>
          <div class="text-[10px] text-[#666E68]">${tS} · ${CHAR_INFO[mg.branch].elName.split('(')[0]}</div>
        </div>`;
      }).join('');

      const nameBlock = chart && chart.hanjaName
        ? buildNameInsightHtml(chart, commonBranches)
        : `<div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3.5 text-xs text-[#666E68] leading-relaxed">
             아직 한자 이름이 입력되지 않았어요. 오른쪽 위 <strong>정보 수정</strong>에서 한자 이름을 넣으면 자원오행·수리 4격과 사주의 조합까지 이곳에서 함께 볼 수 있습니다.
           </div>`;

      container.innerHTML = `
        <div class="rounded-2xl bg-[#2D6A4F] text-white p-5 sm:p-6 shadow-sm">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div class="text-[11px] font-semibold text-white/80 tracking-wide">내 명식 정밀 리포트 · 오프라인 계산</div>
              <h2 class="text-xl sm:text-2xl font-bold mt-1">${reportSelectedPerson === 'tri' ? (isMultiChild ? '우리 가족 궁합 총람' : '세 가족 궁합 총람') : reportSelectedPerson === 'duo' ? '둘의 궁합 총람' : `${escapeAttr(chart.name)}님의 사주 총람`}</h2>
              <p class="text-xs sm:text-sm text-white/90 mt-1.5 leading-relaxed">${reportSelectedPerson === 'tri' ? `${escapeAttr(selfChart.name)} · ${escapeAttr(spouseChart.name)} · ${escapeAttr(childChart.name)} 세 식구의 상호 조화 리포트` : reportSelectedPerson === 'duo' ? `${escapeAttr(selfChart.name)} · ${escapeAttr(spouseChart.name)} 두 사람의 상호 보완 리포트` : `${climate.season}(${chart.monthBranch}월)에 태어난 <strong>${dInfo.img}(${chart.dayStem})</strong>`}</p>
            </div>
            <div class="flex items-center gap-2">
              <button type="button" id="btn-copy-report" class="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold transition">풀이 복사</button>
            </div>
          </div>
          <div id="report-quick-summary" class="mt-3 pt-3 border-t border-white/15">
            ${(() => {
              if (reportSelectedPerson === 'tri' && spouseChart && childChart) {
                const totals = EL_ORDER.reduce((acc, el) => { acc[el] = (selfChart.elements[el] || 0) + (spouseChart.elements[el] || 0) + (childChart.elements[el] || 0); return acc; }, {});
                const lowEl = EL_ORDER.reduce((a, b) => (totals[b] < totals[a] ? b : a), 'wood');
                const highEl = EL_ORDER.reduce((a, b) => (totals[b] > totals[a] ? b : a), 'wood');
                return `<ul class="text-xs text-white/95 space-y-1 leading-relaxed">
                  <li>• 세 식구 합산 기운은 <strong>${EL_NAME[highEl]}</strong>이 가장 든든하고, <strong>${EL_NAME[lowEl]}</strong>을 함께 채우면 균형이 편안해요.</li>
                  <li>• 구성원: ${escapeAttr(selfChart.name)}(${selfChart.dayStem}) · ${escapeAttr(spouseChart.name)}(${spouseChart.dayStem}) · ${escapeAttr(childChart.name)}(${childChart.dayStem})</li>
                  <li>• 아래 리포트는 각자 다른 결을 존중하는 참고용 안내입니다.</li>
                </ul>`;
              }
              if (reportSelectedPerson === 'duo' && spouseChart) {
                return `<ul class="text-xs text-white/95 space-y-1 leading-relaxed">
                  <li>• 공통 지지: <strong>${commonBranches.length ? commonBranches.join(' · ') : '없음 (서로 다른 시야 보완)'}</strong></li>
                  <li>• ${escapeAttr(selfChart.name)}님은 <strong>${EL_NAME[selfChart.lowEl]}</strong>, ${escapeAttr(spouseChart.name)}님은 <strong>${EL_NAME[spouseChart.lowEl]}</strong> 기운을 챙기면 편안해요.</li>
                  <li>• 서로 부족한 기운을 자연스럽게 채워 주는 상호 보완 포인트에 집중해 보세요.</li>
                </ul>`;
              }
              return `<ul class="text-xs text-white/95 space-y-1 leading-relaxed">
                <li>• 타고난 중심: <strong>${climate.season}(${chart.monthBranch}월)의 ${dInfo.img}</strong> · <strong>${strength.label}</strong></li>
                <li>• 채우면 좋은 기운: 1순위 <strong>${strength.primaryLabel}</strong> / 2순위 <strong>${strength.secondaryLabel}</strong></li>
                <li>• ${activeYr.year}년(${activeYr.yg.stem}${activeYr.yg.branch}): <strong>${activeYr.tenS}(${activeYr.grpS})</strong> — ${escapeAttr(activeYr.summary)}</li>
              </ul>`;
            })()}
          </div>
          ${spouseChart ? `
            <div class="flex flex-wrap gap-2 mt-4">
              <button type="button" data-rperson="self" class="rperson-btn px-3 py-1.5 rounded-xl text-xs font-semibold transition ${reportSelectedPerson === 'self' ? 'bg-white text-[#2D6A4F]' : 'bg-white/15 text-white'}">내 사주</button>
              ${spouseChart ? `<button type="button" data-rperson="duo" class="rperson-btn px-3 py-1.5 rounded-xl text-xs font-semibold transition ${reportSelectedPerson === 'duo' ? 'bg-white text-[#2D6A4F]' : 'bg-white/15 text-white'}">둘의 궁합</button>` : ''}
              ${childChart ? `<button type="button" data-rperson="tri" class="rperson-btn px-3 py-1.5 rounded-xl text-xs font-semibold transition ${reportSelectedPerson === 'tri' ? 'bg-white text-[#2D6A4F]' : 'bg-white/15 text-white'}">${isMultiChild ? '가족 궁합' : '세 가족 궁합'}</button>` : ''}
            </div>` : ''}
        </div>

        <!-- 총평 -->
${reportSelectedPerson === 'tri' && childChart ? (
  isMultiChild
    ? `<div class="flex flex-wrap gap-1.5 bg-white rounded-2xl border border-[#E8E2D8] p-2.5">
         <button type="button" data-rchild-idx="all" class="px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${reportMultiChildIdx === 'all' ? 'bg-[#2D6A4F] text-white' : 'bg-[#FAF8F3] text-[#48504B] border border-[#E8E2D8]'}">전체 가족 (${2 + childCharts.length}명)</button>
         ${childCharts.map((cc, idx) => `<button type="button" data-rchild-idx="${idx}" class="px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${String(reportMultiChildIdx) === String(idx) ? 'bg-[#2D6A4F] text-white' : 'bg-[#FAF8F3] text-[#48504B] border border-[#E8E2D8]'}">${escapeAttr(cc.name)}</button>`).join('')}
       </div>` + (reportMultiChildIdx === 'all' || !childCharts[Number(reportMultiChildIdx)]
         ? buildMultiFamilyReportHtml(selfChart, spouseChart, childCharts, commonBranches)
         : buildTriFamilyReportHtml(selfChart, spouseChart, childCharts[Number(reportMultiChildIdx)], commonBranches))
    : buildTriFamilyReportHtml(selfChart, spouseChart, childChart, commonBranches)
) : reportSelectedPerson === 'duo' && spouseChart ? buildDuoReportHtml(selfChart, spouseChart, commonBranches) : `
                ${buildStoryEssayHtml(chart, dInfo, climate, strength, topGrp, lowGrp, shinsal, relations, activeYr)}
        <div class="flex items-center justify-between gap-2 px-1">
          <span class="text-[11px] font-bold text-[#666E68]">아래 상세 분석은 필요한 카드만 펼쳐 보세요</span>
          <div class="flex items-center gap-1.5 shrink-0">
            <button type="button" id="btn-acc-open-all" class="px-3 py-1.5 rounded-lg border text-[11px] font-bold transition cursor-pointer bg-white border-[#E8E2D8] text-[#2D6A4F]">모두 펼치기</button>
            <button type="button" id="btn-acc-close-all" class="px-3 py-1.5 rounded-lg border text-[11px] font-bold transition cursor-pointer bg-[#2D6A4F] border-[#2D6A4F] text-white">모두 접기</button>
          </div>
        </div>

        <article class="bg-white rounded-2xl border border-[#E8E2D8] p-4 sm:p-5 space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-[#2D6A4F]">타고난 기질과 큰 그림</h3>
            <span class="text-[11px] px-2 py-0.5 rounded-full bg-[#E8F3EE] text-[#2D6A4F] font-semibold">${strength.label}</span>
          </div>
          <div class="grid grid-cols-4 gap-2 text-center">
            ${orderedPillars.map(p => `
              <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] py-2 px-1">
                <div class="text-[10px] text-[#666E68]">${p.label}</div>
                <div class="hanja text-lg font-bold text-[#1F2421] leading-tight mt-0.5">${p.stem || '-'}</div>
                <div class="hanja text-lg font-bold text-[#1F2421] leading-tight">${p.branch || '-'}</div>
                <div class="text-[10px] text-[#2D6A4F] mt-0.5">${p.label === '일주' ? '나(일간)' : (p.tenStem || '-')}</div>
              </div>`).join('')}
          </div>
          <p class="text-sm leading-relaxed text-[#2C332E]">${dInfo.desc} 계절적으로는 <strong>${climate.temp}</strong>의 흐름을 품고 있습니다. ${strength.desc}</p>
          <div class="space-y-1.5 pt-1">
          ${reportSelectedPerson === 'duo' || reportSelectedPerson === 'tri' ? '' : prioritySummaryHtml}
            ${EL_ORDER.map(el => {
              const cnt = chart.elements[el] || 0;
              const pct = Math.round((cnt / totalChars) * 100);
              const colorCls = el === 'wood' ? 'bg-[#2D6A4F]' : el === 'fire' ? 'bg-[#C85A32]' : el === 'earth' ? 'bg-[#C6922B]' : el === 'metal' ? 'bg-[#7A8288]' : 'bg-[#2E5B88]';
              return `<div class="flex items-center gap-2 text-xs">
                <span class="w-12 font-semibold text-[#48504B]">${EL_NAME[el]}</span>
                <div class="flex-1 h-2 rounded-full bg-[#F1ECE3] overflow-hidden"><div class="h-full ${colorCls} rounded-full" style="width:${pct}%"></div></div>
                <span class="w-8 text-right tabular-nums text-[#666E68]">${cnt}개</span>
              </div>`;
            }).join('')}
          </div>
          <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3 text-xs leading-relaxed text-[#48504B]">
            <strong>음양 비율:</strong> 양 ${chart.yinyang.yang} · 음 ${chart.yinyang.음} &nbsp;|&nbsp; <strong>우선 보완 추천:</strong> ${strength.primaryLabel}(1순위) · ${strength.secondaryLabel}(2순위) &nbsp;|&nbsp; <strong>계절 조후 팁:</strong> ${climate.tip}
          </div>
          ${buildYongsinDetailHtml(chart, strength, climate)}
          <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3 text-xs leading-relaxed">
            <div class="flex flex-wrap items-center justify-between gap-1">
              <span class="font-bold text-[#1F2421]">격국(格局) 참고 · <span class="text-[#2D6A4F]">${gyeokguk.name}</span></span>
              <span class="text-[10px] text-[#666E68]">${gyeokguk.reason}</span>
            </div>
            <p class="mt-1 text-[#48504B]">${gyeokguk.desc}</p>
          </div>
        </article>

        <!-- 십성 에너지 -->
        <article class="bg-white rounded-2xl border border-[#E8E2D8] p-4 sm:p-5 space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-[#2D6A4F]">십성(十星) 성향과 일상 에너지</h3>
            <span class="text-[11px] text-[#666E68]">강함: ${topGrp[0]}(${topGrp[1]})</span>
          </div>
          <div class="grid grid-cols-5 gap-1.5 text-center">
            ${Object.entries(groups).map(([g, c]) => `
              <div class="rounded-xl border p-2 ${g === topGrp[0] ? 'bg-[#E8F3EE] border-[#2D6A4F]/50' : 'bg-[#FAF8F3] border-[#E8E2D8]'}">
                <div class="text-[11px] font-bold text-[#1F2421]">${g}</div>
                <div class="text-base font-bold text-[#2D6A4F] mt-0.5 tabular-nums">${c}</div>
              </div>`).join('')}
          </div>
          <p class="text-xs sm:text-sm leading-relaxed text-[#2C332E]">
            ${(() => {
              const zeroGrps = Object.entries(groups).filter(([, c]) => c === 0).map(([g]) => g);
              if (zeroGrps.length >= 2) {
                return `원국에서 <strong>${topGrp[0]}(${grpMeta[topGrp[0]]})</strong> 기운이 중심을 이루며, <strong>${zeroGrps.join('·')}</strong> 기운은 모두 0개로 비어 있습니다. 잘하는 쪽은 편안하게 살리면서, 일상에서 <strong>${zeroGrps[0]}</strong> 등 비어 있는 습관부터 가볍게 보태면 균형이 훨씬 부드러워집니다.`;
              }
              return `원국에서 <strong>${topGrp[0]}(${grpMeta[topGrp[0]]})</strong> 기운이 중심을 이루며, 상대적으로 <strong>${lowGrp[0]}(${grpMeta[lowGrp[0]]})</strong> 기운은 조용한 편입니다. 잘하는 쪽은 편안하게 살리면서, 비어 있는 <strong>${lowGrp[0]}</strong> 습관을 가볍게 보태면 삶의 균형이 훨씬 부드러워집니다.`;
            })()}
          </p>
        </article>

        <!-- 합·충·형·파·해·원진 & 신살 -->
        <details class="report-acc bg-white rounded-2xl border border-[#E8E2D8] p-4 sm:p-5"><summary class="flex items-center justify-between gap-2 text-sm font-bold text-[#2D6A4F]"><span>합·충·원진 (기둥 간 연결) · 귀인·신살</span><span class="acc-chev text-xs text-[#666E68]">▾</span></summary><div class="pt-3 space-y-3 border-t border-[#E8E2D8] mt-2">
          <div class="space-y-2">
            <div class="text-[11px] font-bold text-[#666E68]">합·충·형·파·해·원진 (한눈에 연결도)</div>
            ${buildRelationMapHtml(orderedPillars, relations)}
          </div>
          <div class="space-y-1.5 pt-1">
            <div class="text-[11px] font-bold text-[#666E68]">각 기둥 안의 상하 조화 (천간 ↔ 지지)</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              ${verticals.map(v => `
                <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-2.5 text-xs leading-relaxed">
                  <div class="flex items-center justify-between gap-1">
                    <span class="font-bold text-[#1F2421]">${v.label} <span class="hanja">${v.ganji}</span> <span class="text-[10px] font-normal text-[#666E68]">(${v.stage})</span></span>
                    <span class="px-1.5 py-0.5 rounded-full text-[10px] font-bold ${v.tone === 'good' ? 'bg-[#E8F3EE] text-[#1E563E]' : 'bg-[#FFFBEB] text-[#78350F]'}">${v.kind}</span>
                  </div>
                  <div class="mt-0.5 text-[11px] text-[#48504B]">${v.desc}</div>
                </div>`).join('')}
            </div>
          </div>
          <div class="space-y-1.5 pt-1">
            <div class="flex flex-wrap items-center justify-between gap-1 text-[11px]">
              <span class="font-bold text-[#666E68]">각 기둥의 12운성(에너지 흐름) · 공망</span>
              <span class="text-[#666E68]">일주 기준 공망: <strong class="hanja text-[#1F2421]">${gongmang.branches.join(' · ')}</strong>${gongmang.hitPillars.length ? ` (${gongmang.hitPillars.join(', ')} 해당)` : ' (원국 해당 없음)'}</span>
            </div>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
              ${stageCards.map(sc => `
                <div class="rounded-xl border p-2.5 text-xs leading-relaxed ${sc.isGongmang ? 'bg-[#FFFBEB] border-[#FDE68A]' : 'bg-[#FAF8F3] border-[#E8E2D8]'}">
                  <div class="flex items-center justify-between gap-1">
                    <span class="font-bold text-[#1F2421]">${sc.label}</span>
                    <span class="hanja text-[11px] text-[#666E68]">${sc.ganji}</span>
                  </div>
                  <div class="mt-0.5 font-bold text-[#2D6A4F]">${sc.stage ? sc.stage.name : '-'}${sc.isGongmang ? ' <span class="text-[10px] font-bold text-[#92400E]">· 공망</span>' : ''}</div>
                  <div class="mt-0.5 text-[10px] text-[#48504B]">${sc.stage ? sc.stage.desc : ''}</div>
                </div>`).join('')}
            </div>
            <p class="text-[11px] text-[#666E68]">공망(空亡)은 흉하다는 뜻이 아니라 힘이 잠시 비어 있는 여백이라, 고정관념을 내려놓고 유연하게 채워 가기 좋은 자리예요.</p>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            ${shinsal.map(s => `
              <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3 text-xs leading-relaxed">
                <div class="flex items-center justify-between gap-1 font-bold text-[#1F2421]">
                  <span>${s.name}</span>
                  <span class="text-[10px] font-semibold text-[#2D6A4F]">${s.badge}</span>
                </div>
                <div class="text-[#48504B] mt-1">${s.desc}</div>
              </div>`).join('')}
          </div>
          <div class="text-[11px] text-[#666E68]">· 월지 ${chart.monthBranch} 속 숨은 글자(지장간): <strong class="hanja text-[#1F2421]">${JIJANGGAN[chart.monthBranch] || '-'}</strong></div>
        </div></details>

        <!-- 연운 & 12개월 월운 -->
        <article class="bg-white rounded-2xl border border-[#E8E2D8] p-4 sm:p-5 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="text-sm font-bold text-[#2D6A4F]">${activeYr.year}년(${activeYr.yg.stem}${activeYr.yg.branch}년) 흐름과 12개월 월운</h3>
            <div class="flex gap-1.5">
              <button type="button" data-ryear="${curYear}" class="ryear-btn px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${reportSelectedYear === curYear ? 'bg-[#2D6A4F] text-white border-[#2D6A4F]' : 'bg-white text-[#48504B] border-[#E8E2D8]'}">${curYear}년</button>
              <button type="button" data-ryear="${curYear + 1}" class="ryear-btn px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${reportSelectedYear === curYear + 1 ? 'bg-[#2D6A4F] text-white border-[#2D6A4F]' : 'bg-white text-[#48504B] border-[#E8E2D8]'}">${curYear + 1}년</button>
            </div>
          </div>
          <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3 text-xs sm:text-sm leading-relaxed text-[#2C332E]">
            <strong>${activeYr.year}년 ${activeYr.yg.stem}${activeYr.yg.branch}년</strong>은 ${escapeAttr(chart.name)}님에게 <strong>${activeYr.tenS}(${activeYr.grpS}) · ${activeYr.tenB}</strong>의 해입니다. ${activeYr.summary}
          </div>
          ${activeYr.notes.length ? `<div class="space-y-1.5 text-xs">${activeYr.notes.map(n => `<div class="px-3 py-2 rounded-lg ${n.tone === 'good' ? 'bg-[#E8F3EE] text-[#1E563E]' : 'bg-[#FFFBEB] text-[#78350F]'}">· ${n.text}</div>`).join('')}</div>` : ''}
          <div class="grid grid-cols-3 sm:grid-cols-4 gap-2 pt-1">${monthsHtml}</div>
          <div class="text-[10px] text-[#666E68]">※ 월운은 절기 기준 대표 간지입니다. 가벼운 흐름 참고용으로 활용해 주세요.</div>
                  ${yrNotes.length ? `<div class="rounded-xl bg-[#FFFBEB] border border-[#FDE68A] p-2.5 text-[11px] leading-relaxed text-[#78350F] space-y-0.5"><div class="font-bold">올해 핵심 체크 (원국·대운 연결)</div>${yrNotes.map(n => `<div>· ${n}</div>`).join('')}</div>` : ''}
          <p class="text-[10px] text-[#778079] leading-relaxed">※ 절기 경계일(입춘 등)이나 밤 23시 30분~0시 30분 사이 출생은 앱·만세력 학파(야자시/조자시)에 따라 연·월·일주가 달라질 수 있으니 참고용으로 확인해 주세요.</p>
        </article>

        <details id="v51-advanced-details" class="report-acc bg-white rounded-2xl border border-[#E8E2D8] p-4 sm:p-5">
          <summary class="flex items-center justify-between gap-2 text-sm font-bold text-[#2D6A4F]">
            <span>공망(空亡) · 납음오행(納音) 상세 보기</span>
            <span class="acc-chev text-xs text-[#666E68]">▾</span>
          </summary>
          <div class="pt-3 mt-2 border-t border-[#E8E2D8] space-y-3">
            ${(() => {
              const gm = Array.isArray(chart.gongmang) && chart.gongmang.length ? chart.gongmang : (typeof getGongmang === 'function' ? getGongmang(chart.dayStem, chart.dayBranch) : []);
              const gmHits = chart.pillars.filter(p => p.branch && gm.includes(p.branch)).map(p => `${p.label}(${p.branch})`);
              return `<div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] px-3 py-2.5 space-y-1">
                <div class="flex items-center justify-between gap-2 flex-wrap">
                  <span class="text-xs font-bold text-[#1F2421]">일주 공망(空亡)</span>
                  <span class="hanja text-xs font-bold text-[#2D6A4F]">${gm.length ? gm.join(' · ') : '-'}</span>
                </div>
                <p class="text-[11px] text-[#48504B] leading-relaxed">${gmHits.length ? `원국 내 해당 글자: <strong>${gmHits.join(', ')}</strong>` : '원국 4기둥에는 일주 공망 글자가 직접 들어 있지 않습니다.'}</p>
              </div>`;
            })()}
            <div class="space-y-1.5">
              <div class="text-xs font-bold text-[#1F2421]">4기둥 납음오행(納音五行)</div>
              <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;">
                ${chart.pillars.map(p => {
                  const np = p.stem ? (p.napeum || (typeof getNapeum === 'function' ? getNapeum(p.stem, p.branch) : '-')) : '시각 미상';
                  const npShort = np.includes('(') ? np.split('(')[0] : np;
                  return `<div class="rounded-lg bg-[#FAF8F3] border border-[#E8E2D8] px-1.5 py-2 text-center">
                    <div class="text-[10px] font-semibold text-[#666E68]">${p.label}</div>
                    <div class="hanja text-xs font-bold text-[#1F2421] mt-0.5">${p.stem ? (p.stem + p.branch) : '??'}</div>
                    <div class="text-[10px] font-bold text-[#2D6A4F] mt-0.5">${npShort}</div>
                  </div>`;
                }).join('')}
              </div>
            </div>
            <p class="text-[10px] text-[#666E68] leading-relaxed">※ 공망과 납음오행은 전통 명리에서 보조적으로 살펴보는 참고 지표입니다. 기본 해석은 오행·십성·일주 중심으로 보셔도 충분합니다.</p>
          </div>
        </details>

        ${daewun ? `
        <details class="report-acc bg-white rounded-2xl border border-[#E8E2D8] p-4 sm:p-5"><summary class="flex items-center justify-between gap-2 text-sm font-bold text-[#2D6A4F]"><span>대운(大運) · 10년 단위 큰 흐름</span><span class="acc-chev text-xs text-[#666E68]">▾</span></summary><div class="pt-3 space-y-3 border-t border-[#E8E2D8] mt-2">
          <p class="text-[11px] text-[#666E68]">${daewun.direction} · <strong>${daewun.startAgeExact}</strong>(정수 반올림 약 ${daewun.startAge}세) 시작 · <span class="text-[#2D6A4F]">${daewun.jeolgiLabel}</span></p>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
            ${daewun.list.map(dw => `
              <div class="rounded-xl border p-2.5 text-center transition ${dw.isCurrent ? 'bg-[#E8F3EE] border-[#2D6A4F] ring-1 ring-[#2D6A4F]/30' : 'bg-[#FAF8F3] border-[#E8E2D8]'}">
                <div class="flex items-center justify-center gap-1 text-[10px] font-bold ${dw.isCurrent ? 'text-[#1E563E]' : 'text-[#666E68]'}">
                  <span>${dw.ageStart}~${dw.ageEnd}세</span>
                  ${dw.isCurrent ? '<span class="px-1 rounded bg-[#2D6A4F] text-white">현재</span>' : ''}
                </div>
                <div class="hanja text-lg font-bold text-[#1F2421] leading-tight mt-0.5">${dw.stem}${dw.branch}</div>
                <div class="text-[10px] text-[#48504B]">${dw.tenGod} · ${dw.stage}</div>
                <div class="text-[10px] text-[#666E68]">${dw.yearStart}년~</div>
              </div>`).join('')}
          </div>
          <p class="text-[11px] text-[#666E68] leading-relaxed">대운수는 태양 황경 기반 실제 절입 시각과 출생 시각 차이(${daewun.diffDays}일)를 ‘3일=1년(1일=4개월)’로 환산한 값입니다. 버림·반올림·올림 등 학파별 기준에 따라 정수 표기 나이는 ±1년 안팎 차이가 날 수 있습니다.</p>
        </div></details>` : ''}

        <!-- 이름 × 사주 통합 -->
        <details class="report-acc bg-white rounded-2xl border border-[#E8E2D8] p-4 sm:p-5"><summary class="flex items-center justify-between gap-2 text-sm font-bold text-[#2D6A4F]"><span>한자 이름 × 사주 균형</span><span class="acc-chev text-xs text-[#666E68]">▾</span></summary><div class="pt-3 space-y-3 border-t border-[#E8E2D8] mt-2">
          ${nameBlock}
        </div></details>

        <!-- 실전 개운법 -->
        <details class="report-acc bg-white rounded-2xl border border-[#E8E2D8] p-4 sm:p-5"><summary class="flex items-center justify-between gap-2 text-sm font-bold text-[#2D6A4F]"><span>나만을 위한 일상 균형 개운법</span><span class="acc-chev text-xs text-[#666E68]">▾</span></summary><div class="pt-3 space-y-3 border-t border-[#E8E2D8] mt-2">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs leading-relaxed">
            <div class="rounded-xl bg-[#E8F3EE] border border-[#B7DEC9] p-3.5 space-y-1 text-[#1E563E]">
              <div class="font-bold text-sm">1순위 · ${habitMain.title}</div>
              <div><strong>색상:</strong> ${habitMain.color}</div>
              <div><strong>공간:</strong> ${habitMain.space}</div>
              <div><strong>습관:</strong> ${habitMain.routine}</div>
              <div><strong>돌봄:</strong> ${habitMain.care}</div>
            </div>
            <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3.5 space-y-1 text-[#48504B]">
              <div class="font-bold text-sm text-[#1F2421]">2순위 · ${habitSec.title}</div>
              <div><strong>색상:</strong> ${habitSec.color}</div>
              <div><strong>공간:</strong> ${habitSec.space}</div>
              <div><strong>습관:</strong> ${habitSec.routine}</div>
              <div><strong>돌봄:</strong> ${habitSec.care}</div>
            </div>
          </div>
          <p class="text-[11px] text-[#666E68]">※ 사주는 정해진 길흉이 아니라 나답게 편안해지는 리듬을 찾는 참고 지도입니다. 마음에 드는 습관 하나만 가볍게 시도해 보세요.</p>
        </div></details>

        ${buildRealLifeGuideSection(chart, topGrp, lowGrp, climate)}

        ${buildCompatibilitySection(selfChart, spouseChart, commonBranches)}
        `}
      `;

      container.querySelectorAll('.rperson-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          reportSelectedPerson = btn.dataset.rperson;
          renderReport();
        });
      });
      container.querySelectorAll('.ryear-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          reportSelectedYear = parseInt(btn.dataset.ryear, 10);
          renderReport();
        });
      });
      const accItems = Array.from(container.querySelectorAll('details.report-acc'));
      const openAllBtn = container.querySelector('#btn-acc-open-all');
      const closeAllBtn = container.querySelector('#btn-acc-close-all');
      // v26: preserve open/closed state of accordion cards across year/person re-renders
      if (!window.__reportAccOpenSet) window.__reportAccOpenSet = new Set();
      accItems.forEach((d, idx) => {
        if (window.__reportAccOpenSet.has(idx)) {
          d.open = true;
          d.setAttribute('open', '');
        }
      });
      const saveAccState = () => {
        window.__reportAccOpenSet.clear();
        accItems.forEach((d, idx) => { if (d.open) window.__reportAccOpenSet.add(idx); });
      };
      const syncAccButtons = () => {
        saveAccState();
        if (!openAllBtn || !closeAllBtn || accItems.length === 0) return;
        const allOpen = accItems.every(d => d.open);
        const allClosed = accItems.every(d => !d.open);
        openAllBtn.className = 'px-3 py-1.5 rounded-lg border text-[11px] font-bold transition cursor-pointer ' +
          (allOpen ? 'bg-[#2D6A4F] border-[#2D6A4F] text-white' : 'bg-white border-[#E8E2D8] text-[#2D6A4F]');
        closeAllBtn.className = 'px-3 py-1.5 rounded-lg border text-[11px] font-bold transition cursor-pointer ' +
          (allClosed ? 'bg-[#2D6A4F] border-[#2D6A4F] text-white' : 'bg-white border-[#E8E2D8] text-[#666E68]');
      };
      if (openAllBtn) {
        openAllBtn.addEventListener('click', (e) => {
          e.preventDefault();
          accItems.forEach(d => { d.open = true; d.setAttribute('open', ''); });
          syncAccButtons();
        });
      }
      if (closeAllBtn) {
        closeAllBtn.addEventListener('click', (e) => {
          e.preventDefault();
          accItems.forEach(d => { d.open = false; d.removeAttribute('open'); });
          syncAccButtons();
        });
      }
      accItems.forEach(d => d.addEventListener('toggle', syncAccButtons));
      syncAccButtons();
      const copyBtn = document.getElementById('btn-copy-report');
      if (copyBtn) {
        copyBtn.addEventListener('click', () => {
          let text = '';
          if (reportSelectedPerson === 'duo' && spouseChart) {
            const totals = EL_ORDER.reduce((acc, el) => { acc[el] = (selfChart.elements[el] || 0) + (spouseChart.elements[el] || 0); return acc; }, {});
            const pair = analyzePairCross(selfChart, spouseChart);
            text = [
              `[${selfChart.name}님 · ${spouseChart.name}님 둘의 궁합 총람]`,
              `공통 지지: ${commonBranches.length ? commonBranches.join(' · ') : '없음 (서로 다른 시야 보완)'}`,
              `합산 오행: ${EL_ORDER.map(el => `${EL_NAME[el]}${totals[el]}`).join(' · ')}`,
              `핵심 교차: ${pair.keyPairs.slice(0, 3).map(kp => `${kp.title} ${kp.ganjiA}↔${kp.ganjiB} (${kp.badge})`).join(' / ')}`,
              `보완 팁: ${selfChart.name}님 ${EL_NAME[selfChart.lowEl]} · ${spouseChart.name}님 ${EL_NAME[spouseChart.lowEl]} 채워 주기`
            ].join('\n');
          } else if (reportSelectedPerson === 'tri' && childChart) {
            const targetKids = (isMultiChild && reportMultiChildIdx === 'all') ? childCharts : [childCharts[Number(reportMultiChildIdx)] || childChart];
            const familyList = [selfChart, ...(spouseChart ? [spouseChart] : []), ...targetKids];
            const totals = EL_ORDER.reduce((acc, el) => {
              acc[el] = familyList.reduce((sum, c) => sum + (c.elements[el] || 0), 0);
              return acc;
            }, {});
            const lowEl = EL_ORDER.reduce((a, b) => (totals[b] < totals[a] ? b : a), 'wood');
            const highEl = EL_ORDER.reduce((a, b) => (totals[b] > totals[a] ? b : a), 'wood');
            const titleLabel = targetKids.length >= 2 ? `우리 가족 궁합 총람 (${familyList.length}명)` : '세 가족 궁합 총람';
            const lines = [
              `[${familyList.map(c => c.name).join(' · ')} ${titleLabel}]`,
              `합산 오행: ${EL_ORDER.map(el => `${EL_NAME[el]}${totals[el]}`).join(' · ')}`,
              `가장 든든한 기운: ${EL_NAME[highEl]} / 함께 채울 기운: ${EL_NAME[lowEl]}`,
              `구성원: ${familyList.map(c => `${c.name}(${c.dayStem}일간${c.timeUnknown ? ', 시간 미입력' : ''})`).join(' · ')}`
            ];
            if (targetKids.length >= 2) {
              for (let i = 0; i < targetKids.length; i++) {
                for (let j = i + 1; j < targetKids.length; j++) {
                  const sib = analyzePairCross(targetKids[i], targetKids[j]);
                  lines.push(`형제·자매 (${targetKids[i].name} ↔ ${targetKids[j].name}): 공통 지지 ${sib.sharedBranches.length ? sib.sharedBranches.join('·') : '서로 다른 결 보완'}`);
                }
              }
            }
            text = lines.join('\n');
          } else {
            const validPillars = orderedPillars.filter(p => p.stem && p.branch);
            text = [
              `[${chart.name}님 사주 정밀 리포트]`,
              `원국: ${validPillars.map(p => `${p.label} ${p.stem}${p.branch}`).join(' · ')}${chart.timeUnknown ? ' (출생시간 미입력)' : ''}`,
              `일간: ${chart.dayStem}(${dInfo.elName}, ${dInfo.yy}) — ${dInfo.img}`,
              `계절: ${climate.season}(${chart.monthBranch}월) / ${strength.label}`,
              `보완 추천: 1순위 ${strength.primaryLabel}, 2순위 ${strength.secondaryLabel}`,
              `오행: ${EL_ORDER.map(el => `${EL_NAME[el]}${chart.elements[el]}`).join(' · ')}`,
              `${activeYr.year}년(${activeYr.yg.stem}${activeYr.yg.branch}년): ${activeYr.tenS}(${activeYr.grpS}) — ${activeYr.summary}`,
              `1순위 개운 습관(${habitMain.title}): ${habitMain.routine}`
            ].join('\n');
          }
          text += '\n\n※ 전통 명리학 기반 자기이해·학습 참고 자료이며, 의료·법률·재무적 판단이나 확정적 예측을 대신하지 않습니다.';
          const fallbackCopy = (str) => {
            try {
              const ta = document.createElement('textarea');
              ta.value = str;
              ta.setAttribute('readonly', '');
              ta.style.position = 'fixed';
              ta.style.top = '-9999px';
              ta.style.left = '-9999px';
              ta.style.opacity = '0';
              document.body.appendChild(ta);
              ta.focus();
              ta.select();
              ta.setSelectionRange(0, str.length);
              const ok = document.execCommand && document.execCommand('copy');
              document.body.removeChild(ta);
              showToast(ok ? '리포트 요약을 복사했어요.' : '복사에 실패했어요.');
            } catch (e) {
              showToast('복사에 실패했어요.');
            }
          };
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(() => showToast('리포트 요약을 복사했어요.')).catch(() => fallbackCopy(text));
          } else {
            fallbackCopy(text);
          }
        });
      }
    }

    function renderAll() {
      const obScreen = document.getElementById('onboarding-screen');
      const appShell = document.getElementById('app-shell');
      if (obScreen && appShell) {
        obScreen.classList.toggle('hidden', !!state.onboarded);
        appShell.classList.toggle('hidden', !state.onboarded);
      }
      if (!state.onboarded) return;
      renderHeader();
      ['today', 'charts', 'report', 'curriculum'].forEach(t => {
        document.getElementById(`tab-${t}`)?.classList.toggle('hidden', state.activeTab !== t);
      });
      if (state.activeTab === 'today') renderToday();
      if (state.activeTab === 'charts') renderCharts();
      if (state.activeTab === 'curriculum') renderCurriculum();
      if (state.activeTab === 'glossary') renderGlossary();
      if (state.activeTab === 'report') renderReport();
    }

    // Bind navigation
    document.querySelectorAll('[data-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.activeTab = btn.dataset.tab;
        renderAll();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    // ---------- Profile Modal & Onboarding Logic ----------
    const profileModal = document.getElementById('profile-modal');
    const pfSpouseEnabled = document.getElementById('pf-spouse-enabled');
    const pfSpouseFields = document.getElementById('pf-spouse-fields');
    const pfChildEnabled = document.getElementById('pf-child-enabled');
    const pfChildFields = document.getElementById('pf-child-fields');
    const pfChildTime = document.getElementById('pf-child-time');
    const pfChildTimeUnknown = document.getElementById('pf-child-time-unknown');
    const pfSelfTimeUnknown = document.getElementById('pf-self-time-unknown');
    const pfSelfTime = document.getElementById('pf-self-time');
    const pfSpouseTimeUnknown = document.getElementById('pf-spouse-time-unknown');
    const pfSpouseTime = document.getElementById('pf-spouse-time');

    const obSpouseEnabled = document.getElementById('ob-spouse-enabled');
    const obSpouseFields = document.getElementById('ob-spouse-fields');
    const obChildEnabled = document.getElementById('ob-child-enabled');
    const obChildFields = document.getElementById('ob-child-fields');
    const obChildTime = document.getElementById('ob-child-time');
    const obChildTimeUnknown = document.getElementById('ob-child-time-unknown');
    const obSelfTimeUnknown = document.getElementById('ob-self-time-unknown');
    const obSelfTime = document.getElementById('ob-self-time');
    const obSpouseTimeUnknown = document.getElementById('ob-spouse-time-unknown');
    const obSpouseTime = document.getElementById('ob-spouse-time');

    function syncProfileFormVisibility() {
      pfSpouseFields.classList.toggle('hidden', !pfSpouseEnabled.checked);
      pfChildFields.classList.toggle('hidden', !pfChildEnabled.checked);
      pfSelfTime.disabled = pfSelfTimeUnknown.checked;
      pfSpouseTime.disabled = pfSpouseTimeUnknown.checked;
      if (pfChildTime && pfChildTimeUnknown) {
        pfChildTime.disabled = pfChildTimeUnknown.checked;
        pfChildTime.classList.toggle('opacity-40', pfChildTimeUnknown.checked);
      }
    }

    function syncOnboardingVisibility() {
      obSpouseFields.classList.toggle('hidden', !obSpouseEnabled.checked);
      obChildFields.classList.toggle('hidden', !obChildEnabled.checked);
      obSelfTime.disabled = obSelfTimeUnknown.checked;
      obSpouseTime.disabled = obSpouseTimeUnknown.checked;
      if (obChildTime && obChildTimeUnknown) {
        obChildTime.disabled = obChildTimeUnknown.checked;
        obChildTime.classList.toggle('opacity-40', obChildTimeUnknown.checked);
      }
    }

    // ---------- Explicit YYYY-MM-DD (년·월·일) Date Input Helpers ----------
    const YMD_FIELD_IDS = ['ob-self-date', 'ob-spouse-date', 'ob-child-date', 'pf-self-date', 'pf-spouse-date', 'pf-child-date'];

    function getDaysInMonthYmd(y, m) {
      if (!m) return 31;
      const yr = (y && y >= 1900 && y <= 2099) ? y : 2000;
      return new Date(yr, m, 0).getDate();
    }

    function syncYmdHidden(fieldId) {
      const yEl = document.getElementById(fieldId + '-y');
      const mEl = document.getElementById(fieldId + '-m');
      const dEl = document.getElementById(fieldId + '-d');
      const hEl = document.getElementById(fieldId);
      const calEl = document.getElementById(fieldId + '-cal');
      const hintEl = document.getElementById(fieldId + '-cal-hint');
      if (!yEl || !mEl || !dEl || !hEl) return;
      const yRaw = yEl.value.replace(/[^0-9]/g, '').slice(0, 4);
      if (yEl.value !== yRaw) yEl.value = yRaw;
      const yNum = parseInt(yRaw, 10);
      const mNum = parseInt(mEl.value, 10);
      const dNum = parseInt(dEl.value, 10);
      const mode = calEl ? calEl.value : 'solar';
      if (hintEl) hintEl.textContent = '';
      if (yRaw.length === 4 && yNum >= 1900 && yNum <= 2050 && mNum >= 1 && mNum <= 12 && dNum >= 1 && dNum <= 31) {
        if (mode === 'solar') {
          const maxD = new Date(yNum, mNum, 0).getDate();
          const finalD = Math.min(dNum, maxD);
          if (finalD !== dNum) dEl.value = String(finalD).padStart(2, '0');
          hEl.value = `${yRaw}-${String(mNum).padStart(2, '0')}-${String(finalD).padStart(2, '0')}`;
        } else {
          const isLeap = mode === 'lunar-leap';
          const solar = lunarToSolar(yNum, mNum, dNum, isLeap);
          if (solar) {
            hEl.value = solar;
            if (hintEl) {
              hintEl.className = 'text-[11px] text-[#2D6A4F] font-medium';
              hintEl.textContent = `→ 양력 ${solar}`;
            }
          } else {
            hEl.value = '';
            if (hintEl) {
              hintEl.className = 'text-[11px] text-[#C84B31] font-medium';
              const lm = lunarLeapMonth(yNum);
              hintEl.textContent = isLeap
                ? (lm ? `${yNum}년 윤달은 윤${lm}월입니다.` : `${yNum}년엔 윤달이 없습니다.`)
                : '해당 음력 날짜가 없습니다.';
            }
          }
        }
      } else {
        hEl.value = '';
      }
    }

    function setYmdValue(fieldId, ymd) {
      const yEl = document.getElementById(fieldId + '-y');
      const mEl = document.getElementById(fieldId + '-m');
      const dEl = document.getElementById(fieldId + '-d');
      const hEl = document.getElementById(fieldId);
      if (!yEl || !mEl || !dEl || !hEl) return;

      const match = String(ymd || '').trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
      if (match) {
        yEl.value = match[1];
        mEl.value = String(parseInt(match[2], 10)).padStart(2, '0');
        syncYmdHidden(fieldId);
        dEl.value = String(parseInt(match[3], 10)).padStart(2, '0');
        syncYmdHidden(fieldId);
      } else {
        yEl.value = '';
        mEl.value = '';
        dEl.value = '';
        hEl.value = '';
      }
    }

    // ---------- Offline Korean/East Asian Lunar Calendar (1900-2050) ----------

    function initYmdInputs() {
      YMD_FIELD_IDS.forEach(fieldId => {
        const yEl = document.getElementById(fieldId + '-y');
        const mEl = document.getElementById(fieldId + '-m');
        const dEl = document.getElementById(fieldId + '-d');
        const hEl = document.getElementById(fieldId);
        if (!yEl || !mEl || !dEl || !hEl) return;

        if (mEl.options.length <= 1) {
          mEl.innerHTML = '<option value="">월</option>' + Array.from({ length: 12 }, (_, i) => {
            const v = String(i + 1).padStart(2, '0');
            return `<option value="${v}">${i + 1}월</option>`;
          }).join('');
        }
        syncYmdHidden(fieldId);
        if (hEl.value) setYmdValue(fieldId, hEl.value);

        yEl.addEventListener('input', () => syncYmdHidden(fieldId));
        mEl.addEventListener('change', () => syncYmdHidden(fieldId));
        dEl.addEventListener('change', () => syncYmdHidden(fieldId));
        const calEl = document.getElementById(fieldId + '-cal');
        if (calEl) calEl.addEventListener('change', () => syncYmdHidden(fieldId));
      });
    }

    function openProfileModal() {
      const pf = state.profile || DEFAULT_PROFILE;
      document.getElementById('pf-self-name').value = pf.self.name || '';
      document.getElementById('pf-self-hanja').value = pf.self.hanjaName || '';
      delete hpState['pf-self'];
      if (typeof updateHanjaPreview === 'function') updateHanjaPreview('pf-self');
      document.getElementById('pf-self-gender').value = pf.self.gender || 'M';
      {
        const calEl = document.getElementById('pf-self-date-cal');
        if (calEl) calEl.value = pf.self.calendar === 'lunar' ? (pf.self.isLeap ? 'lunar-leap' : 'lunar') : 'solar';
        setYmdValue('pf-self-date', (pf.self.calendar === 'lunar' && pf.self.lunarDate) ? pf.self.lunarDate : (pf.self.date || '1995-01-01'));
        syncYmdHidden('pf-self-date');
      }
      pfSelfTime.value = pf.self.time || '12:00';
      pfSelfTimeUnknown.checked = !!pf.self.timeUnknown;
      document.getElementById('pf-self-seoul').checked = pf.self.seoulOffset !== false;
      {
        const dstEl = document.getElementById('calc-dst-auto');
        if (dstEl) dstEl.checked = state.dstAuto !== false;
        const yjEl = document.getElementById('calc-yajasi-mode');
        if (yjEl) yjEl.value = state.yajasiMode === 'yaja' ? 'yaja' : 'joja';
      }
      {
        const cEl = document.getElementById('pf-self-city');
        if (cEl) cEl.value = pf.self.birthCity || (pf.self.seoulOffset === false ? 'none' : 'seoul');
      }

      const sp = pf.spouse || {};
      pfSpouseEnabled.checked = !!sp.enabled;
      document.getElementById('pf-spouse-name').value = sp.name || '';
      document.getElementById('pf-spouse-hanja').value = sp.hanjaName || '';
      delete hpState['pf-spouse'];
      if (typeof updateHanjaPreview === 'function') updateHanjaPreview('pf-spouse');
      document.getElementById('pf-spouse-gender').value = sp.gender || 'F';
      {
        const calEl = document.getElementById('pf-spouse-date-cal');
        if (calEl) calEl.value = sp.calendar === 'lunar' ? (sp.isLeap ? 'lunar-leap' : 'lunar') : 'solar';
        setYmdValue('pf-spouse-date', (sp.calendar === 'lunar' && sp.lunarDate) ? sp.lunarDate : (sp.date || ''));
        syncYmdHidden('pf-spouse-date');
      }
      pfSpouseTime.value = sp.time || '12:00';
      pfSpouseTimeUnknown.checked = !!sp.timeUnknown;
      document.getElementById('pf-spouse-seoul').checked = sp.seoulOffset !== false;
      {
        const cEl = document.getElementById('pf-spouse-city');
        if (cEl) cEl.value = sp.birthCity || (sp.seoulOffset === false ? 'none' : 'seoul');
      }

      const allKids = Array.isArray(pf.children) && pf.children.length ? pf.children : (pf.child ? [pf.child] : [{}]);
      const ch = allKids[0] || {};
      pfChildEnabled.checked = !!ch.enabled;
      document.getElementById('pf-child-name').value = ch.name || '';
      const pfChHj = document.getElementById('pf-child-hanja');
      if (pfChHj) pfChHj.value = ch.hanjaName || '';
      delete hpState['pf-child'];
      document.getElementById('pf-child-sub').value = ch.sub || '';
      setYmdValue('pf-child-date', ch.date || '');
      if (pfChildTime) pfChildTime.value = ch.time || '12:00';
      if (pfChildTimeUnknown) pfChildTimeUnknown.checked = ch.timeUnknown !== undefined ? !!ch.timeUnknown : true;
      document.getElementById('pf-child-memo').value = ch.memo || '';
      if (typeof updateHanjaPreview === 'function') updateHanjaPreview('pf-child');
      pfExtraChildren = allKids.slice(1).map(x => ({
        name: x.name || '', hanjaName: x.hanjaName || '', sub: x.sub || '',
        date: x.date || '', cal: x.cal || 'solar', birthCity: x.birthCity || 'seoul',
        time: x.time || '12:00',
        timeUnknown: x.timeUnknown !== undefined ? !!x.timeUnknown : true,
        memo: x.memo || ''
      }));
      renderExtraChildrenEditor('pf');

      const sdInput = document.getElementById('start-date-input');
      if (sdInput) sdInput.value = state.startDate || getTodayKST();
      syncProfileFormVisibility();
      profileModal.classList.remove('hidden');
    }

    function closeProfileModal() {
      profileModal.classList.add('hidden');
    }

    function applyProfileAndStart(nextProfile, fromModal) {
      state.profile = nextProfile;
      state.onboarded = true;
      // v37: Sync self, spouse, and children[] into savedProfiles while keeping extra Vault profiles
      if (Array.isArray(state.savedProfiles)) {
        const extraVault = state.savedProfiles.filter(p => p && p.id !== 'self' && p.id !== 'spouse' && !String(p.id).startsWith('child'));
        const synced = [];
        if (nextProfile.self && nextProfile.self.date) {
          synced.push({
            id: 'self', role: '나',
            name: nextProfile.self.name || '나',
            hanjaName: nextProfile.self.hanjaName || '',
            gender: nextProfile.self.gender || 'male',
            cal: nextProfile.self.cal || 'solar',
            date: nextProfile.self.date,
            time: nextProfile.self.time || '',
            timeUnknown: !!nextProfile.self.timeUnknown,
            birthCity: nextProfile.self.birthCity || 'seoul',
            birthLon: nextProfile.self.birthLon,
            seoulOffset: nextProfile.self.seoulOffset !== false,
            isPrimary: true
          });
        }
        if (nextProfile.spouse && nextProfile.spouse.enabled && nextProfile.spouse.date) {
          synced.push({
            id: 'spouse', role: '가족·배우자',
            name: nextProfile.spouse.name || '배우자',
            hanjaName: nextProfile.spouse.hanjaName || '',
            gender: nextProfile.spouse.gender || 'female',
            cal: nextProfile.spouse.cal || 'solar',
            date: nextProfile.spouse.date,
            time: nextProfile.spouse.time || '',
            timeUnknown: !!nextProfile.spouse.timeUnknown,
            birthCity: nextProfile.spouse.birthCity || 'seoul',
            birthLon: nextProfile.spouse.birthLon,
            seoulOffset: nextProfile.spouse.seoulOffset !== false,
            isPrimary: false
          });
        }
        const kids = normalizeChildrenFromProfile(nextProfile);
        kids.forEach((k, idx) => {
          synced.push({
            id: idx === 0 ? 'child' : `child_${idx}`,
            role: '가족·자녀',
            name: k.name || `자녀${idx + 1}`,
            hanjaName: k.hanjaName || '',
            gender: k.gender || 'female',
            cal: k.cal || 'solar',
            date: k.date,
            time: k.time || '',
            timeUnknown: !!k.timeUnknown,
            seoulOffset: k.seoulOffset !== false,
            isPrimary: false
          });
        });
        state.savedProfiles = synced.concat(extraVault);
        if (!state.savedProfiles.some(p => p.id === state.activeProfileId)) {
          state.activeProfileId = synced[0]?.id || 'self';
        }
      }
      if (!state.startDate) state.startDate = getTodayKST();
      applyStartDateSchedule();
      state.quizAnswers = {};
      const { selfChart } = getActiveFamilyData();
      state.selectedChar = {
        person: 'self',
        stemOrBranch: selfChart.dayStem,
        role: '일간(나)',
        label: `${selfChart.name.split(' ')[0]} 일주 천간`
      };
      if (!fromModal) state.activeTab = 'today';
      saveState();
      if (fromModal) closeProfileModal();
      renderAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast('입력한 명식에 맞춰 학습 내용을 구성했어요!');
    }

    document.getElementById('open-profile-btn').addEventListener('click', openProfileModal);
    document.getElementById('close-profile-btn').addEventListener('click', closeProfileModal);
    document.getElementById('cancel-profile-btn').addEventListener('click', closeProfileModal);
    profileModal.addEventListener('click', (e) => { if (e.target === profileModal) closeProfileModal(); });

    [pfSpouseEnabled, pfChildEnabled, pfSelfTimeUnknown, pfSpouseTimeUnknown, pfChildTimeUnknown].forEach(el => {
      if (!el) return;
      el.addEventListener('change', syncProfileFormVisibility);
    });
    [obSpouseEnabled, obChildEnabled, obSelfTimeUnknown, obSpouseTimeUnknown, obChildTimeUnknown].forEach(el => {
      if (!el) return;
      el.addEventListener('change', syncOnboardingVisibility);
    });

    // ---------- Onboarding Step 0: Add-to-Home-Screen Guide ----------
    (function initA2hsGate() {
      const gate = document.getElementById('ob-a2hs-gate');
      const form = document.getElementById('onboarding-form');
      const tabIos = document.getElementById('a2hs-tab-ios');
      const tabAnd = document.getElementById('a2hs-tab-android');
      const panelIos = document.getElementById('a2hs-panel-ios');
      const panelAnd = document.getElementById('a2hs-panel-android');
      const chk = document.getElementById('ob-a2hs-check');
      const nextBtn = document.getElementById('ob-a2hs-next-btn');
      const backBtn = document.getElementById('ob-back-a2hs-btn');
      if (!gate || !form) return;

      const setOsTab = (os) => {
        const isIos = os === 'ios';
        if (panelIos) panelIos.classList.toggle('hidden', !isIos);
        if (panelAnd) panelAnd.classList.toggle('hidden', isIos);
        if (tabIos) {
          tabIos.classList.toggle('bg-[#2D6A4F]', isIos);
          tabIos.classList.toggle('text-white', isIos);
          tabIos.classList.toggle('text-[#48504B]', !isIos);
        }
        if (tabAnd) {
          tabAnd.classList.toggle('bg-[#2D6A4F]', !isIos);
          tabAnd.classList.toggle('text-white', !isIos);
          tabAnd.classList.toggle('text-[#48504B]', isIos);
        }
      };

      // Default tab hint by user agent (Android -> Galaxy, otherwise iPhone)
      const ua = (typeof navigator !== 'undefined' && navigator.userAgent) ? navigator.userAgent : '';
      setOsTab(/Android/i.test(ua) ? 'android' : 'ios');

      if (tabIos) tabIos.addEventListener('click', () => setOsTab('ios'));
      if (tabAnd) tabAnd.addEventListener('click', () => setOsTab('android'));

      // Skip gate automatically when already opened as a standalone Home Screen app
      const isStandalone = (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)
        || (typeof navigator !== 'undefined' && navigator.standalone === true);
      if (isStandalone) {
        gate.classList.add('hidden');
        form.classList.remove('hidden');
      }

      if (chk && nextBtn) {
        const syncNext = () => {
          nextBtn.disabled = !chk.checked;
          nextBtn.classList.toggle('opacity-40', !chk.checked);
        };
        chk.addEventListener('change', syncNext);
        syncNext();
        nextBtn.addEventListener('click', () => {
          if (!chk.checked) return;
          gate.classList.add('hidden');
          form.classList.remove('hidden');
        });
      }

      if (backBtn) {
        backBtn.addEventListener('click', () => {
          form.classList.add('hidden');
          gate.classList.remove('hidden');
        });
      }
    })();

    document.getElementById('ob-start-btn').addEventListener('click', () => {
      const obError = document.getElementById('ob-error');
      const selfName = document.getElementById('ob-self-name').value.trim();
      const selfDate = document.getElementById('ob-self-date').value;
      if (!selfName) {
        obError.textContent = '본인 이름 또는 호칭을 입력해 주세요.';
        obError.classList.remove('hidden');
        document.getElementById('ob-self-name').focus();
        return;
      }
      if (!selfDate) {
        obError.textContent = '양력 생년월일을 선택해 주세요.';
        obError.classList.remove('hidden');
        document.getElementById('ob-self-date-y').focus();
        return;
      }
      obError.classList.add('hidden');

      applyProfileAndStart({
        self: {
          name: selfName,
          hanjaName: document.getElementById('ob-self-hanja').value.trim(),
          gender: document.getElementById('ob-self-gender').value,
          date: selfDate,
          ...getCalMeta('ob-self-date'),
          time: obSelfTime.value || '12:00',
          timeUnknown: obSelfTimeUnknown.checked,
          seoulOffset: document.getElementById('ob-self-seoul').checked
        },
        spouse: {
          enabled: obSpouseEnabled.checked && !!document.getElementById('ob-spouse-date').value,
          name: document.getElementById('ob-spouse-name').value.trim() || '배우자',
          hanjaName: document.getElementById('ob-spouse-hanja').value.trim(),
          gender: document.getElementById('ob-spouse-gender').value,
          date: document.getElementById('ob-spouse-date').value,
          ...getCalMeta('ob-spouse-date'),
          time: obSpouseTime.value || '12:00',
          timeUnknown: obSpouseTimeUnknown.checked,
          seoulOffset: document.getElementById('ob-spouse-seoul').checked && (document.getElementById('ob-spouse-city')?.value !== 'none'),
          birthCity: document.getElementById('ob-spouse-city')?.value || 'seoul',
          birthLon: getBirthCityInfo(document.getElementById('ob-spouse-city')?.value || 'seoul').lon
        },
        child: {
          enabled: obChildEnabled.checked && !!document.getElementById('ob-child-date').value,
          name: document.getElementById('ob-child-name').value.trim() || '자녀',
          hanjaName: (document.getElementById('ob-child-hanja')?.value || '').trim(),
          sub: document.getElementById('ob-child-sub').value.trim(),
          date: document.getElementById('ob-child-date').value,
          time: (obChildTime && obChildTime.value) || '12:00',
          timeUnknown: obChildTimeUnknown ? !!obChildTimeUnknown.checked : true,
          memo: document.getElementById('ob-child-memo').value.trim()
        },
        children: (() => {
          const first = {
            enabled: obChildEnabled.checked && !!document.getElementById('ob-child-date').value,
            name: document.getElementById('ob-child-name').value.trim() || '첫째',
            hanjaName: (document.getElementById('ob-child-hanja')?.value || '').trim(),
            sub: document.getElementById('ob-child-sub').value.trim(),
            date: document.getElementById('ob-child-date').value,
            time: (obChildTime && obChildTime.value) || '12:00',
            timeUnknown: obChildTimeUnknown ? !!obChildTimeUnknown.checked : true,
            memo: document.getElementById('ob-child-memo').value.trim()
          };
          const arr = first.enabled ? [first] : [];
          return arr.concat(obChildEnabled.checked ? collectExtraChildren('ob') : []);
        })()
      }, false);
    });

    document.getElementById('pf-save-btn').addEventListener('click', () => {
      const selfName = document.getElementById('pf-self-name').value.trim();
      const selfDate = document.getElementById('pf-self-date').value;
      if (!selfName) {
        showToast('본인 이름 또는 호칭을 입력해 주세요.');
        document.getElementById('pf-self-name').focus();
        return;
      }
      if (!selfDate) {
        showToast('양력 생년월일을 선택해 주세요.');
        document.getElementById('pf-self-date-y').focus();
        return;
      }

      {
        const dstEl = document.getElementById('calc-dst-auto');
        if (dstEl) state.dstAuto = !!dstEl.checked;
        const yjEl = document.getElementById('calc-yajasi-mode');
        if (yjEl) state.yajasiMode = (yjEl.value === 'yaja') ? 'yaja' : 'joja';
        syncCalcOpts();
      }
      applyProfileAndStart({
        self: {
          name: selfName,
          hanjaName: document.getElementById('pf-self-hanja').value.trim(),
          gender: document.getElementById('pf-self-gender').value,
          date: selfDate,
          ...getCalMeta('pf-self-date'),
          time: pfSelfTime.value || '12:00',
          timeUnknown: pfSelfTimeUnknown.checked,
          seoulOffset: document.getElementById('pf-self-seoul').checked && (document.getElementById('pf-self-city')?.value !== 'none'),
          birthCity: document.getElementById('pf-self-city')?.value || 'seoul',
          birthLon: getBirthCityInfo(document.getElementById('pf-self-city')?.value || 'seoul').lon
        },
        spouse: {
          enabled: pfSpouseEnabled.checked && !!document.getElementById('pf-spouse-date').value,
          name: document.getElementById('pf-spouse-name').value.trim() || '배우자',
          hanjaName: document.getElementById('pf-spouse-hanja').value.trim(),
          gender: document.getElementById('pf-spouse-gender').value,
          date: document.getElementById('pf-spouse-date').value,
          ...getCalMeta('pf-spouse-date'),
          time: pfSpouseTime.value || '12:00',
          timeUnknown: pfSpouseTimeUnknown.checked,
          seoulOffset: document.getElementById('pf-spouse-seoul').checked && (document.getElementById('pf-spouse-city')?.value !== 'none'),
          birthCity: document.getElementById('pf-spouse-city')?.value || 'seoul',
          birthLon: getBirthCityInfo(document.getElementById('pf-spouse-city')?.value || 'seoul').lon
        },
        child: {
          enabled: pfChildEnabled.checked && !!document.getElementById('pf-child-date').value,
          name: document.getElementById('pf-child-name').value.trim() || '자녀',
          hanjaName: (document.getElementById('pf-child-hanja')?.value || '').trim(),
          sub: document.getElementById('pf-child-sub').value.trim(),
          date: document.getElementById('pf-child-date').value,
          time: (pfChildTime && pfChildTime.value) || '12:00',
          timeUnknown: pfChildTimeUnknown ? !!pfChildTimeUnknown.checked : true,
          memo: document.getElementById('pf-child-memo').value.trim()
        },
        children: (() => {
          const first = {
            enabled: pfChildEnabled.checked && !!document.getElementById('pf-child-date').value,
            name: document.getElementById('pf-child-name').value.trim() || '첫째',
            hanjaName: (document.getElementById('pf-child-hanja')?.value || '').trim(),
            sub: document.getElementById('pf-child-sub').value.trim(),
            date: document.getElementById('pf-child-date').value,
            time: (pfChildTime && pfChildTime.value) || '12:00',
            timeUnknown: pfChildTimeUnknown ? !!pfChildTimeUnknown.checked : true,
            memo: document.getElementById('pf-child-memo').value.trim()
          };
          const arr = first.enabled ? [first] : [];
          return arr.concat(pfChildEnabled.checked ? collectExtraChildren('pf') : []);
        })()
      }, true);
    });

    const forceRefreshBtn = document.getElementById('btn-force-refresh');
    if (forceRefreshBtn) {
      forceRefreshBtn.addEventListener('click', async () => {
        try {
          if ('caches' in window) {
            const keys = await caches.keys();
            await Promise.all(keys.map(k => caches.delete(k)));
          }
          if ('serviceWorker' in navigator) {
            const regs = await navigator.serviceWorker.getRegistrations();
            await Promise.all(regs.map(r => r.update()));
          }
          showToast('캐시를 비웠어요. 최신 버전을 불러옵니다.');
          setTimeout(() => location.reload(), 400);
        } catch (e) {
          location.reload();
        }
      });
    }
    document.getElementById('reopen-onboarding-btn').addEventListener('click', () => {
      state.onboarded = false;
      saveState();
      closeProfileModal();
      renderAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    syncOnboardingVisibility();
    // v36: Offline 1-Input Syllable-by-Syllable Hanja Picker (한자 · 뜻 · 획수 · 오행)
    const hpState = {};
    const hpCustomOpen = {};
    const HP_EL_KO = { wood: '목', fire: '화', earth: '토', metal: '금', water: '수' };
    const HP_PREFIXES = ['ob-self', 'ob-spouse', 'ob-child', 'pf-self', 'pf-spouse', 'pf-child', 'ap'];
    function isHpPrefix(p) { return HP_PREFIXES.includes(p) || /^(ob|pf)-xc-\d+$/.test(p); }

    // 중복 메타("1단계 · 음양·오행 · 9강 · 시즌 2 · 1단계 9번째") 정리용 헬퍼
    function formatLessonTag(tag, mode = 'short') {
      const raw = String(tag || '').trim();
      const parts = raw.split(/\s*·\s*/).filter(Boolean);
      if (mode === 'season') {
        if (parts.length >= 2 && /^시즌\s*\d+/.test(parts[1])) {
          return `${parts[0]} · ${parts[1]}`;
        }
        return parts[0] || raw;
      }
      return parts[0] || raw;
    }
    function formatLessonLevelLabel(levelLabel) {
      return String(levelLabel || '').replace(/\s*·\s*/, ' ').trim();
    }

    function escapeAttr(s) {
      return String(s || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    }

    function getHanjaMeta(hj) {
      const info = (typeof HANJA_STROKE_EL !== 'undefined') ? HANJA_STROKE_EL[hj] : null;
      if (!info) return { stroke: '', el: '' };
      return { stroke: info[0] ? `${info[0]}획` : '', el: HP_EL_KO[info[1]] || '' };
    }

    function updateHanjaPreview(prefix) {
      const preview = document.getElementById('hp-preview-' + prefix);
      const nameInput = document.getElementById(prefix + '-name');
      const hanjaInput = document.getElementById(prefix + '-hanja');
      const panel = document.getElementById('hp-' + prefix);
      if (!preview || !nameInput || !hanjaInput) return;

      const rawName = (nameInput.value || '').replace(/\s+/g, '');
      const hasHangul = /[가-힣]/.test(rawName);
      if (!rawName || !hasHangul) {
        preview.classList.add('hidden');
        if (panel) panel.classList.add('hidden');
        return;
      }

      preview.classList.remove('hidden');
      const hjVal = (hanjaInput.value || '').trim();
      const hjChars = Array.from(hjVal);
      const strokes = hjChars.map(c => getHanjaMeta(c).stroke).filter(Boolean);
      const isOpen = panel && !panel.classList.contains('hidden');

      const summaryHtml = hjVal
        ? `<div class="min-w-0 truncate"><span class="text-[11px] text-[#666E68]">선택 한자:</span> <strong class="hanja text-sm text-[#1F2421]">${escapeAttr(hjVal)}</strong>${strokes.length === hjChars.length && strokes.length ? ` <span class="text-[10px] text-[#2D6A4F] font-semibold">(${strokes.join('·')})</span>` : ''}</div>`
        : `<div class="min-w-0 truncate text-[11px] text-[#666E68]">한자 선택 <span class="text-[#8A948D]">(선택사항 · 비워 두면 한글만 저장)</span></div>`;

      preview.innerHTML = `
        ${summaryHtml}
        <button type="button" data-hp-open="${prefix}" class="px-2.5 py-1 rounded-lg bg-[#EAF4EE] text-[#2D6A4F] border border-[#CBE0D4] text-[11px] font-bold hover:opacity-90 cursor-pointer shrink-0">${isOpen ? '접기' : (hjVal ? '한자 변경' : '한자 선택')}</button>`;
    }

    function renderHanjaPicker(prefix) {
      const panel = document.getElementById('hp-' + prefix);
      const nameInput = document.getElementById(prefix + '-name');
      const hanjaInput = document.getElementById(prefix + '-hanja');
      if (!panel || !nameInput || !hanjaInput) return;

      const rawName = (nameInput.value || '').replace(/\s+/g, '');
      if (!rawName) {
        panel.innerHTML = `
          <div class="flex items-center justify-between gap-2">
            <span class="text-[11px] text-[#A63621] font-semibold">먼저 위 ‘이름 / 호칭’에 한글 이름을 입력해 주세요.</span>
            <button type="button" data-hp-close="${prefix}" class="text-[11px] text-[#666E68] font-bold px-2 py-0.5 rounded hover:bg-[#F0ECE4] cursor-pointer">닫기</button>
          </div>`;
        updateHanjaPreview(prefix);
        return;
      }

      const chars = Array.from(rawName).filter(ch => /[가-힣]/.test(ch));
      if (!chars.length) {
        panel.classList.add('hidden');
        updateHanjaPreview(prefix);
        return;
      }

      const curHanjaChars = Array.from((hanjaInput.value || '').trim());
      if (!hpState[prefix] || hpState[prefix].name !== chars.join('')) {
        hpState[prefix] = {
          name: chars.join(''),
          slots: chars.map((ch, i) => curHanjaChars[i] || '')
        };
      }
      const slots = hpState[prefix].slots;

      const rowsHtml = chars.map((ch, idx) => {
        const cands = (typeof HANJA_BY_HANGUL !== 'undefined' ? HANJA_BY_HANGUL[ch] : null) || [];
        const sel = slots[idx] || '';
        const customKey = `${prefix}|${idx}`;
        const showCustom = !cands.length || !!hpCustomOpen[customKey];

        const chips = cands.length
          ? cands.map(([hj, meaning]) => {
              const active = sel === hj;
              const meta = getHanjaMeta(hj);
              const metaText = [meta.stroke, meta.el].filter(Boolean).join(' ');
              return `<button type="button" data-hp-pick="${prefix}|${idx}|${escapeAttr(hj)}" class="px-2 py-1.5 rounded-lg border text-[11px] transition cursor-pointer inline-flex items-baseline gap-1 ${active ? 'bg-[#2D6A4F] text-white border-[#2D6A4F] font-bold' : 'bg-[#FAF8F3] text-[#1F2421] border-[#E8E2D8] hover:border-[#2D6A4F]'}"><span class="hanja text-sm leading-none">${hj}</span>${meaning ? `<span class="text-[10px] ${active ? 'text-[#E3F1EA]' : 'text-[#48504B]'}">${meaning}</span>` : ''}${metaText ? `<span class="text-[10px] ${active ? 'text-[#CBE8D8]' : 'text-[#7A827D]'}">${metaText}</span>` : ''}</button>`;
            }).join('')
          : `<span class="text-[10px] text-[#666E68]">목록에 없는 글자예요. 아래 칸에 직접 입력할 수 있어요.</span>`;

        return `
          <div class="space-y-1.5 pb-2 border-b border-[#F0ECE4] last:border-b-0 last:pb-0">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-1.5">
                <span class="inline-flex items-center justify-center w-6 h-6 rounded-md bg-[#F0ECE4] text-[#1F2421] font-bold text-xs">${escapeAttr(ch)}</span>
                <span class="hanja text-sm font-bold text-[#2D6A4F]">${sel ? escapeAttr(sel) : '미선택'}</span>
                ${sel ? `<span class="text-[10px] text-[#666E68]">${[getHanjaMeta(sel).stroke, getHanjaMeta(sel).el].filter(Boolean).join(' · ')}</span>` : ''}
              </div>
              ${cands.length ? `<button type="button" data-hp-toggle-custom="${customKey}" class="text-[10px] font-semibold text-[#666E68] px-2 py-0.5 rounded hover:bg-[#F0ECE4] cursor-pointer">${showCustom ? '직접 입력 접기' : '직접 입력'}</button>` : ''}
            </div>
            <div class="flex flex-wrap gap-1.5">${chips}</div>
            ${showCustom ? `<div class="pt-1 flex items-center gap-2"><input type="text" maxlength="2" value="${escapeAttr(sel)}" data-hp-custom="${customKey}" placeholder="한자 직접 입력" class="w-28 px-2.5 py-1.5 rounded-lg bg-[#FAF8F3] border border-[#E8E2D8] text-center hanja outline-none focus:border-[#2D6A4F]" /><span class="text-[10px] text-[#7A827D]">목록에 없는 한자 입력용</span></div>` : ''}
          </div>`;
      }).join('');

      panel.innerHTML = `
        <div class="flex items-center justify-between gap-2 pb-1">
          <span class="text-[11px] font-bold text-[#2D6A4F]">글자별 한자 선택 · ${escapeAttr(chars.join(''))}</span>
          <div class="flex items-center gap-1.5">
            <button type="button" data-hp-clear="${prefix}" class="text-[11px] text-[#666E68] px-2 py-0.5 rounded hover:bg-[#F0ECE4] cursor-pointer">초기화</button>
            <button type="button" data-hp-close="${prefix}" class="text-[11px] text-[#1F2421] font-bold px-2 py-0.5 rounded bg-[#F0ECE4] hover:opacity-80 cursor-pointer">접기</button>
          </div>
        </div>
        <div class="space-y-2">${rowsHtml}</div>
        <p class="text-[10px] text-[#666E68]">원하는 한자를 누르면 바로 적용돼요. 같은 글자를 다시 누르면 선택이 해제됩니다.</p>`;
      updateHanjaPreview(prefix);
    }

    function syncHanjaFromSlots(prefix) {
      const hanjaInput = document.getElementById(prefix + '-hanja');
      if (!hanjaInput || !hpState[prefix]) return;
      hanjaInput.value = hpState[prefix].slots.join('');
      updateHanjaPreview(prefix);
    }

    document.addEventListener('click', (e) => {
      const openBtn = e.target.closest('[data-hp-open]');
      if (openBtn) {
        const prefix = openBtn.getAttribute('data-hp-open');
        const panel = document.getElementById('hp-' + prefix);
        if (!panel) return;
        const willOpen = panel.classList.contains('hidden');
        panel.classList.toggle('hidden', !willOpen);
        if (willOpen) renderHanjaPicker(prefix);
        else updateHanjaPreview(prefix);
        return;
      }
      const closeBtn = e.target.closest('[data-hp-close]');
      if (closeBtn) {
        const prefix = closeBtn.getAttribute('data-hp-close');
        const panel = document.getElementById('hp-' + prefix);
        if (panel) panel.classList.add('hidden');
        updateHanjaPreview(prefix);
        return;
      }
      const clearBtn = e.target.closest('[data-hp-clear]');
      if (clearBtn) {
        const prefix = clearBtn.getAttribute('data-hp-clear');
        const hanjaInput = document.getElementById(prefix + '-hanja');
        if (hanjaInput) hanjaInput.value = '';
        delete hpState[prefix];
        renderHanjaPicker(prefix);
        return;
      }
      const toggleCustom = e.target.closest('[data-hp-toggle-custom]');
      if (toggleCustom) {
        const key = toggleCustom.getAttribute('data-hp-toggle-custom');
        hpCustomOpen[key] = !hpCustomOpen[key];
        const prefix = key.split('|')[0];
        renderHanjaPicker(prefix);
        return;
      }
      const pickBtn = e.target.closest('[data-hp-pick]');
      if (pickBtn) {
        const [prefix, idxStr, hj] = pickBtn.getAttribute('data-hp-pick').split('|');
        const idx = Number(idxStr);
        if (hpState[prefix] && Number.isInteger(idx)) {
          hpState[prefix].slots[idx] = (hpState[prefix].slots[idx] === hj) ? '' : hj;
          syncHanjaFromSlots(prefix);
          renderHanjaPicker(prefix);
        }
      }
    });

    document.addEventListener('input', (e) => {
      const custom = e.target.closest('[data-hp-custom]');
      if (custom) {
        const [prefix, idxStr] = custom.getAttribute('data-hp-custom').split('|');
        const idx = Number(idxStr);
        if (hpState[prefix] && Number.isInteger(idx)) {
          hpState[prefix].slots[idx] = custom.value.trim();
          syncHanjaFromSlots(prefix);
        }
        return;
      }
      const targetId = e.target && e.target.id;
      if (targetId && targetId.endsWith('-name')) {
        const prefix = targetId.slice(0, -5);
        if (isHpPrefix(prefix)) {
          const panel = document.getElementById('hp-' + prefix);
          const rawName = (e.target.value || '').replace(/\s+/g, '');
          const hanjaInput = document.getElementById(prefix + '-hanja');
          if (!rawName && hanjaInput) {
            hanjaInput.value = '';
            delete hpState[prefix];
          }
          if (/[가-힣]/.test(rawName)) {
            if (panel) panel.classList.remove('hidden');
            renderHanjaPicker(prefix);
          } else {
            if (panel) panel.classList.add('hidden');
            updateHanjaPreview(prefix);
          }
        }
      }
    });

    // v36: Prevent iOS Safari pinch-zoom gestures
    document.addEventListener('gesturestart', (e) => { e.preventDefault(); }, { passive: false });


    // v37: Multi-child helpers & Top Progress Pill → Curriculum Jump
    let reportMultiChildIdx = 'all'; // 'all' | '0' | '1' | ...
    let obExtraChildren = [];
    let pfExtraChildren = [];

    function escapeChildAttr(s) {
      return String(s || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    }

    function renderExtraChildrenEditor(mode) {
      const container = document.getElementById(mode + '-extra-children-list');
      if (!container) return;
      const list = mode === 'ob' ? obExtraChildren : pfExtraChildren;
      if (!list.length) {
        container.innerHTML = '';
        return;
      }
      const bg = mode === 'ob' ? 'bg-white' : 'bg-[#FAF8F3]';
      container.innerHTML = list.map((ch, idx) => {
        const pfx = `${mode}-xc-${idx}`;
        const label = idx === 0 ? '둘째' : idx === 1 ? '셋째' : `${idx + 2}째`;
        return `
          <div class="rounded-xl border border-[#D8E5DD] bg-white p-3 space-y-2.5" data-xc-card="${mode}|${idx}">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-bold text-[#2D6A4F]">${label} 자녀</span>
              <button type="button" data-xc-remove="${mode}|${idx}" class="text-[11px] font-semibold text-[#A63621] px-2 py-0.5 rounded hover:bg-[#FDF2F0] cursor-pointer">삭제</button>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label class="block min-w-0 text-xs font-semibold text-[#48504B]">
                이름 / 태명
                <input type="text" id="${pfx}-name" data-xc-field="${mode}|${idx}|name" value="${escapeChildAttr(ch.name)}" placeholder="예: 한글 이름 한 번만 입력" class="mt-1 w-full px-3 py-2 rounded-xl ${bg} border border-[#E8E2D8] outline-none focus:border-[#2D6A4F]" />
              </label>
              <label class="block min-w-0 text-xs font-semibold text-[#48504B]">
                영어 이름 · 별칭 (선택)
                <input type="text" id="${pfx}-sub" data-xc-field="${mode}|${idx}|sub" value="${escapeChildAttr(ch.sub)}" placeholder="예: 영어 이름 또는 별칭" class="mt-1 w-full px-3 py-2 rounded-xl ${bg} border border-[#E8E2D8] outline-none focus:border-[#2D6A4F]" />
              </label>
            </div>
            <div class="block min-w-0 text-xs font-semibold text-[#48504B]">
              <input type="hidden" id="${pfx}-hanja" data-xc-field="${mode}|${idx}|hanjaName" value="${escapeChildAttr(ch.hanjaName)}" />
              <div id="hp-preview-${pfx}" class="hidden flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#F3F8F5] border border-[#D8E5DD]"></div>
              <div id="hp-${pfx}" class="hidden mt-2 p-3 rounded-xl bg-white border border-[#D8E5DD] space-y-2.5"></div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label class="block min-w-0 text-xs font-semibold text-[#48504B]">
                예정일 / 생년월일 (양력)
                <input type="date" id="${pfx}-date" data-xc-field="${mode}|${idx}|date" value="${escapeChildAttr(ch.date)}" class="mt-1 w-full px-3 py-2 rounded-xl ${bg} border border-[#E8E2D8] outline-none focus:border-[#2D6A4F]" />
              </label>
              <label class="block min-w-0 text-xs font-semibold text-[#48504B]">
                메모 (선택)
                <input type="text" id="${pfx}-memo" data-xc-field="${mode}|${idx}|memo" value="${escapeChildAttr(ch.memo)}" placeholder="예: 출산 예정 / ${label}" class="mt-1 w-full px-3 py-2 rounded-xl ${bg} border border-[#E8E2D8] outline-none focus:border-[#2D6A4F]" />
              </label>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-end">
              <label class="block min-w-0 text-xs font-semibold text-[#48504B]">
                출생 시각 (선택)
                <input type="time" id="${pfx}-time" data-xc-field="${mode}|${idx}|time" value="${escapeChildAttr(ch.time || '12:00')}" class="mt-1 w-full px-3 py-2 rounded-xl ${bg} border border-[#E8E2D8] outline-none focus:border-[#2D6A4F]" />
              </label>
              <label class="inline-flex items-center gap-1.5 pb-2 text-xs text-[#48504B] cursor-pointer">
                <input type="checkbox" id="${pfx}-time-unknown" data-xc-field="${mode}|${idx}|timeUnknown" ${ch.timeUnknown !== false ? 'checked' : ''} class="w-4 h-4 accent-[#2D6A4F]" />
                <span>출생 시각 모름 / 예정일</span>
              </label>
            </div>
            <div class="grid grid-cols-2 gap-2.5">
              <label class="block min-w-0 text-xs font-semibold text-[#48504B]">
                달력
                <select id="${pfx}-cal" data-xc-field="${mode}|${idx}|cal" class="mt-1 w-full px-2.5 py-2 rounded-xl ${bg} border border-[#E8E2D8] outline-none focus:border-[#2D6A4F]">
                  <option value="solar" ${(ch.cal || 'solar') === 'solar' ? 'selected' : ''}>양력</option>
                  <option value="lunar" ${ch.cal === 'lunar' ? 'selected' : ''}>음력</option>
                </select>
              </label>
              <label class="block min-w-0 text-xs font-semibold text-[#48504B]">
                출생 도시
                <select id="${pfx}-city" data-xc-field="${mode}|${idx}|birthCity" class="mt-1 w-full px-2.5 py-2 rounded-xl ${bg} border border-[#E8E2D8] outline-none focus:border-[#2D6A4F]">
                  <option value="seoul" ${(ch.birthCity || 'seoul') === 'seoul' ? 'selected' : ''}>서울 · 경기</option>
                  <option value="busan" ${ch.birthCity === 'busan' ? 'selected' : ''}>부산 · 경남</option>
                  <option value="daegu" ${ch.birthCity === 'daegu' ? 'selected' : ''}>대구 · 경북</option>
                  <option value="daejeon" ${ch.birthCity === 'daejeon' ? 'selected' : ''}>대전 · 충청</option>
                  <option value="gwangju" ${ch.birthCity === 'gwangju' ? 'selected' : ''}>광주 · 전라</option>
                  <option value="incheon" ${ch.birthCity === 'incheon' ? 'selected' : ''}>인천</option>
                  <option value="jeju" ${ch.birthCity === 'jeju' ? 'selected' : ''}>제주</option>
                  <option value="none" ${ch.birthCity === 'none' ? 'selected' : ''}>보정 안 함</option>
                </select>
              </label>
            </div>
          </div>`;
      }).join('');
      list.forEach((_, idx) => {
        if (typeof updateHanjaPreview === 'function') updateHanjaPreview(`${mode}-xc-${idx}`);
      });
    }

    function collectExtraChildren(mode) {
      const list = mode === 'ob' ? obExtraChildren : pfExtraChildren;
      return list.map((ch, idx) => {
        const pfx = `${mode}-xc-${idx}`;
        const name = (document.getElementById(pfx + '-name')?.value || ch.name || '').trim();
        const sub = (document.getElementById(pfx + '-sub')?.value || ch.sub || '').trim();
        const hanjaName = (document.getElementById(pfx + '-hanja')?.value || ch.hanjaName || '').trim();
        const date = (document.getElementById(pfx + '-date')?.value || ch.date || '').trim();
        const memo = (document.getElementById(pfx + '-memo')?.value || ch.memo || '').trim();
        const time = (document.getElementById(pfx + '-time')?.value || ch.time || '12:00').trim();
        const timeUnknownEl = document.getElementById(pfx + '-time-unknown');
        const timeUnknown = timeUnknownEl ? !!timeUnknownEl.checked : (ch.timeUnknown !== false);
        const cal = (document.getElementById(pfx + '-cal')?.value || ch.cal || 'solar').trim();
        const birthCity = (document.getElementById(pfx + '-city')?.value || ch.birthCity || 'seoul').trim();
        const cityInfo = getBirthCityInfo(birthCity);
        return { enabled: !!date, name: name || `${idx + 2}째`, hanjaName, sub, date, cal, time, timeUnknown, birthCity: cityInfo.key, birthLon: cityInfo.lon, seoulOffset: cityInfo.key !== 'none', memo };
      }).filter(c => c.enabled);
    }

    function normalizeChildrenFromProfile(pf) {
      if (!pf) return [];
      if (Array.isArray(pf.children) && pf.children.length) {
        return pf.children.filter(c => c && c.enabled && c.date);
      }
      if (pf.child && pf.child.enabled && pf.child.date) {
        return [pf.child];
      }
      return [];
    }

    document.addEventListener('click', (e) => {
      if (e.target.closest('#streak-jump-btn')) {
        state.activeTab = 'curriculum';
        if (typeof renderAll === 'function') renderAll();
        setTimeout(() => {
          const nextUnfinished = LESSONS.find(l => !state.completed[l.id]) || LESSONS[0];
          const target = nextUnfinished ? document.querySelector(`[data-lesson-id="${nextUnfinished.id}"]`) : null;
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
          else window.scrollTo({ top: 0, behavior: 'smooth' });
        }, 80);
        return;
      }
      if (e.target.closest('#ob-add-child-btn')) {
        obExtraChildren.push({ name: '', hanjaName: '', sub: '', date: '', time: '12:00', timeUnknown: true, memo: '' });
        renderExtraChildrenEditor('ob');
        return;
      }
      if (e.target.closest('#pf-add-child-btn')) {
        pfExtraChildren.push({ name: '', hanjaName: '', sub: '', date: '', time: '12:00', timeUnknown: true, memo: '' });
        renderExtraChildrenEditor('pf');
        return;
      }
      const rmBtn = e.target.closest('[data-xc-remove]');
      if (rmBtn) {
        const [mode, idxStr] = rmBtn.getAttribute('data-xc-remove').split('|');
        const idx = Number(idxStr);
        if (mode === 'ob') obExtraChildren.splice(idx, 1);
        else pfExtraChildren.splice(idx, 1);
        renderExtraChildrenEditor(mode);
        return;
      }
      const mcChip = e.target.closest('[data-rchild-idx]');
      if (mcChip) {
        reportMultiChildIdx = mcChip.getAttribute('data-rchild-idx') || 'all';
        renderReport();
        return;
      }
    });

    document.addEventListener('input', (e) => {
      const f = e.target && e.target.getAttribute && e.target.getAttribute('data-xc-field');
      if (!f) return;
      const [mode, idxStr, field] = f.split('|');
      const idx = Number(idxStr);
      const list = mode === 'ob' ? obExtraChildren : pfExtraChildren;
      if (list[idx]) list[idx][field] = e.target.type === 'checkbox' ? !!e.target.checked : e.target.value;
    });
    document.addEventListener('change', (e) => {
      const f = e.target && e.target.getAttribute && e.target.getAttribute('data-xc-field');
      if (!f) return;
      const [mode, idxStr, field] = f.split('|');
      const idx = Number(idxStr);
      const list = mode === 'ob' ? obExtraChildren : pfExtraChildren;
      if (list[idx]) list[idx][field] = e.target.type === 'checkbox' ? !!e.target.checked : e.target.value;
    });

    function buildBackupPayload() {
      return {
        version: 2,
        exportedAt: new Date().toISOString(),
        selectedLessonId: state.selectedLessonId || null,
        dstAuto: state.dstAuto !== false,
        yajasiMode: state.yajasiMode === 'yaja' ? 'yaja' : 'joja',
        completed: state.completed && typeof state.completed === 'object' ? state.completed : {},
        quizAnswers: state.quizAnswers && typeof state.quizAnswers === 'object' ? state.quizAnswers : {},
        profile: state.profile || DEFAULT_PROFILE,
        onboarded: !!state.onboarded,
        startDate: state.startDate || '',
        studyDays: Array.isArray(state.studyDays) ? state.studyDays : []
      };
    }

    function applyBackupPayload(data) {
      if (!data || typeof data !== 'object') throw new Error('올바르지 않은 백업 파일입니다.');
      if (!data.profile || !data.profile.self || !data.profile.self.date) {
        throw new Error('명식 정보가 없는 파일입니다.');
      }
      state.completed = (data.completed && typeof data.completed === 'object' && !Array.isArray(data.completed)) ? data.completed : {};
      state.quizAnswers = data.quizAnswers && typeof data.quizAnswers === 'object' ? data.quizAnswers : {};
      const restoredChildren = Array.isArray(data.profile.children) && data.profile.children.length
        ? data.profile.children.map(c => ({ ...DEFAULT_PROFILE.child, ...c }))
        : (data.profile.child && data.profile.child.enabled && data.profile.child.date ? [{ ...DEFAULT_PROFILE.child, ...data.profile.child }] : []);
      state.profile = {
        self: { ...DEFAULT_PROFILE.self, ...data.profile.self },
        spouse: { ...DEFAULT_PROFILE.spouse, ...(data.profile.spouse || {}) },
        child: restoredChildren[0] ? { ...restoredChildren[0] } : { ...DEFAULT_PROFILE.child, ...(data.profile.child || {}) },
        children: restoredChildren
      };
      if (Array.isArray(data.savedProfiles) && data.savedProfiles.length) {
        state.savedProfiles = data.savedProfiles;
      }
      state.onboarded = data.onboarded !== false;
      if (typeof data.startDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.startDate)) {
        state.startDate = data.startDate;
      } else if (!state.startDate) {
        state.startDate = getTodayKST();
      }
      if (Array.isArray(data.studyDays)) state.studyDays = data.studyDays;
      applyStartDateSchedule();
      saveState();
      closeProfileModal();
      renderAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast(`기록 복원 완료! (완료 ${Object.keys(state.completed).filter(k => state.completed[k]).length}강)`);
    }

    const applyStartDateBtn = document.getElementById('btn-apply-start-date');
    if (applyStartDateBtn) {
      applyStartDateBtn.addEventListener('click', () => {
        const input = document.getElementById('start-date-input');
        const val = input ? input.value.trim() : '';
        if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) {
          showToast('올바른 날짜를 선택해 주세요.');
          return;
        }
        state.startDate = val;
        applyStartDateSchedule();
        saveState();
        renderAll();
        showToast(`학습 시작일을 ${val} 기준으로 다시 맞췄어요!`);
      });
    }

    const exportDataBtn = document.getElementById('export-data-btn');
    const importDataBtn = document.getElementById('import-data-btn');
    const importDataFile = document.getElementById('import-data-file');

    if (exportDataBtn) {
      exportDataBtn.addEventListener('click', () => {
        try {
          const payload = buildBackupPayload();
          const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          const d = (typeof getTodayKST === 'function' ? String(getTodayKST()) : new Date().toISOString().slice(0, 10));
          a.href = url;
          a.download = `saju_backup_${d}.json`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          showToast('백업 파일(JSON)을 저장했어요!');
        } catch (e) {
          showToast('백업 파일 저장 중 오류가 발생했어요.');
        }
      });
    }

    if (importDataBtn && importDataFile) {
      importDataBtn.addEventListener('click', () => {
        importDataFile.value = '';
        importDataFile.click();
      });
      importDataFile.addEventListener('change', () => {
        const file = importDataFile.files && importDataFile.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(String(reader.result || ''));
            applyBackupPayload(parsed);
          } catch (err) {
            showToast(err && err.message ? err.message : '파일을 읽을 수 없어요. JSON 백업 파일을 확인해 주세요.');
          }
        };
        reader.onerror = () => showToast('파일을 읽는 중 오류가 발생했어요.');
        reader.readAsText(file, 'utf-8');
      });
    }

    initYmdInputs();
    // v25 stabilization: initial renderAll() runs once after final 4-tab override below.
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }


// =========================================================================
// v19 PRODUCT UPGRADE: Multi-Profile Vault + 4-Tab IA + Report->Lesson Links + Header Glossary Modal
// =========================================================================

// Ensure state supports savedProfiles array & activeProfileId (migrated seamlessly from v18 profile)
function ensureV19VaultState() {
  if (!Array.isArray(state.savedProfiles)) {
    state.savedProfiles = [];
  }
  const srcProf = state.profile || DEFAULT_PROFILE;
  if (state.savedProfiles.length === 0 && srcProf && srcProf.self && srcProf.self.date) {
    state.savedProfiles.push({
      id: 'self',
      role: '나',
      name: srcProf.self.name || '나',
      hanjaName: srcProf.self.hanjaName || '',
      gender: srcProf.self.gender || 'male',
      cal: srcProf.self.cal || 'solar',
      date: srcProf.self.date,
      time: srcProf.self.time || '',
      timeUnknown: !!srcProf.self.timeUnknown,
      isPrimary: true
    });
    if (srcProf.spouse && srcProf.spouse.enabled && srcProf.spouse.date) {
      state.savedProfiles.push({
        id: 'spouse',
        role: '가족·배우자',
        name: srcProf.spouse.name || '상대방',
        hanjaName: srcProf.spouse.hanjaName || '',
        gender: srcProf.spouse.gender || 'female',
        cal: srcProf.spouse.cal || 'solar',
        date: srcProf.spouse.date,
        time: srcProf.spouse.time || '',
        timeUnknown: !!srcProf.spouse.timeUnknown,
        isPrimary: false
      });
    }
    if (srcProf.child && srcProf.child.enabled && srcProf.child.date) {
      state.savedProfiles.push({
        id: 'child',
        role: '가족·자녀',
        name: srcProf.child.name || '아이',
        hanjaName: srcProf.child.hanjaName || '',
        gender: srcProf.child.gender || 'female',
        cal: srcProf.child.cal || 'solar',
        date: srcProf.child.date,
        time: srcProf.child.time || '',
        timeUnknown: !!srcProf.child.timeUnknown,
        isPrimary: false
      });
    }
  }
  if (!state.activeProfileId || !state.savedProfiles.some(p => p.id === state.activeProfileId)) {
    state.activeProfileId = state.savedProfiles[0]?.id || 'self';
  }
  if (!state.vaultCompareA || !state.savedProfiles.some(p => p.id === state.vaultCompareA)) {
    state.vaultCompareA = state.savedProfiles[0]?.id || '';
  }
  if (!state.vaultCompareB || !state.savedProfiles.some(p => p.id === state.vaultCompareB)) {
    state.vaultCompareB = state.savedProfiles[1]?.id || state.savedProfiles[0]?.id || '';
  }
  // Map retired tab names cleanly
  if (state.activeTab === 'charts') state.activeTab = 'report';
  if (state.activeTab === 'glossary') {
    state.activeTab = 'today';
    setTimeout(() => openGlossaryModal(), 50);
  }
  if (!['today', 'report', 'curriculum', 'vault'].includes(state.activeTab)) {
    state.activeTab = 'today';
  }
}

function getProfileChartData(prof) {
  if (!prof || !prof.date) return null;
  const cityKey = prof.birthCity || (prof.seoulOffset === false ? 'none' : 'seoul');
  const chart = calculateSajuFromSolar({
    name: prof.name || '이름 없음',
    hanjaName: prof.hanjaName || '',
    date: prof.date,
    time: prof.timeUnknown ? '' : (prof.time || ''),
    timeUnknown: !!prof.timeUnknown,
    gender: prof.gender || 'male',
    cal: prof.cal || 'solar',
    birthCity: cityKey,
    birthLon: prof.birthLon,
    seoulOffset: prof.seoulOffset !== false && cityKey !== 'none'
  });
  chart._profileId = prof.id;
  chart._role = prof.role || '지인';
  return chart;
}

// Upgrade getActiveFamilyData so switching activeProfileId updates BOTH Today Lesson & Report!
const _origGetActiveFamilyData = getActiveFamilyData;
getActiveFamilyData = function() {
  ensureV19VaultState();
  const activeProf = state.savedProfiles.find(p => p.id === state.activeProfileId) || state.savedProfiles[0];
  if (!activeProf) return _origGetActiveFamilyData();
  const selfChart = getProfileChartData(activeProf);
  const others = state.savedProfiles.filter(p => p.id !== activeProf.id);
  const secondProf = others.find(p => p.id === 'spouse' || String(p.role || '').includes('배우자')) || others.find(p => !String(p.role || '').includes('자녀') && !String(p.id || '').startsWith('child')) || null;
  const thirdProf = others[1] || null;
  const spouseChart = secondProf ? getProfileChartData(secondProf) : null;
  const rawKids = normalizeChildrenFromProfile(state.profile);
  const childCharts = [];
  const seenKey = new Set();
  const pushChildChart = (chObj) => {
    if (!chObj || !chObj.date) return;
    const key = `${(chObj.name || '').trim()}|${chObj.date}`;
    if (seenKey.has(key)) return;
    seenKey.add(key);
    const cc = calculateSajuFromSolar({
      name: chObj.name || '자녀',
      date: chObj.date,
      time: chObj.time || '12:00',
      timeUnknown: !!chObj.timeUnknown,
      seoulOffset: chObj.seoulOffset !== false,
      cal: chObj.cal || 'solar'
    });
    cc.hanjaName = chObj.hanjaName || '';
    cc.sub = chObj.sub || '';
    cc.memo = chObj.memo || '';
    childCharts.push(cc);
  };
  rawKids.forEach(pushChildChart);
  if (childCharts.length === 0 && thirdProf) {
    pushChildChart(thirdProf);
  }
  const childChart = childCharts[0] || null;
  const commonBranches = (selfChart && spouseChart) ? getCommonBranchesFromPair(selfChart, spouseChart) : [];
  const synthProfile = {
    self: activeProf,
    spouse: secondProf ? { ...secondProf, enabled: true } : { enabled: false },
    child: rawKids[0] || (thirdProf ? { ...thirdProf, enabled: true } : { enabled: false }),
    children: rawKids
  };
  return {
    profile: synthProfile,
    selfChart,
    spouseChart,
    childChart,
    childCharts,
    self: selfChart,
    spouse: spouseChart,
    child: childChart,
    commonBranches,
    hasSpouse: !!spouseChart,
    hasChild: !!childChart,
    activeProfile: activeProf,
    allProfiles: state.savedProfiles
  };
};

// Active profile switcher bar (shared across Today & Report — dropdown UX)
function renderActiveProfileSwitcher(contextLabel = '학습 기준 명식') {
  ensureV19VaultState();
  if (!state.savedProfiles.length) return '';
  const options = state.savedProfiles.map(p => {
    const selected = p.id === state.activeProfileId ? 'selected' : '';
    const roleTxt = p.role ? ` · ${p.role}` : '';
    let iljuTxt = '';
    try {
      const ch = getProfileChartData(p);
      if (ch && ch.dayStem && ch.dayBranch) iljuTxt = ` (${ch.dayStem}${ch.dayBranch})`;
    } catch {}
    return `<option value="${escapeAttr(p.id)}" ${selected}>${escapeAttr(p.name)}${escapeAttr(roleTxt)}${escapeAttr(iljuTxt)}</option>`;
  }).join('');
  return `
    <div class="flex items-center gap-2">
      <span class="text-[11px] font-semibold text-[#666E68] shrink-0">${contextLabel}</span>
      <div class="relative flex-1 min-w-0">
        <select data-switch-profile-select="1" aria-label="${escapeAttr(contextLabel)} 선택" class="w-full appearance-none rounded-xl border border-[#D7CFC1] bg-[#FAF8F3] hover:border-[#2D6A4F] focus:border-[#2D6A4F] focus:outline-none pl-3 pr-8 py-1.5 text-xs font-bold text-[#1F2421] cursor-pointer transition truncate">
          ${options}
        </select>
        <span class="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-[#666E68]">▾</span>
      </div>
      <button type="button" data-open-add-profile="1" class="px-2.5 py-1.5 rounded-xl text-xs font-semibold border border-dashed border-[#2D6A4F] text-[#2D6A4F] bg-[#FAF8F3] hover:bg-[#E8F3EE] transition cursor-pointer shrink-0">+ 추가</button>
    </div>
  `;
}

function bindProfileSwitcherEvents(container) {
  if (!container) return;
  container.querySelectorAll('[data-switch-profile-select]').forEach(sel => {
    sel.addEventListener('change', () => {
      const pid = sel.value;
      if (state.savedProfiles.some(p => p.id === pid)) {
        state.activeProfileId = pid;
        reportSelectedPerson = 'self';
        saveState();
        renderAll();
        const found = state.savedProfiles.find(p => p.id === pid);
        showToast(`'${found ? found.name : ''}' 명식으로 전환했어요.`);
      }
    });
  });
  container.querySelectorAll('[data-open-add-profile]').forEach(btn => {
    btn.addEventListener('click', () => openAddProfileModal());
  });
}

// Jump directly from any Report card to its corresponding Lesson!
function jumpToLessonById(lessonId) {
  const idx = LESSONS.findIndex(l => l.id === lessonId);
  if (idx >= 0) {
    state.currentLessonIdx = idx;
    state.selectedLessonId = lessonId;
    state.activeTab = 'today';
    saveState();
    renderAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(`'${LESSONS[idx].title}' 강의로 이동했어요.`);
  }
}

// v34: Universal 10-minute deep study routine module (all 143 lessons)
const V34_BESPOKE_ROUTINE = {
  'lv9-x1': {
    question: '솔직하게 말했을 뿐인데, 왜 분위기가 갑자기 차가워졌을까?',
    qaQ: '상관견관이 있으면 무조건 크게 싸우거나 나쁜 일만 생기나요?',
    qaA: '아닙니다. 상관(표현·개성)과 정관(규칙·기준) 사이에 재성(현실 감각)이나 인성(차분한 경청)이 다리를 놓으면, 갈등 대신 불편한 점을 고치는 개선력으로 풀립니다.',
    caseATitle: '부딪히기 쉬운 흐름',
    caseADesc: '정관만 있는 원국에 세운 상관(丁)이 들어와 말투가 직설적으로 나가기 쉬운 때',
    caseAKey: '중요한 말은 1시간만 묵혔다 보내기',
    caseBTitle: '유연하게 풀리는 흐름',
    caseBDesc: '상관과 정관 사이에 재성·인성이 완충재로 있어 대안과 타이밍을 맞추는 구조',
    caseBKey: '상대 기준을 먼저 인정한 뒤 대안 제안하기',
    practice: '오늘 솔직한 피드백이 떠오르면 3초 멈추고 바꿀 대안 한 줄로 바꿔 보기'
  },
  'lv4-x1': {
    question: '부담이나 압박이 올 때, 내 실력으로 바꾸는 연결 고리는 무엇일까?',
    qaQ: '관인상생과 살인상생은 무조건 좋은 구조인가요?',
    qaA: '방향 자체는 매우 든든하지만, 인성이 지나치게 많으면 생각만 길어져 실행이 늦어질 수 있습니다. 배움과 휴식으로 힘을 채운 뒤 작은 행동으로 옮길 때 가장 빛납니다.',
    caseATitle: '지치기 쉬운 흐름',
    caseADesc: '관성(책임·기준)만 강하고 인성(휴식·배움)이 약해 혼자 다 짊어지려 할 때',
    caseAKey: '완벽 기준을 80% 선으로 낮추고 쉬는 시간 확보',
    caseBTitle: '힘으로 바뀌는 흐름',
    caseBDesc: '책임(관성)을 공부·정리(인성)로 소화해 나(일간)의 중심으로 연결할 때',
    caseBKey: '부담이 큰 일은 기준을 글로 적어 하나씩 처리하기',
    practice: '오늘 해야 할 일 중 가장 무거운 한 가지를 종이에 3줄로 나눠 적어 보기'
  },
  'lv6-x1': {
    question: '내 사주에 많거나 적은 오행보다, 실제로 균형을 잡아 주는 글자는 무엇일까?',
    qaQ: '희신·기신은 평생 고정되어 절대 바뀌지 않나요?',
    qaA: '원국의 큰 방향은 유지되지만, 대운·세운에서 어떤 기운이 과하게 들어오느냐에 따라 그해에 반가운 글자와 덜 반가운 글자의 체감이 달라질 수 있습니다.',
    caseATitle: '단순 개수만 볼 때',
    caseADesc: '오행 개수 중 0개인 글자만 무조건 좋다고 보고 채우려다 흐름이 어긋나는 경우',
    caseAKey: '개수보다 계절(조후)과 강약을 먼저 확인하기',
    caseBTitle: '희신·기신으로 볼 때',
    caseBDesc: '내 원국에서 용신을 돕는 희신을 생활 습관·환경으로 부드럽게 보강하는 경우',
    caseBKey: '부족한 기운은 작은 색상·루틴·휴식으로 가볍게 채우기',
    practice: '내 사주 탭에서 1순위로 채우면 좋은 기운을 확인하고 오늘 습관 하나 정해 보기'
  },
  'lv1-1': {
    question: '사주 8글자 중 어느 칸이 ‘지금의 나’이고 어느 칸이 ‘시간의 흐름’일까?',
    qaQ: '만세력은 왼쪽부터 읽나요, 오른쪽부터 읽나요?',
    qaA: '전통 만세력은 오른쪽(연주·초년)에서 왼쪽(시주·말년)으로 읽습니다. 주인공인 ‘나’는 항상 일주의 윗글자(일간)로 잡습니다.',
    caseATitle: '흔히 헷갈리는 읽기',
    caseADesc: '연주(띠)가 내 성격 전체를 결정한다고 생각하고 일간을 놓치는 경우',
    caseAKey: '띠보다 일간과 태어난 달(월지)을 먼저 보기',
    caseBTitle: '바른 4기둥 읽기',
    caseBDesc: '일간(나) → 월지(계절) → 일지(가까운 관계) → 시주·연주 순으로 넓혀 읽기',
    caseBKey: '네 기둥을 ‘뿌리·계절·나·미래’로 묶어 기억하기',
    practice: '내 사주 4기둥을 오른쪽에서 왼쪽으로 천천히 소리 내어 한 번 읽어 보기'
  },
  'lv1-7': {
    question: '음(陰)과 양(陽)은 좋음과 나쁨이 아니라 어떤 리듬의 차이일까?',
    qaQ: '양은 긍정적이고 음은 부정적인 기운인가요?',
    qaA: '전혀 아닙니다. 양은 낮·발산·시작의 리듬이고, 음은 밤·수렴·깊이의 리듬입니다. 낮만 있거나 밤만 있어서는 하루가 완성되지 않듯 둘 다 똑같이 필요합니다.',
    caseATitle: '한쪽으로 쏠릴 때',
    caseADesc: '양 기운이 강해 쉼 없이 달리기만 하거나, 음 기운이 강해 생각이 길어지기 쉬운 때',
    caseAKey: '반대 리듬(휴식 또는 가벼운 활동)을 15분 섞어 주기',
    caseBTitle: '균형이 맞을 때',
    caseBDesc: '밖으로 펼치는 시간과 안에서 정리하는 시간이 자연스럽게 번갈아 오는 흐름',
    caseBKey: '하루 중 활동과 정리의 비율을 가볍게 맞춰 보기',
    practice: '오늘 내 하루가 발산(양)에 가까운지 충전(음)에 가까운지 한 단어로 적어 보기'
  }
};

function cleanV35Topic(title) {
  let t = String(title || '').split(':')[0].trim();
  // Strip leading stage/order tags like "천간 1 ", "지지 5 ", "12운성 4 "
  t = t.replace(/^(천간|지지|십성|12운성|신살|합충|기초|심화)\s*[\u2460-\u2473\d]+\s+/g, '');
  // Strip parenthetical Hanja/English notes
  t = t.replace(/\s*\([^)]*\)/g, '').trim();
  // Trim trailing verbose suffixes for smoother Korean phrasing
  t = t.replace(/\s*(기운의 성질과 계절 감각|한눈에 익히기|한눈에 보기|한눈에|총정리|체크리스트|구조|의 이해|이해|기본|비교)$/g, '').trim();
  return t || String(title || '').split(':')[0].trim();
}

function getV34StageRoutine(lesson) {
  if (V34_BESPOKE_ROUTINE[lesson.id]) return V34_BESPOKE_ROUTINE[lesson.id];
  const lv = Number(lesson.level || 1);
  const t = cleanV35Topic(lesson.title);
  // Deterministic rotation index so consecutive lessons in the same stage show different Q&A/case cards
  const sameLevel = LESSONS.filter(x => Number(x.level || 1) === lv);
  const pos = Math.max(0, sameLevel.findIndex(x => x.id === lesson.id));
  const v = pos % 3;

  const banks = {
    1: [
      {
        question: `‘${t}’의 느낌을 자연 풍경이나 계절 한 장면으로 떠올리면 무엇이 가장 먼저 생각나나요?`,
        qaQ: '사주에 없는 오행은 평생 부족한 채로 살아야 하나요?',
        qaA: '아닙니다. 원국에 없더라도 대운·세운·월운에서 돌아가며 들어오고, 생활 습관·색상·공간 분위기로 충분히 균형을 보완할 수 있습니다.',
        caseATitle: '한 기운이 과하게 몰릴 때',
        caseADesc: '특정 오행의 속성이 지나치게 강해져 속도나 온도의 균형이 깨지는 흐름',
        caseAKey: '반대 성질의 기운으로 속도·온도 조절하기',
        caseBTitle: '오행이 순환하며 흐를 때',
        caseBDesc: '타고난 성질이 상생의 방향을 따라 자연스럽게 다음 기운으로 이어지는 흐름',
        caseBKey: '내 생활에서 가장 편안한 계절·시간대 활용하기',
        practice: `오늘 하루 중 ‘${t}’과 닮은 자연 장면이나 기분을 한 단어로 메모하기`
      },
      {
        question: `‘${t}’이 주는 에너지는 내 하루 컨디션 중 언제 가장 편안하게 느껴지나요?`,
        qaQ: '오행은 개수가 많을수록 무조건 강한 힘을 쓰나요?',
        qaA: '단순 개수보다 태어난 계절(월지)과의 조화와 주변 글자의 상생·상극 관계가 실제 영향력을 크게 좌우합니다.',
        caseATitle: '개수만 세어 판단할 때',
        caseADesc: '0개인 글자만 급히 채우려다 오히려 계절 균형(조후)이 어긋나는 경우',
        caseAKey: '개수보다 계절의 온도·습도를 먼저 확인하기',
        caseBTitle: '흐름으로 이해할 때',
        caseBDesc: '어떤 오행이 다음 오행을 돕고 조절하는지 연결 고리로 읽어 내는 경우',
        caseBKey: '상생 순서(목→화→토→금→수)를 눈으로 한 번 짚어 보기',
        practice: `‘내 사주’에서 가장 많은 오행과 적은 오행을 나란히 비교해 적기`
      },
      {
        question: `일상 속 물건이나 색깔로 ‘${t}’을 표현한다면 어떤 조합이 잘 어울릴까요?`,
        qaQ: '음양과 오행 중 어느 것을 먼저 익히는 게 좋을까요?',
        qaA: '큰 리듬(음양: 발산과 수렴)을 먼저 잡고, 그 안의 다섯 가지 성격(오행)을 계절과 색깔로 연결하면 훨씬 오래 기억됩니다.',
        caseATitle: '한자만 외우려 할 때',
        caseADesc: '뜻과 감각 없이 암기만 하다 보니 실제 명식을 볼 때 막히는 경우',
        caseAKey: '색깔·계절·온도 이미지와 짝지어 기억하기',
        caseBTitle: '이미지로 익힐 때',
        caseBDesc: '글자를 보는 순간 분위기와 방향성이 자연스럽게 떠오르는 상태',
        caseBKey: '주변 공간에 부족한 기운의 소품을 가볍게 얹어 보기',
        practice: `오늘 배운 ‘${t}’ 키워드를 색깔 하나와 묶어 한 줄 메모 남기기`
      }
    ],
    2: [
      {
        question: `${t.startsWith('천간') ? `‘${t}’` : `천간 ‘${t}’`}의 결은 나의 평소 생각이나 표현 방식과 어떤 점이 닮아 있나요?`,
        qaQ: '천간과 지지는 어떻게 구분해 읽는 게 가장 쉬울까요?',
        qaA: '천간(윗줄)은 생각·방향·드러나는 인상, 지지(아랫줄)는 계절·현실 환경·생활 기반으로 나누어 보면 훨씬 선명합니다.',
        caseATitle: '천간만 단독으로 볼 때',
        caseADesc: '한 글자의 성격 이미지만으로 전체 명식을 단정하는 경우',
        caseAKey: '반드시 태어난 달(계절)과 함께 읽기',
        caseBTitle: '지지와 연결해 볼 때',
        caseBDesc: '생각(천간)을 받쳐 주는 현실의 뿌리(지지)까지 입체적으로 읽는 경우',
        caseBKey: '내 원국 윗줄 4글자와 같은 오행이 있는지 찾기',
        practice: `내 원국 천간 4글자 중 ‘${t}’과 가까운 성질의 글자 찾아보기`
      },
      {
        question: `같은 오행이라도 음양이 다른 천간은 어떤 온도 차이를 만들까요?`,
        qaQ: '양간은 세고 음간은 약하다고 봐도 될까요?',
        qaA: '아닙니다. 양간은 크고 직진하는 방식, 음간은 섬세하고 유연한 방식일 뿐 힘의 우열이 아닙니다.',
        caseATitle: '양과 음을 세기로 볼 때',
        caseADesc: '음간을 약하거나 소극적이라고 오해하는 경우',
        caseAKey: '‘세다/약하다’ 대신 ‘넓다/섬세하다’로 읽기',
        caseBTitle: '방식의 차이로 볼 때',
        caseBDesc: '환경에 맞춰 각자의 강점이 다르게 발휘됨을 이해하는 경우',
        caseBKey: '내 일간의 음양 특성과 오늘 컨디션 비교하기',
        practice: `오늘 내 태도가 직진(양)에 가까운지 섬세함(음)에 가까운지 체크하기`
      },
      {
        question: `‘${t}’ 글자가 윗줄에서 다른 천간과 만날 때 어떤 대화가 오갈까요?`,
        qaQ: '천간합이 있으면 무조건 좋은 결과만 생기나요?',
        qaA: '합은 두 기운이 서로 끌려 묶이는 현상이라 협력의 장점도 있지만, 상황에 따라 원래 글자의 추진력이 잠시 줄어들 수도 있습니다.',
        caseATitle: '합을 무조건 길조로 볼 때',
        caseADesc: '묶임으로 인한 망설임이나 방향 전환 가능성을 놓치는 경우',
        caseAKey: '합이 된 뒤 어떤 오행 기운이 강해지는지 함께 보기',
        caseBTitle: '균형으로 읽을 때',
        caseBDesc: '날 선 기운은 누그러뜨리고 필요한 기운은 협력으로 키우는 흐름',
        caseBKey: '내 사주 천간 4글자 사이의 생·극 관계 훑어보기',
        practice: `‘${t}’의 가장 큰 장점 한 가지를 내 일상 말투·습관과 연결해 적기`
      }
    ],
    3: [
      {
        question: `${t.startsWith('지지') ? `‘${t}’` : `지지 ‘${t}’`}는 일 년의 계절 흐름 중 어떤 온도와 분위기를 품고 있나요?`,
        qaQ: '지지는 해당 띠 동물의 성격과 똑같다고 봐야 하나요?',
        qaA: '동물은 외우기 쉽게 붙인 상징이며, 정통 명리에서는 계절의 온도·습도와 지장간 구성으로 읽는 것이 정확합니다.',
        caseATitle: '동물 이미지만 볼 때',
        caseADesc: '띠 고정관념 때문에 실제 계절 배경과 지장간의 역할을 놓치는 경우',
        caseAKey: '봄·여름·가을·겨울 중 어느 시점인지 먼저 보기',
        caseBTitle: '계절·자리로 읽을 때',
        caseBDesc: '월지(환경)·일지(가까운 관계)·시지(미래)의 위치와 맞물려 해석하는 경우',
        caseBKey: '이 글자가 내 원국의 어느 기둥에 있는지 확인하기',
        practice: `‘${t}’의 계절 감각을 오늘 날씨나 내 컨디션과 연결해 한 줄 적기`
      },
      {
        question: `‘${t}’ 속에 숨어 있는 지장간은 겉으로 드러난 성격과 어떻게 다를까요?`,
        qaQ: '지장간까지 다 외워야 사주를 읽을 수 있나요?',
        qaA: '처음부터 전부 외울 필요는 없습니다. 월지처럼 비중이 큰 자리의 대표 지장간(본기)부터 차근차근 눈에 익히면 충분합니다.',
        caseATitle: '겉글자만 볼 때',
        caseADesc: '표면의 오행만으로 속마음이나 숨은 재능을 판단하는 경우',
        caseAKey: '월지와 일지의 지장간 본기부터 가볍게 확인하기',
        caseBTitle: '지장간까지 훑을 때',
        caseBDesc: '드러난 기운 뒤에서 실제로 받쳐 주는 힘의 뿌리를 보는 경우',
        caseBKey: '‘원국·만세력’ 탭의 지장간 줄을 한 번 짚어 보기',
        practice: `내 일지(배우자·안방 자리)의 지장간이 무엇인지 앱에서 확인하기`
      },
      {
        question: `‘${t}’이 내 원국의 연·월·일·시 중 어느 자리에 놓이면 가장 크게 체감될까요?`,
        qaQ: '같은 지지 글자도 놓인 기둥에 따라 뜻이 달라지나요?',
        qaA: '네. 연주는 뿌리·초년, 월주는 계절·청년, 일주는 나와 가까운 관계, 시주는 자녀·말년이라는 무대 배경이 붙어 결이 달라집니다.',
        caseATitle: '위치를 무시하고 읽을 때',
        caseADesc: '같은 글자면 어디에 있든 똑같은 일이 생긴다고 단순화하는 경우',
        caseAKey: '글자의 성질 + 놓인 기둥의 무대를 짝지어 읽기',
        caseBTitle: '무대별로 나눠 볼 때',
        caseBDesc: '관계·생활 습관·미래 계획 중 어디에 힘이 실리는지 선명해지는 경우',
        caseBKey: '내 사주 표에서 4개 기둥의 역할을 다시 훑어 보기',
        practice: `오늘 배운 지지 글자가 내 사주나 가족 사주에 있는지 찾아 체크하기`
      }
    ],
    4: [
      {
        question: `‘${t}’ 에너지는 내 일상과 관계 속에서 어떤 강점으로 쓰이고 있을까요?`,
        qaQ: '십성 이름에 ‘편(偏)’이 붙으면 나쁜 의미인가요?',
        qaA: '아닙니다. ‘정(正)’은 안정적이고 규칙적인 결, ‘편(偏)’은 유연하고 개성 있는 결을 뜻할 뿐 우열의 구분이 아닙니다.',
        caseATitle: '한쪽으로 치우칠 때',
        caseADesc: '특정 십성의 욕구만 커져 피로감이나 서운함이 쌓이는 흐름',
        caseAKey: '상생으로 이어지는 다음 십성에 출구를 만들어 주기',
        caseBTitle: '균형 있게 쓰일 때',
        caseBDesc: '타고난 감각이 표현·정리·배려의 강점으로 자연스럽게 발휘되는 흐름',
        caseBKey: '내 사주에서 가장 많은 십성 묶음과 나란히 보기',
        practice: `오늘 ‘${t}’의 좋은 면을 일상 속 작은 행동 하나로 실천해 보기`
      },
      {
        question: `‘${t}’과 나란히 있을 때 힘을 덜어 주거나 다리를 놓아 주는 십성은 무엇일까요?`,
        qaQ: '사주에 특정 십성이 하나도 없으면 그 능력이 없는 걸까요?',
        qaA: '아닙니다. 지장간 안에 숨어 있거나 운에서 들어올 때 발휘되며, 훈련과 환경으로도 충분히 키울 수 있습니다.',
        caseATitle: '없는 십성만 걱정할 때',
        caseADesc: '부족한 항목에 매여 이미 가진 강점을 제대로 쓰지 못하는 경우',
        caseAKey: '내가 가진 중심 십성을 먼저 잘 활용하는 데 집중하기',
        caseBTitle: '연결 구조로 볼 때',
        caseBDesc: '관성→인성, 식상→재성처럼 자연스러운 흐름을 만들어 가는 경우',
        caseBKey: '‘기질·십성’ 탭에서 내 강점 묶음을 다시 확인하기',
        practice: `내 사주에서 가장 도드라지는 십성 하나를 골라 장점 한 줄 적기`
      },
      {
        question: `‘${t}’이 겉으로 드러난 것(천간)과 속으로 있는 것(지지)은 어떤 차이가 있을까요?`,
        qaQ: '천간과 지지의 십성이 다르면 이중적인 성격인가요?',
        qaA: '자연스러운 현상입니다. 천간은 바깥에 보이는 태도와 방향, 지지는 실제 생활 방식과 속마음을 보여 줄 뿐입니다.',
        caseATitle: '한 면만 보고 단정할 때',
        caseADesc: '겉모습과 실제 선택이 다를 때 스스로 혼란을 느끼는 경우',
        caseAKey: '겉(천간)과 속(지지)의 균형을 그대로 인정하기',
        caseBTitle: '입체적으로 이해할 때',
        caseBDesc: '상황에 맞게 바깥 태도와 안쪽 기준이 조화를 이루는 모습',
        caseBKey: '내 일주·월주의 윗글자/아랫글자 십성 짝 확인하기',
        practice: `남들이 보는 내 모습과 내가 느끼는 내 모습의 차이를 한 줄로 메모하기`
      }
    ],
    5: [
      {
        question: `‘${t}’ 개념을 알고 나면 내 만세력 표의 어떤 칸이 더 선명하게 보일까요?`,
        qaQ: '만세력 앱마다 글자나 시각이 조금씩 다르게 나오는 이유는 무엇인가요?',
        qaA: '출생 도시 기준 진태양시 보정, 야자시·조자시 기준, 절입 시각 계산 방식에 따라 경계 시간대에서 차이가 생깁니다.',
        caseATitle: '용어만 외우고 끝낼 때',
        caseADesc: '뜻은 알지만 내 원국 표의 실제 위치와 연결되지 않는 상태',
        caseAKey: '‘원국·만세력’ 탭에서 해당 칸을 직접 짚어 보기',
        caseBTitle: '구조로 이해할 때',
        caseBDesc: '배치 원리가 보여서 가족·지인 명식도 같은 눈으로 읽히는 상태',
        caseBKey: '시주·일주·월주·연주(왼쪽←오른쪽) 순서 익히기',
        practice: `‘내 사주 → 원국·만세력’에서 오늘 배운 항목 위치를 직접 찾기`
      },
      {
        question: `만세력을 볼 때 ‘${t}’은 가장 먼저 확인해야 할 우선순위 중 어디에 있을까요?`,
        qaQ: '양력과 음력 중 어떤 날짜를 입력해야 정확한가요?',
        qaA: '앱에 변환 기능이 있으므로 평소 아시는 기준(양력/음력·윤달 여부)을 정확히 고르기만 하면 같은 원국으로 계산됩니다.',
        caseATitle: '입력 기준이 헷갈릴 때',
        caseADesc: '음력·윤달이나 출생 도시를 놓쳐 경계 시주가 달라지는 경우',
        caseAKey: '출생증명서 기준 양력·시간·도시를 한 번만 정확히 고정하기',
        caseBTitle: '기준이 고정된 상태',
        caseBDesc: '한 가지 신뢰 가능한 기준으로 2027 세운과 학습을 일관되게 보는 경우',
        caseBKey: '보관함 프로필에 출생 도시 보정이 켜져 있는지 확인하기',
        practice: `내 프로필의 생년월일·시간·출생 도시 설정이 맞는지 10초 점검하기`
      },
      {
        question: `‘${t}’의 원리를 알면 다른 사람의 사주를 처음 볼 때 어디서부터 막힘없이 읽힐까요?`,
        qaQ: '태어난 시각을 모르면 사주 공부를 못 하나요?',
        qaA: '시각 미상(6글자)이어도 일간·월령·연주·일지 중심으로 기질과 큰 흐름은 충분히 읽을 수 있습니다. 자녀·말년 해석만 참고용으로 둡니다.',
        caseATitle: '시주 하나에 매달릴 때',
        caseADesc: '모르는 두 글자 때문에 전체 흐름을 아예 포기하는 경우',
        caseAKey: '확인된 6글자(연·월·일주)의 큰 균형부터 읽기',
        caseBTitle: '아는 정보부터 활용할 때',
        caseBDesc: '확실한 글자 위주로 차분하게 강점과 계절 흐름을 파악하는 경우',
        caseBKey: '시간 미상일 때는 ‘시각 모름’ 옵션을 그대로 활용하기',
        practice: `오늘 배운 만세력 기준 한 가지를 가족 사주에도 가볍게 대입해 보기`
      }
    ],
    6: [
      {
        question: `내 사주의 균형을 찾을 때 ‘${t}’은 어떤 방향키 역할을 해 줄까요?`,
        qaQ: '신약하면 안 좋고 신강하면 무조건 좋은 사주인가요?',
        qaA: '전혀 아닙니다. 신강·신약은 힘의 무게중심일 뿐, 신강하면 덜어내고 표현하는 쪽이, 신약하면 채우고 쉬는 쪽이 편안할 뿐입니다.',
        caseATitle: '치우침을 방치할 때',
        caseADesc: '계절 온도나 힘의 균형을 살피지 않고 무리한 패턴을 반복하는 모습',
        caseAKey: '1순위 보완 기운을 작은 일상 습관으로 챙기기',
        caseBTitle: '균형점을 의식할 때',
        caseBDesc: '강한 면은 부드럽게 덜어내고 부족한 면은 천천히 채워 오래 가는 흐름',
        caseBKey: '조후(온도)와 억부(강약)를 함께 참고하기',
        practice: `오늘 내 컨디션에서 과한 것과 부족한 것을 하나씩 적어 보기`
      },
      {
        question: `계절의 온도(조후)와 힘의 크기(억부) 중 ‘${t}’은 어디에 더 가까울까요?`,
        qaQ: '용신을 찾았으면 무조건 그 색깔 옷만 입어야 하나요?',
        qaA: '그럴 필요는 없습니다. 색상·소품은 기분 전환용 보조일 뿐, 실제로 큰 도움이 되는 건 수면·휴식·환경·대화 방식 같은 생활 리듬입니다.',
        caseATitle: '형식에만 매달릴 때',
        caseADesc: '색깔이나 숫자에 지나치게 신경 쓰느라 정작 컨디션을 놓치는 경우',
        caseAKey: '실천하기 쉬운 생활 습관 1~2개부터 가볍게 시작하기',
        caseBTitle: '생활에 녹여 쓸 때',
        caseBDesc: '무리 없이 오래 유지되는 루틴으로 균형감을 키워 가는 경우',
        caseBKey: '‘개운·학습’ 탭의 추천 습관과 나란히 확인하기',
        practice: `오늘 당장 부담 없이 실천할 수 있는 개운 습관 하나 고르기`
      },
      {
        question: `운이 들어와 균형이 달라질 때 ‘${t}’ 기준은 어떻게 유연하게 조정하면 좋을까요?`,
        qaQ: '전문가마다 용신이나 격국을 다르게 말하기도 하나요?',
        qaA: '네. 학파에 따라 조후를 우선하거나 억부를 우선해 결론이 조금씩 다를 수 있습니다. 어떤 관점이 내 실제 삶과 잘 맞는지 비교해 보는 게 좋습니다.',
        caseATitle: '한 가지 공식만 고집할 때',
        caseADesc: '다른 관점의 해석을 보고 혼란만 커지는 경우',
        caseAKey: '‘왜 그렇게 보는지’ 근거와 계절 흐름을 함께 읽기',
        caseBTitle: '입체적으로 비교할 때',
        caseBDesc: '원국과 세운의 변화를 종합해 현실적인 균형점을 찾는 경우',
        caseBKey: '내 사주 리포트의 판정 근거 안내 박스를 한 번 읽어 보기',
        practice: `‘내 사주 → 기질·십성’에서 내 강약과 보완 기운 근거 다시 확인하기`
      }
    ],
    7: [
      {
        question: `글자들이 만나서 생기는 ‘${t}’은 관계와 환경에 어떤 변화 신호를 줄까요?`,
        qaQ: '충·형·파·해가 있으면 무조건 나쁜 일이 벌어지나요?',
        qaA: '단정적인 흉조로 보지 않습니다. 합은 안정과 묶임, 충·형은 이동·조율·새 자극처럼 변화와 정리가 필요하다는 신호로 읽는 것이 정확합니다.',
        caseATitle: '변화에 바로 반응할 때',
        caseADesc: '예민함이 올라올 때 성급한 결정이나 직설적인 말로 키우는 경우',
        caseAKey: '큰 결정·대화는 하루만 텀을 두고 다시 확인하기',
        caseBTitle: '정리의 기회로 쓸 때',
        caseBDesc: '묵은 습관이나 불편한 환경을 정리하고 새 흐름으로 갈아타는 경우',
        caseBKey: '충·원진이 닿는 자리를 미리 알고 여유 시간을 두기',
        practice: `내 사주에 표시된 합·충·원진 짝을 확인하고 의미 한 줄 복기하기`
      },
      {
        question: `‘${t}’이 원국 안에 있을 때와 운에서 들어올 때 체감은 어떻게 다를까요?`,
        qaQ: '합과 충이 동시에 걸리면 어느 쪽이 더 강하게 작동하나요?',
        qaA: '일반적으로 위치가 가까운 글자끼리 더 빠르게 체감되며, 해(세운)가 지나가면 다시 풀리기도 합니다. 둘 다 작동하는 ‘역동적 조정기’로 보면 정확합니다.',
        caseATitle: '둘 중 하나만 볼 때',
        caseADesc: '충만 보고 걱정하거나 합만 보고 안심해 변수를 놓치는 경우',
        caseAKey: '묶이는 영역과 움직이는 영역을 따로 나눠 읽기',
        caseBTitle: '동시에 읽어 낼 때',
        caseBDesc: '협력과 조율이 동시에 일어나는 시기로 침착하게 대응하는 경우',
        caseBKey: '2027 세운 카드에서 합·충 배지를 함께 확인하기',
        practice: `최근 변화가 컸던 일을 떠올리며 ‘합(묶임)/충(움직임)’으로 분류해 보기`
      },
      {
        question: `예민함이 올라오기 쉬운 ‘${t}’의 날에는 어떤 완충 습관이 가장 도움이 될까요?`,
        qaQ: '원진이 있는 관계는 서로 안 맞는다고 봐야 하나요?',
        qaA: '아닙니다. 원진은 ‘서로의 사소한 점이 유독 잘 보이는 민감도’에 가깝습니다. 컨디션과 수면을 챙기고 한 박자 쉬어 가면 충분히 편안히 지낼 수 있습니다.',
        caseATitle: '피로가 쌓였을 때',
        caseADesc: '사소한 말투가 크게 들려 서운함이 길어지기 쉬운 흐름',
        caseAKey: '수면 부족·공복 상태에서는 무거운 대화 미루기',
        caseBTitle: '여유를 확보했을 때',
        caseBDesc: '상대의 예민한 지점을 미리 이해해 배려로 전환하는 흐름',
        caseBKey: '서운한 일은 짧게 적어 감정을 가라앉힌 뒤 나누기',
        practice: `오늘 컨디션이 떨어질 때 나를 쉬게 하는 완충 습관 하나 메모하기`
      }
    ],
    8: [
      {
        question: `‘${t}’이 보여 주는 에너지 단계는 지금 내 삶의 리듬과 어떤 점이 닮아 있나요?`,
        qaQ: '병(病)·사(死)·묘(墓) 같은 12운성 이름은 진짜 나쁜 뜻인가요?',
        qaA: '아닙니다. 사람이 태어나고 쉬어 가는 비유적 이름으로, 병은 섬세한 감각과 휴식 필요, 사·묘는 깊은 집중과 내면 사유의 에너지를 뜻합니다.',
        caseATitle: '글자 뜻만 무겁게 볼 때',
        caseADesc: '한자어의 표면 의미에 놀라 불필요한 걱정을 키우는 경우',
        caseAKey: '에너지의 ‘크기’가 아니라 ‘성질과 쓰임’으로 읽기',
        caseBTitle: '단계의 장점을 살릴 때',
        caseBDesc: '왕성할 때는 추진력으로, 고요할 때는 학습과 정리의 힘으로 쓰기',
        caseBKey: '내 4기둥의 12운성 단계를 나란히 비교해 보기',
        practice: `‘내 사주 → 원국·만세력’에서 내 일주의 12운성 이름을 확인하기`
      },
      {
        question: `신살이나 12운성 중 ‘${t}’은 언제 가장 긍정적인 재능으로 빛날까요?`,
        qaQ: '신살 이름이 무서우면 꼭 액땜이나 부적이 필요한가요?',
        qaA: '전혀 그렇지 않습니다. 신살은 현대적으로 보면 기질의 강조 표시입니다. 장점을 살리고 주의할 습관만 조절하면 됩니다.',
        caseATitle: '이름에 겁먹을 때',
        caseADesc: '과장된 표현에 흔들려 원래 가진 강점을 억누르는 경우',
        caseAKey: '신살을 ‘주의할 버튼’이자 ‘개성 포인트’로 읽기',
        caseBTitle: '장점으로 전환할 때',
        caseBDesc: '예민함은 섬세함으로, 이동성은 적응력으로 유연하게 쓰는 경우',
        caseBKey: '일지 삼합 기준인지 연지 기준인지 앱의 판정 근거 보기',
        practice: `내 사주에 표시된 신살 중 마음에 드는 이름 하나와 이유 적기`
      },
      {
        question: `앱마다 신살 표기가 조금씩 다를 때 ‘${t}’은 어떻게 기준을 잡으면 좋을까요?`,
        qaQ: '왜 다른 만세력 앱에는 없는 신살이 여기엔 보이거나 안 보이나요?',
        qaA: '도화·역마·화개 등은 일지 삼합 기준과 연지 기준 등 학파 차이가 있습니다. 본 앱은 일지 삼합 기준으로 통일해 일관성을 유지합니다.',
        caseATitle: '여러 앱 결과를 섞어 볼 때',
        caseADesc: '기준이 다른 신살을 한꺼번에 모아 혼란스러워지는 경우',
        caseAKey: '한 가지 기준(일지 삼합)을 중심으로 큰 흐름을 읽기',
        caseBTitle: '일관된 기준으로 볼 때',
        caseBDesc: '원국과 세운의 변화가 명확하게 비교되는 상태',
        caseBKey: '‘판정 근거 · 학파 차이 보기’ 접이식 안내 참고하기',
        practice: `‘원국·만세력’의 신살 칸에서 어떤 기준을 쓰는지 한 번 확인하기`
      }
    ],
    9: [
      {
        question: `시간의 흐름 속에서 ‘${t}’은 내 2026~2027년 생활에 어떤 감각으로 다가올까요?`,
        qaQ: '올해 운세가 주의로 나오면 아무것도 하지 말고 멈춰야 하나요?',
        qaA: '아닙니다. 운세는 일기예보와 비슷합니다. 비 소식에 우산을 챙기듯 조심할 지점을 미리 알고 속도와 우선순위를 조절하면 됩니다.',
        caseATitle: '운의 흐름을 놓칠 때',
        caseADesc: '휴식이 필요한 때 무리하거나, 준비 없이 큰 결정을 내리는 경우',
        caseAKey: '시기별로 확장·정리·휴식의 비중을 미리 나누기',
        caseBTitle: '운의 결에 맞출 때',
        caseBDesc: '순풍일 때는 실행하고, 긴장이 클 때는 문서·컨디션을 점검하는 경우',
        caseBKey: '‘2027·세운’ 탭과 연결해 내 일간 기준 흐름 보기',
        practice: `‘2027·세운’ 탭을 열어 오늘 개념과 맞닿는 분기를 확인하기`
      },
      {
        question: `대운(10년)과 세운(1년) 중 ‘${t}’은 어느 쪽의 영향을 먼저 살펴봐야 할까요?`,
        qaQ: '대운과 세운이 부딪히면 어떤 일이 생기나요?',
        qaA: '큰 배경(대운) 위에 한 해의 사건(세운)이 얹히는 구조라, 방향 전환이나 생활 패턴의 미세 조정이 필요해지기 쉽습니다.',
        caseATitle: '1년 운세만 떼어 볼 때',
        caseADesc: '10년 대운의 큰 계절을 보지 못하고 단편적으로 일희일비하는 경우',
        caseAKey: '대운이라는 계절 안에 올해의 날씨(세운)를 겹쳐 보기',
        caseBTitle: '겹쳐서 읽을 때',
        caseBDesc: '지금이 씨 뿌릴 때인지 정리할 때인지 차분히 판단하는 경우',
        caseBKey: '내 현재 대운 글자와 2027 정미년 글자를 나란히 보기',
        practice: `지금 내가 지나고 있는 대운 간지가 무엇인지 ‘내 사주’에서 확인하기`
      },
      {
        question: `실전 풀이에서 ‘${t}’이 겹칠 때 가장 먼저 챙겨야 할 현실 포인트는 무엇일까요?`,
        qaQ: '월운(달별 흐름)까지 매달 꼼꼼히 따져 살아야 할까요?',
        qaA: '매달 신경 쓸 필요는 없고, 큰 계약·이사·중요한 약속이 있는 달이나 컨디션이 흔들리기 쉬운 분기만 미리 체크해 두면 충분합니다.',
        caseATitle: '세부 운에 끌려다닐 때',
        caseADesc: '하루 일진마다 지나치게 걱정하며 일상 리듬이 무너지는 경우',
        caseAKey: '큰 결정이 있는 달과 휴식이 필요한 달만 가볍게 표시하기',
        caseBTitle: '참고 지표로 쓸 때',
        caseBDesc: '미리 여유 시간을 확보해 안정적으로 한 해를 운영하는 경우',
        caseBKey: '2027 4분기 처방전 아코디언에서 계절별 포인트 확인하기',
        practice: `올해 남은 분기 중 가장 여유를 두고 싶은 달 하나를 메모하기`
      }
    ],
    10: [
      {
        question: `‘${t}’을 가까운 사람과의 관계나 일상에 적용하면 어떤 대화가 더 편안해질까요?`,
        qaQ: '궁합에서 부딪히는 글자가 많으면 무조건 안 맞는 관계인가요?',
        qaA: '아닙니다. 닮은 글자는 편안함을 주고, 다른 글자는 서로 없는 시야를 보태 줍니다. 예민한 지점을 알고 대화 리듬을 맞추는 게 핵심입니다.',
        caseATitle: '점수로만 판단할 때',
        caseADesc: '단순 길흉 점수 하나에 매여 관계의 강점과 배려를 놓치는 경우',
        caseAKey: '공통 글자와 보완해 주는 오행을 먼저 찾아보기',
        caseBTitle: '이해의 도구로 쓸 때',
        caseBDesc: '속도·휴식·표현 스타일 차이를 인정하고 생활 리듬을 조율하는 경우',
        caseBKey: '‘둘의 궁합’ 탭에서 나란히 원국과 합·충 확인하기',
        practice: `가까운 사람과 서로 보완해 주는 기운 하나를 떠올려 메모하기`
      },
      {
        question: `사주와 이름·택일을 함께 볼 때 ‘${t}’에서 가장 현실적인 우선순위는 무엇일까요?`,
        qaQ: '모든 성명학·택일 기준을 100% 만점으로 맞춰야 하나요?',
        qaA: '학파마다 기준이 달라 모두 만점으로 맞추긴 어렵습니다. 부르기 좋은 어감·건강한 일정처럼 현실의 편안함을 1순위로 두고 핵심 균형만 챙기면 충분합니다.',
        caseATitle: '완벽한 숫자만 쫓을 때',
        caseADesc: '서로 충돌하는 학파 기준 때문에 결정 피로만 커지는 경우',
        caseAKey: '가장 중요한 핵심 기준 2~3가지만 명확히 고정하기',
        caseBTitle: '균형 있게 고를 때',
        caseBDesc: '현실적 여건과 명리적 보완을 기분 좋게 조율하는 경우',
        caseBKey: '복잡한 기준은 용어 사전과 단계별 체크리스트로 정리하기',
        practice: `내가 가장 중요하게 생각하는 기준 한 가지를 한 줄로 적어 보기`
      },
      {
        question: `지금까지 익힌 명리 개념을 ‘${t}’에 모아 보니 어떤 큰 그림이 보이나요?`,
        qaQ: '사주 공부는 어디까지 하면 스스로 읽을 수 있게 되나요?',
        qaA: '완벽히 외우지 않아도 일간·월령·오행 균형·십성 묶음·합충·2027 세운의 큰 흐름만 짚으면 나와 가족 사주는 충분히 읽힙니다.',
        caseATitle: '모든 이론을 한 번에 보려 할 때',
        caseADesc: '디테일한 신살·공식에 지쳐 흥미를 잃는 경우',
        caseAKey: '큰 뼈대 3가지(일간·계절·균형)로 돌아와 단순하게 보기',
        caseBTitle: '내 언어로 정리할 때',
        caseBDesc: '복잡한 한자를 일상 표현으로 바꿔 편하게 설명할 수 있는 상태',
        caseBKey: '중요한 강의에 한 줄 메모를 남겨 나만의 요약 노트 만들기',
        practice: `오늘 배운 내용을 한 문장으로 쉽게 바꿔 한 줄 메모에 남기기`
      }
    ]
  };
  const list = banks[lv] || banks[1];
  return list[v % list.length];
}

function buildV34TenMinRoutineHTML(lesson) {
  const r = getV34StageRoutine(lesson);
  const fam = getActiveFamilyData();
  const active = fam.self;
  const dInfo = active ? CHAR_INFO[active.dayStem] : null;
  const mInfo = active ? CHAR_INFO[active.monthBranch] : null;
  const strength = active ? calcStrengthEstimate(active) : null;
  const elKo = { wood:'목(木)', fire:'화(火)', earth:'토(土)', metal:'금(金)', water:'수(水)' };
  const topElEntry = (active && active.elements) ? Object.entries(active.elements).sort((a,b) => b[1]-a[1])[0] : null;

  if (!state.lessonNotes || typeof state.lessonNotes !== 'object') state.lessonNotes = {};
  if (!state.lessonPractice || typeof state.lessonPractice !== 'object') state.lessonPractice = {};
  const savedNote = state.lessonNotes[lesson.id] || '';
  const practiced = !!state.lessonPractice[lesson.id];

  // Pick up to 2 valid related lessons (neighbors)
  const idx = LESSONS.findIndex(x => x.id === lesson.id);
  const related = [];
  for (const delta of [-1, 1, 2, -2]) {
    const cand = LESSONS[idx + delta];
    if (cand && cand.id !== lesson.id && !related.some(x => x.id === cand.id)) {
      related.push(cand);
    }
    if (related.length >= 2) break;
  }

  return `
  <section id="v34-tenmin-routine" class="mt-4 space-y-3">
    <div class="rounded-2xl bg-[#EEF4EC] border border-[#CFE0CC] px-4 py-3">
      <div class="flex items-center justify-between gap-2">
        <span class="text-xs font-extrabold text-[#2A5934]">오늘의 10분 학습 루틴</span>
        <span class="text-[10px] font-bold text-[#2D6A4F] bg-white/80 px-2 py-0.5 rounded-full">10분 코스</span>
      </div>
      <p class="text-[11px] text-[#4C554F] mt-1 leading-relaxed">질문(1분) → 개념·오해(3분) → 사례 비교(2분) → 내 사주 체크(1.5분) → 퀴즈(2분) → 메모(0.5분)</p>
    </div>

    <div class="rounded-2xl bg-white border border-[#E8E2D8] p-4 shadow-sm space-y-2">
      <div class="text-[11px] font-bold text-[#2D6A4F]">질문 열기 · 1분</div>
      <p class="text-sm font-semibold text-[#2C332E] leading-relaxed">${escapeAttr(r.question)}</p>
    </div>

    <div class="rounded-2xl bg-[#FAF8F3] border border-[#E8E2D8] p-4 space-y-1.5">
      <div class="text-[11px] font-bold text-[#8A5E19]">흔한 오해 Q&amp;A · 1.5분</div>
      <div class="text-xs font-bold text-[#2C332E] leading-relaxed">Q. ${escapeAttr(r.qaQ)}</div>
      <p class="text-xs text-[#4C554F] leading-relaxed">A. ${escapeAttr(r.qaA)}</p>
    </div>

    <div class="rounded-2xl bg-white border border-[#E8E2D8] p-4 shadow-sm space-y-2.5">
      <div class="text-[11px] font-bold text-[#2D6A4F]">두 가지 사례 비교 · 2분</div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div class="rounded-xl bg-[#FDECEA] border border-[#F2D3CF] p-3 space-y-1">
          <div class="text-[11px] font-extrabold text-[#9E3F24]">${escapeAttr(r.caseATitle)}</div>
          <p class="text-xs text-[#4C554F] leading-relaxed">${escapeAttr(r.caseADesc)}</p>
          <div class="text-[11px] font-bold text-[#9E3F24] pt-1">핵심: ${escapeAttr(r.caseAKey)}</div>
        </div>
        <div class="rounded-xl bg-[#EEF4EC] border border-[#CFE0CC] p-3 space-y-1">
          <div class="text-[11px] font-extrabold text-[#2A5934]">${escapeAttr(r.caseBTitle)}</div>
          <p class="text-xs text-[#4C554F] leading-relaxed">${escapeAttr(r.caseBDesc)}</p>
          <div class="text-[11px] font-bold text-[#2A5934] pt-1">핵심: ${escapeAttr(r.caseBKey)}</div>
        </div>
      </div>
    </div>

    ${active ? `
    <div class="rounded-2xl bg-white border border-[#E8E2D8] p-4 shadow-sm space-y-2">
      <div class="flex items-center justify-between gap-2">
        <span class="text-[11px] font-bold text-[#2D6A4F]">내 사주 1분 체크 · 실시간 연동</span>
        <button type="button" id="btn-v34-go-report" class="text-[11px] font-bold text-[#2D6A4F] bg-[#E8F3EE] px-2.5 py-1 rounded-full cursor-pointer">내 사주 열기 →</button>
      </div>
      <div class="text-xs text-[#2C332E] leading-relaxed space-y-1">
        <div>· <strong>${escapeAttr(active.name)}님</strong> 일간 <strong>${active.dayStem}(${dInfo ? dInfo.ko : ''})</strong> · 월령 <strong>${active.monthBranch}월(${mInfo ? mInfo.ko : ''})</strong></div>
        <div>· 가장 많은 기운: <strong>${topElEntry ? (elKo[topElEntry[0]] || topElEntry[0]) + ' ' + topElEntry[1] + '개' : '균형'}</strong> · 보완 1순위: <strong>${strength ? escapeAttr(strength.primaryLabel) : '균형'}</strong></div>
      </div>
    </div>` : ''}

    <div class="rounded-2xl bg-[#FAF8F3] border border-[#E8E2D8] p-4 space-y-2.5">
      <div class="text-[11px] font-bold text-[#2D6A4F]">오늘의 실천 &amp; 한 줄 메모 · 0.5분</div>
      <label class="flex items-start gap-2 text-xs text-[#2C332E] cursor-pointer leading-relaxed">
        <input type="checkbox" id="chk-v34-practice" class="mt-0.5 accent-[#2D6A4F]" ${practiced ? 'checked' : ''} />
        <span>${escapeAttr(r.practice)}</span>
      </label>
      <textarea id="txt-v34-note" rows="2" placeholder="오늘 배운 내용 중 내 사주에서 가장 와닿은 한 줄을 적어 두세요 (기기 내 자동 저장)" class="w-full rounded-xl border border-[#DDD5C7] bg-white px-3 py-2 text-xs text-[#2C332E] focus:outline-none focus:border-[#2D6A4F]">${escapeAttr(savedNote)}</textarea>
      <div id="v34-note-saved" class="text-[10px] text-[#666E68]">${savedNote ? '기기에 저장되어 있습니다.' : '입력하면 기기에 자동으로 저장됩니다.'}</div>
    </div>

    <div class="rounded-2xl bg-white border border-[#E8E2D8] p-4 shadow-sm space-y-2">
      <div class="text-[11px] font-bold text-[#666E68]">이어서 함께 보기</div>
      <div class="flex flex-wrap gap-1.5">
        ${related.map(rel => `<button type="button" data-v34-goto="${escapeAttr(rel.id)}" class="text-[11px] font-bold text-[#2D6A4F] bg-[#E8F3EE] px-2.5 py-1.5 rounded-xl cursor-pointer">${escapeAttr(cleanV35Topic(rel.title))} →</button>`).join('')}
        <button type="button" id="btn-v34-open-glossary" class="text-[11px] font-bold text-[#666E68] bg-[#FAF8F3] border border-[#E8E2D8] px-2.5 py-1.5 rounded-xl cursor-pointer">용어 사전 열기</button>
      </div>
    </div>
  </section>`;
}

// Inject Switcher into Today tab
const _origRenderToday = renderToday;
renderToday = function() {
  _origRenderToday();
  const sec = document.getElementById('tab-today');
  if (!sec) return;
  const activeLessonForBm = getActiveLesson();
  const lessonBmKey = activeLessonForBm ? `lesson:${activeLessonForBm.id}` : '';
  const lessonBmOn = lessonBmKey ? isBookmarked(lessonBmKey) : false;
  const bmCount = getBookmarks().length;
  const barHtml = `<div class="bg-white/90 rounded-2xl border border-[#E8E2D8] px-3.5 py-2.5 shadow-sm space-y-2">${renderActiveProfileSwitcher('학습 명식')}<div class="flex items-center justify-between gap-2 flex-wrap"><div class="flex items-center gap-1.5 flex-wrap"><button type="button" id="btn-open-bookmarks" class="text-[11px] font-bold text-[#1F2421] bg-[#FAF8F3] border border-[#E8E2D8] px-2.5 py-1 rounded-full cursor-pointer">내 책갈피 ${bmCount ? '(' + bmCount + ')' : ''}</button>${activeLessonForBm ? `<button type="button" id="btn-bm-active-lesson" class="text-[11px] font-bold px-2.5 py-1 rounded-full border cursor-pointer ${lessonBmOn ? 'bg-[#C6922B] text-white border-[#C6922B]' : 'bg-white text-[#666E68] border-[#E8E2D8]'}">${lessonBmOn ? '강의 책갈피됨 ✓' : '강의 책갈피'}</button>` : ''}</div><button type="button" id="btn-jump-2027-fortune" class="text-[11px] font-bold text-[#2D6A4F] bg-[#E8F3EE] hover:bg-[#D5EBE0] px-2.5 py-1 rounded-full transition cursor-pointer">2027 신년운세 보기 →</button></div></div>`;
  sec.insertAdjacentHTML('afterbegin', barHtml);
  bindProfileSwitcherEvents(sec);
  sec.querySelector('#btn-open-bookmarks')?.addEventListener('click', () => openBookmarksModal('all'));
  sec.querySelector('#btn-bm-active-lesson')?.addEventListener('click', () => {
    const al = getActiveLesson();
    if (!al) return;
    const added = toggleBookmark({
      key: `lesson:${al.id}`,
      type: 'lesson',
      lessonId: al.id,
      title: `${formatLessonTag(al.tag, 'short')} · ${al.title}`,
      summary: (al.tip || al.concept || '').slice(0, 90)
    });
    showToast(added ? '강의를 책갈피에 꽂았어요!' : '책갈피에서 뺐어요.');
    renderToday();
  });
  sec.querySelector('#btn-open-iljin-cal')?.addEventListener('click', () => openIljinCalendarModal());
  sec.querySelector('#btn-save-fortune-card')?.addEventListener('click', () => {
    const ts = getTodayKST();
    downloadFortuneBookmarkCard(getIljin(ts), ts);
  });
  sec.querySelector('#btn-bm-today-fortune')?.addEventListener('click', () => {
    const ts = getTodayKST();
    const ij = getIljin(ts);
    const fd = computeTodayFortuneData(ij, ts);
    const added = toggleBookmark({
      key: `fortune:${ts}:${ij.stem}${ij.branch}`,
      type: 'fortune',
      title: `${ts} ${ij.stem}${ij.branch}일 (${fd.sGod})`,
      summary: `${fd.headline} · 총운 ${fd.totalScore}점`
    });
    showToast(added ? '오늘의 운세를 책갈피에 꽂았어요!' : '책갈피에서 뺐어요.');
    renderToday();
  });
  sec.querySelector('#btn-jump-2027-fortune')?.addEventListener('click', () => {
    window.__reportSubTab = 'seun';
    state.activeTab = 'report';
    saveState();
    renderAll();
    setTimeout(() => {
      const target = document.getElementById('v27-fortune-card') || document.getElementById('report-subtab-bar');
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  });

  // v34: Append 10-minute deep study routine for the active lesson
  try {
    const activeLesson = getActiveLesson();
    if (activeLesson && !sec.querySelector('#v34-tenmin-routine')) {
      sec.insertAdjacentHTML('beforeend', buildV34TenMinRoutineHTML(activeLesson));
      sec.querySelector('#btn-v34-go-report')?.addEventListener('click', () => {
        state.activeTab = 'report';
        saveState();
        renderAll();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      sec.querySelector('#btn-v34-open-glossary')?.addEventListener('click', () => {
        if (typeof openGlossaryModal === 'function') openGlossaryModal();
      });
      sec.querySelectorAll('[data-v34-goto]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.selectedLessonId = btn.getAttribute('data-v34-goto');
          state.activeTab = 'today';
          saveState();
          renderToday();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      });
      const chk = sec.querySelector('#chk-v34-practice');
      chk?.addEventListener('change', () => {
        if (!state.lessonPractice || typeof state.lessonPractice !== 'object') state.lessonPractice = {};
        state.lessonPractice[activeLesson.id] = !!chk.checked;
        saveState();
      });
      const txt = sec.querySelector('#txt-v34-note');
      const savedMsg = sec.querySelector('#v34-note-saved');
      txt?.addEventListener('input', () => {
        if (!state.lessonNotes || typeof state.lessonNotes !== 'object') state.lessonNotes = {};
        state.lessonNotes[activeLesson.id] = txt.value;
        saveState();
        if (savedMsg) savedMsg.textContent = txt.value ? '기기에 저장됨 ✓' : '입력하면 기기에 자동으로 저장됩니다.';
      });
    }
  } catch (e) {
    console.warn('v34 routine render warning', e);
  }
};

// Merge Manseoryeok (renderPersonCard) + v28 4-tab Myeongli-ordered Quick Nav into Report tab!
const _origRenderReport = renderReport;
renderReport = function() {
  _origRenderReport();
  const sec = document.getElementById('tab-report');
  if (!sec) return;
  const fam = getActiveFamilyData();
  const active = fam.self;
  const isCompareMode = (reportSelectedPerson === 'duo' || reportSelectedPerson === 'tri');

  if (!window.__reportSubTab) window.__reportSubTab = 'chart';
  const validSubs = ['chart', 'nature', 'seun', 'study'];
  if (!validSubs.includes(window.__reportSubTab)) window.__reportSubTab = 'chart';
  const activeSub = window.__reportSubTab;

  // Snapshot original rendered children before injecting wrapper blocks
  const origChildren = Array.from(sec.children);

  // Top switcher bar
  let topBlock = `<div class="bg-white/90 rounded-2xl border border-[#E8E2D8] px-3.5 py-2.5 shadow-sm">${renderActiveProfileSwitcher('보기 명식')}</div>`;
  sec.insertAdjacentHTML('afterbegin', topBlock);

  // Append v23 deep reading, v27 2027 fortune card, v29 integrated chart & 2027 accordions
  const extraNodes = [];
  if (active && active.dayStem) {
    const tmp = document.createElement('div');
    tmp.innerHTML =
      (buildV29IntegratedManseoryeokHTML(active) || '') +
      (buildV23DeepReadingHTML(active) || '') +
      (buildV27NewYearFortuneHTML(active) || '') +
      (buildV29SeunAccordionHTML(active) || '');
    Array.from(tmp.children).forEach(el => extraNodes.push(el));
  }

  // Build merged Manseoryeok card
  let mergedChartEl = null;
  if (active) {
    const tmpChart = document.createElement('div');
    tmpChart.id = 'report-merged-chart';
    tmpChart.className = 'space-y-2';
    tmpChart.innerHTML = renderPersonCard('self', active, fam.commonBranches);
    mergedChartEl = tmpChart;
  }

  // Build Report -> Learning Deep Link card
  const deepLinks = [
    { id: 'lv1-7', tag: '음양', title: '음양(陰陽)의 기본: 밝음과 고요함' },
    { id: 'lv1-1', tag: '오행', title: '오행의 기본 이미지: 목·화·토·금·수' },
    { id: 'lv1-2', tag: '천간', title: '천간 10자 읽기 시작' },
    { id: 'lv1-3', tag: '지지', title: '지지 12자와 계절의 리듬' },
    { id: 'lv1-4', tag: '십성', title: '십성으로 관계·에너지 읽기' },
    { id: 'lv1-5', tag: '합충', title: '합·충·원진으로 변화 읽기' },
  ].map(dl => {
    const found = LESSONS.find(l => l.id === dl.id) || LESSONS[0];
    return `<button type="button" data-jump-lesson="${found.id}" class="text-left px-3 py-2.5 rounded-xl bg-[#FAF8F3] hover:bg-[#E8F3EE] border border-[#E8E2D8] hover:border-[#2D6A4F] transition cursor-pointer">
      <div class="text-[10px] font-bold text-[#2D6A4F]">${dl.tag} → 학습하기</div>
      <div class="text-xs font-semibold text-[#1F2421] mt-0.5 truncate">${escapeAttr(found.title)}</div>
    </button>`;
  }).join('');

  const tmpLinks = document.createElement('div');
  tmpLinks.className = 'bg-white rounded-2xl border border-[#E8E2D8] p-4 sm:p-5 shadow-sm space-y-3';
  tmpLinks.innerHTML = `
    <div class="flex items-center justify-between gap-2">
      <h3 class="text-sm sm:text-base font-bold text-[#1F2421]">이 풀이, 직접 배워 볼까요?</h3>
      <span class="text-[11px] text-[#666E68]">리포트 → 수업 연결</span>
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">${deepLinks}</div>
  `;

  if (!isCompareMode) {
    // 4-tab Myeongli-ordered Quick Navigation Bar
    const subTabs = [
      { id: 'chart',  num: '1', label: '원국·만세력' },
      { id: 'nature', num: '2', label: '기질·십성' },
      { id: 'seun',   num: '3', label: '2027·세운' },
      { id: 'study',  num: '4', label: '개운·학습' },
    ];
    const barEl = document.createElement('div');
    barEl.id = 'report-subtab-bar';
    barEl.className = 'bg-white/95 rounded-2xl border border-[#E8E2D8] p-1.5 shadow-sm grid grid-cols-4 gap-1 sticky top-2 z-20';
    barEl.innerHTML = subTabs.map(t => {
      const on = t.id === activeSub;
      return `<button type="button" data-rsub-btn="${t.id}" class="rsub-btn flex items-center justify-center py-2.5 px-1 rounded-xl text-[11px] font-bold transition cursor-pointer leading-tight ${on ? 'bg-[#2D6A4F] text-white shadow-sm' : 'bg-[#FAF8F3] text-[#48504B] hover:bg-[#E8F3EE] hover:text-[#2D6A4F]'}">${t.label}</button>`;
    }).join('');
    sec.appendChild(barEl);

    // 4 Panel Containers (classic Saju Myeongli reading order)
    const panels = {};
    subTabs.forEach(t => {
      const p = document.createElement('div');
      p.setAttribute('data-rsub-panel', t.id);
      p.className = 'space-y-4' + (t.id === activeSub ? '' : ' hidden');
      panels[t.id] = p;
      sec.appendChild(p);
    });

    // Helper: classify original rendered nodes in Myeongli reading order
    const chartCardSlots = [];
    const natureSlots = [];
    const seunSlots = [];
    const studySlots = [];
    let headerBannerEl = null;
    let accBarEl = null;

    origChildren.forEach((el, idx) => {
      const txt = (el.textContent || '').trim();
      // Keep top gradient summary banner (with .rperson-btn) above sub-tab bar
      if (idx === 0 && (el.querySelector('.rperson-btn') || txt.includes('핵심') || el.className.includes('bg-gradient'))) {
        headerBannerEl = el;
        return;
      }
      // Keep '모두 펼치기 / 모두 접기' bar right above panels so v26 accordion control stays accessible
      if (el.querySelector('#btn-acc-open-all')) {
        accBarEl = el;
        return;
      }
      if (txt.includes('12개월 월운') || txt.includes('대운(大運)')) {
        seunSlots.push(el);
      } else if (txt.includes('십성(十星) 성향과 일상 에너지') || txt.includes('합·충·원진 (기둥 간 연결)') || txt.includes('궁합') || txt.includes('상호 보완')) {
        natureSlots.push(el);
      } else if (txt.includes('나만을 위한 일상 균형 개운법') || txt.includes('실생활') || txt.includes('일상 균형 개운법')) {
        studySlots.push(el);
      } else if (txt.includes('타고난 기질과 큰 그림') || txt.includes('한자 이름 × 사주 균형')) {
        chartCardSlots.push(el);
      } else {
        // Story essay or intro cards go with innate chart
        chartCardSlots.push(el);
      }
    });

    // Move headerBanner above barEl and accBar right below barEl
    if (headerBannerEl) sec.insertBefore(headerBannerEl, barEl);
    if (accBarEl) sec.insertBefore(accBarEl, panels.chart);

    // 1. 원국·만세력 (chart): existing card + v29 PDF-style integrated table
    const v29IntChart = extraNodes.find(el => el.id === 'v29-integrated-chart');
    if (v29IntChart) panels.chart.appendChild(v29IntChart);
    if (mergedChartEl) panels.chart.appendChild(mergedChartEl);
    chartCardSlots.forEach(el => panels.chart.appendChild(el));

    // 2. 기질·십성 (nature)
    const v23Climate = extraNodes.find(el => el.getAttribute('data-v23-part') === 'climate');
    const v23Axes = extraNodes.find(el => el.getAttribute('data-v23-part') === 'axes');
    const v23Seun = extraNodes.find(el => el.getAttribute('data-v23-part') === 'seun');
    const v27Fortune = extraNodes.find(el => el.id === 'v27-fortune-card');

    if (v23Climate) panels.nature.appendChild(v23Climate);
    natureSlots.forEach(el => panels.nature.appendChild(el));
    if (v23Axes) panels.nature.appendChild(v23Axes);

    // 3. 2027·세운 (seun): 2027 신년운세 -> v29 스토리 해설 아코디언 -> 3개년 세운 -> 12개월 월운 -> 대운
    const v29SeunAcc = extraNodes.find(el => el.id === 'v29-seun-accordions');
    if (v27Fortune) panels.seun.appendChild(v27Fortune);
    if (v29SeunAcc) panels.seun.appendChild(v29SeunAcc);
    if (v23Seun) panels.seun.appendChild(v23Seun);
    seunSlots.forEach(el => panels.seun.appendChild(el));

    // 4. 개운·학습 (study): 개운법 -> 실생활 가이드 -> 수업 연결
    studySlots.forEach(el => panels.study.appendChild(el));
    panels.study.appendChild(tmpLinks);

    // Bind sub-tab switching (instant show/hide, keeps all listeners & v26 accordion state!)
    barEl.querySelectorAll('[data-rsub-btn]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-rsub-btn');
        window.__reportSubTab = target;
        barEl.querySelectorAll('[data-rsub-btn]').forEach(b => {
          const on = b.getAttribute('data-rsub-btn') === target;
          b.className = 'rsub-btn flex items-center justify-center py-2.5 px-1 rounded-xl text-[11px] font-bold transition cursor-pointer leading-tight ' +
            (on ? 'bg-[#2D6A4F] text-white shadow-sm' : 'bg-[#FAF8F3] text-[#48504B] hover:bg-[#E8F3EE] hover:text-[#2D6A4F]');
        });
        Object.entries(panels).forEach(([id, panel]) => {
          panel.classList.toggle('hidden', id !== target);
        });
      });
    });
  } else if (reportSelectedPerson === 'duo' && fam.selfChart && fam.spouseChart) {
    // v30: Dedicated 4-tab Duo Compatibility view (no single-person v27/v29 card leakage!)
    sec.innerHTML = '';
    const swWrap = document.createElement('div');
    swWrap.className = 'bg-white/90 rounded-2xl border border-[#E8E2D8] px-3.5 py-2.5 shadow-sm';
    swWrap.innerHTML = renderActiveProfileSwitcher('보기 명식');
    sec.appendChild(swWrap);

    const headerBanner = origChildren.find((el, idx) => idx === 0 && (el.querySelector('.rperson-btn') || el.className.includes('bg-gradient')));
    if (headerBanner) sec.appendChild(headerBanner);

    const duoWrap = document.createElement('div');
    duoWrap.id = 'v30-duo-root';
    duoWrap.className = 'space-y-4';
    duoWrap.innerHTML = buildV30DuoSectionHTML(fam.selfChart, fam.spouseChart, fam.commonBranches);
    sec.appendChild(duoWrap);

    const duoBar = duoWrap.querySelector('#duo-subtab-bar');
    if (duoBar) {
      duoBar.querySelectorAll('[data-duosub-btn]').forEach(btn => {
        btn.addEventListener('click', () => {
          const target = btn.getAttribute('data-duosub-btn');
          window.__duoSubTab = target;
          duoBar.querySelectorAll('[data-duosub-btn]').forEach(b => {
            const on = b.getAttribute('data-duosub-btn') === target;
            b.className = 'duosub-btn flex items-center justify-center py-2.5 px-1 rounded-xl text-[11px] font-bold transition cursor-pointer leading-tight ' +
              (on ? 'bg-[#2D6A4F] text-white shadow-sm' : 'bg-[#FAF8F3] text-[#48504B] hover:bg-[#E8F3EE] hover:text-[#2D6A4F]');
          });
          duoWrap.querySelectorAll('[data-duosub-panel]').forEach(p => {
            p.classList.toggle('hidden', p.getAttribute('data-duosub-panel') !== target);
          });
        });
      });
    }
  } else {
    // Compare mode (tri): keep full stacked view cleanly
    if (mergedChartEl) sec.insertBefore(mergedChartEl, origChildren[0] || null);
    extraNodes.forEach(el => sec.appendChild(el));
    sec.appendChild(tmpLinks);
  }

  // v29: bind accordion open/close all + persistence across ALL details.report-acc using stable summary-key
  {
    const allAcc = Array.from(sec.querySelectorAll('details.report-acc'));
    const accKey = (d) => (d.querySelector('summary')?.textContent || '').replace(/\s+/g, ' ').trim();
    if (!window.__reportAccOpenKeys) window.__reportAccOpenKeys = new Set();
    allAcc.forEach(d => {
      const k = accKey(d);
      if (window.__reportAccOpenKeys.has(k)) {
        d.open = true;
        d.setAttribute('open', '');
      }
    });
    const saveAllAcc = () => {
      window.__reportAccOpenKeys.clear();
      allAcc.forEach(d => { if (d.open) window.__reportAccOpenKeys.add(accKey(d)); });
    };
    const oBtn = sec.querySelector('#btn-acc-open-all');
    const cBtn = sec.querySelector('#btn-acc-close-all');
    let no = oBtn, nc = cBtn;
    const syncBtns = () => {
      saveAllAcc();
      if (!no || !nc || !allAcc.length) return;
      const allOpen = allAcc.every(d => d.open);
      const allClosed = allAcc.every(d => !d.open);
      no.className = 'px-3 py-1.5 rounded-lg border text-[11px] font-bold transition cursor-pointer ' +
        (allOpen ? 'bg-[#2D6A4F] border-[#2D6A4F] text-white' : 'bg-white border-[#E8E2D8] text-[#2D6A4F]');
      nc.className = 'px-3 py-1.5 rounded-lg border text-[11px] font-bold transition cursor-pointer ' +
        (allClosed ? 'bg-[#2D6A4F] border-[#2D6A4F] text-white' : 'bg-white border-[#E8E2D8] text-[#48504B]');
    };
    if (oBtn) {
      no = oBtn.cloneNode(true);
      oBtn.replaceWith(no);
      no.addEventListener('click', () => {
        allAcc.forEach(d => { d.open = true; d.setAttribute('open', ''); });
        syncBtns();
      });
    }
    if (cBtn) {
      nc = cBtn.cloneNode(true);
      cBtn.replaceWith(nc);
      nc.addEventListener('click', () => {
        allAcc.forEach(d => { d.open = false; d.removeAttribute('open'); });
        syncBtns();
      });
    }
    allAcc.forEach(d => d.addEventListener('toggle', syncBtns));
    syncBtns();
  }

  bindProfileSwitcherEvents(sec);
  sec.querySelectorAll('[data-jump-lesson]').forEach(btn => {
    btn.addEventListener('click', () => jumpToLessonById(btn.getAttribute('data-jump-lesson')));
  });
  // Bind clickable pillar cells inside merged Manseoryeok card
  sec.querySelectorAll('.pillar-cell').forEach(cell => {
    cell.addEventListener('click', () => {
      const [person, ch, ten, label] = (cell.getAttribute('data-char') || '').split('|');
      state.selectedChar = { person, stemOrBranch: ch, tenGod: ten, label };
      const info = CHAR_INFO[ch];
      if (info) {
        showToast(`${ch}(${info.ko} · ${info.elName}) — ${info.img}`);
      }
    });
  });
  // Bind relation chips inside merged Manseoryeok card
  sec.querySelectorAll('[data-rel-click]').forEach(btn => {
    btn.addEventListener('click', () => {
      const [k, idxStr] = (btn.getAttribute('data-rel-click') || '').split('|');
      const idx = Number(idxStr);
      if (!state.selectedRel) state.selectedRel = {};
      state.selectedRel[k] = state.selectedRel[k] === idx ? -1 : idx;
      renderReport();
    });
  });
};

// =========================================================================
// NEW TAB: 보관함 (Multi-Profile Vault + Add/Edit/Delete + 2-Chart Compare)
// =========================================================================
function renderVault() {
  ensureV19VaultState();
  const sec = document.getElementById('tab-vault');
  if (!sec) return;
  const list = state.savedProfiles;

  const cardsHtml = list.map(p => {
    const chart = getProfileChartData(p);
    const isAct = p.id === state.activeProfileId;
    const dInfo = chart ? CHAR_INFO[chart.dayStem] : null;
    const pillarsTxt = chart ? chart.pillars.map(pl => pl.stem ? `${pl.stem}${pl.branch}` : '??').join(' · ') : '-';
    return `
      <div class="bg-white rounded-2xl border ${isAct ? 'border-[#2D6A4F] ring-1 ring-[#2D6A4F]/20' : 'border-[#E8E2D8]'} p-4 shadow-sm flex flex-col gap-3">
        <div class="flex items-start justify-between gap-2">
          <div>
            <div class="flex items-center gap-1.5 flex-wrap">
              <h3 class="text-sm sm:text-base font-bold text-[#1F2421]">${escapeAttr(p.name)}</h3>
              <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#FAF8F3] border border-[#E8E2D8] text-[#666E68]">${escapeAttr(p.role || '지인')}</span>
              ${isAct ? `<span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E8F3EE] text-[#2D6A4F]">현재 학습 중</span>` : ''}
            </div>
            <p class="text-[11px] text-[#666E68] mt-1">${escapeAttr(p.date)} ${p.timeUnknown ? '시간 미상' : escapeAttr(p.time || '')} · ${p.gender === 'female' ? '여' : '남'} (${p.cal === 'lunar' ? '음력' : '양력'})</p>
          </div>
          ${dInfo ? `<span class="hanja text-xl font-bold px-2.5 py-1 rounded-xl border el-${dInfo.el}">${chart.dayStem}</span>` : ''}
        </div>
        <div class="px-3 py-2 rounded-xl bg-[#FAF8F3] border border-[#EFEAE0] text-xs hanja font-semibold text-[#2E3631] tracking-wide">${pillarsTxt}</div>
        <div class="flex items-center gap-2 flex-wrap">
          <button type="button" data-vault-study="${escapeAttr(p.id)}" class="flex-1 px-3 py-2 rounded-xl text-xs font-bold bg-[#2D6A4F] text-white hover:bg-[#23543E] transition cursor-pointer">이 명식으로 학습</button>
          <button type="button" data-vault-report="${escapeAttr(p.id)}" class="px-3 py-2 rounded-xl text-xs font-semibold bg-[#FAF8F3] border border-[#E8E2D8] text-[#1F2421] hover:border-[#2D6A4F] transition cursor-pointer">사주 보기</button>
          ${list.length > 1 ? `<button type="button" data-vault-delete="${escapeAttr(p.id)}" class="px-2.5 py-2 rounded-xl text-xs font-semibold text-[#A63621] bg-[#FBECE9] border border-[#E7C2B9] hover:bg-[#F5D8D2] transition cursor-pointer" title="삭제">삭제</button>` : ''}
        </div>
      </div>
    `;
  }).join('');

  // 2-chart comparison selector
  let compareHtml = '';
  if (list.length >= 2) {
    const optsA = list.map(p => `<option value="${escapeAttr(p.id)}" ${p.id === state.vaultCompareA ? 'selected' : ''}>${escapeAttr(p.name)} (${escapeAttr(p.role || '지인')})</option>`).join('');
    const optsB = list.map(p => `<option value="${escapeAttr(p.id)}" ${p.id === state.vaultCompareB ? 'selected' : ''}>${escapeAttr(p.name)} (${escapeAttr(p.role || '지인')})</option>`).join('');
    const pA = list.find(p => p.id === state.vaultCompareA) || list[0];
    const pB = list.find(p => p.id === state.vaultCompareB) || list[1];
    const cA = getProfileChartData(pA);
    const cB = getProfileChartData(pB);
    let crossHtml = '';
    if (cA && cB && pA.id !== pB.id) {
      const common = getCommonBranchesFromPair(cA, cB);
      const cross = analyzePairCross(cA, cB);
      const chips = (cross && cross.hits ? cross.hits : []).slice(0, 8).map(h =>
        `<span class="text-[11px] font-semibold px-2.5 py-1 rounded-full border ${h.tone === 'good' ? 'bg-[#E8F3EE] text-[#1F563E] border-[#B7D6C7]' : h.tone === 'warn' ? 'bg-[#FBECE9] text-[#A63621] border-[#E7C2B9]' : 'bg-[#FAF8F3] text-[#5B554C] border-[#E8E2D8]'}">${escapeAttr(h.pair || '')} ${escapeAttr(h.kind || '')}</span>`
      ).join('');
      crossHtml = `
        <div class="pt-2 space-y-2 border-t border-[#EFEAE0]">
          <div class="text-xs text-[#2E3631]">
            <strong class="text-[#2D6A4F]">공통 지지:</strong> ${common.length ? `<span class="hanja font-bold">${common.join(' · ')}</span>` : '겹치는 글자 없음'}
          </div>
          <div class="flex flex-wrap gap-1.5">${chips || '<span class="text-xs text-[#666E68]">서로 편안하게 어울리는 조합이에요.</span>'}</div>
        </div>
      `;
    } else {
      crossHtml = `<p class="text-xs text-[#666E68] pt-2 border-t border-[#EFEAE0]">서로 다른 두 명식을 고르면 공통 지지와 합·충 관계를 한눈에 비교해 드립니다.</p>`;
    }

    compareHtml = `
      <div class="bg-white rounded-2xl border border-[#E8E2D8] p-4 sm:p-5 shadow-sm space-y-3">
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-sm sm:text-base font-bold text-[#1F2421]">두 명식 비교 · 관계 보기</h3>
          <span class="text-[11px] text-[#666E68]">합 · 충 · 공통 지지</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <select id="vault-cmp-a" class="w-full rounded-xl border border-[#E8E2D8] bg-[#FAF8F3] px-3 py-2 text-xs font-semibold text-[#1F2421]">${optsA}</select>
          <select id="vault-cmp-b" class="w-full rounded-xl border border-[#E8E2D8] bg-[#FAF8F3] px-3 py-2 text-xs font-semibold text-[#1F2421]">${optsB}</select>
        </div>
        ${crossHtml}
      </div>
    `;
  }

  sec.innerHTML = `
    <div class="bg-white rounded-2xl border border-[#E8E2D8] p-4 sm:p-5 shadow-sm flex items-center justify-between gap-3">
      <div>
        <h2 class="text-base sm:text-lg font-bold text-[#1F2421]">명식 보관함 (${list.length}명)</h2>
        <p class="text-xs text-[#666E68] mt-0.5">나와 가족·친구·지인의 사주를 자유롭게 추가하고, 클릭 한 번으로 학습 명식을 바꿔 보세요.</p>
      </div>
      <button type="button" id="vault-add-btn" class="px-3.5 py-2.5 rounded-xl bg-[#2D6A4F] hover:bg-[#23543E] text-white text-xs font-bold shrink-0 cursor-pointer transition">+ 명식 추가</button>
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">${cardsHtml}</div>
    ${compareHtml}
  `;

  sec.querySelector('#vault-add-btn')?.addEventListener('click', () => openAddProfileModal());
  sec.querySelectorAll('[data-vault-study]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.activeProfileId = btn.getAttribute('data-vault-study');
      state.activeTab = 'today';
      saveState();
      renderAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
  sec.querySelectorAll('[data-vault-report]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.activeProfileId = btn.getAttribute('data-vault-report');
      reportSelectedPerson = 'self';
      state.activeTab = 'report';
      saveState();
      renderAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
  sec.querySelectorAll('[data-vault-delete]').forEach(btn => {
    btn.addEventListener('click', () => {
      const delId = btn.getAttribute('data-vault-delete');
      if (state.savedProfiles.length <= 1) return;
      state.savedProfiles = state.savedProfiles.filter(x => x.id !== delId);
      if (state.activeProfileId === delId) state.activeProfileId = state.savedProfiles[0].id;
      saveState();
      renderVault();
      showToast('명식을 보관함에서 삭제했어요.');
    });
  });
  sec.querySelector('#vault-cmp-a')?.addEventListener('change', (e) => {
    state.vaultCompareA = e.target.value;
    saveState();
    renderVault();
  });
  sec.querySelector('#vault-cmp-b')?.addEventListener('change', (e) => {
    state.vaultCompareB = e.target.value;
    saveState();
    renderVault();
  });
}

// =========================================================================
// Header Glossary Modal (moved out of bottom nav for cleaner 4-tab IA!)
// =========================================================================
function openGlossaryModal() {
  const modal = document.getElementById('glossary-modal');
  if (!modal) return;
  modal.classList.remove('hidden');
  document.getElementById('tab-glossary')?.classList.remove('hidden');
  renderGlossary();
}
function closeGlossaryModal() {
  const modal = document.getElementById('glossary-modal');
  if (!modal) return;
  modal.classList.add('hidden');
}

// =========================================================================
// Add Profile Modal (for Vault)
// =========================================================================
function openAddProfileModal() {
  const modal = document.getElementById('add-profile-modal');
  if (!modal) return;
  modal.classList.remove('hidden');
}
function closeAddProfileModal() {
  const modal = document.getElementById('add-profile-modal');
  if (!modal) return;
  modal.classList.add('hidden');
}

// Upgrade renderAll to 4-tab IA ('today', 'report', 'curriculum', 'vault')
renderAll = function() {
  ensureV19VaultState();
  const obScreen = document.getElementById('onboarding-screen');
  const appShell = document.getElementById('app-shell');
  if (obScreen && appShell) {
    obScreen.classList.toggle('hidden', !!state.onboarded);
    appShell.classList.toggle('hidden', !state.onboarded);
  }
  if (!state.onboarded) return;
  renderHeader();
  ['today', 'report', 'curriculum', 'vault'].forEach(t => {
    const el = document.getElementById(`tab-${t}`);
    if (el) el.classList.toggle('hidden', state.activeTab !== t);
  });
  if (state.activeTab === 'today') renderToday();
  if (state.activeTab === 'report') renderReport();
  if (state.activeTab === 'curriculum') renderCurriculum();
  if (state.activeTab === 'vault') renderVault();
};

// Re-bind header/modal listeners after DOM is ready
(function bindV19UI() {
  document.getElementById('open-glossary-btn')?.addEventListener('click', openGlossaryModal);
  document.getElementById('close-glossary-btn')?.addEventListener('click', closeGlossaryModal);
  document.getElementById('glossary-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'glossary-modal') closeGlossaryModal();
  });

  document.getElementById('close-add-profile-btn')?.addEventListener('click', closeAddProfileModal);
  document.getElementById('add-profile-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'add-profile-modal') closeAddProfileModal();
  });

  const apTimeUnk = document.getElementById('ap-time-unknown');
  const apTimeInput = document.getElementById('ap-time');
  apTimeUnk?.addEventListener('change', () => {
    if (apTimeInput) apTimeInput.disabled = apTimeUnk.checked;
  });

  document.getElementById('save-add-profile-btn')?.addEventListener('click', () => {
    const name = (document.getElementById('ap-name')?.value || '').trim();
    const role = (document.getElementById('ap-role')?.value || '지인').trim();
    const gender = document.getElementById('ap-gender')?.value || 'male';
    const cal = document.getElementById('ap-cal')?.value || 'solar';
    const date = (document.getElementById('ap-date')?.value || '').trim();
    const timeUnknown = !!document.getElementById('ap-time-unknown')?.checked;
    const time = (document.getElementById('ap-time')?.value || '12:00').trim();
    const birthCity = (document.getElementById('ap-city')?.value || 'seoul').trim();
    const cityInfo = getBirthCityInfo(birthCity);

    if (!name || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      showToast('이름과 생년월일(YYYY-MM-DD)을 입력해 주세요.');
      return;
    }
    const newId = 'p_' + Date.now();
    state.savedProfiles.push({
      id: newId, role, name, hanjaName: (document.getElementById('ap-hanja')?.value || '').trim(), gender, cal, date,
      time: timeUnknown ? '' : time,
      timeUnknown,
      birthCity: cityInfo.key,
      birthLon: cityInfo.lon,
      seoulOffset: cityInfo.key !== 'none',
      isPrimary: false
    });
    state.activeProfileId = newId;
    saveState();
    closeAddProfileModal();
    document.getElementById('ap-name').value = '';
    const apHjEl = document.getElementById('ap-hanja'); if (apHjEl) apHjEl.value = '';
    delete hpState['ap'];
    const apPanel = document.getElementById('hp-ap'); if (apPanel) apPanel.classList.add('hidden');
    if (typeof updateHanjaPreview === 'function') updateHanjaPreview('ap');
    renderAll();
    showToast(`'${name}' 명식을 추가하고 학습 기준으로 선택했어요!`);
  });

  // Ensure backup payload includes savedProfiles
  const _origBuildBackup = buildBackupPayload;
  buildBackupPayload = function() {
    const p = _origBuildBackup();
    p.savedProfiles = state.savedProfiles || [];
    p.activeProfileId = state.activeProfileId || 'self';
    p.bookmarks = Array.isArray(state.bookmarks) ? state.bookmarks : [];
    return p;
  };
  const _origApplyBackup = applyBackupPayload;
  applyBackupPayload = function(payload) {
    if (payload && typeof payload.selectedLessonId === 'string' && payload.selectedLessonId) {
      state.selectedLessonId = payload.selectedLessonId;
    }
    if (payload && typeof payload.dstAuto === 'boolean') state.dstAuto = payload.dstAuto;
    if (payload && (payload.yajasiMode === 'yaja' || payload.yajasiMode === 'joja')) state.yajasiMode = payload.yajasiMode;
    syncCalcOpts();
    _origApplyBackup(payload);
    if (payload && Array.isArray(payload.savedProfiles) && payload.savedProfiles.length) {
      state.savedProfiles = payload.savedProfiles;
      state.activeProfileId = payload.activeProfileId || payload.savedProfiles[0].id;
    }
    if (payload && Array.isArray(payload.bookmarks)) {
      state.bookmarks = payload.bookmarks.slice(0, 120);
    }
    saveState();
    renderAll();
  };
})();

if (typeof renderAll === 'function') { ensureV19VaultState(); renderAll(); }


// =========================================================================
// v20: Share-Link Install Sheet (?install=1) + In-App Detector + Share Button
// =========================================================================
(function initV20InstallShare() {
  let deferredInstallPrompt = null;

  const ua = navigator.userAgent || '';
  const isIOS = /iPhone|iPad|iPod/i.test(ua);
  const isAndroid = /Android/i.test(ua);
  const isInApp = /KAKAOTALK|Instagram|FBAN|FBAV|Line\/|NAVER|Twitter/i.test(ua);
  const isStandalone = window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;

  const modal = document.getElementById('install-sheet-modal');
  const body = document.getElementById('install-sheet-body');
  const primaryBtn = document.getElementById('install-primary-action-btn');
  const closeBtn = document.getElementById('close-install-sheet-btn');
  const dismissBtn = document.getElementById('install-dismiss-today-btn');
  const shareBtn = document.getElementById('open-share-btn');

  function getShareInstallUrl() {
    const u = new URL(window.location.href);
    u.searchParams.set('install', '1');
    return u.toString();
  }

  function renderInstallSheetContent() {
    if (!body || !primaryBtn) return;
    primaryBtn.classList.add('hidden');
    primaryBtn.onclick = null;

    if (isStandalone) {
      body.innerHTML = `<div class="p-3 rounded-2xl bg-[#E8F3EE] border border-[#B7D6C7] text-[#1F563E] font-semibold">이미 홈 화면에 앱으로 설치되어 있어요!</div>`;
      return;
    }

    if (isInApp) {
      if (isAndroid) {
        const cleanUrl = window.location.href.replace(/^https?:\/\//, '');
        const scheme = window.location.protocol === 'http:' ? 'http' : 'https';
        const intentUrl = `intent://${cleanUrl}#Intent;scheme=${scheme};package=com.android.chrome;end`;
        body.innerHTML = `
          <div class="p-3 rounded-2xl bg-[#FBECE9] border border-[#E7C2B9] text-[#A63621] font-semibold">
            카카오톡·인스타 등 인앱 브라우저에서는 홈 화면 추가가 막혀 있어요.
          </div>
          <p>아래 버튼을 눌러 <strong>Chrome으로 열면</strong> 바로 앱처럼 설치할 수 있습니다.</p>
        `;
        primaryBtn.textContent = 'Chrome으로 열기';
        primaryBtn.classList.remove('hidden');
        primaryBtn.onclick = () => { window.location.href = intentUrl; };
      } else {
        body.innerHTML = `
          <div class="p-3 rounded-2xl bg-[#FBECE9] border border-[#E7C2B9] text-[#A63621] font-semibold">
            인앱 브라우저에서는 ‘홈 화면에 추가’ 메뉴가 보이지 않아요.
          </div>
          <ol class="space-y-1.5 list-decimal pl-5">
            <li>우측 하단(또는 상단) <strong>⋯ / 공유 버튼</strong>을 눌러 <strong>‘Safari로 열기’</strong>를 선택하세요.</li>
            <li>Safari가 열리면 하단 <strong>공유(□↑) → ‘홈 화면에 추가’</strong>를 누르면 끝!</li>
          </ol>
        `;
      }
      return;
    }

    if (isIOS) {
      body.innerHTML = `
        <p>아이폰(Safari)에서는 아래 2단계만 누르면 앱처럼 바로 열립니다.</p>
        <ol class="space-y-1.5 list-decimal pl-5 bg-white rounded-2xl border border-[#E8E2D8] p-3">
          <li>화면 하단 가운데 <strong>공유 버튼(□↑)</strong>을 누르세요.</li>
          <li>아래로 내려 <strong>‘홈 화면에 추가’ → ‘추가’</strong>를 누르세요.</li>
        </ol>
      `;
      return;
    }

    if (deferredInstallPrompt) {
      body.innerHTML = `
        <p>아래 버튼 한 번이면 기기 홈 화면에 바로 설치되어 오프라인에서도 빠르게 열립니다.</p>
      `;
      primaryBtn.textContent = '앱으로 설치하기';
      primaryBtn.classList.remove('hidden');
      primaryBtn.onclick = async () => {
        if (!deferredInstallPrompt) return;
        deferredInstallPrompt.prompt();
        const choice = await deferredInstallPrompt.userChoice;
        if (choice && choice.outcome === 'accepted') {
          showToast('홈 화면에 추가되었어요!');
        }
        deferredInstallPrompt = null;
        closeInstallSheet();
      };
      return;
    }

    body.innerHTML = `
      <p>브라우저 메뉴(<strong>⋮</strong>)에서 <strong>‘홈 화면에 추가’</strong> 또는 <strong>‘앱 설치’</strong>를 선택하면 앱처럼 바로 열립니다.</p>
      <div class="p-3 rounded-2xl bg-white border border-[#E8E2D8] text-[11px] text-[#666E68]">
        설치 없이 웹으로 둘러보셔도 학습 진도와 명식 보관함은 이 기기에 안전하게 저장됩니다.
      </div>
    `;
  }

  function openInstallSheet() {
    if (!modal) return;
    renderInstallSheetContent();
    modal.classList.remove('hidden');
  }
  function closeInstallSheet() {
    if (!modal) return;
    modal.classList.add('hidden');
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (modal && !modal.classList.contains('hidden')) {
      renderInstallSheetContent();
    }
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    closeInstallSheet();
    showToast('홈 화면에 앱으로 설치되었어요!');
  });

  closeBtn?.addEventListener('click', closeInstallSheet);
  dismissBtn?.addEventListener('click', closeInstallSheet);
  modal?.addEventListener('click', (e) => { if (e.target.id === 'install-sheet-modal') closeInstallSheet(); });

  shareBtn?.addEventListener('click', async () => {
    const shareUrl = getShareInstallUrl();
    const shareData = {
      title: '사주책갈피',
      text: '사주책갈피로 하루 10분씩 쉽고 재미있게 사주를 배워 보세요! 링크를 열면 홈 화면 추가 안내가 바로 뜹니다.',
      url: shareUrl
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return;
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('설치 안내 공유 링크를 복사했어요! (?install=1)');
    } catch {
      openInstallSheet();
    }
  });

  // Auto-open install sheet when opened via shared ?install=1 link (and not already installed)
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('install') === '1' && !isStandalone) {
      setTimeout(openInstallSheet, 400);
    }
  } catch {}

  window.openInstallSheet = openInstallSheet;
  window.getShareInstallUrl = getShareInstallUrl;
})();


// === v23 Deep Reading & 2026-2028 Seun Timeline Helper ===
function buildV23DeepReadingHTML(chart) {
  if (!chart || !chart.dayStem || !chart.monthBranch) return '';
  const els = chart.elements || { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
  const dEl = STEM_EL[chart.dayStem];
  const mBr = chart.monthBranch;
  const seasonMap = {
    '寅': { s: '초봄', c: '서늘하고 싹이 트는 시기', need: 'fire', tip: '따뜻한 기운과 밝은 리듬을 더하면 흐름이 부드러워집니다.' },
    '卯': { s: '한봄', c: '온화하고 생기가 퍼지는 시기', need: 'fire', tip: '햇살 같은 표현력과 활력을 살리면 기운이 맑아집니다.' },
    '辰': { s: '늦봄', c: '따뜻하고 습기가 머무는 환절기', need: 'wood', tip: '답답함을 풀고 새 바람을 들이는 루틴이 도움이 됩니다.' },
    '巳': { s: '초여름', c: '열기가 오르기 시작하는 시기', need: 'water', tip: '과열을 식히는 수분·휴식·저녁 정리가 균형을 지켜줍니다.' },
    '午': { s: '한여름', c: '열기와 에너지가 정점인 시기', need: 'water', tip: '충분한 휴식과 차분한 수렴 시간이 판단력을 맑게 합니다.' },
    '未': { s: '늦여름', c: '뜨겁고 건조한 기운이 머무는 환절기', need: 'water', tip: '여백을 두고 서두르지 않는 호흡이 컨디션을 안정시킵니다.' },
    '申': { s: '초가을', c: '서늘한 기운이 들며 정리되는 시기', need: 'fire', tip: '딱딱해지지 않도록 온기와 유머, 가벼운 움직임을 챙겨보세요.' },
    '酉': { s: '한가을', c: '맑고 단정하며 기운이 모이는 시기', need: 'fire', tip: '따뜻한 빛과 대화, 부드러운 소통이 긴장을 풀어줍니다.' },
    '戌': { s: '늦가을', c: '건조하고 차가워지기 직전의 환절기', need: 'water', tip: '촉촉한 여유와 수면·수분 관리를 챙기면 기운이 편안합니다.' },
    '亥': { s: '초겨울', c: '차가운 물 기운이 깊어지는 시기', need: 'fire', tip: '햇볕 쬐기, 따뜻한 차, 규칙적인 아침 리듬이 큰 힘입니다.' },
    '子': { s: '한겨울', c: '가장 차갑고 응축된 시기', need: 'fire', tip: '몸과 마음을 데우는 밝은 색·따뜻한 음식이 조후를 맞춥니다.' },
    '丑': { s: '늦겨울', c: '얼어붙은 땅에 봄을 기다리는 환절기', need: 'fire', tip: '서두르기보다 온기를 모으며 차근차근 준비하는 흐름이 맞습니다.' }
  };
  const sea = seasonMap[mBr] || { s: '사계절', c: '균형을 살피는 시기', need: chart.lowEl || 'water', tip: '부족한 오행의 리듬을 생활에 조금씩 더해 보세요.' };

  const produceMap = { wood: 'water', fire: 'wood', earth: 'fire', metal: 'earth', water: 'metal' };
  const supportEl = produceMap[dEl];
  const mEl = BRANCH_EL[mBr];
  const supportCount = (els[dEl] || 0) + (els[supportEl] || 0);
  const totalCount = chart.charCount || 8;
  const deukryeong = (mEl === dEl || mEl === supportEl);
  const strengthScore = supportCount + (deukryeong ? 1.5 : 0);
  const ratio = strengthScore / (totalCount + 1.5);
  let strengthLabel = '중화(균형형)';
  let strengthDesc = '내 힘과 바깥 자극이 비교적 고르게 맞물려 상황에 따라 유연하게 조율하는 편입니다.';
  if (ratio >= 0.56) {
    strengthLabel = '신강(주도·에너지 풍부)';
    strengthDesc = '자기 중심과 추진력이 뚜렷한 편입니다. 쌓인 기운을 표현·정리·나눔으로 흘려보내면 편안합니다.';
  } else if (ratio <= 0.36) {
    strengthLabel = '신약(감각·유연형)';
    strengthDesc = '주변 환경을 민감하게 읽는 편입니다. 무리해서 버티기보다 나를 돕는 휴식·배움·루틴을 가까이 두면 든든합니다.';
  }

  const luckyGuide = {
    wood: { name: '목(木)', color: '초록·올리브', dir: '동쪽', habit: '아침 산책, 식물 돌보기, 새로운 배움 시작' },
    fire: { name: '화(火)', color: '따뜻한 주황·버건디', dir: '남쪽', habit: '낮 시간 햇볕 쬐기, 밝은 조명, 감정 표현하기' },
    earth: { name: '토(土)', color: '베이지·황토', dir: '중앙', habit: '규칙적인 식사, 공간 정돈, 메모·기록 습관' },
    metal: { name: '금(金)', color: '화이트·실버', dir: '서쪽', habit: '불필요한 물건 비우기, 호흡 정리, 간결한 계획' },
    water: { name: '수(水)', color: '네이비·블랙', dir: '북쪽', habit: '충분한 수면·수분 섭취, 조용한 독서, 저녁 휴식' }
  };
  const yongEl = chart.lowEl || sea.need;
  const lg = luckyGuide[yongEl] || luckyGuide.water;
  const elCountsSafe = chart.elements || {};
  let seaAuxEl = sea.need;
  if ((elCountsSafe[seaAuxEl] || 0) >= 3) {
    const lowAlt = ['wood', 'fire', 'earth', 'metal', 'water']
      .filter(k => k !== yongEl && (elCountsSafe[k] || 0) < 3)
      .sort((a, b) => (elCountsSafe[a] || 0) - (elCountsSafe[b] || 0))[0];
    if (lowAlt) seaAuxEl = lowAlt;
  }
  const seaLg = luckyGuide[seaAuxEl] || luckyGuide.fire;

  // Count ten gods from pillars (excluding day stem)
  const tgCount = {};
  (chart.pillars || []).forEach(p => {
    if (!p.stem) return;
    if (p.label !== '일주' && p.tenStem && p.tenStem !== '미상') {
      tgCount[p.tenStem] = (tgCount[p.tenStem] || 0) + 1;
    }
    if (p.tenBranch && p.tenBranch !== '미상') {
      tgCount[p.tenBranch] = (tgCount[p.tenBranch] || 0) + 1;
    }
  });
  const grp = {
    self: (tgCount['비견'] || 0) + (tgCount['겁재'] || 0),
    out: (tgCount['식신'] || 0) + (tgCount['상관'] || 0),
    wealth: (tgCount['편재'] || 0) + (tgCount['정재'] || 0),
    power: (tgCount['편관'] || 0) + (tgCount['정관'] || 0),
    resource: (tgCount['편인'] || 0) + (tgCount['정인'] || 0)
  };
  const axisPersonality = grp.self >= 2
    ? '스스로 기준을 세우고 직접 경험해야 납득하는 기질이 강합니다. 자기 속도를 존중받을 때 가장 안정적입니다.'
    : grp.out >= 2
      ? '생각과 감각을 말·글·움직임으로 자연스럽게 풀어내는 편입니다. 답답한 틀보다 숨 쉴 틈이 있는 환경이 잘 맞습니다.'
      : grp.resource >= 2
        ? '이해와 성찰을 먼저 거쳐 움직이는 차분한 기질입니다. 조용히 정리할 시간이 쌓일수록 선택이 단단해집니다.'
        : '한쪽으로 치우치지 않고 상황에 맞게 기질을 조절하는 편입니다. 작은 일상 루틴이 중심을 잘 잡아 줍니다.';
  const axisWealth = grp.wealth >= 2
    ? '흐름과 현실 감각이 살아 있어 소비·저축 계획을 세울 때 결과를 빠르게 체감합니다. 큰 한 방보다 꾸준한 분배가 유리합니다.'
    : grp.out >= 2
      ? '아이디어와 손재주, 꾸준한 활동이 자연스럽게 생활의 풍요로 이어지는 구조입니다. 쓰임과 휴식의 균형을 챙기면 좋습니다.'
      : '돈 자체보다 생활의 안정과 마음의 여유를 우선하는 편입니다. 자동 저축처럼 손이 덜 가는 규칙이 잘 맞습니다.';
  const axisRelation = grp.power >= 2
    ? '약속과 신뢰를 중요하게 여겨 관계에서 책임을 잘 지킵니다. 스스로에게 거는 기준이 높다면 가끔은 기대를 내려놓아도 괜찮습니다.'
    : grp.self >= 2
      ? '가까운 사이일수록 서로의 영역을 존중해 줄 때 관계가 오래 편안합니다. 솔직한 대화가 오해를 줄입니다.'
      : grp.resource >= 2
        ? '상대의 마음을 깊게 살피고 배려하는 다정한 면이 돋보입니다. 내 감정도 먼저 표현해 주면 관계가 한결 가벼워집니다.'
        : '서로의 다름을 부드럽게 받아들이는 편입니다. 작은 안부와 일상의 공감이 신뢰를 단단히 지켜 줍니다.';

  // 2026-2028 Seun timeline relative to active chart
  const seunYears = [
    { yr: 2026, stem: '丙', branch: '午', hanja: '丙午(병오)', note: '열정과 변화의 속도가 오르는 해' },
    { yr: 2027, stem: '丁', branch: '未', hanja: '丁未(정미)', note: '빛을 다듬고 일상을 정리하는 해' },
    { yr: 2028, stem: '戊', branch: '申', hanja: '戊申(무신)', note: '바탕을 다지며 결실을 수확하는 해' }
  ];
  const gwiinList = CHEON_EUL_MAP[chart.dayStem] || [];
  const CLASH = { '子':'午','午':'子','丑':'未','未':'丑','寅':'申','申':'寅','卯':'酉','酉':'卯','辰':'戌','戌':'辰','巳':'亥','亥':'巳' };
  const COMB = { '子':'丑','丑':'子','寅':'亥','亥':'寅','卯':'戌','戌':'卯','辰':'酉','酉':'辰','巳':'申','申':'巳','午':'未','未':'午' };

  const seunRows = seunYears.map(sy => {
    const tStem = getTenGod(chart.dayStem, sy.stem);
    const tBranch = getTenGod(chart.dayStem, BRANCH_MAIN_STEM[sy.branch]);
    const tags = [];
    if (gwiinList.includes(sy.branch)) tags.push('천을귀인');
    if (CLASH[chart.dayBranch] === sy.branch) tags.push('일지 충(변화)');
    else if (COMB[chart.dayBranch] === sy.branch) tags.push('일지 합(연결)');
    const tagHtml = tags.length ? tags.map(t => `<span class="px-2 py-0.5 rounded-full bg-[#E8F3EE] text-[#2D6A4F] text-[10px] font-bold">${t}</span>`).join(' ') : `<span class="px-2 py-0.5 rounded-full bg-[#FAF8F3] border border-[#E8E2D8] text-[#666E68] text-[10px] font-semibold">무난한 흐름</span>`;
    return `
      <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3 space-y-1.5">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <div class="text-xs sm:text-sm font-bold text-[#1F2421]">${sy.yr}년 · ${sy.hanja}</div>
          <div class="flex items-center gap-1">${tagHtml}</div>
        </div>
        <div class="text-[11px] text-[#48504B]">천간 <b>${tStem}</b> · 지지 <b>${tBranch}</b> — ${sy.note}</div>
      </div>`;
  }).join('');

  return `
    <div data-v23-part="climate" class="bg-white rounded-2xl border border-[#E8E2D8] p-4 sm:p-5 shadow-sm space-y-3">
      <div class="flex items-center justify-between gap-2">
        <h3 class="text-sm sm:text-base font-bold text-[#1F2421]">조후 · 신강약 · 생활 개운법</h3>
        <span class="px-2 py-0.5 rounded-full bg-[#E8F3EE] text-[#2D6A4F] text-[11px] font-bold">${strengthLabel}</span>
      </div>
      <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3 space-y-1.5 text-xs text-[#343B37] leading-relaxed">
        <div><b>계절·조후(${sea.s})</b> — ${sea.c}. ${sea.tip}</div>
        <div><b>기운 균형</b> — ${strengthDesc}</div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
        <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3 space-y-1">
          <div class="text-[11px] font-bold text-[#2D6A4F]">보완 추천 오행 · ${lg.name}</div>
          <div class="text-[#343B37]">색상: ${lg.color} · 방위: ${lg.dir}</div>
          <div class="text-[#666E68]">생활 팁: ${lg.habit}</div>
        </div>
        <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3 space-y-1">
          <div class="text-[11px] font-bold text-[#8A5A1A]">조후 보조 오행 · ${seaLg.name}</div>
          <div class="text-[#343B37]">색상: ${seaLg.color} · 방위: ${seaLg.dir}</div>
          <div class="text-[#666E68]">생활 팁: ${seaLg.habit}</div>
        </div>
      </div>
    </div>

    <div data-v23-part="axes" class="bg-white rounded-2xl border border-[#E8E2D8] p-4 sm:p-5 shadow-sm space-y-3">
      <div class="flex items-center justify-between gap-2">
        <h3 class="text-sm sm:text-base font-bold text-[#1F2421]">십성 기반 3축 심화 풀이</h3>
        <span class="text-[11px] text-[#666E68]">일상 · 생활 언어 기준</span>
      </div>
      <div class="space-y-2 text-xs leading-relaxed">
        <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3"><b class="text-[#1F2421]">성향·리듬</b> — <span class="text-[#343B37]">${axisPersonality}</span></div>
        <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3"><b class="text-[#1F2421]">재물·소비 감각</b> — <span class="text-[#343B37]">${axisWealth}</span></div>
        <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3"><b class="text-[#1F2421]">가까운 관계</b> — <span class="text-[#343B37]">${axisRelation}</span></div>
      </div>
    </div>

    <div data-v23-part="seun" class="bg-white rounded-2xl border border-[#E8E2D8] p-4 sm:p-5 shadow-sm space-y-3">
      <div class="flex items-center justify-between gap-2">
        <h3 class="text-sm sm:text-base font-bold text-[#1F2421]">2026~2028년 3개년 세운 흐름</h3>
        <span class="text-[11px] text-[#666E68]">${escapeAttr(chart.name)}님 일간(${chart.dayStem}) 기준</span>
      </div>
      <div class="space-y-2">${seunRows}</div>
    </div>
  `;
}


// === v27 Jeomsin-style 2027 (丁未) New Year Fortune (Tojeongbigyeol) Helper ===
function buildV27NewYearFortuneHTML(chart) {
  if (!chart || !chart.dayStem || !chart.dayBranch) return '';
  const ds = chart.dayStem;
  const db = chart.dayBranch;
  const els = chart.elements || { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
  const gwiinList = CHEON_EUL_MAP[ds] || [];
  const CLASH = { '子':'午','午':'子','丑':'未','未':'丑','寅':'申','申':'寅','卯':'酉','酉':'卯','辰':'戌','戌':'辰','巳':'亥','亥':'巳' };
  const COMB = { '子':'丑','丑':'子','寅':'亥','亥':'寅','卯':'戌','戌':'卯','辰':'酉','酉':'辰','巳':'申','申':'巳','午':'未','未':'午' };
  const WONJIN = { '子':'未','未':'子','丑':'午','午':'丑','寅':'酉','酉':'寅','卯':'申','申':'卯','辰':'亥','亥':'辰','巳':'戌','戌':'巳' };

  const yStemGod = getTenGod(ds, '丁');
  const yBranchGod = getTenGod(ds, BRANCH_MAIN_STEM['未']);
  const isGwiin = gwiinList.includes('未');
  const isDayClash = CLASH[db] === '未';
  const isDayComb = COMB[db] === '未';
  const isDayWonjin = WONJIN[db] === '未';

  const godHeadline = {
    '비견': '나만의 중심을 다지며 속도를 조절하는 해',
    '겁재': '주변과 호흡을 맞추며 선택과 집중을 챙기는 해',
    '식신': '꾸준한 표현과 생활의 즐거움이 열매를 맺는 해',
    '상관': '묵혀 둔 감각과 아이디어가 환하게 빛을 내는 해',
    '편재': '움직임이 활발해지고 새로운 기회가 넓어지는 해',
    '정재': '안정적인 실속과 생활의 바탕이 탄탄해지는 해',
    '편관': '긴장감 속에서 한 단계 단단해지는 성장의 해',
    '정관': '신뢰와 질서가 자리 잡으며 마음이 정돈되는 해',
    '편인': '조용한 성찰과 배움으로 시야가 깊어지는 해',
    '정인': '든든한 도움과 안정적인 배움이 따르는 해'
  };

  const headline = godHeadline[yStemGod] || '균형과 실속을 차근차근 쌓는 해';
  const hasAnyWonjin = (chart.pillars || []).some(p => p.branch && WONJIN[p.branch] === '未');
  const badgeTags = [];
  if (isGwiin) badgeTags.push('천을귀인');
  if (isDayComb) badgeTags.push('일지 육합');
  if (isDayClash) badgeTags.push('일지 충');
  if (isDayWonjin || hasAnyWonjin) badgeTags.push('원진 유의');

  // Dynamic scores (bounded 60~95, grounded in chart balance vs 2027 丁未 fire/earth)
  const clamp = (n) => Math.max(60, Math.min(95, Math.round(n)));
  const fireLoad = els.fire || 0;
  const earthLoad = els.earth || 0;
  const wealthBase = ['정재','편재','식신','상관'].includes(yBranchGod) ? 84 : 74;
  const relBase = isGwiin ? 86 : (isDayComb ? 84 : (isDayClash ? 68 : 76));
  const dailyBase = ['정관','정인','식신','비견'].includes(yStemGod) ? 83 : 75;
  const healthBase = (fireLoad >= 3 || earthLoad >= 3) ? 68 : (isDayWonjin ? 70 : 79);

  const scores = [
    {
      label: '재물 · 실속',
      score: clamp(wealthBase + (isGwiin ? 5 : 0) - (isDayClash ? 4 : 0)),
      bar: '#2D6A4F',
      desc: ['정재','편재'].includes(yBranchGod)
        ? '2027년 지지(未)가 재성으로 들어와 고정 지출 관리와 꾸준한 실속 축적에 유리한 흐름입니다. 큰 모험보다 나눠 담는 계획이 잘 맞습니다.'
        : '서두르기보다 생활의 기본 흐름과 예산을 차분히 정리해 두면 하반기로 갈수록 여유가 단단해집니다.'
    },
    {
      label: '관계 · 가정',
      score: clamp(relBase + (isDayComb ? 4 : 0) - (hasAnyWonjin ? 4 : 0)),
      bar: '#C6922B',
      desc: (isGwiin ? '천을귀인의 해로 필요할 때 뜻밖의 배려와 도움을 받기 쉽습니다. ' : '')
        + (isDayWonjin || hasAnyWonjin
          ? '피로가 쌓이면 사소한 말투에 서운함이 길어지기 쉬우니, 중요한 대화는 한 박자 쉬어 부드럽게 건네세요.'
          : '서로의 생활 리듬을 존중하고 작은 안부를 자주 나눌수록 마음이 훨씬 편안해지는 해입니다.')
    },
    {
      label: '일상 · 활동',
      score: clamp(dailyBase + (yStemGod === '상관' || yStemGod === '식신' ? 5 : 0)),
      bar: '#2E5B88',
      desc: '천간 丁화(' + yStemGod + ')의 영향으로 표현하고 정리하는 힘에 불이 붙습니다. 미뤄 둔 계획을 작게 쪼개 실행하면 눈에 보이는 결과가 따릅니다.'
    },
    {
      label: '건강 · 컨디션',
      score: clamp(healthBase + (els.water >= 2 ? 6 : 0)),
      bar: '#C85A32',
      desc: (fireLoad + earthLoad >= 4)
        ? '2027년 丁未의 따뜻하고 마른 기운이 더해져 피로·열감·수면 부족이 오기 쉽습니다. 수분 섭취와 규칙적인 저녁 휴식을 1순위로 두세요.'
        : '계절이 바뀔 때 체력 리듬이 흔들리지 않도록 가벼운 산책과 충분한 수면으로 기본 컨디션을 지켜 주면 무난합니다.'
    }
  ];

  // 2027 (丁未年) solar months (절기 기준 2월 壬寅 ~ 다음해 1월 癸丑)
  const months = [
    { m: '1월(양력)', gan: '辛', zhi: '丑', season: '겨울 끝', tip: '연초 지출과 일정을 정리하며 차분히 숨을 고르는 달' },
    { m: '2월', gan: '壬', zhi: '寅', season: '초봄', tip: '새 흐름이 열리는 시기, 가볍게 방향을 잡고 움직여 보세요' },
    { m: '3월', gan: '癸', zhi: '卯', season: '한봄', tip: '감각과 소통이 살아나니 가까운 사람과 대화를 늘려 보세요' },
    { m: '4월', gan: '甲', zhi: '辰', season: '늦봄', tip: '할 일이 겹치기 쉬우니 완벽주의를 덜고 우선순위만 챙기세요' },
    { m: '5월', gan: '乙', zhi: '巳', season: '초여름', tip: '열기와 활동량이 오르므로 체력 안배와 수분 관리가 핵심입니다' },
    { m: '6월', gan: '丙', zhi: '午', season: '한여름', tip: '기운이 가장 뜨거운 달, 중요한 결정은 하루 미뤄도 늦지 않습니다' },
    { m: '7월', gan: '丁', zhi: '未', season: '늦여름', tip: '해의 기운이 겹쳐 예민해지기 쉬우니 휴식과 말조심을 먼저 챙기세요' },
    { m: '8월', gan: '戊', zhi: '申', season: '초가을', tip: '분위기가 한결 시원해지며 밀린 일을 정돈하기 좋은 달입니다' },
    { m: '9월', gan: '己', zhi: '酉', season: '한가을', tip: '실속을 다듬고 꼼꼼하게 마무리할수록 마음이 편안해집니다' },
    { m: '10월', gan: '庚', zhi: '戌', season: '늦가을', tip: '무리한 확장보다 지금 가진 리듬을 단단히 지키는 편이 유리합니다' },
    { m: '11월', gan: '辛', zhi: '亥', season: '초겨울', tip: '긴장이 풀리며 회복하는 흐름, 조용한 취미와 수면을 챙겨 보세요' },
    { m: '12월', gan: '壬', zhi: '子', season: '한겨울', tip: '한 해를 차분히 돌아보고 다음 해를 준비하기 좋은 정리의 달입니다' }
  ];

  const monthRows = months.map(mo => {
    const tG = getTenGod(ds, mo.gan);
    const tZ = getTenGod(ds, BRANCH_MAIN_STEM[mo.zhi]);
    const tags = [];
    if (gwiinList.includes(mo.zhi)) tags.push('귀인');
    if (CLASH[db] === mo.zhi) tags.push('충');
    else if (COMB[db] === mo.zhi) tags.push('합');
    if (WONJIN[db] === mo.zhi) tags.push('원진');
    const tagHtml = tags.map(t => `<span class="px-1.5 py-0.5 rounded-full text-[10px] font-bold ${t === '귀인' || t === '합' ? 'bg-[#E8F3EE] text-[#2D6A4F]' : 'bg-[#FAF0E8] text-[#8A5A1A]'}">${t}</span>`).join(' ');
    return `
      <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-2.5 flex items-start justify-between gap-2 text-xs">
        <div class="space-y-0.5 min-w-0">
          <div class="font-bold text-[#1F2421]">${mo.m} · ${mo.gan}${mo.zhi}월 <span class="font-normal text-[11px] text-[#666E68]">(${tG}·${tZ})</span></div>
          <div class="text-[11px] text-[#48504B] leading-snug">${mo.tip}</div>
        </div>
        <div class="flex items-center gap-1 shrink-0 pt-0.5">${tagHtml}</div>
      </div>`;
  }).join('');

  const lowEl = chart.lowEl || 'water';
  const luckyTips = {
    wood: ['아침 햇살 받으며 짧은 숲길·공원 산책하기', '올리브·초록 계열 소품이나 식물 가까이 두기', '미뤄 둔 배움을 하루 10분만 작게 시작하기'],
    fire: ['낮 시간 창가에서 햇볕 쬐며 기분 환기하기', '답답한 감정은 혼자 삼키지 말고 따뜻하게 표현하기', '저녁 공간을 은은하고 밝은 조명으로 정돈하기'],
    earth: ['식사·취침 시간을 일정하게 맞추어 생활 리듬 고정하기', '하루 끝에 머릿속 생각을 노트에 3줄만 적고 덮기', '베이지·웜그레이 톤으로 집 안 시선을 차분하게 정리하기'],
    metal: ['안 쓰는 물건이나 복잡한 일정 하나씩 가볍게 비우기', '결정이 필요할 때 기준을 3가지로 단순화하기', '화이트·실버 톤의 깔끔한 정돈 루틴 유지하기'],
    water: ['미지근한 물 자주 마시고 취침 전 따뜻한 휴식 갖기', '밤늦게 중요한 대화·메시지는 다음 날 아침으로 미루기', '네이비·차콜 톤 소품과 조용한 독서로 열 식히기']
  };
  const tips = luckyTips[lowEl] || luckyTips.water;

  const badgeHtml = badgeTags.map(t => `<span class="px-2 py-0.5 rounded-full bg-white/20 text-white text-[10px] font-bold">${t}</span>`).join(' ');

  return `
    <div id="v27-fortune-card" class="bg-white rounded-2xl border border-[#E8E2D8] overflow-hidden shadow-sm">
      <div class="bg-[#2D6A4F] text-white p-4 sm:p-5 space-y-2">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <span class="text-[11px] font-bold opacity-90">2027년 정미(丁未)년 · 신년운세</span>
          <div class="flex items-center gap-1 flex-wrap">${badgeHtml}</div>
        </div>
        <h3 class="text-base sm:text-lg font-bold leading-snug">${escapeAttr(chart.name)}님의 2027년: ${headline}</h3>
        <p class="text-xs opacity-90 leading-relaxed">일간 <b>${ds}</b> 기준 천간 <b>丁(${yStemGod})</b> · 지지 <b>未(${yBranchGod})</b>의 해입니다.${isGwiin ? ' 원국 기준 천을귀인이 겹쳐 어려울 때 돕는 손길이 따르기 좋습니다.' : ''}</p>
      </div>

      <div class="p-4 sm:p-5 space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          ${scores.map(sc => `
            <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3 space-y-1.5">
              <div class="flex items-center justify-between text-xs">
                <span class="font-bold text-[#1F2421]">${sc.label}</span>
                <span class="font-bold text-[#2D6A4F]">${sc.score}점</span>
              </div>
              <div class="w-full h-1.5 rounded-full bg-[#E8E2D8] overflow-hidden">
                <div class="h-full rounded-full" style="width:${sc.score}%;background:${sc.bar};"></div>
              </div>
              <p class="text-[11px] text-[#48504B] leading-relaxed">${sc.desc}</p>
            </div>
          `).join('')}
        </div>

        <details class="rounded-xl border border-[#E8E2D8] bg-white overflow-hidden">
          <summary class="px-3.5 py-2.5 bg-[#FAF8F3] cursor-pointer text-xs font-bold text-[#1F2421] flex items-center justify-between">
            <span>2027년 1~12월 월별 흐름 펼쳐보기</span>
            <span class="text-[11px] font-semibold text-[#2D6A4F]">절기 기준</span>
          </summary>
          <div class="p-3 grid grid-cols-1 sm:grid-cols-2 gap-2">${monthRows}</div>
        </details>

        <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3.5 space-y-1.5">
          <div class="text-xs font-bold text-[#2D6A4F]">2027년 실전 개운법 3가지 (${EL_NAME[lowEl]} 보완 중심)</div>
          <ul class="space-y-1 text-xs text-[#343B37] leading-relaxed">
            ${tips.map((t, i) => `<li><b>${i + 1}.</b> ${t}</li>`).join('')}
          </ul>
          <p class="text-[10px] text-[#666E68] pt-1">※ 전통 명리 풀이를 일상 리듬으로 풀어낸 참고 가이드입니다.</p>
        </div>
      </div>
    </div>
  `;
}


// === v29 Integrated Manseoryeok Summary Table (PDF 1p style) ===
function buildV29IntegratedManseoryeokHTML(chart) {
  if (!chart || !chart.pillars || !chart.dayStem) return '';
  const ordered = (chart.pillars[0] && chart.pillars[0].label === '연주')
    ? [...chart.pillars].reverse()
    : [...chart.pillars];
  while (ordered.length < 4) ordered.unshift({ label: '시주', stem: '', branch: '', tenStem: '-', tenBranch: '-' });

  const EL_BG = {
    wood:  'bg-[#E8F3EE] text-[#1E563E]',
    fire:  'bg-[#FDF0ED] text-[#9E3F24]',
    earth: 'bg-[#FAF3E0] text-[#7D5817]',
    metal: 'bg-[#F2F4F5] text-[#3F484D]',
    water: 'bg-[#EAF0F7] text-[#23486B]',
  };
  const EL_MAP = {
    '甲':'wood','乙':'wood','寅':'wood','卯':'wood',
    '丙':'fire','丁':'fire','巳':'fire','午':'fire',
    '戊':'earth','己':'earth','辰':'earth','戌':'earth','丑':'earth','未':'earth',
    '庚':'metal','辛':'metal','申':'metal','酉':'metal',
    '壬':'water','癸':'water','亥':'water','子':'water'
  };
  const gwiinList = CHEON_EUL_MAP[chart.dayStem] || [];
  // Day-branch Samhap basis for Dohwa / Yeokma / Hwagae (consistent with app standard)
  const db = chart.dayBranch || '';
  const samhapGroup = (br) => {
    if ('寅午戌'.includes(br)) return { dohwa:'卯', yeokma:'申', hwagae:'戌' };
    if ('申子辰'.includes(br)) return { dohwa:'酉', yeokma:'寅', hwagae:'辰' };
    if ('亥卯未'.includes(br)) return { dohwa:'子', yeokma:'巳', hwagae:'未' };
    if ('巳酉丑'.includes(br)) return { dohwa:'午', yeokma:'亥', hwagae:'丑' };
    return {};
  };
  const shMap = samhapGroup(db);
  const HYEONCHIM = new Set(['甲','申','卯','午','辛']);
  const GWOEGANG = new Set(['庚辰','庚戌','壬辰','壬戌','戊戌','戊辰']);

  const colSinsal = (p) => {
    const tags = [];
    if (p.branch && gwiinList.includes(p.branch)) tags.push('천을귀인');
    if (p.branch && p.branch === shMap.dohwa) tags.push('도화');
    if (p.branch && p.branch === shMap.yeokma) tags.push('역마');
    if (p.branch && p.branch === shMap.hwagae) tags.push('화개');
    if (p.stem && p.branch && GWOEGANG.has(p.stem + p.branch)) tags.push('괴강');
    if (HYEONCHIM.has(p.stem) || HYEONCHIM.has(p.branch)) tags.push('현침');
    return tags.length ? tags.map(t => `<span class="inline-block px-1.5 py-0.5 rounded bg-[#FAF8F3] border border-[#E8E2D8] text-[10px] font-semibold text-[#343B37] m-0.5">${t}</span>`).join('') : '<span class="text-[10px] text-[#9BA39D]">-</span>';
  };

  const branches = ordered.map(p => p.branch || '');
  const colRelations = (idx) => {
    const br = branches[idx];
    if (!br) return '<span class="text-[10px] text-[#9BA39D]">-</span>';
    const hits = [];
    const seen = new Set();
    branches.forEach((other, j) => {
      if (j === idx || !other) return;
      if (inPairList(br, other, BRANCH_CHUNG)) { const k = `충:${br}${other}`; if (!seen.has(k)) { seen.add(k); hits.push(`<span class="inline-block px-1 py-0.5 rounded bg-[#FEF3C7] text-[#92400E] text-[10px] font-bold m-0.5">${br}${other}충</span>`); } }
      if (pairKey(br, other, BRANCH_YUKHAP)) { const k = `합:${br}${other}`; if (!seen.has(k)) { seen.add(k); hits.push(`<span class="inline-block px-1 py-0.5 rounded bg-[#E8F3EE] text-[#2D6A4F] text-[10px] font-bold m-0.5">${br}${other}합</span>`); } }
      if (inPairList(br, other, BRANCH_WONJIN)) { const k = `원진:${br}${other}`; if (!seen.has(k)) { seen.add(k); hits.push(`<span class="inline-block px-1 py-0.5 rounded bg-[#FDECEA] text-[#9E3F24] text-[10px] font-bold m-0.5">${br}${other}원진</span>`); } }
    });
    return hits.length ? hits.join('') : '<span class="text-[10px] text-[#9BA39D]">-</span>';
  };

  const headerCols = ordered.map(p => `<th class="py-1.5 px-1 text-[11px] font-bold text-[#48504B] border-b border-[#E8E2D8]">${p.label}</th>`).join('');
  const stemCols = ordered.map(p => {
    if (!p.stem) return `<td class="py-2 px-1 border-b border-[#E8E2D8] text-xs text-[#9BA39D]">미상</td>`;
    const cls = EL_BG[EL_MAP[p.stem]] || 'bg-[#FAF8F3] text-[#1F2421]';
    const ko = (CHAR_INFO[p.stem] && CHAR_INFO[p.stem].ko) || '';
    const tg = p.label === '일주' ? '일간(나)' : (p.tenStem || '-');
    return `<td class="p-1 border-b border-[#E8E2D8]"><div class="rounded-lg py-2 px-1 ${cls}"><div class="hanja text-xl font-bold leading-none">${p.stem}</div><div class="text-[10px] mt-1 font-semibold opacity-90">${ko} · ${tg}</div></div></td>`;
  }).join('');
  const branchCols = ordered.map(p => {
    if (!p.branch) return `<td class="py-2 px-1 border-b border-[#E8E2D8] text-xs text-[#9BA39D]">미상</td>`;
    const cls = EL_BG[EL_MAP[p.branch]] || 'bg-[#FAF8F3] text-[#1F2421]';
    const ko = (CHAR_INFO[p.branch] && CHAR_INFO[p.branch].ko) || '';
    const tg = p.tenBranch || '-';
    return `<td class="p-1 border-b border-[#E8E2D8]"><div class="rounded-lg py-2 px-1 ${cls}"><div class="hanja text-xl font-bold leading-none">${p.branch}</div><div class="text-[10px] mt-1 font-semibold opacity-90">${ko} · ${tg}</div></div></td>`;
  }).join('');
  const jjCols = ordered.map(p => {
    const jj = p.branch ? (JIJANGGAN[p.branch] || '-') : '-';
    return `<td class="py-1.5 px-1 border-b border-[#E8E2D8] text-[10px] hanja text-[#343B37]">${jj}</td>`;
  }).join('');
  const stCols = ordered.map(p => {
    const st = (p.branch && typeof calcTwelveStage === 'function') ? calcTwelveStage(chart.dayStem, p.branch) : null;
    return `<td class="py-1.5 px-1 border-b border-[#E8E2D8] text-[11px] font-bold text-[#2D6A4F]">${st ? st.name : '-'}</td>`;
  }).join('');
  const sinCols = ordered.map(p => `<td class="py-1.5 px-0.5 border-b border-[#E8E2D8] align-top">${colSinsal(p)}</td>`).join('');
  const relCols = ordered.map((_, i) => `<td class="py-1.5 px-0.5 align-top">${colRelations(i)}</td>`).join('');

  return `
    <div id="v29-integrated-chart" class="bg-white rounded-2xl border border-[#E8E2D8] overflow-hidden shadow-sm">
      <div class="bg-[#2D6A4F] text-white px-4 py-2.5 flex items-center justify-between gap-2">
        <span class="text-xs sm:text-sm font-bold">한 장으로 보는 통합 만세력 표</span>
        <span class="text-[10px] bg-white/15 px-2 py-0.5 rounded-full">시주 ← 연주</span>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-center border-collapse">
          <thead class="bg-[#FAF8F3]">
            <tr><th class="py-1.5 px-1.5 text-[10px] font-bold text-[#666E68] border-b border-[#E8E2D8] w-14">구분</th>${headerCols}</tr>
          </thead>
          <tbody>
            <tr><th class="text-[10px] font-bold text-[#666E68] bg-[#FAF8F3] border-b border-[#E8E2D8]">천간</th>${stemCols}</tr>
            <tr><th class="text-[10px] font-bold text-[#666E68] bg-[#FAF8F3] border-b border-[#E8E2D8]">지지</th>${branchCols}</tr>
            <tr><th class="text-[10px] font-bold text-[#666E68] bg-[#FAF8F3] border-b border-[#E8E2D8]">지장간</th>${jjCols}</tr>
            <tr><th class="text-[10px] font-bold text-[#666E68] bg-[#FAF8F3] border-b border-[#E8E2D8]">12운성</th>${stCols}</tr>
            <tr><th class="text-[10px] font-bold text-[#666E68] bg-[#FAF8F3] border-b border-[#E8E2D8]">신살·귀인</th>${sinCols}</tr>
            <tr><th class="text-[10px] font-bold text-[#666E68] bg-[#FAF8F3]">합·충·원진</th>${relCols}</tr>
          </tbody>
        </table>
      </div>
      <div class="px-3.5 py-2 bg-[#FAF8F3] border-t border-[#E8E2D8] text-[10px] text-[#666E68] flex flex-wrap items-center justify-between gap-1">
        <span>※ 도화·역마·화개는 일지(${db || '-'}) 삼합 기준으로 통일 표기했습니다.</span>
        <button type="button" data-jump-lesson="lv1-5" class="text-[#2D6A4F] font-bold hover:underline cursor-pointer">합·충 원리 배우기 →</button>
      </div>
    </div>
  `;
}

// === v29 2027 (丁未) Storytelling Accordion Cards (4-part warm teacher tone) ===
function buildV29SeunAccordionHTML(chart) {
  if (!chart || !chart.dayStem || !chart.dayBranch) return '';
  const ds = chart.dayStem;
  const db = chart.dayBranch;
  const dEl = STEM_EL[ds] || 'wood';
  const tS = getTenGod(ds, '丁');
  const tB = getTenGod(ds, BRANCH_MAIN_STEM['未']);
  const gwiinList = CHEON_EUL_MAP[ds] || [];
  const hasGwiin = gwiinList.includes('未');
  const hasChung = inPairList(db, '未', BRANCH_CHUNG);
  const hasYuk = !!pairKey(db, '未', BRANCH_YUKHAP);
  const hasWonjin = inPairList(db, '未', BRANCH_WONJIN);
  const lowEl = chart.lowEl || 'water';

  const metaphorByEl = {
    wood:  { icon: '🕯️', title: '다듬어진 나무에 따뜻한 등불이 켜지는 해', story: '2027년 정미(丁未)년은 잘 자란 나무(木)가 은은한 등불(丁火)과 넓은 들판(未土)을 만나는 그림입니다. 그동안 안쪽에서 차분히 쌓아 온 실력과 경험이 눈에 보이는 결과로 드러나기 좋은 흐름이에요.' },
    fire:  { icon: '☀️', title: '겹친 빛을 모아 한 방향으로 비추는 해', story: '같은 불(丁火) 기운이 더해지는 정미년은 여러 갈래로 흩어지던 에너지를 한곳에 모으기 좋은 해입니다. 의욕이 넘치는 만큼 속도를 살짝 조절하면 훨씬 단단한 성취로 이어집니다.' },
    earth: { icon: '🌾', title: '따뜻한 햇볕 아래 터전을 다지는 해', story: '흙(土)의 기운을 지닌 명식에게 정미년은 단단한 대지 위에 따뜻한 볕이 내려앉는 모습입니다. 크게 벌이기보다 지금 가진 생활 기반과 루틴을 정돈하며 내실을 키우는 데 유리해요.' },
    metal: { icon: '✨', title: '불빛에 다듬어져 제 빛을 찾는 보석의 해', story: '쇠와 보석(金) 기운이 丁화(등불)를 만나는 정미년은 원석이 정교하게 연마되어 선명한 빛을 내는 흐름입니다. 나의 기준과 전문성을 부드러운 표현으로 다듬으면 주변의 신뢰가 자연스럽게 따라옵니다.' },
    water: { icon: '🌅', title: '잔잔한 물결 위로 따뜻한 온기가 스미는 해', story: '차분한 물(水) 기운을 품은 명식에게 정미년은 새벽 물안개 위로 따뜻한 해가 떠오르는 그림입니다. 머릿속 생각만 굴리기보다 현실적인 목표와 생활 감각을 하나씩 실천에 옮기기 좋은 해예요.' }
  };
  const m = metaphorByEl[dEl] || metaphorByEl.wood;

  const relTag = hasGwiin
    ? '천을귀인(未)이 세운으로 들어와 도움과 귀한 인연의 창이 열리는 시기입니다.'
    : hasYuk
      ? `일지(${db})와 未가 육합으로 이어져 가까운 협력과 연결이 부드럽게 맞물리는 해입니다.`
      : hasChung
        ? `일지(${db})와 未가 충으로 마주해 환경·리듬에 크고 작은 전환이 찾아오는 해입니다.`
        : hasWonjin
          ? `일지(${db})와 未가 원진으로 스쳐 피로할 때 예민함이 올라오기 쉬운 해입니다.`
          : `원국의 일지(${db})와 큰 충돌 없이 무난하게 흘러가, 내 속도를 지키며 쌓아가기 좋은 해입니다.`;

  const elAdvice = {
    wood:  '초록 산책·식물 가꾸기·새로운 배움의 첫 줄 시작하기',
    fire:  '낮 햇볕 쬐기·감정을 솔직하게 한 마디 표현하기',
    earth: '규칙적인 식사·공간 비우고 정리하기·짧은 메모 습관',
    metal: '불필요한 일정 줄이기·호흡 정리·단정한 우선순위 세우기',
    water: '충분한 수면·수분 챙기기·저녁 20분 조용한 휴식'
  };

  const wealthHeadline = (tB.includes('재') || tS.includes('재'))
    ? '새는 구멍을 막으면 알차게 쌓이는 해'
    : (tB.includes('식') || tB.includes('상') || tS.includes('식') || tS.includes('상'))
      ? '아이디어와 손재주가 실속으로 이어지는 해'
      : '무리한 확장보다 고정 지출과 문서를 챙길 해';

  const relHeadline = hasWonjin
    ? '가까운 사이일수록 말의 온도를 반 박자 늦춰요'
    : hasChung
      ? '변화가 많은 해, 생활 리듬과 수면부터 지켜요'
      : hasYuk
        ? '함께 호흡을 맞출수록 마음이 편안해지는 해'
        : '서로의 속도를 존중하며 잔잔한 신뢰를 쌓는 해';

  const cards = [
    {
      icon: m.icon,
      sub: '총운 · 물상',
      title: m.title,
      hook: m.story,
      basis: `일간 <strong>${ds}</strong> 기준 2027년은 천간 <strong>丁(${tS})</strong> · 지지 <strong>未(${tB})</strong>의 해입니다. ${relTag}`,
      reality: hasGwiin
        ? '든든한 귀인 기운이 들어와도 체력이 방전되면 좋은 기회를 놓치기 쉽습니다. 잘되는 흐름일수록 일정을 80% 선으로 관리해 보세요.'
        : '바깥 흐름이 빠를 때 억지로 따라가기보다, 내가 꾸준히 밀어붙일 수 있는 한 가지 주제를 정하면 만족도가 훨씬 높아집니다.',
      tip: `오늘부터 ${EL_NAME[lowEl]} 기운 채우기 — ${elAdvice[lowEl] || elAdvice.water}`,
      lessonId: 'lv1-4',
      lessonLabel: '십성으로 한 해 흐름 읽기 →'
    },
    {
      icon: '💰',
      sub: '재물 · 문서',
      title: wealthHeadline,
      hook: '큰 한 방을 노리기보다 들어온 것을 차분히 지키고 정리할 때 가장 든든해지는 한 해입니다.',
      basis: `세운 지지 <strong>未(${tB})</strong>는 현실적인 쓰임과 자리 잡기를 뜻하는 기운입니다. ${hasWonjin || hasChung ? '일지와의 긴장 신호가 있어 큰 금액의 계약·구두 약속은 꼼꼼한 재확인이 필수입니다.' : '크게 흔들리는 기운이 적어 본업과 꾸준한 저축 루틴이 빛을 발합니다.'}`,
      reality: '기분 전환용 소비나 주변 분위기에 휩쓸린 지출이 늘기 쉬운 때이므로, 자동 이체와 비상금 분리가 마음을 편하게 해줍니다.',
      tip: '중요한 결제·계약은 하루 묵혀 두고, 작은 조건까지 한 번 더 소리 내어 읽어 보세요.',
      lessonId: 'lv1-5',
      lessonLabel: '합·충으로 변화 포인트 배우기 →'
    },
    {
      icon: '🌿',
      sub: '관계 · 컨디션',
      title: relHeadline,
      hook: '2027년은 불과 마른 흙의 온기가 겹쳐, 체력과 감정이 쉽게 달아오르거나 건조해질 수 있는 해입니다.',
      basis: `${hasWonjin ? '특히 일지와 원진 관계가 스치므로 피로가 쌓인 저녁 시간의 대화가 예민해지기 쉽습니다.' : hasChung ? '일지와의 충 작용으로 수면 패턴이나 생활 환경이 바뀔 수 있어 체력 안배가 중요합니다.' : '무리하지 않는 한 대인 관계와 컨디션이 안정적인 흐름을 유지합니다.'} 부족한 <strong>${EL_NAME[lowEl]}</strong> 기운이 방어막 역할을 합니다.`,
      reality: '완벽하게 해내려 애쓰기보다 “이 정도면 충분하다”고 선을 그어 주는 태도가 나와 가까운 사람 모두를 지켜 줍니다.',
      tip: '하루가 지친 날엔 긴 설명 대신 따뜻한 물 한 잔과 15분의 휴식으로 먼저 열을 식히세요.',
      lessonId: 'lv1-1',
      lessonLabel: '오행 균형·보완 원리 배우기 →'
    },
    {
      icon: '🗓️',
      sub: '4분기 처방전',
      title: '2027년 계절별 흐름과 한 줄 가이드',
      hook: '한 해의 에너지를 네 계절로 쪼개서 보면, 힘을 줄 시기와 쉬어 갈 시기가 또렷하게 보입니다.',
      basis: '절기 기준으로 초봄부터 늦가을까지 기온과 오행의 결이 달라지며, 각 분기마다 <strong>정리·도전·조율·회복</strong>의 리듬이 바뀝니다.',
      reality: `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 mt-1">
          <div class="rounded-lg bg-[#FAF8F3] border border-[#E8E2D8] p-2"><b>1~3월 (겨울~초봄)</b><br/>방향을 가다듬는 준비기. 큰 결정은 쪼개서 진행하세요.</div>
          <div class="rounded-lg bg-[#FAF8F3] border border-[#E8E2D8] p-2"><b>4~6월 (늦봄~초여름)</b><br/>활동과 지출이 늘어나는 시기. 수면과 우선순위를 꼭 지키세요.</div>
          <div class="rounded-lg bg-[#FAF8F3] border border-[#E8E2D8] p-2"><b>7~9월 (한여름~초가을)</b><br/>열기가 정점인 시기. 중요한 말·메시지는 한 박자 늦춰 보내세요.</div>
          <div class="rounded-lg bg-[#FAF8F3] border border-[#E8E2D8] p-2"><b>10~12월 (늦가을~겨울)</b><br/>흐름을 정리하고 수확하는 시기. 문서·비상금을 단단히 챙기세요.</div>
        </div>`,
      tip: '매 계절이 바뀔 때(입춘·입하·입추·입동 무렵) 올해 목표를 1가지만 다시 골라 보세요.',
      lessonId: 'lv1-3',
      lessonLabel: '지지 12자와 계절 리듬 배우기 →'
    }
  ];

  const htmlCards = cards.map(c => `
    <details class="report-acc bg-white rounded-2xl border border-[#E8E2D8] overflow-hidden shadow-sm">
      <summary class="px-4 py-3.5 cursor-pointer flex items-center justify-between gap-2 hover:bg-[#FAF8F3] transition">
        <div class="flex items-center gap-2.5 min-w-0">
          <span class="text-lg shrink-0">${c.icon}</span>
          <div class="min-w-0">
            <div class="text-[10px] font-bold text-[#2D6A4F]">${c.sub}</div>
            <div class="text-xs sm:text-sm font-bold text-[#1F2421] leading-snug">${c.title}</div>
          </div>
        </div>
        <span class="acc-chev text-xs text-[#666E68] shrink-0">▾</span>
      </summary>
      <div class="px-4 pb-4 pt-2 border-t border-[#E8E2D8] space-y-2.5 text-xs text-[#343B37] leading-relaxed">
        <p class="font-medium text-[#1F2421]">${c.hook}</p>
        <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3 text-[11px] text-[#48504B]">
          <b class="text-[#2D6A4F]">명리 근거:</b> ${c.basis}
        </div>
        <div class="text-[11px] sm:text-xs text-[#343B37]">${c.reality}</div>
        <div class="rounded-xl bg-[#E8F3EE] border border-[#B7DEC9] px-3 py-2 text-[11px] text-[#1E563E]">
          <b>실전 한 줄 처방:</b> ${c.tip}
        </div>
        <div class="flex justify-end pt-0.5">
          <button type="button" data-jump-lesson="${c.lessonId}" class="text-[11px] font-bold text-[#2D6A4F] hover:underline cursor-pointer">${c.lessonLabel}</button>
        </div>
      </div>
    </details>
  `).join('');

  return `
    <div id="v29-seun-accordions" class="space-y-2.5">
      <div class="flex items-center justify-between px-1">
        <div class="text-xs sm:text-sm font-bold text-[#1F2421]">2027년 스토리 해설 카드</div>
        <span class="text-[10px] text-[#666E68]">제목을 눌러 펼쳐 보세요</span>
      </div>
      ${htmlCards}
    </div>
  `;
}


// === v30 Duo (둘의 궁합) 4-Tab Organized View ===
function buildV30DuoSectionHTML(selfChart, spouseChart, commonBranches) {
  if (!selfChart || !spouseChart) return '';
  if (!window.__duoSubTab) window.__duoSubTab = 'duo-chart';
  const validDuo = ['duo-chart', 'duo-chem', 'duo-2027', 'duo-life'];
  if (!validDuo.includes(window.__duoSubTab)) window.__duoSubTab = 'duo-chart';
  const curSub = window.__duoSubTab;

  const nA = escapeAttr(selfChart.name || '나');
  const nB = escapeAttr(spouseChart.name || '상대');
  const dA = CHAR_INFO[selfChart.dayStem] || {};
  const dB = CHAR_INFO[spouseChart.dayStem] || {};
  const bal = buildElementBalanceBars([selfChart, spouseChart]);
  const cross = analyzePairCross(selfChart, spouseChart);
  const aGives = selfChart.elements[spouseChart.lowEl] || 0;
  const bGives = spouseChart.elements[selfChart.lowEl] || 0;

  const getP = (c, lbl) => (c.pillars || []).find(p => p.label === lbl) || { stem: '', branch: '' };
  const pillStr = (c, lbl) => {
    const p = getP(c, lbl);
    return p.stem ? `<span class="hanja font-bold">${p.stem}${p.branch}</span>` : '미상';
  };

  // 2027 (丁未) comparison for both charts
  const yrRel = (c) => {
    const tS = getTenGod(c.dayStem, '丁');
    const tB = getTenGod(c.dayStem, BRANCH_MAIN_STEM['未']);
    const isGwi = (CHEON_EUL_MAP[c.dayStem] || []).includes('未');
    const isChung = inPairList(c.dayBranch, '未', BRANCH_CHUNG);
    const isYuk = !!pairKey(c.dayBranch, '未', BRANCH_YUKHAP);
    const isWon = inPairList(c.dayBranch, '未', BRANCH_WONJIN);
    const badges = [];
    if (isGwi) badges.push('<span class="px-1.5 py-0.5 rounded bg-[#E8F3EE] text-[#2D6A4F] text-[10px] font-bold">천을귀인</span>');
    if (isYuk) badges.push('<span class="px-1.5 py-0.5 rounded bg-[#E8F3EE] text-[#2D6A4F] text-[10px] font-bold">일지 합</span>');
    if (isChung) badges.push('<span class="px-1.5 py-0.5 rounded bg-[#FEF3C7] text-[#92400E] text-[10px] font-bold">일지 충</span>');
    if (isWon) badges.push('<span class="px-1.5 py-0.5 rounded bg-[#FDECEA] text-[#9E3F24] text-[10px] font-bold">일지 원진</span>');
    if (!badges.length) badges.push('<span class="px-1.5 py-0.5 rounded bg-[#FAF8F3] border border-[#E8E2D8] text-[#666E68] text-[10px] font-semibold">무난한 흐름</span>');
    const tip = isChung || isWon
      ? '피로가 쌓이는 날엔 말의 속도를 반 박자 늦추고 휴식부터 챙겨 보세요.'
      : isYuk || isGwi
        ? '서로의 응원과 협력이 좋은 흐름으로 이어지는 해입니다.'
        : '각자 생활 리듬을 존중하며 차분하게 쌓아 가기 좋은 해입니다.';
    return { tS, tB, badges: badges.join(' '), tip, warn: isChung || isWon };
  };
  const rA = yrRel(selfChart);
  const rB = yrRel(spouseChart);

  const tabs = [
    { id: 'duo-chart', label: '나란히 원국' },
    { id: 'duo-chem',  label: '케미·합충' },
    { id: 'duo-2027',  label: '2027·함께운' },
    { id: 'duo-life',  label: '생활·처방' },
  ];

  const barHtml = `
    <div id="duo-subtab-bar" class="bg-white/95 rounded-2xl border border-[#E8E2D8] p-1.5 shadow-sm grid grid-cols-4 gap-1 sticky top-2 z-20">
      ${tabs.map(t => {
        const on = t.id === curSub;
        return `<button type="button" data-duosub-btn="${t.id}" class="duosub-btn flex items-center justify-center py-2.5 px-1 rounded-xl text-[11px] font-bold transition cursor-pointer leading-tight ${on ? 'bg-[#2D6A4F] text-white shadow-sm' : 'bg-[#FAF8F3] text-[#48504B] hover:bg-[#E8F3EE] hover:text-[#2D6A4F]'}">${t.label}</button>`;
      }).join('')}
    </div>
  `;

  // Panel 1: 나란히 원국
  const panelChart = `
    <div data-duosub-panel="duo-chart" class="space-y-4 ${curSub === 'duo-chart' ? '' : 'hidden'}">
      <div class="bg-white rounded-2xl border border-[#E8E2D8] overflow-hidden shadow-sm">
        <div class="bg-[#2D6A4F] text-white px-4 py-2.5 flex items-center justify-between gap-2">
          <span class="text-xs sm:text-sm font-bold">${nA} × ${nB} 나란히 원국 비교</span>
          <span class="text-[10px] bg-white/15 px-2 py-0.5 rounded-full">공통 지지 ${commonBranches.length ? commonBranches.join('·') : '없음'}</span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-center border-collapse text-xs">
            <thead class="bg-[#FAF8F3]">
              <tr>
                <th class="py-2 px-2 text-[11px] font-bold text-[#666E68] border-b border-[#E8E2D8]">구분</th>
                <th class="py-2 px-2 text-[11px] font-bold text-[#1F2421] border-b border-[#E8E2D8]">${nA}님</th>
                <th class="py-2 px-2 text-[11px] font-bold text-[#1F2421] border-b border-[#E8E2D8]">${nB}님</th>
              </tr>
            </thead>
            <tbody>
              <tr><th class="py-2 px-2 text-[11px] bg-[#FAF8F3] text-[#666E68] border-b border-[#E8E2D8] whitespace-nowrap">일간(나)</th><td class="py-2 px-2 border-b border-[#E8E2D8]"><span class="hanja font-bold text-sm">${selfChart.dayStem}</span> · ${dA.ko || ''}</td><td class="py-2 border-b border-[#E8E2D8]"><span class="hanja font-bold text-sm">${spouseChart.dayStem}</span> · ${dB.ko || ''}</td></tr>
              <tr><th class="py-2 px-2 text-[11px] bg-[#FAF8F3] text-[#666E68] border-b border-[#E8E2D8] whitespace-nowrap">시주·일주</th><td class="py-2 px-1.5 border-b border-[#E8E2D8] leading-snug"><span class="whitespace-nowrap">${pillStr(selfChart,'시주')}</span><br><span class="whitespace-nowrap">${pillStr(selfChart,'일주')}</span></td><td class="py-2 px-1.5 border-b border-[#E8E2D8] leading-snug"><span class="whitespace-nowrap">${pillStr(spouseChart,'시주')}</span><br><span class="whitespace-nowrap">${pillStr(spouseChart,'일주')}</span></td></tr>
              <tr><th class="py-2 px-2 text-[11px] bg-[#FAF8F3] text-[#666E68] border-b border-[#E8E2D8] whitespace-nowrap">월주·연주</th><td class="py-2 px-1.5 border-b border-[#E8E2D8] leading-snug"><span class="whitespace-nowrap">${pillStr(selfChart,'월주')}</span><br><span class="whitespace-nowrap">${pillStr(selfChart,'연주')}</span></td><td class="py-2 px-1.5 border-b border-[#E8E2D8] leading-snug"><span class="whitespace-nowrap">${pillStr(spouseChart,'월주')}</span><br><span class="whitespace-nowrap">${pillStr(spouseChart,'연주')}</span></td></tr>
              <tr><th class="py-2 px-2 text-[11px] bg-[#FAF8F3] text-[#666E68] whitespace-nowrap">보완 오행</th><td class="py-2 px-2 font-bold text-[#2D6A4F]">${EL_NAME[selfChart.lowEl] || '-'}</td><td class="py-2 px-2 font-bold text-[#2D6A4F]">${EL_NAME[spouseChart.lowEl] || '-'}</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-[#E8E2D8] p-4 space-y-3 shadow-sm">
        <div class="text-xs sm:text-sm font-bold text-[#1F2421]">두 사람 합산 오행 균형</div>
        ${bal.html || ''}
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
          <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3">
            <div class="text-[11px] font-bold text-[#2D6A4F]">${nB}님 → ${nA}님에게</div>
            <div class="text-[#343B37] mt-1">${nA}님에게 부족한 <b>${EL_NAME[selfChart.lowEl]}</b> 기운을 <b>${bGives}개</b> 품고 있어 ${bGives >= 2 ? '든든한 보완재가 됩니다.' : bGives === 1 ? '잔잔하게 채워 줍니다.' : '함께 생활 습관으로 보태면 좋습니다.'}</div>
          </div>
          <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3">
            <div class="text-[11px] font-bold text-[#2D6A4F]">${nA}님 → ${nB}님에게</div>
            <div class="text-[#343B37] mt-1">${nB}님에게 부족한 <b>${EL_NAME[spouseChart.lowEl]}</b> 기운을 <b>${aGives}개</b> 품고 있어 ${aGives >= 2 ? '든든한 보완재가 됩니다.' : aGives === 1 ? '잔잔하게 채워 줍니다.' : '함께 생활 습관으로 보태면 좋습니다.'}</div>
          </div>
        </div>
      </div>
    </div>
  `;

  // Panel 2: 케미·합충
  const panelChem = `
    <div data-duosub-panel="duo-chem" class="space-y-4 ${curSub === 'duo-chem' ? '' : 'hidden'}">
      ${buildDuoReportHtml(selfChart, spouseChart, commonBranches)}
    </div>
  `;

  // Panel 3: 2027·함께운
  const sharedAlert = (rA.warn && rB.warn)
    ? '두 사람 모두 2027년에 일지가 자극받기 쉬운 해입니다. 중요한 결정과 대화는 컨디션이 맑은 낮 시간대로 옮기면 훨씬 부드럽게 풀립니다.'
    : (rA.warn || rB.warn)
      ? '한 분이 조금 더 예민해지거나 바빠지기 쉬운 해입니다. 다른 한 분이 한 박자 먼저 숨을 고르며 완충재 역할을 해 주면 가정의 리듬이 편안합니다.'
      : '두 사람 모두 큰 충돌 없이 호흡을 맞추기 좋은 2027년입니다. 함께 작은 목표 하나를 세워 차근차근 채워 보세요.';

  const panel2027 = `
    <div data-duosub-panel="duo-2027" class="space-y-4 ${curSub === 'duo-2027' ? '' : 'hidden'}">
      <div class="bg-white rounded-2xl border border-[#E8E2D8] overflow-hidden shadow-sm">
        <div class="bg-[#2D6A4F] text-white px-4 py-3 space-y-0.5">
          <div class="text-[10px] text-white/80 font-semibold">2027년 丁未(정미)년 · 두 사람 동시 보기</div>
          <div class="text-sm font-bold">올해 우리 둘에게 들어오는 기운</div>
        </div>
        <div class="p-4 space-y-3">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3 space-y-1.5">
              <div class="flex items-center justify-between gap-1 flex-wrap">
                <span class="text-xs font-bold text-[#1F2421]">${nA}님 (${selfChart.dayStem}일간)</span>
                <div class="flex gap-1">${rA.badges}</div>
              </div>
              <div class="text-[11px] text-[#343B37]">천간 <b>${rA.tS}</b> · 지지 <b>${rA.tB}</b></div>
              <div class="text-[11px] text-[#48504B] leading-relaxed">${rA.tip}</div>
            </div>
            <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-3 space-y-1.5">
              <div class="flex items-center justify-between gap-1 flex-wrap">
                <span class="text-xs font-bold text-[#1F2421]">${nB}님 (${spouseChart.dayStem}일간)</span>
                <div class="flex gap-1">${rB.badges}</div>
              </div>
              <div class="text-[11px] text-[#343B37]">천간 <b>${rB.tS}</b> · 지지 <b>${rB.tB}</b></div>
              <div class="text-[11px] text-[#48504B] leading-relaxed">${rB.tip}</div>
            </div>
          </div>
          <div class="rounded-xl bg-[#E8F3EE] border border-[#B7DEC9] p-3 text-xs text-[#1E563E] leading-relaxed">
            <b>2027년 둘의 호흡 포인트:</b> ${sharedAlert}
          </div>
        </div>
      </div>
    </div>
  `;

  // Panel 4: 생활·처방 (accordion cards + learning deep links)
  const duoAccCards = [
    {
      icon: '💬',
      sub: '말투 · 갈등',
      title: '서운함이 길어지지 않게 하는 대화 리듬',
      hook: '두 사람은 각자 다른 오행의 온도를 품고 있어, 같은 말도 다르게 들릴 수 있습니다.',
      basis: `${nA}님은 <b>${dA.ko || selfChart.dayStem}</b> 기질, ${nB}님은 <b>${dB.ko || spouseChart.dayStem}</b> 기질로 반응 속도와 표현 방식에 차이가 있습니다.`,
      tip: '중요한 이야기는 “왜 그랬어?”보다 “나는 이 부분이 조심스러웠어”로 시작하고, 밤늦은 시간엔 10분만 이야기한 뒤 다음 날 낮에 마무리해 보세요.'
    },
    {
      icon: '🤝',
      sub: '일정 · 살림',
      title: '각자 잘하는 쪽으로 나누는 현실 역할',
      hook: '모든 일을 반반 똑같이 나누려 하기보다, 지치지 않는 쪽이 맡아 주는 편이 훨씬 오래 편안합니다.',
      basis: `공통 지지(${commonBranches.length ? commonBranches.join('·') : '서로 다른 시야'})를 기준으로 닮은 감각과 보완해야 할 영역이 나뉩니다.`,
      tip: '매달 초 10분만 같이 앉아 고정 지출·가사·휴식 시간을 한 번씩만 조율해도 불필요한 오해가 절반 이상 줄어듭니다.'
    },
    {
      icon: '🌿',
      sub: '함께 개운',
      title: `함께 채우는 부족 오행 (${EL_NAME[selfChart.lowEl]} · ${EL_NAME[spouseChart.lowEl]})`,
      hook: '혼자 억지로 균형을 맞추기보다 둘이 함께 가벼운 습관 하나를 만들면 훨씬 자연스럽습니다.',
      basis: `${nA}님의 보완 오행은 <b>${EL_NAME[selfChart.lowEl]}</b>, ${nB}님의 보완 오행은 <b>${EL_NAME[spouseChart.lowEl]}</b>입니다.`,
      tip: '주말 산책, 따뜻한 차 한 잔, 집 안 조명·소품 색깔 바꾸기처럼 부담 없는 루틴부터 하나만 골라 같이 해 보세요.'
    }
  ].map(c => `
    <details class="report-acc bg-white rounded-2xl border border-[#E8E2D8] overflow-hidden shadow-sm">
      <summary class="px-4 py-3.5 cursor-pointer flex items-center justify-between gap-2 hover:bg-[#FAF8F3] transition">
        <div class="flex items-center gap-2.5 min-w-0">
          <span class="text-lg shrink-0">${c.icon}</span>
          <div class="min-w-0">
            <div class="text-[10px] font-bold text-[#2D6A4F]">${c.sub}</div>
            <div class="text-xs sm:text-sm font-bold text-[#1F2421] leading-snug">${c.title}</div>
          </div>
        </div>
        <span class="acc-chev text-xs text-[#666E68] shrink-0">▾</span>
      </summary>
      <div class="px-4 pb-4 pt-2 border-t border-[#E8E2D8] space-y-2 text-xs text-[#343B37] leading-relaxed">
        <p class="font-medium text-[#1F2421]">${c.hook}</p>
        <div class="rounded-xl bg-[#FAF8F3] border border-[#E8E2D8] p-2.5 text-[11px] text-[#48504B]">${c.basis}</div>
        <div class="rounded-xl bg-[#E8F3EE] border border-[#B7DEC9] px-3 py-2 text-[11px] text-[#1E563E]"><b>실전 한 줄 처방:</b> ${c.tip}</div>
      </div>
    </details>
  `).join('');

  const panelLife = `
    <div data-duosub-panel="duo-life" class="space-y-3 ${curSub === 'duo-life' ? '' : 'hidden'}">
      ${duoAccCards}
      <div class="bg-white rounded-2xl border border-[#E8E2D8] p-4 shadow-sm space-y-2.5">
        <div class="flex items-center justify-between">
          <h3 class="text-xs sm:text-sm font-bold text-[#1F2421]">궁합 원리, 직접 배워 볼까요?</h3>
          <span class="text-[10px] text-[#666E68]">수업 연결</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button type="button" data-jump-lesson="lv1-1" class="text-left px-3 py-2 rounded-xl bg-[#FAF8F3] hover:bg-[#E8F3EE] border border-[#E8E2D8] text-[11px] font-bold text-[#2D6A4F] cursor-pointer">오행 균형 배우기 →</button>
          <button type="button" data-jump-lesson="lv1-4" class="text-left px-3 py-2 rounded-xl bg-[#FAF8F3] hover:bg-[#E8F3EE] border border-[#E8E2D8] text-[11px] font-bold text-[#2D6A4F] cursor-pointer">십성 관계 배우기 →</button>
          <button type="button" data-jump-lesson="lv1-5" class="text-left px-3 py-2 rounded-xl bg-[#FAF8F3] hover:bg-[#E8F3EE] border border-[#E8E2D8] text-[11px] font-bold text-[#2D6A4F] cursor-pointer">합·충·원진 배우기 →</button>
        </div>
      </div>
    </div>
  `;

  return barHtml + panelChart + panelChem + panel2027 + panelLife;
}


// === saju-study v55 : Option A 1.5:8.5 (~52px) Left Rail + Fixed Order & Labels ===
let _v53TodayIdx = 0;
let _v53LastLessonId = null;
let _v53ReportIdx = 0;

function _v53BuildSplit(items, activeIdx, onSelect, splitId) {
  const safeIdx = (activeIdx >= 0 && activeIdx < items.length) ? activeIdx : 0;
  const wrap = document.createElement('div');
  wrap.className = 'v53-split';
  wrap.id = splitId;

  const pane = document.createElement('div');
  pane.className = 'v53-pane';

  const fabWrap = document.createElement('div');
  fabWrap.className = 'v61-fab-wrap';
  fabWrap.setAttribute('aria-label', '섹션 목차');

  const menu = document.createElement('div');
  menu.className = 'v61-fab-menu';
  menu.setAttribute('role', 'menu');

  const fabBtn = document.createElement('button');
  fabBtn.type = 'button';
  fabBtn.className = 'v61-fab-btn';
  fabBtn.setAttribute('aria-expanded', 'false');
  fabBtn.setAttribute('aria-haspopup', 'menu');

  const updateFabLabel = (targetIdx) => {
    const cur = items[targetIdx] || items[0];
    const lbl = cur ? cur.label : '목차';
    fabBtn.innerHTML = `<span>${lbl}</span><span class="v61-fab-count">${targetIdx + 1}/${items.length}</span>`;
  };
  updateFabLabel(safeIdx);

  const buttons = [];
  const groups = [];

  const closeMenu = () => {
    fabWrap.classList.remove('open');
    fabBtn.setAttribute('aria-expanded', 'false');
  };

  fabBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = fabWrap.classList.toggle('open');
    fabBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });

  const onDocClick = (e) => {
    if (!fabWrap.isConnected) {
      document.removeEventListener('click', onDocClick);
      return;
    }
    if (!fabWrap.contains(e.target)) closeMenu();
  };
  document.addEventListener('click', onDocClick);

  const activate = (idx, shouldScroll) => {
    const targetIdx = (idx >= 0 && idx < items.length) ? idx : 0;
    buttons.forEach((b, i) => {
      const isAct = i === targetIdx;
      b.classList.toggle('active', isAct);
      b.setAttribute('aria-pressed', isAct ? 'true' : 'false');
    });
    groups.forEach((g, i) => {
      g.classList.toggle('v53-pane-hidden', i !== targetIdx);
    });
    updateFabLabel(targetIdx);
    closeMenu();
    if (typeof onSelect === 'function') onSelect(targetIdx);
    if (shouldScroll) {
      const rect = wrap.getBoundingClientRect();
      if (rect.top < 56) {
        const y = Math.max(0, window.scrollY + rect.top - 64);
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    }
  };

  items.forEach((item, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'v53-rail-btn' + (idx === safeIdx ? ' active' : '');
    btn.setAttribute('data-v53-idx', String(idx));
    btn.setAttribute('aria-pressed', idx === safeIdx ? 'true' : 'false');
    btn.setAttribute('role', 'menuitem');
    btn.innerHTML = (item.num ? `<span class="v53-rail-num">${item.num}</span>` : '') + `<span class="v53-rail-label">${item.label}</span>`;
    btn.addEventListener('click', () => activate(idx, true));
    menu.appendChild(btn);
    buttons.push(btn);

    const group = document.createElement('div');
    group.className = 'v53-pane-group' + (idx === safeIdx ? '' : ' v53-pane-hidden');
    group.setAttribute('data-v53-pane', String(idx));
    item.nodes.forEach(n => {
      if (n) group.appendChild(n);
    });
    pane.appendChild(group);
    groups.push(group);
  });

  fabWrap.appendChild(menu);
  fabWrap.appendChild(fabBtn);
  wrap.appendChild(pane);
  wrap.appendChild(fabWrap);
  return wrap;
}

function _v55HideDuplicateStepBadge(articleEl) {
  if (!articleEl) return;
  const badges = articleEl.querySelectorAll('span.w-6.h-6.rounded-full, div.w-6.h-6.rounded-full');
  badges.forEach(b => {
    const t = (b.textContent || '').trim();
    if (/^[1-4]$/.test(t)) {
      b.style.display = 'none';
    }
  });
}

function applyV53SplitToToday() {
  const container = document.getElementById('tab-today');
  if (!container || container.querySelector('#v53-today-split')) return;

  // Reset to "1 개념" whenever switching to a different lesson
  let curLessonId = null;
  try {
    if (typeof getCurrentLesson === 'function') {
      const l = getCurrentLesson();
      if (l && l.id) curLessonId = l.id;
    } else if (typeof state !== 'undefined' && state && state.selectedLessonId) {
      curLessonId = state.selectedLessonId;
    }
  } catch (e) {}
  if (!curLessonId) {
    const hdr = container.querySelector('h2, h3');
    if (hdr) curLessonId = (hdr.textContent || '').trim().slice(0, 40);
  }
  if (curLessonId && _v53LastLessonId !== null && curLessonId !== _v53LastLessonId) {
    _v53TodayIdx = 0;
  }
  if (curLessonId) _v53LastLessonId = curLessonId;

  const children = Array.from(container.children);
  const stepArticles = children.filter(el => el.tagName === 'ARTICLE');
  if (stepArticles.length < 4) return;

  const targetArticles = stepArticles.slice(-4);
  targetArticles.forEach(_v55HideDuplicateStepBadge);

  const buckets = [
    { num: '1', label: '개념', nodes: [] },
    { num: '2', label: '대입', nodes: [] },
    { num: '3', label: '운세', nodes: [] },
    { num: '4', label: '퀴즈', nodes: [] },
  ];

  // v55: Keep "오늘의 10분 학습 루틴" banner above split so it's visible on all 4 tabs;
  // distribute remaining cards in natural reading order AFTER each core article where appropriate.
  const tenMin = container.querySelector('#v34-tenmin-routine');
  let routineBanner = null;
  const openQ = [];
  const qaCards = [];
  const compareAndCheck = [];
  const quizExtras = [];

  if (tenMin) {
    Array.from(tenMin.children).forEach(card => {
      const txt = (card.textContent || '').replace(/\s+/g, ' ').trim();
      if (/10분 학습 루틴/.test(txt)) {
        routineBanner = card;
      } else if (/질문 열기/.test(txt)) {
        openQ.push(card);
      } else if (/흔한 오해/.test(txt)) {
        qaCards.push(card);
      } else if (/두 가지 사례 비교|내 사주 1분 체크/.test(txt)) {
        compareAndCheck.push(card);
      } else if (/오늘의 실천|한 줄 메모|이어서 함께 보기/.test(txt)) {
        quizExtras.push(card);
      } else {
        qaCards.push(card);
      }
    });
    tenMin.remove();
  }

  // 1 개념: 질문 열기 -> 핵심 개념 -> 흔한 오해 Q&A
  openQ.forEach(c => buckets[0].nodes.push(c));
  buckets[0].nodes.push(targetArticles[0]);
  qaCards.forEach(c => buckets[0].nodes.push(c));

  // 2 대입: 내 명식에 대입 -> 두 가지 사례 비교 -> 내 사주 1분 체크
  buckets[1].nodes.push(targetArticles[1]);
  compareAndCheck.forEach(c => buckets[1].nodes.push(c));

  // 3 운세: 오늘의 운세
  buckets[2].nodes.push(targetArticles[2]);

  // 4 퀴즈: 가벼운 미니 퀴즈 -> 실천 & 한 줄 메모 -> 이어서 함께 보기
  buckets[3].nodes.push(targetArticles[3]);
  quizExtras.forEach(c => buckets[3].nodes.push(c));

  if (routineBanner) {
    routineBanner.classList.add('v55-routine-banner');
    container.appendChild(routineBanner);
  }

  const splitEl = _v53BuildSplit(
    buckets,
    _v53TodayIdx,
    (idx) => { _v53TodayIdx = idx; },
    'v53-today-split'
  );
  container.appendChild(splitEl);
}

function _v55FixReportPanelOrder(panel, isSingle) {
  if (!panel) return;
  const kids = Array.from(panel.children);
  if (kids.length < 2) return;

  // Pane 0 (1 원국): Bring "사주 총람 / 둘의 궁합 총람 / 세 가족 궁합 총람" hero card to the very top
  const hero = kids.find(el => {
    const h = el.querySelector && el.querySelector('h2');
    return h && /총람/.test(h.textContent || '');
  });
  if (hero && panel.firstElementChild !== hero) {
    panel.insertBefore(hero, panel.firstElementChild);
  }

  // Pane 2 (3 운세): Order chronologically (2026 -> 2027 -> 2027 스토리 -> 2026~2028 3개년 -> 대운)
  const attrVal = panel.getAttribute('data-rsub-panel') || panel.getAttribute('data-duosub-panel') || '';
  if (isSingle && /seun|202|year|luck/i.test(attrVal)) {
    const score = (el) => {
      const id = el.id || '';
      const t = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (/12개월 월운/.test(t) || /2026년\(丙午년\)/.test(t)) return 10;
      if (id === 'v27-fortune-card' || /2027년.*신년운세/.test(t)) return 20;
      if (id === 'v29-seun-accordions' || /2027년 스토리 해설/.test(t)) return 30;
      if (/3개년 세운 흐름/.test(t)) return 40;
      if (/대운/.test(t)) return 50;
      return 35;
    };
    const sorted = Array.from(panel.children).sort((a, b) => score(a) - score(b));
    sorted.forEach(el => panel.appendChild(el));
  }
}

function _v53ShortReportLabel(node) {
  const nid = node.id || '';
  if (nid === 'v29-seun-accordions' || nid === 'v27-fortune-card') return '운세';
  const h = node.querySelector('h3, h2, summary');
  const txt = h ? (h.textContent || '').replace(/\s+/g, ' ').trim() : '';
  const lead = (node.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80);
  if (/총람/.test(txt)) return '원국';
  if (/오행.*밸런스|합산/.test(txt)) return '원국';
  if (/기둥|교차|1:1/.test(txt)) return '궁합';
  if (/십성|일상 리듬|타고난 기질|큰 그림|합·충|신살|균형 리듬|3각|자녀별|형제|자매/.test(txt)) return '궁합';
  if (/월운|흐름|세운|2027|2026|대운/.test(txt) || /2027년 스토리 해설|신년운세/.test(lead)) return '운세';
  if (/공망|납음|이름|개운|실생활|적성|배워|학습/.test(txt)) return '생활';
  return '원국';
}

function applyV53SplitToReport() {
  const container = document.getElementById('tab-report');
  if (!container || container.querySelector('#v53-report-split')) return;

  ['#report-subtab-bar', '#duo-subtab-bar', '#tri-subtab-bar'].forEach(sel => {
    const el = container.querySelector(sel);
    if (el) el.style.display = 'none';
  });
  const subBar = container.querySelector('#report-subtab-bar');

  const subPanels = Array.from(container.querySelectorAll('[data-rsub-panel], [data-duosub-panel], [data-trisub-panel]'));
  if (subPanels.length >= 2) {
    container.querySelectorAll('[data-rsub-btn], [data-duosub-btn], [data-trisub-btn]').forEach(btn => {
      const bar = btn.closest('#report-subtab-bar, #duo-subtab-bar, #tri-subtab-bar, .grid, .flex') || btn.parentElement;
      if (bar && bar !== container) bar.style.display = 'none';
      const outer = bar && bar.parentElement;
      if (outer && outer !== container && outer.children.length <= 2 && !outer.querySelector('[data-rsub-panel], [data-duosub-panel], [data-trisub-panel]')) {
        outer.style.display = 'none';
      }
    });
    // Remove empty card shells inside #tab-report that only held the hidden bar
    Array.from(container.querySelectorAll('.bg-white\\/95, .rounded-2xl')).forEach(el => {
      if (el.id === 'duo-subtab-bar' || el.id === 'report-subtab-bar') { el.style.display = 'none'; return; }
      const visKids = Array.from(el.children).filter(k => k.style.display !== 'none');
      if (el.children.length > 0 && visKids.length === 0 && !el.textContent.trim()) {
        el.style.display = 'none';
      }
    });

    const isSingle = (typeof reportSelectedPerson === 'undefined' || reportSelectedPerson === 'self');
    const fixedLabels = isSingle
      ? ['원국', '기질', '운세', '개운']
      : ['원국', '궁합', '운세', '생활'];

    const items = subPanels.map((panel, i) => {
      panel.classList.remove('hidden');
      _v55FixReportPanelOrder(panel, isSingle);
      return {
        num: String(i + 1),
        label: fixedLabels[i] || _v53ShortReportLabel(panel),
        nodes: [panel],
      };
    });

    // Ensure any top-level "총람" card sits at the very top of pane 0 ("1 원국")
    Array.from(container.children).forEach(ch => {
      if (ch === subBar || (ch.contains && subPanels.some(p => ch === p || ch.contains(p)))) return;
      const h = ch.querySelector && ch.querySelector('h2');
      if (h && /총람/.test(h.textContent || '')) {
        items[0].nodes.unshift(ch);
      }
    });

    if (_v53ReportIdx >= items.length) _v53ReportIdx = 0;
    const splitEl = _v53BuildSplit(
      items,
      _v53ReportIdx,
      (idx) => { _v53ReportIdx = idx; },
      'v53-report-split'
    );
    container.appendChild(splitEl);
    Array.from(container.children).forEach(ch => {
      if (ch === splitEl) return;
      if (!ch.textContent.trim() && !ch.querySelector('input, select, button, img, svg')) {
        ch.style.display = 'none';
      }
      if (ch.id === 'duo-subtab-bar' || ch.id === 'report-subtab-bar' || ch.id === 'tri-subtab-bar') {
        ch.style.display = 'none';
      }
    });
    return;
  }

  // Fallback for multi-member / tri mode: group into 4 clean buckets with 총람 first
  const children = Array.from(container.children);
  if (children.length < 3) return;
  const contentNodes = children.slice(1).filter(el => {
    if (el === subBar) return false;
    if (el.querySelector && el.querySelector('[data-rchild-idx]')) return false;
    return true;
  });
  if (contentNodes.length < 2) return;

  const bucketDefs = [
    { key: '원국', label: '원국', nodes: [] },
    { key: '궁합', label: '궁합', nodes: [] },
    { key: '운세', label: '운세', nodes: [] },
    { key: '생활', label: '생활', nodes: [] },
  ];
  contentNodes.forEach(node => {
    const lbl = _v53ShortReportLabel(node);
    const b = bucketDefs.find(x => x.key === lbl) || bucketDefs[0];
    b.nodes.push(node);
  });

  // Put "총람" card first inside 원국
  const heroIdx = bucketDefs[0].nodes.findIndex(el => {
    const h = el.querySelector && el.querySelector('h2');
    return h && /총람/.test(h.textContent || '');
  });
  if (heroIdx > 0) {
    const [heroEl] = bucketDefs[0].nodes.splice(heroIdx, 1);
    bucketDefs[0].nodes.unshift(heroEl);
  }
  // Sort 운세 bucket chronologically (2026 -> 2027 -> 2027 스토리 -> 2026~2028 -> 대운)
  const _triSeunScore = (el) => {
    const id = el.id || '';
    const t = (el.textContent || '').replace(/\s+/g, ' ').trim();
    if (/12개월 월운|2026년\(丙午년\)/.test(t)) return 10;
    if (id === 'v27-fortune-card' || /2027년.*신년운세/.test(t)) return 20;
    if (id === 'v29-seun-accordions' || /2027년 스토리 해설/.test(t)) return 30;
    if (/3개년 세운 흐름/.test(t)) return 40;
    if (/대운/.test(t)) return 50;
    return 35;
  };
  bucketDefs[2].nodes.sort((a, b) => _triSeunScore(a) - _triSeunScore(b));

  const nonEmpty = bucketDefs.filter(b => b.nodes.length > 0).map((b, i) => ({
    num: String(i + 1),
    label: b.label,
    nodes: b.nodes,
  }));
  if (nonEmpty.length < 2) return;

  if (_v53ReportIdx >= nonEmpty.length) _v53ReportIdx = 0;
  const splitEl = _v53BuildSplit(nonEmpty, _v53ReportIdx, (idx) => { _v53ReportIdx = idx; }, 'v53-report-split');
  container.appendChild(splitEl);
}

// Wrap renderToday & renderReport so every re-render applies v55 Option A split
if (typeof renderToday === 'function') {
  const _v53OrigRenderToday = renderToday;
  renderToday = function() {
    const res = _v53OrigRenderToday.apply(this, arguments);
    try { applyV53SplitToToday(); } catch (e) { console.error('v55 today split err:', e); }
    return res;
  };
}
if (typeof renderReport === 'function') {
  const _v53OrigRenderReport = renderReport;
  renderReport = function() {
    const res = _v53OrigRenderReport.apply(this, arguments);
    try { applyV53SplitToReport(); } catch (e) { console.error('v55 report split err:', e); }
    return res;
  };
}
try {
  if (document.getElementById('tab-today') && document.getElementById('tab-today').children.length) applyV53SplitToToday();
  if (document.getElementById('tab-report') && document.getElementById('tab-report').children.length) applyV53SplitToReport();
} catch (e) {}

// === saju-study v56 : Performance Optimization (Family Data Memoization) ===
(function() {
  if (typeof getActiveFamilyData !== 'function') return;
  const _v56RawGetFam = getActiveFamilyData;
  let _v56FamKey = null;
  let _v56FamVal = null;
  function _v56ComputeKey() {
    try {
      const s = (typeof state !== 'undefined' && state) ? state : {};
      const pf = s.profile || {};
      const yaj = (typeof localStorage !== 'undefined') ? (localStorage.getItem('saju_yajasi_mode') || '') : '';
      return JSON.stringify([
        s.activeProfileId || '',
        s.savedProfiles || [],
        pf.self || null,
        pf.spouse || null,
        pf.child || null,
        pf.children || null,
        yaj
      ]);
    } catch (e) {
      return null;
    }
  }
  getActiveFamilyData = function() {
    const key = _v56ComputeKey();
    if (key && key === _v56FamKey && _v56FamVal) return _v56FamVal;
    const val = _v56RawGetFam.apply(this, arguments);
    if (key) {
      _v56FamKey = key;
      _v56FamVal = val;
    }
    return val;
  };
  if (typeof saveState === 'function') {
    const _v56OrigSave = saveState;
    saveState = function() {
      _v56FamKey = null;
      _v56FamVal = null;
      return _v56OrigSave.apply(this, arguments);
    };
  }
})();
