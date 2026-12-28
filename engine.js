// === saju-study v19 : engine.js (Unified Saju & Analysis Engine, Zero Duplicates) ===
    // v51: 공망(空亡) 및 60갑자 납음오행(納音五行) 계산
    const NAPEUM_30 = [
      '해중금(海中金)', '노중화(爐中火)', '대림목(大林木)', '노방토(路傍土)', '검봉금(劍鋒金)',
      '산두화(山頭火)', '간하수(澗下水)', '성두토(城頭土)', '백랍금(白蠟金)', '양류목(楊柳木)',
      '천중수(泉中水)', '옥상토(屋上土)', '벽력화(霹靂火)', '송백목(松柏木)', '장류수(長流水)',
      '사중금(砂中金)', '산하화(山下火)', '평지목(平地木)', '벽상토(壁上土)', '금박금(金箔金)',
      '복등화(覆燈火)', '천하수(天河水)', '대역토(大驛土)', '차천금(釵釧金)', '상자목(桑柘木)',
      '대계수(大溪水)', '사중토(沙中土)', '천상화(天上火)', '석류목(石榴木)', '대해수(大海水)'
    ];

    function getGapjaIndex(stem, branch) {
      const sIdx = STEMS.indexOf(stem);
      const bIdx = BRANCHES.indexOf(branch);
      if (sIdx < 0 || bIdx < 0) return -1;
      for (let i = 0; i < 60; i++) {
        if (i % 10 === sIdx && i % 12 === bIdx) return i;
      }
      return -1;
    }

    function getNapeum(stem, branch) {
      const idx = getGapjaIndex(stem, branch);
      if (idx < 0) return '';
      return NAPEUM_30[Math.floor(idx / 2)] || '';
    }

    function getGongmang(dayStem, dayBranch) {
      const sIdx = STEMS.indexOf(dayStem);
      const bIdx = BRANCHES.indexOf(dayBranch);
      if (sIdx < 0 || bIdx < 0) return [];
      const emptyStart = ((bIdx - sIdx + 12) % 12 + 10) % 12;
      return [BRANCHES[emptyStart], BRANCHES[(emptyStart + 1) % 12]];
    }

    function getTenGod(dayStem, targetStem) {
      const dEl = EL_ORDER.indexOf(STEM_EL[dayStem]);
      const tEl = EL_ORDER.indexOf(STEM_EL[targetStem]);
      const sameYY = STEM_YY[dayStem] === STEM_YY[targetStem];
      const diff = (tEl - dEl + 5) % 5;
      if (diff === 0) return sameYY ? '비견' : '겁재';
      if (diff === 1) return sameYY ? '식신' : '상관';
      if (diff === 2) return sameYY ? '편재' : '정재';
      if (diff === 3) return sameYY ? '편관' : '정관';
      return sameYY ? '편인' : '정인';
    }

    function jdFromUTC(y, m, d, hour) {
      if (m <= 2) { y -= 1; m += 12; }
      const A = Math.floor(y / 100);
      const B = 2 - A + Math.floor(A / 4);
      return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + hour / 24 - 1524.5 + B;
    }

    function sunLongitude(jd) {
      const T = (jd - 2451545.0) / 36525.0;
      const L0 = ((280.46646 + 36000.76983 * T + 0.0003032 * T * T) % 360 + 360) % 360;
      const M = ((357.52911 + 35999.05029 * T - 0.0001537 * T * T) % 360 + 360) % 360;
      const Mr = M * Math.PI / 180;
      const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(Mr)
        + (0.019993 - 0.000101 * T) * Math.sin(2 * Mr)
        + 0.000289 * Math.sin(3 * Mr);
      const omega = (125.04 - 1934.136 * T) * Math.PI / 180;
      return ((L0 + C - 0.00569 - 0.00478 * Math.sin(omega)) % 360 + 360) % 360;
    }

    function calculateEquationOfTime(jd) {
      // Meeus approximate Equation of Time in minutes (positive: sundial ahead of mean clock)
      const T = (jd - 2451545.0) / 36525.0;
      const eps = (23.439291 - 0.0130042 * T) * Math.PI / 180;
      const L0 = ((280.46646 + 36000.76983 * T) % 360 + 360) % 360 * Math.PI / 180;
      const e = 0.016708634 - 0.000042037 * T;
      const M = ((357.52911 + 35999.05029 * T) % 360 + 360) % 360 * Math.PI / 180;
      const y = Math.tan(eps / 2) ** 2;
      const E = y * Math.sin(2 * L0) - 2 * e * Math.sin(M)
        + 4 * e * y * Math.sin(M) * Math.cos(2 * L0)
        - 0.5 * y * y * Math.sin(4 * L0)
        - 1.25 * e * e * Math.sin(2 * M);
      return E * 180 / Math.PI * 4;
    }


    function formatJdKST(jd) {
      const ms = (jd - 2440587.5) * 86400000 + 9 * 3600000;
      const dt = new Date(ms);
      const y = dt.getUTCFullYear();
      const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
      const d = String(dt.getUTCDate()).padStart(2, '0');
      const hh = String(dt.getUTCHours()).padStart(2, '0');
      const mm = String(dt.getUTCMinutes()).padStart(2, '0');
      return `${y}.${m}.${d} ${hh}:${mm}`;
    }

    function findJeolgiJD(birthJD, forward) {
      const lam0 = sunLongitude(birthJD);
      // Entering solar terms (절) are at sun longitude 15, 45, 75, ..., 345 deg
      const shifted = (((lam0 - 15) % 360) + 360) % 360;
      const idx = Math.floor(shifted / 30);
      const targetLon = ((forward ? (idx + 1) : idx) * 30 + 15) % 360;
      const deltaDeg = forward
        ? (((targetLon - lam0) % 360) + 360) % 360 || 30
        : (((lam0 - targetLon) % 360) + 360) % 360 || 30;
      const estDays = deltaDeg / 0.985647;
      let lo = forward ? birthJD : birthJD - estDays - 2.5;
      let hi = forward ? birthJD + estDays + 2.5 : birthJD;
      const signedDiff = (lam) => {
        let diff = lam - targetLon;
        while (diff > 180) diff -= 360;
        while (diff < -180) diff += 360;
        return diff;
      };
      for (let i = 0; i < 40; i++) {
        const mid = (lo + hi) / 2;
        if (signedDiff(sunLongitude(mid)) < 0) lo = mid;
        else hi = mid;
      }
      const jd = (lo + hi) / 2;
      return { jd, targetLon, name: JEOLGI_NAMES[targetLon] || '절입', kstText: formatJdKST(jd) };
    }

    const BIRTH_CITIES = [
      { key: 'seoul', label: '서울', lon: 126.978 },
      { key: 'incheon', label: '인천', lon: 126.705 },
      { key: 'suwon', label: '수원', lon: 127.029 },
      { key: 'chuncheon', label: '춘천', lon: 127.730 },
      { key: 'gangneung', label: '강릉', lon: 128.876 },
      { key: 'daejeon', label: '대전', lon: 127.385 },
      { key: 'cheongju', label: '청주', lon: 127.489 },
      { key: 'jeonju', label: '전주', lon: 127.148 },
      { key: 'gwangju', label: '광주', lon: 126.851 },
      { key: 'daegu', label: '대구', lon: 128.601 },
      { key: 'ulsan', label: '울산', lon: 129.311 },
      { key: 'busan', label: '부산', lon: 129.075 },
      { key: 'jeju', label: '제주', lon: 126.531 },
      { key: 'none', label: '해외/보정 안 함', lon: 135.0 }
    ];

    // v49: 한국 서머타임(1948~1951, 1955~1960, 1987~1988) 및 옛 표준시(1954.3.21~1961.8.9, UTC+8:30 / 127.5°E)
    const KOREA_DST_PERIODS = [
      [1948, 6, 1, 9, 13],
      [1949, 4, 3, 9, 11],
      [1950, 4, 1, 9, 10],
      [1951, 5, 6, 9, 9],
      [1955, 5, 5, 9, 9],
      [1956, 5, 20, 9, 30],
      [1957, 5, 5, 9, 22],
      [1958, 5, 4, 9, 21],
      [1959, 5, 3, 9, 20],
      [1960, 5, 1, 9, 18],
      [1987, 5, 10, 10, 11],
      [1988, 5, 8, 10, 9]
    ];

    function isKoreaDST(y, m, d) {
      const md = m * 100 + d;
      for (let i = 0; i < KOREA_DST_PERIODS.length; i++) {
        const [py, sm, sd, em, ed] = KOREA_DST_PERIODS[i];
        if (y === py) return md >= (sm * 100 + sd) && md <= (em * 100 + ed);
      }
      return false;
    }

    function getKoreaStdMeridian(y, m, d) {
      const ymd = y * 10000 + m * 100 + d;
      if (ymd >= 19540321 && ymd <= 19610809) return 127.5;
      return 135.0;
    }

    function getBirthCityInfo(cityKey, fallbackLon) {
      if (cityKey) {
        const found = BIRTH_CITIES.find(c => c.key === cityKey);
        if (found) return found;
      }
      if (Number.isFinite(Number(fallbackLon))) {
        return { key: 'custom', label: '직접 지정', lon: Number(fallbackLon) };
      }
      return BIRTH_CITIES[0];
    }

    function calculateSajuFromSolar(person, commonBranches) {
      if (!person || !person.date) return null;
      const [y, m, d] = person.date.split('-').map(Number);
      const timeStr = person.timeUnknown ? '12:00' : (person.time || '12:00');
      const [hh, mm] = timeStr.split(':').map(Number);

      const cityInfo = getBirthCityInfo(person.birthCity, person.birthLon);
      const applyOffset = person.seoulOffset !== false && cityInfo.key !== 'none';
      const globalOpts = (typeof window !== 'undefined' && window.__sajuCalcOpts) ? window.__sajuCalcOpts : {};
      const dstAuto = typeof person.dstAuto === 'boolean'
        ? person.dstAuto
        : (typeof globalOpts.dstAuto === 'boolean' ? globalOpts.dstAuto : true);
      const yajasiMode = (person.yajasiMode === 'yaja' || person.yajasiMode === 'joja')
        ? person.yajasiMode
        : (globalOpts.yajasiMode === 'yaja' ? 'yaja' : 'joja');

      const stdMeridian = getKoreaStdMeridian(y, m, d);
      const isHistoricalKST = (stdMeridian === 127.5);
      const stdUtcHours = isHistoricalKST ? 8.5 : 9.0;
      const isKoreaDstDate = isKoreaDST(y, m, d);
      const dstOffsetMin = (applyOffset && dstAuto && !person.timeUnknown && isKoreaDstDate) ? -60 : 0;

      const jd = jdFromUTC(y, m, d, hh + mm / 60 - stdUtcHours + dstOffsetMin / 60);
      const lam = sunLongitude(jd);

      const solarYear = (m <= 2 && lam >= 270 && lam < 315) ? y - 1 : y;
      const yIdx = ((solarYear - 4) % 60 + 60) % 60;
      const yStem = STEMS[yIdx % 10], yBranch = BRANCHES[yIdx % 12];

      const mOffset = Math.floor((((lam - 315) % 360) + 360) % 360 / 30);
      const mBranchIdx = (2 + mOffset) % 12;
      const mStemIdx = ((yIdx % 5) * 2 + 2 + mOffset) % 10;
      const mStem = STEMS[mStemIdx], mBranch = BRANCHES[mBranchIdx];

      const lonDeg = cityInfo.lon;
      const eotMin = calculateEquationOfTime(jd);
      const lonOffsetMin = applyOffset ? Math.round((lonDeg - stdMeridian) * 4) : 0;
      const eotRound = applyOffset ? Math.round(eotMin) : 0;
      const tstDeltaMin = applyOffset ? (Math.round((lonDeg - stdMeridian) * 4 + eotMin) + dstOffsetMin) : 0;
      let adjMin = hh * 60 + mm + tstDeltaMin;
      let dayShift = 0;
      if (adjMin < 0) { adjMin += 1440; dayShift = -1; }
      else if (adjMin >= 1440) { adjMin -= 1440; dayShift = 1; }

      const anchor = Date.UTC(1990, 3, 29);
      let targetMs = Date.UTC(y, m - 1, d) + dayShift * 86400000;
      const isNightRat = !person.timeUnknown && adjMin >= 1380;
      if (isNightRat && yajasiMode !== 'yaja') targetMs += 86400000;
      const dIdx = ((Math.round((targetMs - anchor) / 86400000) % 60) + 60) % 60;
      const dStem = STEMS[dIdx % 10], dBranch = BRANCHES[dIdx % 12];

      const rawPillars = [];
      if (!person.timeUnknown) {
        const hBranchIdx = Math.floor((adjMin + 60) / 120) % 12;
        const hStemIdx = ((dIdx % 5) * 2 + hBranchIdx) % 10;
        rawPillars.push({ label: '시주', sub: '자녀·미래', stem: STEMS[hStemIdx], branch: BRANCHES[hBranchIdx] });
      } else {
        rawPillars.push({ label: '시주', sub: '자녀·미래', stem: null, branch: null });
      }
      rawPillars.push({ label: '일주', sub: '나·안방', stem: dStem, branch: dBranch });
      rawPillars.push({ label: '월주', sub: '계절·환경', stem: mStem, branch: mBranch });
      rawPillars.push({ label: '연주', sub: '뿌리·초년', stem: yStem, branch: yBranch });

      const gwiinList = CHEON_EUL_MAP[dStem] || [];
      const commonSet = new Set(commonBranches || []);
      const elements = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
      let yang = 0, yin = 0;

      const pillars = rawPillars.map(pl => {
        if (!pl.stem) return { ...pl, tenStem: '미상', tenBranch: '미상', badge: '' };
        elements[STEM_EL[pl.stem]]++;
        elements[BRANCH_EL[pl.branch]]++;
        if (CHAR_INFO[pl.stem].yy[0] === '양') yang++; else yin++;
        if (CHAR_INFO[pl.branch].yy[0] === '양') yang++; else yin++;
        const badges = [];
        if (gwiinList.includes(pl.branch)) badges.push('천을귀인');
        if (commonSet.has(pl.branch)) badges.push(`공통 ${pl.branch}`);
        return {
          ...pl,
          tenStem: pl.label === '일주' ? '일간(나)' : getTenGod(dStem, pl.stem),
          tenBranch: getTenGod(dStem, BRANCH_MAIN_STEM[pl.branch]),
          napeum: getNapeum(pl.stem, pl.branch),
          badge: badges.join('·')
        };
      });

      const dInfo = CHAR_INFO[dStem];
      const mInfo = CHAR_INFO[mBranch];
      const sortedEls = EL_ORDER.slice().sort((a, b) => elements[b] - elements[a]);
      const topEl = sortedEls[0];
      const lowEl = sortedEls[sortedEls.length - 1];
      const zeroEls = EL_ORDER.filter(k => elements[k] === 0);
      const lowDesc = zeroEls.length >= 2
        ? `${zeroEls.map(k => EL_NAME[k]).join('·')} 기운이 모두 0개로 비어 있어, 일상에서 ${EL_NAME[lowEl]} 등 부족한 결로 균형을 맞춰 주면 편안합니다.`
        : `${EL_NAME[lowEl]}(${elements[lowEl]}개) 기운이 적은 편이라, 일상에서 ${EL_NAME[lowEl]}의 결로 균형을 맞춰 주면 편안합니다.`;
      const summary = `${mInfo.img.split(' ')[0]} 계절에 태어난 ${dInfo.img}(${dStem})입니다. 현재 ${EL_NAME[topEl]}(${elements[topEl]}개) 기운이 도드라지고 ${lowDesc}`;

      const birthTimeLabel = person.timeUnknown ? '시각 미상' : timeStr;
      const offsetParts = [`경도 ${lonOffsetMin >= 0 ? '+' : ''}${lonOffsetMin}분`, `균시차 ${eotRound >= 0 ? '+' : ''}${eotRound}분`];
      if (dstOffsetMin !== 0) offsetParts.push(`서머타임 ${dstOffsetMin}분`);
      if (applyOffset && isHistoricalKST) offsetParts.push('옛 표준시 127.5°E');
      const nightRatNote = isNightRat ? (yajasiMode === 'yaja' ? ' · 야자시(당일 일주)' : ' · 조자시(다음 날 일주)') : '';
      const offsetLabel = applyOffset
        ? ` · ${cityInfo.label}(${lonDeg.toFixed(1)}°E) 진태양시 ${tstDeltaMin >= 0 ? '+' : ''}${tstDeltaMin}분 (${offsetParts.join(' + ')})${nightRatNote}`
        : ` · 진태양시 보정 안 함${nightRatNote}`;
      return {
        name: person.name || '나',
        hanjaName: (person.hanjaName || '').trim(),
        gender: person.gender || 'M',
        birth: `${person.date.replace(/-/g, '.')} ${birthTimeLabel}${offsetLabel}`,
        dayStem: dStem,
        dayBranch: dBranch,
        monthBranch: mBranch,
        lowEl,
        topEl,
        pillars,
        elements,
        yinyang: { yang, 음: yin },
        charCount: person.timeUnknown ? 6 : 8,
        summary,
        birthDate: person.date,
        birthTime: timeStr,
        timeUnknown: !!person.timeUnknown,
        birthCity: cityInfo.key,
        birthCityLabel: cityInfo.label,
        birthLon: lonDeg,
        lonOffsetMin,
        eotMin: eotRound,
        applyOffset,
        tstDeltaMin,
        totalOffsetMin: tstDeltaMin,
        dstOffsetMin,
        stdMeridian,
        isHistoricalKST,
        isKoreaDstDate,
        yajasiMode,
        gongmang: getGongmang(dStem, dBranch),
        daeyun: person.timeUnknown ? '3기둥(6글자) 기준' : '4기둥(8글자) 기준'
      };
    }

    function getCommonBranchesFromPair(a, b) {
      if (!a || !b) return [];
      const setA = new Set(a.pillars.map(p => p.branch).filter(Boolean));
      const res = new Set();
      b.pillars.forEach(p => { if (p.branch && setA.has(p.branch)) res.add(p.branch); });
      return Array.from(res);
    }


    function getIljin(dateStr) {
      const anchor = new Date(Date.UTC(1990, 3, 29));
      const [y, m, d] = dateStr.split('-').map(Number);
      const target = new Date(Date.UTC(y, m - 1, d));
      const diff = Math.round((target - anchor) / 86400000);
      const idx = ((diff % 60) + 60) % 60;
      const s = STEMS[idx % 10];
      const b = BRANCHES[idx % 12];
      const sko = STEMS_KO[idx % 10];
      const bko = BRANCHES_KO[idx % 12];
      const weekday = ['일', '월', '화', '수', '목', '금', '토'][target.getUTCDay()];
      const jd = jdFromUTC(y, m, d, 3.0);
      const lam = sunLongitude(jd);
      const solarYear = (m <= 2 && lam >= 270 && lam < 315) ? y - 1 : y;
      const yIdx = ((solarYear - 4) % 60 + 60) % 60;
      const mOffset = Math.floor((((lam - 315) % 360) + 360) % 360 / 30);
      const mBranchIdx = (2 + mOffset) % 12;
      const mStemIdx = ((yIdx % 5) * 2 + 2 + mOffset) % 10;
      const yearPillar = `${STEMS[yIdx % 10]}${BRANCHES[yIdx % 12]}(${STEMS_KO[yIdx % 10]}${BRANCHES_KO[yIdx % 12]})년`;
      const monthPillar = `${STEMS[mStemIdx]}${BRANCHES[mBranchIdx]}(${STEMS_KO[mStemIdx]}${BRANCHES_KO[mBranchIdx]})월`;
      return { dateStr, y, m, d, weekday, stem: s, branch: b, sko, bko, yearPillar, monthPillar, full: `${s}${b}(${sko}${bko})일` };
    }

    function getTodayKST() {
      const now = new Date();
      const kst = new Date(now.getTime() + (9 * 60 + now.getTimezoneOffset()) * 60000);
      const y = kst.getFullYear();
      const m = String(kst.getMonth() + 1).padStart(2, '0');
      const d = String(kst.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }


    function getTenGodGroup(tg) {
      if (tg === '비견' || tg === '겁재') return '비겁';
      if (tg === '식신' || tg === '상관') return '식상';
      if (tg === '편재' || tg === '정재') return '재성';
      if (tg === '편관' || tg === '정관') return '관성';
      if (tg === '편인' || tg === '정인') return '인성';
      return null;
    }


    function pairKey(a, b, dict) {
      if (dict[a + b]) return [a + b, dict[a + b]];
      if (dict[b + a]) return [b + a, dict[b + a]];
      return null;
    }
    function pairIn(a, b, arr) {
      return arr.includes(a + b) || arr.includes(b + a);
    }


    function getYearGanjiExact(year) {
      const idx = ((year - 4) % 60 + 60) % 60;
      return { stem: STEM_SEQ[idx % 10], branch: BRANCH_SEQ[idx % 12] };
    }

    function getMonthGanjiForYear(year, monthIndex1to12) {
      // 절기 기준 대략 1월(丑)~12월(子): 1월=丑(1), 2월=寅(2), ..., 12월=子(0)
      const yStemIdx = ((year - 4) % 10 + 10) % 10;
      const startStemMap = { 0: 2, 5: 2, 1: 4, 6: 4, 2: 6, 7: 6, 3: 8, 8: 8, 4: 0, 9: 0 }; // 寅월 천간
      const inStemIdx = startStemMap[yStemIdx];
      // monthIndex1to12: 2(입춘·寅)=offset 0, 3(卯)=1 ... 12(子)=10, 1(丑)=11
      const offsetFromIn = (monthIndex1to12 + 10) % 12;
      const stem = STEM_SEQ[(inStemIdx + offsetFromIn) % 10];
      const branch = BRANCH_SEQ[(2 + offsetFromIn) % 12];
      return { stem, branch };
    }

    function getSeasonClimateInfo(monthBranch) {
      const map = {
        '寅': { season: '초봄', temp: '서늘하고 생기가 오르는 때', need: 'fire', tip: '따뜻한 햇살과 가벼운 야외 활동으로 온기를 살려 주세요.' },
        '卯': { season: '한봄', temp: '부드럽고 푸른 에너지가 퍼지는 때', need: 'fire', tip: '시작은 좋으니 지나치게 서두르지 말고 호흡을 고르세요.' },
        '辰': { season: '늦봄', temp: '습기와 온기가 섞여 변화가 많은 때', need: 'water', tip: '수분과 휴식으로 속열을 다스리고 리듬을 차분히 유지하세요.' },
        '巳': { season: '초여름', temp: '볕이 강해지고 열기가 오르는 때', need: 'water', tip: '충분한 물 섭취와 시원한 휴식으로 과열을 막아 주세요.' },
        '午': { season: '한여름', temp: '불기운이 가장 뜨거운 절정기', need: 'water', tip: '저녁엔 조명을 낮추고 물가 산책이나 족욕으로 열을 식히세요.' },
        '未': { season: '늦여름', temp: '뜨겁고 건조한 기운이 머무는 때', need: 'water', tip: '보습·수분·숙면을 챙기고 중요한 말은 한 박자 쉬어 전하세요.' },
        '申': { season: '초가을', temp: '선선하고 기운이 단단히 모이는 때', need: 'fire', tip: '따뜻한 차와 가벼운 스트레칭으로 몸의 긴장을 풀어 주세요.' },
        '酉': { season: '한가을', temp: '맑고 예리한 기운이 또렷한 때', need: 'fire', tip: '스스로를 너무 몰아붙이지 말고 따뜻한 위로를 자주 건네세요.' },
        '戌': { season: '늦가을', temp: '건조하고 서늘해지며 갈무리하는 때', need: 'water', tip: '물·차로 건조함을 덜어내고 지나간 일에 오래 머물지 마세요.' },
        '亥': { season: '초겨울', temp: '차분하고 깊은 물기운이 흐르는 때', need: 'fire', tip: '따뜻한 음식과 규칙적인 햇볕 쬐기로 마음의 온도를 지켜 주세요.' },
        '子': { season: '한겨울', temp: '가장 고요하고 차가운 겨울의 한가운데', need: 'fire', tip: '발과 배를 따뜻하게 보온하고 밝은 대화로 온기를 채우세요.' },
        '丑': { season: '늦겨울', temp: '차가운 흙 속에서 새봄을 품은 때', need: 'fire', tip: '조급해하지 말고 따뜻한 루틴으로 천천히 힘을 모아 주세요.' }
      };
      return map[monthBranch] || { season: '사계절', temp: '균형이 중요한 때', need: 'earth', tip: '편안한 일상 리듬을 지켜 주세요.' };
    }

    function calcStrengthEstimate(chart) {
      // 득령(월지), 득지(일지), 득세(기타 글자에서 비겁/인성 비율) 기반의 쉬운 신강/신약 참고 추정
      const dayEl = STEM_EL[chart.dayStem];
      const genMap = { wood: 'water', fire: 'wood', earth: 'fire', metal: 'earth', water: 'metal' };
      const supportEl = genMap[dayEl];
      let score = 0;
      const mEl = BRANCH_EL[chart.monthBranch];
      if (mEl === dayEl) score += 3;
      else if (mEl === supportEl) score += 2.5;
      const dEl = chart.dayBranch ? BRANCH_EL[chart.dayBranch] : null;
      if (dEl === dayEl || dEl === supportEl) score += 2;
      chart.pillars.forEach(p => {
        if (p.stem && p.label !== '일주') {
          const el = STEM_EL[p.stem];
          if (el === dayEl || el === supportEl) score += 1;
        }
        if (p.branch && p.label !== '월주' && p.label !== '일주') {
          const el = BRANCH_EL[p.branch];
          if (el === dayEl || el === supportEl) score += 1;
        }
      });
      const maxScore = chart.charCount === 8 ? 10 : 8;
      const ratio = score / maxScore;
      let label = '중화(간이 추정치)', desc = '월령·일지·주변 겉글자 기준 간이 추정치입니다. 정밀 신강·신약은 지장간 통근·투출과 합충 변화를 함께 살펴야 합니다.';
      let recPrimary = chart.lowEl;
      if (ratio >= 0.6) {
        label = '신강(간이 추정치)';
        desc = '스스로의 중심과 추진력이 단단한 편이라, 에너지를 바깥으로 부드럽게 표현·순환(식상·재성·관성)시킬 때 편안합니다.';
        recPrimary = chart.lowEl;
      } else if (ratio <= 0.38) {
        label = '신약(간이 추정치)';
        desc = '주변의 요구와 환경을 예민하게 흡수하는 편이라, 먼저 나를 돕고 쉬게 하는 기운(인성·비겁)을 넉넉히 채워 줄수록 힘이 살아납니다.';
        recPrimary = (chart.elements[supportEl] <= chart.elements[dayEl]) ? supportEl : dayEl;
      }
      const elMap = { wood: '목(木)', fire: '화(火)', earth: '토(土)', metal: '금(金)', water: '수(水)' };
      const secEl = recPrimary === chart.lowEl
        ? EL_ORDER.filter(e => e !== recPrimary).sort((a,b) => chart.elements[a] - chart.elements[b])[0]
        : (supportEl === recPrimary ? dayEl : supportEl);
      return {
        label,
        score: Math.round(ratio * 100),
        desc,
        primaryEl: recPrimary,
        secondaryEl: secEl,
        primaryLabel: elMap[recPrimary],
        secondaryLabel: elMap[secEl]
      };
    }

    function inPairList(a, b, list) {
      if (!a || !b || !Array.isArray(list)) return false;
      return list.includes(a + b) || list.includes(b + a);
    }

    function getPillarPairMeta(labelA, labelB) {
      const order = { '연주': 0, '월주': 1, '일주': 2, '시주': 3 };
      const ia = order[labelA] ?? 0, ib = order[labelB] ?? 0;
      const [first, second] = ia <= ib ? [labelA, labelB] : [labelB, labelA];
      const dist = Math.abs(ia - ib);
      const distLabel = dist === 1 ? '인접 · 체감 큼' : dist === 2 ? '한 칸 건너' : '멀리 · 은근함';
      const distNote = dist === 1
        ? '바로 옆에 맞닿아 있어 일상에서 가장 먼저, 생생하게 느껴져요.'
        : dist === 2
        ? '한 칸 떨어져 있어 평소엔 잔잔하다가 대운·세운에서 이어질 때 또렷해져요.'
        : '양끝에 떨어져 있어 삶의 큰 배경과 분위기 속에서 은근하게 흐릅니다.';
      const meaningMap = {
        '연주·월주': '초년·뿌리 ↔ 계절·청년기 (성장 환경과 사회 첫발의 연결)',
        '월주·일주': '주변 환경 ↔ 나 (머무는 환경·계절과 내 마음의 조율)',
        '일주·시주': '나·배우자 ↔ 자녀·말년·휴식 (가까운 일상과 안식처의 흐름)',
        '연주·일주': '초년·뿌리 ↔ 나 (타고난 배경이 내 성향에 스미는 결)',
        '월주·시주': '청년·환경 ↔ 말년·결실 (젊을 때 쌓은 리듬이 후반부로 이어지는 흐름)',
        '연주·시주': '초년·바깥 ↔ 말년·안쪽 (삶의 처음과 끝을 잇는 큰 그림)'
      };
      const key = `${first}·${second}`;
      return {
        where: key,
        dist,
        distLabel,
        distNote,
        stageDesc: meaningMap[key] || `${key}의 흐름이 서로 이어집니다.`
      };
    }

    function analyzePillarVertical(chart) {
      const gen = { wood:'fire', fire:'earth', earth:'metal', metal:'water', water:'wood' };
      const elShort = { wood:'목', fire:'화', earth:'토', metal:'금', water:'수' };
      const stageMap = { '연주':'초년·뿌리', '월주':'청년·계절', '일주':'나·배우자', '시주':'말년·휴식' };
      return chart.pillars.filter(p => p.stem && p.branch).map(p => {
        const sEl = STEM_EL[p.stem];
        const bEl = BRANCH_EL[p.branch];
        let kind = '조율(상극)', tone = 'warn', desc = '겉(생각)과 속(현실)이 서로 다른 결이라 균형을 맞추는 힘이 자랍니다.';
        if (sEl === bEl) {
          kind = '비화(같은 기운)';
          tone = 'good';
          desc = `위아래 모두 ${elShort[sEl]} 기운이라 이 시기의 색깔이 또렷하고 뚝심이 단단해요.`;
        } else if (gen[sEl] === bEl) {
          kind = '상생(위→아래)';
          tone = 'good';
          desc = `생각(${elShort[sEl]})이 현실(${elShort[bEl]})로 자연스럽게 이어져 펼치기 편한 흐름입니다.`;
        } else if (gen[bEl] === sEl) {
          kind = '상생(아래→위)';
          tone = 'good';
          desc = `현실 바탕(${elShort[bEl]})이 내 마음(${elShort[sEl]})을 든든히 받쳐 주는 안정적인 구조예요.`;
        }
        return {
          label: p.label,
          stage: stageMap[p.label] || p.label,
          ganji: `${p.stem}${p.branch}`,
          sEl: elShort[sEl],
          bEl: elShort[bEl],
          kind,
          tone,
          desc
        };
      });
    }


    function calcTwelveStage(dayStem, branch) {
      const cfg = TWELVE_STAGE_START[dayStem];
      if (!cfg || !branch) return null;
      const [startBranch, dir] = cfg;
      const bi = BRANCHES.indexOf(branch);
      const si = BRANCHES.indexOf(startBranch);
      if (bi === -1 || si === -1) return null;
      const idx = ((bi - si) * dir + 12) % 12;
      const name = TWELVE_STAGES[idx];
      return { name, desc: TWELVE_STAGE_DESC[name] || '' };
    }

    function calcGongmang(chart) {
      const si = STEMS.indexOf(chart.dayStem);
      const bi = BRANCHES.indexOf(chart.dayBranch);
      if (si === -1 || bi === -1) return { branches: [], hitPillars: [] };
      const xunStart = (bi - si + 12) % 12;
      const branches = [BRANCHES[(xunStart + 10) % 12], BRANCHES[(xunStart + 11) % 12]];
      const hitPillars = chart.pillars
        .filter(p => p.label !== '일주' && p.branch && branches.includes(p.branch))
        .map(p => `${p.label}(${p.branch})`);
      return { branches, hitPillars };
    }

    function calcDaewun(chart, profile, currentYear) {
      const yStem = chart.pillars.find(p => p.label === '연주')?.stem;
      const mPillar = chart.pillars.find(p => p.label === '월주');
      if (!yStem || !mPillar || !mPillar.stem || !mPillar.branch) return null;
      const isYearYang = STEMS.indexOf(yStem) % 2 === 0;
      const isMale = (profile && profile.gender ? profile.gender : 'M') === 'M';
      const forward = (isYearYang && isMale) || (!isYearYang && !isMale);
      const dir = forward ? 1 : -1;

      const dateStr = (profile && profile.date) || chart.birthDate || chart.date || '';
      const timeStr = (profile && profile.timeUnknown) ? '12:00' : ((profile && profile.time) || chart.birthTime || '12:00');
      let birthYear = currentYear - 30;
      let startAge = 5;
      let startYears = 5;
      let startMonths = 0;
      let diffDays = 15;
      let jeolgiLabel = '절입 시각 계산 불가';
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        const [by, bm, bd] = dateStr.split('-').map(Number);
        const [bh, bmin] = /^\d{2}:\d{2}$/.test(timeStr) ? timeStr.split(':').map(Number) : [12, 0];
        birthYear = by;
        const birthJD = jdFromUTC(by, bm, bd, bh + bmin / 60 - 9.0);
        const jg = findJeolgiJD(birthJD, forward);
        diffDays = Math.abs(jg.jd - birthJD);
        const totalMonths = diffDays * 4; // 3일 = 1년 = 12개월 -> 1일 = 4개월
        startYears = Math.floor(totalMonths / 12);
        startMonths = Math.round(totalMonths - startYears * 12);
        if (startMonths === 12) { startYears += 1; startMonths = 0; }
        startAge = Math.max(1, Math.min(10, Math.round(diffDays / 3)));
        jeolgiLabel = `${jg.name} 절입 ${jg.kstText}`;
      }
      const startAgeExact = `${startYears}년 ${startMonths}개월`;

      const msi = STEMS.indexOf(mPillar.stem);
      const mbi = BRANCHES.indexOf(mPillar.branch);
      const curAge = Math.max(0, currentYear - birthYear);
      const list = [];
      for (let i = 1; i <= 8; i++) {
        const stem = STEMS[(msi + dir * i + 100) % 10];
        const branch = BRANCHES[(mbi + dir * i + 120) % 12];
        const ageStart = startAge + (i - 1) * 10;
        const ageEnd = ageStart + 9;
        const yearStart = birthYear + ageStart;
        const isCurrent = curAge >= ageStart && curAge <= ageEnd;
        const tg = getTenGod(chart.dayStem, stem);
        const stage = calcTwelveStage(chart.dayStem, branch);
        list.push({
          stem, branch, ageStart, ageEnd, yearStart, isCurrent,
          tenGod: tg || '',
          stage: stage ? stage.name : '',
          el: EL_NAME[STEM_EL[stem]] ? EL_NAME[STEM_EL[stem]].split('(')[0] : ''
        });
      }
      return {
        direction: forward ? '순행' : '역행',
        startAge,
        startYears,
        startMonths,
        startAgeExact,
        diffDays: Math.round(diffDays * 100) / 100,
        jeolgiLabel,
        curAge,
        list
      };
    }

    function analyzeChartRelations(chart) {
      const ps = chart.pillars.filter(p => p.stem && p.branch);
      const hits = [];
      const _seenRel = new Set();
      const _pushRel = (obj) => { const k = obj.kind + '|' + obj.pair + '|' + (obj.where || ''); if (_seenRel.has(k)) return; _seenRel.add(k); _pushRel(obj); };
      for (let i = 0; i < ps.length; i++) {
        for (let j = i + 1; j < ps.length; j++) {
          const a = ps[i], b = ps[j];
          const meta = getPillarPairMeta(a.label, b.label);
          const sHap = pairKey(a.stem, b.stem, STEM_HAP);
          if (sHap) _pushRel({ kind: '천간합', tone: 'good', pair: `${a.stem}${b.stem}`, ...meta, desc: `${sHap[1]} 기운으로 자연스럽게 이어지고 어우러집니다.` });
          if (inPairList(a.stem, b.stem, STEM_CHUNG)) _pushRel({ kind: '천간충', tone: 'warn', pair: `${a.stem}${b.stem}`, ...meta, desc: '생각이나 계획에 방향 전환이 잘 일어나며, 여유 있는 일정이 도움이 됩니다.' });

          const bYuk = pairKey(a.branch, b.branch, BRANCH_YUKHAP);
          if (bYuk) _pushRel({ kind: '육합', tone: 'good', pair: `${a.branch}${b.branch}`, ...meta, desc: `${bYuk[1]} 기운으로 다정하게 맞물리며 정서적 친화력을 높여 줍니다.` });
          const bBan = pairKey(a.branch, b.branch, BRANCH_BANHAP);
          if (bBan) _pushRel({ kind: '반합', tone: 'good', pair: `${a.branch}${b.branch}`, ...meta, desc: `${bBan[1]} 방향으로 힘을 모아 한 가지 목표에 집중하기 좋습니다.` });
          if (inPairList(a.branch, b.branch, BRANCH_CHUNG)) _pushRel({ kind: '지지충', tone: 'warn', pair: `${a.branch}${b.branch}`, ...meta, desc: '환경·감정의 움직임이 활발한 구조로, 변화를 유연하게 받아들이면 활력이 됩니다.' });
          const bHyung = pairKey(a.branch, b.branch, BRANCH_HYUNG);
          if (bHyung) _pushRel({ kind: '형', tone: 'warn', pair: `${a.branch}${b.branch}`, ...meta, desc: `${bHyung[1]} — 디테일을 다듬으며 기준이 높아지는 만큼 스스로를 부드럽게 다독이세요.` });
          if (a.branch === b.branch && BRANCH_JAHYUNG.includes(a.branch)) _pushRel({ kind: '자형', tone: 'warn', pair: `${a.branch}${b.branch}`, ...meta, desc: '같은 기운이 겹쳐 생각이 깊어지기 쉬우니 가끔은 환기하며 내려놓으세요.' });
          if (inPairList(a.branch, b.branch, BRANCH_WONJIN)) _pushRel({ kind: '원진', tone: 'warn', pair: `${a.branch}${b.branch}`, ...meta, desc: '섬세하고 예민한 감수성으로, 피로할 때 사소한 서운함이 길어지지 않게 챙기세요.' });
          else if (inPairList(a.branch, b.branch, BRANCH_HAE)) _pushRel({ kind: '해', tone: 'neutral', pair: `${a.branch}${b.branch}`, ...meta, desc: '리듬이 어긋날 때만 한 박자 쉬어 가면 무리 없이 지나갑니다.' });
          if (typeof BRANCH_PA !== 'undefined' && inPairList(a.branch, b.branch, BRANCH_PA)) _pushRel({ kind: '파', tone: 'neutral', pair: `${a.branch}${b.branch}`, ...meta, desc: '익숙한 패턴을 살짝 고쳐 쓰게 되는 자리라, 작은 변화에 유연하면 편해요.' });
        }
      }
      // 삼합(3글자 완성) 체크
      const samhapDefs = [
        { chars: ['寅','午','戌'], el: '화(火)', desc: '열정·온기·추진력이 크게 한 방향으로 모이는 삼합 완성 구조입니다.' },
        { chars: ['申','子','辰'], el: '수(水)', desc: '지혜·유연함·집중력이 크게 한 방향으로 모이는 삼합 완성 구조입니다.' },
        { chars: ['亥','卯','未'], el: '목(木)', desc: '성장·생기·부드러운 확장의 힘이 크게 모이는 삼합 완성 구조입니다.' },
        { chars: ['巳','酉','丑'], el: '금(金)', desc: '결실·정교함·단단한 기준의 힘이 크게 모이는 삼합 완성 구조입니다.' }
      ];
      samhapDefs.forEach(def => {
        const matched = def.chars.filter(ch => ps.some(p => p.branch === ch));
        if (matched.length === 3) {
          const where = def.chars.map(ch => ps.filter(p => p.branch === ch).map(p => p.label).join('/')).join('·');
          _pushRel({
            kind: '삼합 완성',
            tone: 'good',
            pair: def.chars.join(''),
            where,
            dist: 0,
            distLabel: '3글자 완성',
            distNote: '세 글자가 모두 모여 큰 흐름을 이룹니다.',
            stageDesc: `${def.el} 기운으로 원국 전체의 방향이 하나로 묶여요.`,
            desc: def.desc
          });
        }
      });

      hits.sort((x, y) => x.dist - y.dist);
      return hits;
    }
    function analyzeShinsal(chart) {
      const pillars = chart.pillars.filter(p => p.stem && p.branch);
      const branches = pillars.map(p => ({ label: p.label, b: p.branch }));
      const ds = chart.dayStem;
      const items = [];
      const pushIf = (name, hits, desc, alwaysShow = false, fallbackBadge = '', fallbackDesc = '') => {
        if (hits.length) {
          items.push({ name, badge: hits.join('·'), has: true, desc });
        } else if (alwaysShow) {
          items.push({ name, badge: fallbackBadge, has: false, desc: fallbackDesc });
        }
      };

      // 1. 천을귀인
      const gwiinTargets = CHEON_EUL_MAP[ds] || [];
      const foundGwiin = branches.filter(x => gwiinTargets.includes(x.b)).map(x => `${x.label} ${x.b}`);
      pushIf(
        '천을귀인(天乙貴人)',
        foundGwiin,
        '어려울 때 도움의 손길이나 좋은 인연이 닿기 쉬운 대표적인 귀인의 별이에요.',
        true,
        `기준 글자 ${gwiinTargets.join('·')}`,
        `원국에는 없지만 해·달·날의 운에서 ${gwiinTargets.join('·')} 글자가 올 때 도움의 흐름을 느끼기 쉽습니다.`
      );

      // 2. 문창귀인
      const MUNCHANG = { '甲':'巳','乙':'午','丙':'申','丁':'酉','戊':'申','己':'酉','庚':'亥','辛':'子','壬':'寅','癸':'卯' };
      const mcHits = branches.filter(x => x.b === MUNCHANG[ds]).map(x => `${x.label} ${x.b}`);
      pushIf('문창귀인(文昌貴人)', mcHits, '글·공부·정리 능력과 연결되는 총명하고 차분한 기운이에요.');

      // 3. 태극귀인
      const TAEGEUK = { '甲':['子','午'],'乙':['子','午'],'丙':['卯','酉'],'丁':['卯','酉'],'戊':['辰','戌','丑','未'],'己':['辰','戌','丑','未'],'庚':['寅','亥'],'辛':['寅','亥'],'壬':['巳','申'],'癸':['巳','申'] };
      const tgHits = branches.filter(x => (TAEGEUK[ds] || []).includes(x.b)).map(x => `${x.label} ${x.b}`);
      pushIf('태극귀인(太極貴人)', tgHits, '시작과 끝을 잘 맺고, 깊은 사유나 배움을 즐기는 지혜로운 기운이에요.');

      // 4. 복성귀인
      const BOKSEONG = { '甲':['寅','子'],'乙':['卯','丑'],'丙':['寅','子'],'丁':['亥'],'戊':['申'],'己':['未'],'庚':['午'],'辛':['巳'],'壬':['辰'],'癸':['卯','丑'] };
      const bsHits = branches.filter(x => (BOKSEONG[ds] || []).includes(x.b)).map(x => `${x.label} ${x.b}`);
      pushIf('복성귀인(福星貴人)', bsHits, '큰 굴곡을 부드럽게 넘기며 일상의 여유와 복을 누리기 좋은 별이에요.');

      // 5. 학당귀인
      const HAKDANG = { '甲':'亥','乙':'午','丙':'寅','丁':'酉','戊':'寅','己':'酉','庚':'巳','辛':'子','壬':'申','癸':'卯' };
      const hdHits = branches.filter(x => x.b === HAKDANG[ds]).map(x => `${x.label} ${x.b}`);
      pushIf('학당귀인(學堂貴人)', hdHits, '배움을 흡수하는 힘이 좋고 새로운 분야를 익힐 때 재미를 느끼기 쉬워요.');

      // 6. 건록
      const GEONROK = { '甲':'寅','乙':'卯','丙':'巳','丁':'午','戊':'巳','己':'午','庚':'申','辛':'酉','壬':'亥','癸':'子' };
      const grHits = branches.filter(x => x.b === GEONROK[ds]).map(x => `${x.label} ${x.b}`);
      pushIf('건록(建祿)', grHits, '스스로의 힘과 성실함으로 일상을 단단하게 지탱하는 안정적인 기운이에요.');

      // 7. 양인살
      const YANGIN = { '甲':'卯','丙':'午','戊':'午','庚':'酉','壬':'子' };
      const yiHits = YANGIN[ds] ? branches.filter(x => x.b === YANGIN[ds]).map(x => `${x.label} ${x.b}`) : [];
      pushIf('양인살(羊刃殺)', yiHits, '또렷한 승부욕과 추진력이 강점이에요. 여유를 섞어 쓰면 큰 힘이 됩니다.');

      // 8. 홍염살
      const HONGYEOM = { '甲':'午','乙':'申','丙':'寅','丁':'未','戊':'辰','己':'辰','庚':'戌','辛':'酉','壬':'子','癸':'申' };
      const hyHits = branches.filter(x => x.b === HONGYEOM[ds]).map(x => `${x.label} ${x.b}`);
      pushIf('홍염살(紅艶殺)', hyHits, '은은하고 다정한 매력으로 주변 사람에게 좋은 인상을 주는 따뜻한 기운이에요.');

      // 9. 괴강살
      const GOEGANG = ['庚辰','庚戌','壬辰','戊戌'];
      const ggHits = pillars.filter(p => GOEGANG.includes(p.stem + p.branch)).map(p => `${p.label} ${p.stem}${p.branch}`);
      pushIf('괴강살(魁罡殺)', ggHits, '중심이 쉽게 흔들리지 않는 단단한 주관과 결단력을 보여 주는 조합이에요.');

      // 10. 백호대살
      const BAEKHO = ['甲辰','乙未','丙戌','丁丑','戊辰','壬戌','癸丑'];
      const bhHits = pillars.filter(p => BAEKHO.includes(p.stem + p.branch)).map(p => `${p.label} ${p.stem}${p.branch}`);
      pushIf('백호대살(白虎大殺)', bhHits, '중요한 순간에 폭발적인 집중력과 실행력을 발휘하는 에너지를 품었어요.');

      // 11. 현침살
      const HYEONCHIM = ['甲','辛','卯','午','申'];
      const hcHits = [];
      pillars.forEach(p => {
        if (HYEONCHIM.includes(p.stem)) hcHits.push(`${p.label} ${p.stem}`);
        if (HYEONCHIM.includes(p.branch)) hcHits.push(`${p.label} ${p.branch}`);
      });
      if (hcHits.length >= 2) {
        items.push({ name: '현침살(懸針殺)', badge: `${hcHits.length}개 (${hcHits.slice(0,3).join('·')}${hcHits.length > 3 ? ' 등' : ''})`, has: true, desc: '작은 디테일과 오차도 놓치지 않는 섬세하고 예리한 관찰력이 돋보여요.' });
      }

      // 12~14. 도화 · 역마 · 화개 (일지 삼합 기준 통일)
      const triGroupR = (b) => {
        if ('寅午戌'.includes(b)) return 'fire';
        if ('申子辰'.includes(b)) return 'water';
        if ('亥卯未'.includes(b)) return 'wood';
        return 'metal';
      };
      const tgR = triGroupR(chart.dayBranch);
      const triLabelMap = { fire:'寅午戌(화국)', water:'申子辰(수국)', wood:'亥卯未(목국)', metal:'巳酉丑(금국)' };
      const dohwaMapR = { fire:'卯', water:'酉', wood:'子', metal:'午' };
      const yeokmaMapR = { fire:'申', water:'寅', wood:'巳', metal:'亥' };
      const hwagaeMapR = { fire:'戌', water:'辰', wood:'未', metal:'丑' };
      const dohwa = branches.filter(x => x.b === dohwaMapR[tgR]).map(x => `${x.label} ${x.b}`);
      const yeokma = branches.filter(x => x.b === yeokmaMapR[tgR]).map(x => `${x.label} ${x.b}`);
      const hwagae = branches.filter(x => x.b === hwagaeMapR[tgR]).map(x => `${x.label} ${x.b}`);
      pushIf(`도화살(桃花) · 일지 ${chart.dayBranch} 삼합`, dohwa, `[판정 근거: 일지 ${chart.dayBranch}∈${triLabelMap[tgR]} → ${dohwaMapR[tgR]}] 시선을 끄는 호감·미감·표현의 결이에요. (연지 기준 또는 4글자 넓은 용법과 다를 수 있어요.)`);
      pushIf(`역마살(驛馬) · 일지 ${chart.dayBranch} 삼합`, yeokma, `[판정 근거: 일지 ${chart.dayBranch}∈${triLabelMap[tgR]} → ${yeokmaMapR[tgR]}] 이동·여행·새로운 환경을 접할수록 활기가 살아나는 리듬이에요. (연지 기준과 다를 수 있어요.)`);
      pushIf(`화개살(華蓋) · 일지 ${chart.dayBranch} 삼합`, hwagae, `[판정 근거: 일지 ${chart.dayBranch}∈${triLabelMap[tgR]} → ${hwagaeMapR[tgR]}] 혼자 조용히 사색하거나 취미·예술에 깊이 몰입하는 내면의 힘이에요. (4글자 넓은 용법과 다를 수 있어요.)`);

      return items;
    }


    function calcGyeokguk(chart) {
      const mBranch = chart.monthBranch;
      const hidden = (typeof JIJANGGAN !== 'undefined' && JIJANGGAN[mBranch]) ? JIJANGGAN[mBranch] : [];
      const stems = chart.pillars.filter(p => p.stem && p.label !== '일주').map(p => p.stem);
      let chosenStem = hidden.length ? hidden[hidden.length - 1] : null;
      let reason = '월지 본기 기준';
      for (let i = hidden.length - 1; i >= 0; i--) {
        if (stems.includes(hidden[i])) {
          chosenStem = hidden[i];
          reason = `월지 지장간(${chosenStem}) 천간 투출`;
          break;
        }
      }
      if (!chosenStem) return { name: '일반 격국', ten: '', reason: '월지 기준 참고', desc: '타고난 계절의 흐름을 참고해 균형을 찾는 기본 명식이에요.' };
      const ten = getTenGod(chart.dayStem, chosenStem);
      let name = `${ten}격`;
      if (ten === '비견') name = '건록격';
      else if (ten === '겁재') name = '양인격';
      const descMap = {
        '정관': '원칙·약속·신뢰를 바탕으로 차근차근 자리를 다져 가는 단정한 결입니다.',
        '편관': '위기 대응력과 책임감이 뚜렷해 어려운 과제 앞에서도 중심을 잡는 힘입니다.',
        '정재': '꼼꼼한 현실 감각과 성실함으로 일상의 안정을 탄탄히 쌓아 가는 결입니다.',
        '편재': '흐름을 읽는 유연함과 넓은 시야로 새로운 기회를 포착하는 활기찬 결입니다.',
        '정인': '배움·이해·따뜻한 돌봄으로 주변과 나를 지혜롭게 채워 가는 결입니다.',
        '편인': '남다른 통찰과 직관력으로 깊이 있는 관심사를 탐구해 내는 섬세한 결입니다.',
        '식신': '꾸준한 표현력과 여유로운 감각으로 좋아하는 일을 오래 키워 가는 결입니다.',
        '상관': '예리한 안목과 창의적인 말·글로 기존의 틀을 새롭게 다듬어 가는 결입니다.',
        '건록격': '스스로의 힘으로 길을 열고 자립심을 지켜 가는 단단한 중심의 결입니다.',
        '양인격': '강한 추진력과 흔들림 없는 뚝심으로 목표를 향해 밀고 나가는 결입니다.'
      };
      return {
        name,
        ten: `${ten}(${chosenStem})`,
        reason,
        desc: descMap[ten] || '계절의 기운을 중심으로 나만의 리듬을 만들어 가는 명식이에요.'
      };
    }


    function analyzePairCross(chartA, chartB) {
      const aBy = Object.fromEntries(chartA.pillars.map(p => [p.label, p]));
      const bBy = Object.fromEntries(chartB.pillars.map(p => [p.label, p]));
      const aBranches = [...new Set(chartA.pillars.filter(p => p.branch).map(p => p.branch))];
      const bBranches = [...new Set(chartB.pillars.filter(p => p.branch).map(p => p.branch))];
      const sharedBranches = aBranches.filter(b => bBranches.includes(b));

      const pairDefs = [
        { key: '일주', title: '일주 ↔ 일주 (일상·핵심 궁)' },
        { key: '월주', title: '월주 ↔ 월주 (계절·생활리듬)' },
        { key: '시주', title: '시주 ↔ 시주 (자녀·말년궁)' },
        { key: '연주', title: '연주 ↔ 연주 (뿌리·초년궁)' }
      ];
      const keyPairs = pairDefs.map(pd => {
        const a = aBy[pd.key], b = bBy[pd.key];
        if (!a || !b || !a.stem || !b.stem) return null;
        const notes = [];
        const sh = pairKey(a.stem, b.stem, STEM_HAP);
        if (sh) notes.push(`천간합 ${sh[0]}(${sh[1]})`);
        if (inPairList(a.stem, b.stem, STEM_CHUNG)) notes.push(`천간충 ${a.stem}${b.stem}`);
        if (a.branch === b.branch) notes.push(`같은 지지 ${a.branch}`);
        const by = pairKey(a.branch, b.branch, BRANCH_YUKHAP);
        if (by) notes.push(`육합 ${by[0]}(${by[1]})`);
        const bb = pairKey(a.branch, b.branch, BRANCH_BANHAP);
        if (bb) notes.push(`반합 ${bb[0]}(${bb[1]})`);
        if (inPairList(a.branch, b.branch, BRANCH_CHUNG)) notes.push(`충 ${a.branch}${b.branch} (리듬 조율)`);
        if (inPairList(a.branch, b.branch, BRANCH_WONJIN)) notes.push(`원진 ${a.branch}${b.branch} (감정 배려)`);
        const isGood = notes.some(n => n.includes('합') || n.includes('같은 지지'));
        return {
          title: pd.title,
          ganjiA: `${a.stem}${a.branch}`,
          ganjiB: `${b.stem}${b.branch}`,
          badge: notes.length ? notes.join(' · ') : '무난하고 편안한 호흡',
          isGood
        };
      }).filter(Boolean);

      const gwiinAFromB = (CHEON_EUL_MAP[chartA.dayStem] || []).filter(g => bBranches.includes(g));
      const gwiinBFromA = (CHEON_EUL_MAP[chartB.dayStem] || []).filter(g => aBranches.includes(g));
      const bGivesA = chartB.elements[chartA.lowEl] || 0;
      const aGivesB = chartA.elements[chartB.lowEl] || 0;
      const aSeesB = getTenGod(chartA.dayStem, chartB.dayStem);
      const bSeesA = getTenGod(chartB.dayStem, chartA.dayStem);

      return { sharedBranches, keyPairs, gwiinAFromB, gwiinBFromA, bGivesA, aGivesB, aSeesB, bSeesA };
    }


    function getSuriKeyword(num) {
      const n = ((num - 1) % 81) + 1;
      if (SURI_TENDENCY[n]) return SURI_TENDENCY[n];
      if (n % 10 === 1 || n % 10 === 3 || n % 10 === 5 || n % 10 === 7) return '균형·발전';
      return '차분·조율';
    }

    let _hanjaMeaningCache = null;
    function getHanjaMeaning(hj) {
      if (!_hanjaMeaningCache) {
        _hanjaMeaningCache = {};
        if (typeof HANJA_BY_HANGUL === 'object') {
          Object.entries(HANJA_BY_HANGUL).forEach(([ko, list]) => {
            list.forEach(([ch, meaning]) => {
              if (!_hanjaMeaningCache[ch]) _hanjaMeaningCache[ch] = { ko, meaning };
            });
          });
        }
      }
      return _hanjaMeaningCache[hj] || null;
    }

    function analyzeHangulPronunciation(name) {
      const clean = (name || '').replace(/\s+/g, '');
      const choList = ['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
      const jungList = ['ㅏ','ㅐ','ㅑ','ㅒ','ㅓ','ㅔ','ㅕ','ㅖ','ㅗ','ㅘ','ㅙ','ㅚ','ㅛ','ㅜ','ㅝ','ㅞ','ㅟ','ㅠ','ㅡ','ㅢ','ㅣ'];
      const choElMap = {
        'ㄱ':'wood','ㄲ':'wood','ㅋ':'wood',
        'ㄴ':'fire','ㄷ':'fire','ㄸ':'fire','ㄹ':'fire','ㅌ':'fire',
        'ㅇ':'earth','ㅎ':'earth',
        'ㅅ':'metal','ㅆ':'metal','ㅈ':'metal','ㅉ':'metal','ㅊ':'metal',
        'ㅁ':'water','ㅂ':'water','ㅃ':'water','ㅍ':'water'
      };
      const yangVowels = new Set(['ㅏ','ㅑ','ㅗ','ㅛ','ㅘ','ㅚ']);
      const elShort = { wood:'목', fire:'화', earth:'토', metal:'금', water:'수' };
      const items = [];
      for (const ch of Array.from(clean)) {
        const code = ch.charCodeAt(0) - 0xAC00;
        if (code < 0 || code > 11171) continue;
        const cho = choList[Math.floor(code / 588)];
        const jung = jungList[Math.floor((code % 588) / 28)];
        const el = choElMap[cho] || '';
        const yy = yangVowels.has(jung) ? '양' : '음';
        items.push({ ch, el, elKo: elShort[el] || '-', yy });
      }
      return items;
    }

    function getNameResourceElements(hanjaName) {
      const set = new Set();
      if (!hanjaName) return set;
      Array.from(hanjaName.trim()).forEach(hj => {
        const meta = HANJA_STROKE_EL[hj];
        if (meta && meta[1]) set.add(meta[1]);
      });
      return set;
    }


    function lunarLeapMonth(y) { return (y >= 1900 && y <= 2050) ? (LUNAR_INFO[y - 1900] & 0xf) : 0; }
    function lunarLeapDays(y) { return lunarLeapMonth(y) ? ((LUNAR_INFO[y - 1900] & 0x10000) ? 30 : 29) : 0; }
    function lunarMonthDays(y, m) { return (LUNAR_INFO[y - 1900] & (0x10000 >> m)) ? 30 : 29; }
    function lunarYearDays(y) {
      let sum = 348;
      for (let i = 0x8000; i > 0x8; i >>= 1) sum += (LUNAR_INFO[y - 1900] & i) ? 1 : 0;
      return sum + lunarLeapDays(y);
    }
    function lunarToSolar(ly, lm, ld, isLeap) {
      if (ly < 1900 || ly > 2050 || lm < 1 || lm > 12 || ld < 1) return null;
      const leapM = lunarLeapMonth(ly);
      if (isLeap && leapM !== lm) return null;
      const maxD = isLeap ? lunarLeapDays(ly) : lunarMonthDays(ly, lm);
      if (ld > maxD) return null;
      let offset = 0;
      for (let y = 1900; y < ly; y++) offset += lunarYearDays(y);
      for (let m = 1; m < lm; m++) {
        offset += lunarMonthDays(ly, m);
        if (leapM === m) offset += lunarLeapDays(ly);
      }
      if (isLeap) offset += lunarMonthDays(ly, lm);
      offset += ld - 1;
      const dt = new Date(Date.UTC(1900, 0, 31) + offset * 86400000);
      return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
    }
    function getCalMeta(fieldId) {
      const calEl = document.getElementById(fieldId + '-cal');
      const yEl = document.getElementById(fieldId + '-y');
      const mEl = document.getElementById(fieldId + '-m');
      const dEl = document.getElementById(fieldId + '-d');
      const mode = calEl ? calEl.value : 'solar';
      const y = (yEl && yEl.value.trim()) || '';
      const m = (mEl && mEl.value) || '';
      const d = (dEl && dEl.value) || '';
      return {
        calendar: mode === 'solar' ? 'solar' : 'lunar',
        isLeap: mode === 'lunar-leap',
        lunarDate: (mode !== 'solar' && y && m && d) ? `${y}-${m}-${d}` : ''
      };
    }



    // === v19 Unified Canonical Wrappers (6 duplicate pairs merged) ===
    // Single source of truth: calcTwelveStage, getSeasonClimateInfo, calcStrengthEstimate,
    // calcGongmang, analyzeChartRelations, analyzeShinsal.
    function get12Stage(dayStem, branch) {
      const res = calcTwelveStage(dayStem, branch);
      return res ? res.name : '-';
    }

    function getSeasonClimate(monthBranch) {
      return getSeasonClimateInfo(monthBranch);
    }

    function analyzeStrength(chart) {
      const est = calcStrengthEstimate(chart);
      const dayEl = STEM_EL[chart.dayStem];
      const genMap = { wood: 'water', fire: 'wood', earth: 'fire', metal: 'earth', water: 'metal' };
      const supportEl = genMap[dayEl];
      const deukRyeong = BRANCH_EL[chart.monthBranch] === dayEl || BRANCH_EL[chart.monthBranch] === supportEl;
      const deukJi = chart.dayBranch ? (BRANCH_EL[chart.dayBranch] === dayEl || BRANCH_EL[chart.dayBranch] === supportEl) : false;
      const deukSe = est.score >= 50;
      return { ...est, deukRyeong, deukJi, deukSe };
    }

    function getGongmang(dayStem, dayBranch) {
      return calcGongmang({ dayStem, dayBranch, pillars: [] }).branches;
    }

    function detectRelations(chart) {
      const raw = analyzeChartRelations(chart);
      const toneMap = {
        good: 'bg-[#E8F3EE] text-[#1F563E] border-[#B7D6C7]',
        warn: 'bg-[#FBECE9] text-[#A63621] border-[#E7C2B9]',
        neutral: 'bg-[#F4F1EA] text-[#5B554C] border-[#DDD6C9]'
      };
      return raw.map(r => ({
        cat: r.kind,
        label: `${r.pair} ${r.kind}`,
        tone: toneMap[r.tone] || toneMap.neutral,
        explain: `${r.where ? `[${r.where}] ` : ''}${r.desc}`
      }));
    }

    function detectShinsal(chart) {
      return analyzeShinsal(chart).filter(x => x.has).map(x => ({
        name: x.name,
        where: x.badge,
        desc: x.desc,
        tone: 'bg-[#E8F3EE] text-[#1F563E] border-[#B7D6C7]'
      }));
    }

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    getTenGod, jdFromUTC, sunLongitude, calculateEquationOfTime,
    formatJdKST, findJeolgiJD, calculateSajuFromSolar, getCommonBranchesFromPair,
    getIljin, getTodayKST, getTenGodGroup, pairKey, pairIn,
    getYearGanjiExact, getMonthGanjiForYear, getSeasonClimateInfo, calcStrengthEstimate,
    inPairList, getPillarPairMeta, analyzePillarVertical,
    calcTwelveStage, calcGongmang, calcDaewun, analyzeChartRelations, analyzeShinsal,
    calcGyeokguk, analyzePairCross, getSuriKeyword, getHanjaMeaning,
    analyzeHangulPronunciation, getNameResourceElements,
    lunarLeapMonth, lunarLeapDays, lunarMonthDays, lunarYearDays, lunarToSolar, getCalMeta,
    get12Stage, getSeasonClimate, analyzeStrength, getGongmang, detectRelations, detectShinsal
  };
}
