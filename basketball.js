(() => {
  "use strict";

  const SIM_COUNT = 20000;
  const PROFILE_KEY = "futbolLabBasketballProfilesV1";
  const BANKROLL_KEY = "futbolLabVirtualBankrollV1";
  const BETS_KEY = "futbolLabVirtualBetsV1";
  const DEFAULT_PROFILE = {
    rating: 1500, offense: 112, defense: 112, pace: 99,
    form: 0, fatigue: 0, rest: 1, threeRate: 36, rebound: 45,
    homeAdv: 2.3, consistency: 72
  };

  // 2026-27 strength snapshot, data through 2026-12-08.
  // Pascal Institute opponent-adjusted ratings: 100 = league average.
  // Converted to the model's 112-point neutral baseline.
  const NBA_RATING_DATA = {
    "Atlanta Hawks": {overall:102.2, offense:99.4, defense:102.8},
    "Boston Celtics": {overall:105.7, offense:101.3, defense:104.4},
    "Brooklyn Nets": {overall:94.7, offense:98.0, defense:96.6},
    "Charlotte Hornets": {overall:97.0, offense:97.6, defense:99.4},
    "Chicago Bulls": {overall:95.8, offense:98.5, defense:97.3},
    "Cleveland Cavaliers": {overall:99.8, offense:102.0, defense:97.8},
    "Dallas Mavericks": {overall:98.9, offense:99.1, defense:99.8},
    "Denver Nuggets": {overall:100.9, offense:102.1, defense:98.7},
    "Detroit Pistons": {overall:103.9, offense:100.0, defense:103.9},
    "Golden State Warriors": {overall:99.4, offense:98.9, defense:100.5},
    "Houston Rockets": {overall:105.9, offense:104.7, defense:101.2},
    "Indiana Pacers": {overall:98.2, offense:99.0, defense:99.2},
    "LA Clippers": {overall:98.1, offense:99.1, defense:99.0},
    "Los Angeles Lakers": {overall:103.1, offense:102.5, defense:100.6},
    "Memphis Grizzlies": {overall:102.2, offense:101.3, defense:100.9},
    "Miami Heat": {overall:100.4, offense:101.8, defense:98.5},
    "Milwaukee Bucks": {overall:94.5, offense:98.3, defense:96.2},
    "Minnesota Timberwolves": {overall:105.2, offense:100.6, defense:104.6},
    "New Orleans Pelicans": {overall:95.7, offense:98.7, defense:97.0},
    "New York Knicks": {overall:102.3, offense:100.2, defense:102.1},
    "Oklahoma City Thunder": {overall:102.7, offense:100.6, defense:102.1},
    "Orlando Magic": {overall:99.7, offense:99.1, defense:100.6},
    "Philadelphia 76ers": {overall:100.4, offense:100.4, defense:100.0},
    "Phoenix Suns": {overall:99.3, offense:99.8, defense:99.6},
    "Portland Trail Blazers": {overall:104.2, offense:101.1, defense:103.1},
    "Sacramento Kings": {overall:92.5, offense:96.3, defense:96.2},
    "San Antonio Spurs": {overall:106.7, offense:103.7, defense:103.1},
    "Toronto Raptors": {overall:100.8, offense:100.9, defense:99.9},
    "Utah Jazz": {overall:96.6, offense:97.7, defense:98.9},
    "Washington Wizards": {overall:94.3, offense:98.0, defense:96.3}
  };
  const NBA_SNAPSHOT_VERSION = "2026-12-08";

  const pools = {
    nba: [
      "Atlanta Hawks","Boston Celtics","Brooklyn Nets","Charlotte Hornets","Chicago Bulls",
      "Cleveland Cavaliers","Dallas Mavericks","Denver Nuggets","Detroit Pistons","Golden State Warriors",
      "Houston Rockets","Indiana Pacers","LA Clippers","Los Angeles Lakers","Memphis Grizzlies",
      "Miami Heat","Milwaukee Bucks","Minnesota Timberwolves","New Orleans Pelicans","New York Knicks",
      "Oklahoma City Thunder","Orlando Magic","Philadelphia 76ers","Phoenix Suns","Portland Trail Blazers",
      "Sacramento Kings","San Antonio Spurs","Toronto Raptors","Utah Jazz","Washington Wizards"
    ],
    euro: [
      "Anadolu Efes","Fenerbahçe Beko","Beşiktaş","Real Madrid","FC Barcelona","Olympiacos","Panathinaikos",
      "AS Monaco","Bayern Munich","Maccabi Tel Aviv","Partizan","Crvena Zvezda","Virtus Bologna",
      "Olimpia Milano","Baskonia","Zalgiris Kaunas","Valencia Basket","Paris Basketball","ASVEL",
      "Hapoel Tel Aviv","Dubai Basketball"
    ],
    turkey: [
      "Fenerbahçe Beko","Anadolu Efes","Beşiktaş","Galatasaray","Türk Telekom","Tofaş",
      "Bursaspor","Pınar Karşıyaka","Bahçeşehir Koleji","Darüşşafaka","Merkezefendi Belediyesi",
      "Aliağa Petkimspor","Manisa Basket","Mersin Spor","Büyükçekmece Basketbol","Yalovaspor"
    ]
  };

  const loadedProfiles = readJson(PROFILE_KEY, {});
  const storedBets = readJson(BETS_KEY, []);
  const savedBalance = localStorage.getItem(BANKROLL_KEY);
  let virtualBalance = savedBalance === null ? 1000 : Number(savedBalance);
  if (!Number.isFinite(virtualBalance) || virtualBalance < 0) virtualBalance = 1000;
  let bets = Array.isArray(storedBets) ? storedBets : [];
  let activeLeague = "nba";
  let homeName = pools.nba[0];
  let awayName = pools.nba[1];
  let lastSimulation = null;

  function readJson(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key) || "null") ?? fallback; }
    catch (_) { return fallback; }
  }
  function saveProfiles() {
    try { localStorage.setItem(PROFILE_KEY, JSON.stringify(loadedProfiles)); } catch (_) {}
  }
  function getProfile(name) {
    const saved = loadedProfiles[name] || null;
    const row = activeLeague === "nba" ? NBA_RATING_DATA[name] : null;
    const baseline = Object.assign({}, DEFAULT_PROFILE);
    if (row) {
      baseline.rating = clamp(1500 + (row.overall - 100) * 8, 1300, 1800);
      baseline.offense = clamp(112 + (row.offense - 100), 95, 130);
      baseline.defense = clamp(112 + (row.defense - 100), 95, 130);
    }
    if (!saved) {
      loadedProfiles[name] = Object.assign({}, baseline, row ? {_nbaSnapshotVersion:NBA_SNAPSHOT_VERSION} : {});
      saveProfiles();
      return baseline;
    }
    if (row && saved._nbaSnapshotVersion !== NBA_SNAPSHOT_VERSION) {
      // Preserve values changed by the user while replacing untouched generic defaults.
      const userEdits = {};
      for (const key of Object.keys(DEFAULT_PROFILE)) {
        if (Number(saved[key]) !== Number(DEFAULT_PROFILE[key])) userEdits[key] = saved[key];
      }
      loadedProfiles[name] = Object.assign({}, baseline, userEdits, {_nbaSnapshotVersion:NBA_SNAPSHOT_VERSION});
      saveProfiles();
      return Object.assign({}, baseline, userEdits);
    }
    return Object.assign({}, baseline, saved);
  }
  function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }
  function normal() {
    let u = 0, v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, c => ({
      "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
    }[c]));
  }
  function money(n) {
    return Number(n || 0).toLocaleString("tr-TR", {minimumFractionDigits:2, maximumFractionDigits:2});
  }
  function percent(n) { return (n * 100).toFixed(1) + "%"; }
  function element(id) { return document.getElementById(id); }
  function activeTeams() {
    if (activeLeague === "custom") {
      const saved = readJson("futbolLabCustomBasketballTeamsV1", []);
      return Array.isArray(saved) ? saved : [];
    }
    return pools[activeLeague] || pools.nba;
  }
  function addNavigation() {
    const actions = document.querySelector(".top-actions");
    if (!actions || actions.querySelector("[data-bb-nav]")) return;
    const nav = document.createElement("div");
    nav.className = "bb-top-nav";
    nav.innerHTML = '<a data-bb-nav href="#basketballLab">🏀 Basketbol / NBA</a><a data-bb-nav href="#bettingLab">🎯 Bahis Lab</a>';
    actions.appendChild(nav);
  }

  function buildInterface() {
    const main = document.querySelector("main.shell");
    if (!main || element("basketballLab")) return;
    const host = document.createElement("div");
    host.id = "basketballModule";
    host.innerHTML =
      '<section id="basketballLab" class="panel bb-panel">' +
        '<div class="section-head bb-section-head"><div><span class="kicker">05 / BASKETBOL MOTORU</span><h2>Basketbol ve NBA simülatörü</h2><p class="muted small">Takım gücünü düzenle, 20.000 sanal maçta sayı ve galibiyet dağılımını incele</p></div><span class="bb-engine-pill">20.000 MONTE CARLO</span></div>' +
        '<div class="bb-toolbar"><label>Lig / takım havuzu<select id="bbLeague"><option value="nba">NBA</option><option value="euro">EuroLeague örnek havuzu</option><option value="turkey">Türkiye BSL örnek havuzu</option><option value="custom">Özel takımlarım</option></select></label><button id="bbAddTeam" class="button subtle">＋ Özel takım ekle</button></div>' +
        '<div class="bb-match-selectors">' +
          '<div class="bb-team-card home"><label for="bbHome">EV SAHİBİ</label><select id="bbHome"></select><span class="bb-team-hint">Saha avantajı modele eklenir</span></div>' +
          '<div class="bb-versus">VS</div>' +
          '<div class="bb-team-card away"><label for="bbAway">DEPLASMAN</label><select id="bbAway"></select><span class="bb-team-hint">Savunma ve tempo etkisi hesaba katılır</span></div>' +
        '</div>' +
        '<div class="bb-profiles">' +
          '<details><summary>Ev sahibi profilini düzenle</summary><div id="bbHomeProfile" class="bb-profile-grid"></div></details>' +
          '<details><summary>Deplasman profilini düzenle</summary><div id="bbAwayProfile" class="bb-profile-grid"></div></details>' +
        '</div>' +
        '<div class="bb-action-row"><p id="bbModelNote" class="muted small">NBA profilleri 2026-27 takım rating verileriyle başlar (<a href="https://www.pascalinitiative.com/nba/ratings/" target="_blank" rel="noopener">8 Aralık 2026 snapshot</a>). EuroLeague / BSL profilleri örnektir; oyuncu kadrosu ve sakatlık verisi bağlı değildir.</p><button id="bbSimulate" class="button primary">NBA / BASKETBOL MAÇINI SİMÜLE ET <span>→</span></button></div>' +
      '</section>' +
      '<section id="bbResults" class="bb-results" hidden>' +
        '<div class="bb-results-head"><div><span class="kicker">BASKETBOL SİMÜLASYON RAPORU</span><h2 id="bbResultTitle">Ev sahibi — Deplasman</h2><p id="bbResultMeta" class="muted small">20.000 sanal maç</p></div><button id="bbRerun" class="button subtle">↻ Yeniden çalıştır</button></div>' +
        '<div class="bb-result-cards">' +
          '<article class="panel bb-result-card"><span class="card-kicker">GALİBİYET OLASILIĞI</span><div class="bb-win-row"><div><strong id="bbHomeWin">—</strong><span id="bbHomeLabel">EV SAHİBİ</span></div><div><strong id="bbAwayWin">—</strong><span id="bbAwayLabel">DEPLASMAN</span></div></div><div class="bb-prob-bar"><i id="bbHomeBar"></i><i id="bbAwayBar"></i></div><p id="bbFavorite" class="bb-favorite"></p></article>' +
          '<article class="panel bb-result-card"><span class="card-kicker">BEKLENEN MAÇ SKORU</span><div class="bb-score"><strong id="bbSampleScore">—</strong><span id="bbSampleLabel">Tek maç örneği</span></div><div class="bb-expected-average">20.000 maç ortalaması: <b id="bbExpectedScore">—</b> <span id="bbExpectedTotal">Toplam —</span></div><div class="bb-mini-stats"><div><span>İLK YARI ORT.</span><b id="bbHalfScore">—</b></div><div><span>1. ÇEYREK ORT.</span><b id="bbQ1Score">—</b></div><div><span>ORT. SAYI FARKI</span><b id="bbMargin">—</b></div></div></article>' +
        '</div>' +
        '<article class="panel bb-market-prob"><div class="section-head"><div><span class="kicker">MAÇ PAZARLARI</span><h3>Model olasılıkları</h3></div><span class="muted small">Örnek çizgiler</span></div><div id="bbMarketRows" class="bb-market-rows"></div></article>' +
        '<article class="panel bb-stats-panel"><div class="section-head"><div><span class="kicker">TAHMİNİ İSTATİSTİKLER</span><h3>Simülasyon ortalamaları</h3></div></div><div id="bbStats" class="bb-stats-grid"></div></article>' +
        '<p class="bb-caveat">Bu çıktı bir olasılık simülasyonudur. Canlı kadro, sakatlık, oyuncu dakikası, seyahat ve güncel takım verisi otomatik alınmaz. Profil varsayımlarını güncel ve doğrulanmış verilerle sen düzenlemelisin.</p>' +
      '</section>' +
      '<section id="bettingLab" class="panel bb-betting-panel">' +
        '<div class="section-head bb-section-head"><div><span class="kicker">06 / SANAL BAHİS LABORATUVARI</span><h2>Oran, değer ve kupon simülasyonu</h2><p class="muted small">Yalnızca sanal bakiye kullanılır; gerçek para, ödeme veya bahis şirketi bağlantısı yoktur.</p></div><div class="bb-bankroll"><span>SANAL BAKİYE</span><strong id="bbBankroll">1.000,00</strong><small id="bbRecord">0 kazanç · 0 kayıp</small></div></div>' +
        '<div class="bb-bet-grid">' +
          '<div class="bb-bet-controls">' +
            '<label>Bahis pazarı<select id="bbMarket"><option value="moneyline">Maç sonucu (Moneyline)</option><option value="spread">Sayı handikapı</option><option value="total">Maç toplam sayı</option><option value="firstHalf">İlk yarı toplam sayı</option><option value="teamTotal">Takım toplam sayı</option></select></label>' +
            '<label>Seçim<select id="bbPick"></select></label>' +
            '<label id="bbLineWrap">Çizgi / handikap<input id="bbLine" type="number" step="0.5" value="-4.5"></label>' +
            '<div class="bb-input-pair"><label>Ondalık oran<input id="bbOdds" type="number" min="1.01" step="0.01" value="1.90"></label><label>Sanal bahis tutarı<input id="bbStake" type="number" min="1" step="1" value="25"></label></div>' +
            '<button id="bbPlaceBet" class="button primary" disabled>SANAL BAHİSİ KAYDET</button>' +
            '<p class="muted small">Bahis kaydedilince tutar sanal bakiyeden düşer. Maç sonucu belli olduğunda geçmişten kazanır / kaybeder / iade olarak işaretleyebilirsin.</p>' +
          '</div>' +
          '<div class="bb-evaluation">' +
            '<span class="card-kicker">MODEL DEĞERLENDİRMESİ</span>' +
            '<div class="bb-eval-main"><div><span>MODEL OLASILIĞI</span><strong id="bbModelProb">—</strong></div><div><span>ADİL ORAN</span><strong id="bbFairOdds">—</strong></div></div>' +
            '<div class="bb-eval-rows"><div><span>Oranın ima ettiği olasılık</span><b id="bbImplied">—</b></div><div><span>Model farkı (edge)</span><b id="bbEdge">—</b></div><div><span>Beklenen net değer</span><b id="bbEV">—</b></div><div><span>Çeyrek Kelly önerisi</span><b id="bbKelly">—</b></div></div>' +
            '<p id="bbValueNote" class="bb-value-note">Önce bir basketbol maçı simüle et.</p>' +
          '</div>' +
        '</div>' +
        '<div class="bb-ledger-head"><h3>Sanal bahis geçmişi</h3><button id="bbResetBankroll" class="button subtle">Bakiyeyi sıfırla</button></div>' +
        '<div id="bbBetHistory" class="bb-bet-history"><div class="bb-empty">Henüz sanal bahis kaydı yok.</div></div>' +
        '<p class="bb-caveat">Model olasılığı, sunulan oran ve beklenen değer geçmişe dönük garanti değildir. Takım verisi eksik veya varsayımsal olduğunda hesaplanan avantaj yanıltıcı olabilir. Kelly yalnızca teorik bir risk ölçüsüdür; bahis önerisi değildir.</p>' +
      '</section>';

    const teamsPanel = main.querySelector(".teams-panel");
    main.insertBefore(host, teamsPanel || null);
    addNavigation();
    bindEvents();
    renderTeams();
    renderBankroll();
    configureBetPicks();
    evaluateBet();
  }

  function renderTeams() {
    const homeSelect = element("bbHome"), awaySelect = element("bbAway");
    if (!homeSelect || !awaySelect) return;
    const teams = activeTeams();
    if (teams.length < 2 && activeLeague !== "custom") return;
    if (!teams.includes(homeName)) homeName = teams[0] || "";
    if (!teams.includes(awayName) || awayName === homeName) awayName = teams.find(t => t !== homeName) || "";
    const options = teams.map(t => '<option value="' + escapeHtml(t) + '">' + escapeHtml(t) + '</option>').join("");
    homeSelect.innerHTML = options;
    awaySelect.innerHTML = options;
    homeSelect.value = homeName;
    awaySelect.value = awayName;
    renderProfileEditors();
  }

  function profileFields(side, name) {
    const p = getProfile(name);
    const fields = [
      ["rating","Güç puanı",1300,1800,5],
      ["offense","Hücum verimliliği",95,130,0.5],
      ["defense","Savunma verimliliği",95,130,0.5],
      ["pace","Oyun temposu",90,110,0.5],
      ["form","Form etkisi",-10,10,0.5],
      ["fatigue","Yorgunluk",0,10,0.5],
      ["rest","Dinlenme günü",0,5,1],
      ["threeRate","3 sayı yüzdesi",25,45,0.5],
      ["rebound","Ribaund ortalaması",30,60,0.5],
      ["homeAdv","İç saha avantajı",0,5,0.1],
      ["consistency","İstikrar",0,100,1]
    ];
    return fields.map(f =>
      '<label>' + f[1] + '<input type="number" min="' + f[2] + '" max="' + f[3] + '" step="' + f[4] + '" data-bb-side="' + side + '" data-bb-field="' + f[0] + '" value="' + p[f[0]] + '"></label>'
    ).join("");
  }

  function renderProfileEditors() {
    element("bbHomeProfile").innerHTML = profileFields("home", homeName);
    element("bbAwayProfile").innerHTML = profileFields("away", awayName);
    element("bbHomeProfile").closest("details").querySelector("summary").textContent = "Ev sahibi profilini düzenle · " + homeName;
    element("bbAwayProfile").closest("details").querySelector("summary").textContent = "Deplasman profilini düzenle · " + awayName;
  }

  function bindEvents() {
    element("bbLeague").addEventListener("change", e => {
      activeLeague = e.target.value;
      const choices = activeTeams();
      homeName = choices[0] || "";
      awayName = choices[1] || choices[0] || "";
      renderTeams();
      lastSimulation = null;
      element("bbResults").hidden = true;
      configureBetPicks();
      evaluateBet();
    });
    element("bbHome").addEventListener("change", e => { homeName = e.target.value; renderProfileEditors(); if (lastSimulation) runSimulation(false); });
    element("bbAway").addEventListener("change", e => { awayName = e.target.value; renderProfileEditors(); if (lastSimulation) runSimulation(false); });
    element("bbAddTeam").addEventListener("click", addCustomTeam);
    element("bbSimulate").addEventListener("click", () => runSimulation(true));
    element("bbRerun").addEventListener("click", () => runSimulation(false));
    element("bbMarket").addEventListener("change", () => { configureBetPicks(); evaluateBet(); });
    ["bbPick","bbLine","bbOdds","bbStake"].forEach(id => element(id).addEventListener("input", evaluateBet));
    element("bbPick").addEventListener("change", () => {
      if (element("bbMarket").value === "spread") {
        const current = Number(element("bbLine").value);
        if (Number.isFinite(current)) element("bbLine").value = String(-current);
      }
      evaluateBet();
    });
    element("bbPlaceBet").addEventListener("click", placeVirtualBet);
    element("bbResetBankroll").addEventListener("click", resetVirtualBankroll);
    element("bbBetHistory").addEventListener("click", onSettleClick);
    [element("bbHomeProfile"), element("bbAwayProfile")].forEach(container => {
      container.addEventListener("change", e => {
        const field = e.target.dataset.bbField;
        if (!field) return;
        const name = e.target.dataset.bbSide === "home" ? homeName : awayName;
        const range = e.target;
        const value = Number(range.value);
        if (!Number.isFinite(value)) return;
        const limits = {
          rating:[1300,1800],offense:[95,130],defense:[95,130],pace:[90,110],form:[-10,10],
          fatigue:[0,10],rest:[0,5],threeRate:[25,45],rebound:[30,60],homeAdv:[0,5],consistency:[0,100]
        }[field];
        loadedProfiles[name] = Object.assign({}, getProfile(name), {[field]:clamp(value,limits[0],limits[1])});
        saveProfiles();
        if (lastSimulation) runSimulation(false);
      });
    });
  }

  function addCustomTeam() {
    const name = window.prompt("Eklenecek basketbol takımının adı:");
    if (!name || !name.trim()) return;
    const clean = name.trim();
    const saved = readJson("futbolLabCustomBasketballTeamsV1", []);
    const teams = Array.isArray(saved) ? saved : [];
    if (teams.some(t => t.toLocaleLowerCase("tr") === clean.toLocaleLowerCase("tr"))) {
      window.alert("Bu takım zaten özel takım havuzunda.");
      return;
    }
    teams.push(clean);
    localStorage.setItem("futbolLabCustomBasketballTeamsV1", JSON.stringify(teams));
    activeLeague = "custom";
    element("bbLeague").value = "custom";
    homeName = clean;
    awayName = teams.find(t => t !== clean) || "";
    renderTeams();
    if (teams.length < 2) window.alert("İkinci özel takımı eklediğinde karşılaştırma yapabilirsin.");
  }

  function runSimulation(scrollToResults) {
    if (!homeName || !awayName || homeName === awayName) {
      window.alert("Birbirinden farklı iki takım seç.");
      return;
    }
    const h = getProfile(homeName), a = getProfile(awayName);
    const paceBase = (h.pace + a.pace) / 2;
    const homeEdge = h.homeAdv;
    const ratingDelta = (h.rating - a.rating) * 0.015;
    const homeEfficiency = clamp(
      112 + (h.offense - 112) * 0.55 + (112 - a.defense) * 0.55 +
      ratingDelta + h.form * 0.55 - h.fatigue * 0.6 + (h.rest - 1) * 0.16 + homeEdge,
      92, 132
    );
    const awayEfficiency = clamp(
      112 + (a.offense - 112) * 0.55 + (112 - h.defense) * 0.55 -
      ratingDelta + a.form * 0.55 - a.fatigue * 0.6 + (a.rest - 1) * 0.16,
      92, 132
    );
    const avgPace = paceBase;
    const expectedHome = avgPace * homeEfficiency / 100;
    const expectedAway = avgPace * awayEfficiency / 100;
    const sdHome = 4.8 + (100 - h.consistency) * 0.018 + h.fatigue * 0.08;
    const sdAway = 4.8 + (100 - a.consistency) * 0.018 + a.fatigue * 0.08;
    const games = [];
    const totals = {
      home:0,away:0,homeWin:0,awayWin:0,homeHalf:0,awayHalf:0,homeQ1:0,awayQ1:0,
      homeReb:0,awayReb:0,home3:0,away3:0,homeAst:0,awayAst:0,homeTo:0,awayTo:0,
      over210:0,over220:0,over230:0,over240:0
    };

    for (let i = 0; i < SIM_COUNT; i++) {
      const pace = clamp(avgPace + normal() * 2.1, 88, 112);
      const homeQ = [], awayQ = [];
      for (let q = 0; q < 4; q++) {
        homeQ.push(Math.max(12, Math.round((pace * homeEfficiency / 100) / 4 + normal() * sdHome)));
        awayQ.push(Math.max(12, Math.round((pace * awayEfficiency / 100) / 4 + normal() * sdAway)));
      }
      let hs = homeQ.reduce((x,y)=>x+y,0);
      let as = awayQ.reduce((x,y)=>x+y,0);
      let overtime = 0;
      while (hs === as && overtime < 10) {
        overtime++;
        hs += Math.max(7, Math.round(11 + normal() * 3.4));
        as += Math.max(7, Math.round(11 + normal() * 3.4));
      }
      if (hs === as) hs += 1;
      const total = hs + as;
      const halfHome = homeQ[0] + homeQ[1];
      const halfAway = awayQ[0] + awayQ[1];
      const q1Total = homeQ[0] + awayQ[0];
      const homeReb = Math.max(25, Math.round(h.rebound + normal() * 5.1));
      const awayReb = Math.max(25, Math.round(a.rebound + normal() * 5.1));
      const home3 = Math.max(3, Math.round(37 * h.threeRate / 100 + normal() * 2.5));
      const away3 = Math.max(3, Math.round(37 * a.threeRate / 100 + normal() * 2.5));
      const homeAst = Math.max(8, Math.round(24 + (h.offense - 112) * 0.22 + normal() * 3.8));
      const awayAst = Math.max(8, Math.round(24 + (a.offense - 112) * 0.22 + normal() * 3.8));
      const homeTo = Math.max(5, Math.round(13 + (pace - 99) * 0.12 + normal() * 2.8));
      const awayTo = Math.max(5, Math.round(13 + (pace - 99) * 0.12 + normal() * 2.8));
      const game = {
        h:hs,a:as,total:total,margin:hs-as,halfHome:halfHome,halfAway:halfAway,
        halfTotal:halfHome+halfAway,q1Total:q1Total,homeQ1:homeQ[0],awayQ1:awayQ[0],
        homeReb:homeReb,awayReb:awayReb,home3:home3,away3:away3,
        homeAst:homeAst,awayAst:awayAst,homeTo:homeTo,awayTo:awayTo,overtime:overtime
      };
      games.push(game);
      totals.home += hs; totals.away += as;
      totals.homeWin += hs > as ? 1 : 0; totals.awayWin += as > hs ? 1 : 0;
      totals.homeHalf += halfHome; totals.awayHalf += halfAway;
      totals.homeQ1 += homeQ[0]; totals.awayQ1 += awayQ[0];
      totals.homeReb += homeReb; totals.awayReb += awayReb;
      totals.home3 += home3; totals.away3 += away3;
      totals.homeAst += homeAst; totals.awayAst += awayAst;
      totals.homeTo += homeTo; totals.awayTo += awayTo;
      totals.over210 += total > 210.5 ? 1 : 0;
      totals.over220 += total > 220.5 ? 1 : 0;
      totals.over230 += total > 230.5 ? 1 : 0;
      totals.over240 += total > 240.5 ? 1 : 0;
    }

    const n = SIM_COUNT;
    lastSimulation = {
      home:homeName, away:awayName, games:games, total:n,
      sampledGame:games[Math.floor(Math.random() * games.length)],
      pHome:totals.homeWin/n, pAway:totals.awayWin/n,
      meanHome:totals.home/n, meanAway:totals.away/n,
      meanHalfHome:totals.homeHalf/n, meanHalfAway:totals.awayHalf/n,
      meanQ1Home:totals.homeQ1/n, meanQ1Away:totals.awayQ1/n,
      meanHomeReb:totals.homeReb/n, meanAwayReb:totals.awayReb/n,
      meanHome3:totals.home3/n, meanAway3:totals.away3/n,
      meanHomeAst:totals.homeAst/n, meanAwayAst:totals.awayAst/n,
      meanHomeTo:totals.homeTo/n, meanAwayTo:totals.awayTo/n,
      pOver210:totals.over210/n,pOver220:totals.over220/n,pOver230:totals.over230/n,pOver240:totals.over240/n,
      homeEfficiency:homeEfficiency,awayEfficiency:awayEfficiency,pace:avgPace
    };
    renderSimulation();
    configureBetPicks();
    evaluateBet();
    if (scrollToResults) element("bbResults").scrollIntoView({behavior:"smooth",block:"start"});
  }

  function probability(test) {
    if (!lastSimulation) return 0;
    let hits = 0;
    for (const game of lastSimulation.games) if (test(game)) hits++;
    return hits / lastSimulation.total;
  }

  function renderSimulation() {
    const r = lastSimulation;
    element("bbResults").hidden = false;
    element("bbResultTitle").textContent = r.home + " — " + r.away;
    element("bbResultMeta").textContent = SIM_COUNT.toLocaleString("tr-TR") + " sanal maç · Ortalama tempo " + r.pace.toFixed(1) + " · Model tabanlı sayı verimliliği";
    element("bbHomeLabel").textContent = r.home.toLocaleUpperCase("tr");
    element("bbAwayLabel").textContent = r.away.toLocaleUpperCase("tr");
    element("bbHomeWin").textContent = percent(r.pHome);
    element("bbAwayWin").textContent = percent(r.pAway);
    element("bbHomeBar").style.width = percent(r.pHome);
    element("bbAwayBar").style.width = percent(r.pAway);
    element("bbFavorite").textContent = r.pHome > r.pAway ? r.home + " modelde daha yüksek galibiyet olasılığına sahip." : r.away + " modelde daha yüksek galibiyet olasılığına sahip.";
    const sample = r.sampledGame;
    element("bbSampleScore").textContent = sample.h + " – " + sample.a;
    element("bbSampleLabel").textContent = "Tek maç örneği" + (sample.overtime ? " · " + sample.overtime + " uzatma" : "");
    element("bbExpectedScore").textContent = r.meanHome.toFixed(1) + " – " + r.meanAway.toFixed(1);
    element("bbExpectedTotal").textContent = "Toplam ortalama: " + (r.meanHome + r.meanAway).toFixed(1);
    element("bbHalfScore").textContent = r.meanHalfHome.toFixed(1) + " – " + r.meanHalfAway.toFixed(1);
    element("bbQ1Score").textContent = r.meanQ1Home.toFixed(1) + " – " + r.meanQ1Away.toFixed(1);
    element("bbMargin").textContent = (r.meanHome-r.meanAway>=0?"+":"") + (r.meanHome-r.meanAway).toFixed(1);
    const markets = [
      ["210.5 üst",r.pOver210],["220.5 üst",r.pOver220],["230.5 üst",r.pOver230],["240.5 üst",r.pOver240],
      [r.home+" -4.5",probability(g=>g.margin>4.5)],[r.away+" +4.5",probability(g=>g.margin<4.5)]
    ];
    element("bbMarketRows").innerHTML = markets.map(m =>
      '<div class="bb-market-row"><span>' + escapeHtml(m[0]) + '</span><b>' + percent(m[1]) + '</b><i><em style="width:' + clamp(m[1]*100,0,100) + '%"></em></i></div>'
    ).join("");
    const statRows = [
      ["Ribaund",r.meanHomeReb,r.meanAwayReb],["3 sayı isabeti",r.meanHome3,r.meanAway3],
      ["Asist",r.meanHomeAst,r.meanAwayAst],["Top kaybı",r.meanHomeTo,r.meanAwayTo]
    ];
    element("bbStats").innerHTML = statRows.map(s =>
      '<div class="bb-stat-row"><span>' + escapeHtml(s[0]) + '</span><strong>' + s[1].toFixed(1) + '</strong><i>—</i><strong>' + s[2].toFixed(1) + '</strong></div>'
    ).join("");
  }

  function configureBetPicks() {
    const market = element("bbMarket").value;
    const pick = element("bbPick");
    const line = element("bbLine");
    let options = [];
    let defaultLine = "";
    let disabled = false;
    if (market === "moneyline") {
      options = [[ "home", lastSimulation ? lastSimulation.home : homeName ],["away",lastSimulation ? lastSimulation.away : awayName]];
      disabled = true;
      line.value = "";
    } else if (market === "spread") {
      options = [["home",lastSimulation ? lastSimulation.home : homeName],["away",lastSimulation ? lastSimulation.away : awayName]];
      defaultLine = "-4.5";
    } else if (market === "total" || market === "firstHalf") {
      options = [["over","Üst"],["under","Alt"]];
      defaultLine = market === "firstHalf" ? "112.5" : "228.5";
    } else {
      options = [
        ["homeOver",(lastSimulation ? lastSimulation.home : homeName)+" sayı üst"],
        ["homeUnder",(lastSimulation ? lastSimulation.home : homeName)+" sayı alt"],
        ["awayOver",(lastSimulation ? lastSimulation.away : awayName)+" sayı üst"],
        ["awayUnder",(lastSimulation ? lastSimulation.away : awayName)+" sayı alt"]
      ];
      defaultLine = "114.5";
    }
    pick.innerHTML = options.map(o => '<option value="' + o[0] + '">' + escapeHtml(o[1]) + '</option>').join("");
    line.disabled = disabled;
    if (!disabled) line.value = defaultLine;
    element("bbLineWrap").style.opacity = disabled ? ".45" : "1";
  }

  function getBetProbability() {
    const r = lastSimulation;
    if (!r) return 0;
    const market = element("bbMarket").value;
    const pick = element("bbPick").value;
    const line = Number(element("bbLine").value);
    if (market === "moneyline") return pick === "home" ? r.pHome : r.pAway;
    if (!Number.isFinite(line)) return 0;
    if (market === "spread") return pick === "home"
      ? probability(g => g.margin + line > 0)
      : probability(g => -g.margin + line > 0);
    if (market === "total") return pick === "over"
      ? probability(g => g.total > line)
      : probability(g => g.total < line);
    if (market === "firstHalf") return pick === "over"
      ? probability(g => g.halfTotal > line)
      : probability(g => g.halfTotal < line);
    if (market === "teamTotal") {
      const isHome = pick.startsWith("home");
      const over = pick.endsWith("Over");
      return probability(g => {
        const score = isHome ? g.h : g.a;
        return over ? score > line : score < line;
      });
    }
    return 0;
  }

  function evaluateBet() {
    const p = getBetProbability();
    const odds = Number(element("bbOdds").value);
    const stake = Number(element("bbStake").value);
    const valid = !!lastSimulation && p > 0 && p < 1 && Number.isFinite(odds) && odds >= 1.01 &&
      Number.isFinite(stake) && stake > 0 && stake <= virtualBalance;
    const implied = odds > 1 ? 1 / odds : 0;
    const edge = p - implied;
    const ev = Number.isFinite(stake) && odds > 1 ? stake * (p * odds - 1) : 0;
    const kelly = odds > 1 ? Math.max(0, (odds * p - 1) / (odds - 1)) : 0;
    const suggested = Math.min(virtualBalance * 0.05, virtualBalance * kelly * 0.25);
    element("bbModelProb").textContent = lastSimulation ? percent(p) : "—";
    element("bbFairOdds").textContent = p > 0 ? (1/p).toFixed(2) : "—";
    element("bbImplied").textContent = odds > 1 ? percent(implied) : "—";
    element("bbEdge").textContent = odds > 1 ? (edge >= 0 ? "+" : "") + (edge*100).toFixed(1) + " puan" : "—";
    element("bbEV").textContent = odds > 1 && Number.isFinite(stake) ? (ev >= 0 ? "+" : "") + money(ev) + " birim" : "—";
    element("bbKelly").textContent = odds > 1 ? money(suggested) + " birim" : "—";
    element("bbValueNote").textContent = !lastSimulation ? "Önce bir basketbol maçı simüle et." :
      !Number.isFinite(odds) || odds < 1.01 ? "Geçerli bir ondalık oran gir." :
      edge > 0.02 ? "Model olasılığı, girilen oranın ima ettiği olasılığın üzerinde. Bu fark model varsayımlarına bağlıdır." :
      edge < -0.02 ? "Girilen oran, model olasılığına göre düşük değer gösteriyor." :
      "Model ve oran birbirine yakın; belirgin bir fark görünmüyor.";
    element("bbPlaceBet").disabled = !valid;
  }

  function marketLabel() {
    const market = element("bbMarket").value;
    const pick = element("bbPick").value;
    const line = element("bbLine").value;
    if (market === "moneyline") return pick === "home" ? lastSimulation.home + " kazanır" : lastSimulation.away + " kazanır";
    if (market === "spread") return (pick === "home" ? lastSimulation.home : lastSimulation.away) + " handikap " + (Number(line)>0?"+":"") + line;
    if (market === "total") return "Maç toplam sayı " + (pick === "over" ? "üst " : "alt ") + line;
    if (market === "firstHalf") return "İlk yarı toplam sayı " + (pick === "over" ? "üst " : "alt ") + line;
    const side = pick.startsWith("home") ? lastSimulation.home : lastSimulation.away;
    return side + " takım sayısı " + (pick.endsWith("Over") ? "üst " : "alt ") + line;
  }

  function saveBets() {
    try {
      localStorage.setItem(BETS_KEY, JSON.stringify(bets));
      localStorage.setItem(BANKROLL_KEY, String(virtualBalance));
    } catch (_) {}
  }
  function placeVirtualBet() {
    if (!lastSimulation) return;
    const odds = Number(element("bbOdds").value);
    const stake = Number(element("bbStake").value);
    const p = getBetProbability();
    if (!Number.isFinite(stake) || stake <= 0 || stake > virtualBalance || !Number.isFinite(odds) || odds < 1.01 || p <= 0 || p >= 1) {
      window.alert("Bahis tutarı, oran veya model olasılığı geçerli değil. Sanal bakiyeni de kontrol et.");
      return;
    }
    const record = {
      id: String(Date.now()) + "-" + Math.random().toString(36).slice(2,8),
      match: lastSimulation.home + " — " + lastSimulation.away,
      market: marketLabel(), odds:odds, stake:stake, modelProbability:p,
      status:"pending", createdAt:new Date().toISOString(), net:0
    };
    virtualBalance -= stake;
    bets.unshift(record);
    saveBets();
    renderBankroll();
    renderBetHistory();
    evaluateBet();
  }

  function onSettleClick(e) {
    const button = e.target.closest("[data-bb-settle]");
    if (!button) return;
    const parts = button.dataset.bbSettle.split("|");
    const id = parts[0], result = parts[1];
    const bet = bets.find(b => b.id === id);
    if (!bet || bet.status !== "pending") return;
    if (result === "won") {
      bet.status = "won";
      bet.net = bet.stake * (bet.odds - 1);
      virtualBalance += bet.stake * bet.odds;
    } else if (result === "lost") {
      bet.status = "lost";
      bet.net = -bet.stake;
    } else {
      bet.status = "void";
      bet.net = 0;
      virtualBalance += bet.stake;
    }
    bet.settledAt = new Date().toISOString();
    saveBets();
    renderBankroll();
    renderBetHistory();
    evaluateBet();
  }

  function resetVirtualBankroll() {
    if (!window.confirm("Sanal bakiyeyi 1.000 birime döndürüp tüm sanal bahis geçmişini silmek istiyor musun?")) return;
    virtualBalance = 1000;
    bets = [];
    saveBets();
    renderBankroll();
    renderBetHistory();
    evaluateBet();
  }

  function renderBankroll() {
    const won = bets.filter(b=>b.status==="won").length;
    const lost = bets.filter(b=>b.status==="lost").length;
    const pending = bets.filter(b=>b.status==="pending").length;
    const profit = bets.reduce((sum,b)=>sum+(b.status==="pending"?0:Number(b.net||0)),0);
    element("bbBankroll").textContent = money(virtualBalance) + " birim";
    element("bbRecord").textContent = won + " kazanç · " + lost + " kayıp · " + pending + " açık · net " + (profit>=0?"+":"") + money(profit);
  }

  function renderBetHistory() {
    const host = element("bbBetHistory");
    if (!bets.length) {
      host.innerHTML = '<div class="bb-empty">Henüz sanal bahis kaydı yok.</div>';
      return;
    }
    host.innerHTML = bets.map(b => {
      const status = b.status === "pending" ? "AÇIK" : b.status === "won" ? "KAZANDI" : b.status === "lost" ? "KAYBETTİ" : "İADE";
      const actions = b.status === "pending"
        ? '<div class="bb-settle-actions"><button data-bb-settle="' + b.id + '|won">Kazandı</button><button data-bb-settle="' + b.id + '|lost">Kaybetti</button><button data-bb-settle="' + b.id + '|void">İade</button></div>'
        : '<strong class="bb-net ' + (b.net>0?"positive":b.net<0?"negative":"") + '">' + (b.net>0?"+":"") + money(b.net) + ' birim</strong>';
      return '<article class="bb-bet-row"><div class="bb-bet-main"><span class="bb-bet-status ' + b.status + '">' + status + '</span><strong>' + escapeHtml(b.market) + '</strong><small>' + escapeHtml(b.match) + '</small></div><div class="bb-bet-meta"><span>Oran <b>' + Number(b.odds).toFixed(2) + '</b></span><span>Tutar <b>' + money(b.stake) + '</b></span><span>Model <b>' + percent(b.modelProbability) + '</b></span></div>' + actions + '</article>';
    }).join("");
  }

  function init() {
    buildInterface();
    renderBetHistory();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();