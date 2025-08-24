const resultsBody = document.getElementById('resultsBody');
const emptyEl = document.getElementById('empty');
const statusText = document.getElementById('statusText');
const refreshBtn = document.getElementById('refreshBtn');
const autoToggle = document.getElementById('autoRefreshToggle');
const loadingEl = document.getElementById('loading');
const lastUpdated = document.getElementById('lastUpdated');

let intervalId = null;

async function fetchHalftime() {
  setStatus('Loading…');
  loadingEl.classList.remove('hidden');
  try {
    const resp = await fetch('/api/matches', { cache: 'no-store' });
    const data = await resp.json();

    if (!data || !data.response) {
      setStatus(`Error fetching data`);
      renderRows([]);
      return;
    }

    // ✅ Only keep matches that are AT halftime with score 1–0 or 0–1
    const filtered = data.response.filter(m => {
      if (!m.score || !m.score.halftime) return false;
      const ht = m.score.halftime;
      return (
        m.fixture.status.short === "HT" &&
        ((ht.home === 1 && ht.away === 0) || (ht.home === 0 && ht.away === 1))
      );
    });

    renderRows(filtered);
    setStatus(`Updated • ${new Date().toLocaleTimeString()}`);
    lastUpdated.textContent = `Last updated: ${new Date().toLocaleTimeString()}`;
  } catch (err) {
    setStatus(`Network error`);
    renderRows([]);
  } finally {
    loadingEl.classList.add('hidden');
  }
}

function renderRows(items) {
  resultsBody.innerHTML = '';

  if (!items.length) {
    emptyEl.classList.remove('hidden');
    return;
  }
  emptyEl.classList.add('hidden');

  for (const fx of items) {
    const tr = document.createElement('tr');

    const leagueCell = document.createElement('td');
    leagueCell.textContent = fx.league.name || 'League';

    const homeCell = document.createElement('td');
    homeCell.textContent = fx.teams.home.name || 'Home';

    const scoreCell = document.createElement('td');
    scoreCell.className = 'score';
    scoreCell.textContent = `${fx.score.halftime.home} - ${fx.score.halftime.away}`;

    const awayCell = document.createElement('td');
    awayCell.textContent = fx.teams.away.name || 'Away';

    const timeCell = document.createElement('td');
    timeCell.textContent = 'HT'; // ✅ Always show HT, since we filtered only halftime matches

    tr.appendChild(leagueCell);
    tr.appendChild(homeCell);
    tr.appendChild(scoreCell);
    tr.appendChild(awayCell);
    tr.appendChild(timeCell);

    resultsBody.appendChild(tr);
  }
}

function setStatus(msg) {
  statusText.textContent = msg;
}

refreshBtn.addEventListener('click', fetchHalftime);

autoToggle.addEventListener('change', () => {
  if (autoToggle.checked) {
    if (intervalId) clearInterval(intervalId);
    intervalId = setInterval(fetchHalftime, 60000); // 60s
    fetchHalftime();
  } else {
    if (intervalId) clearInterval(intervalId);
    intervalId = null;
  }
});

// Initial load
fetchHalftime();
