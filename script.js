async function fetchMatches() {
  try {
    const res = await fetch("/api/matches");
    const data = await res.json();

    if (!data.response) {
      document.getElementById("matches").innerHTML = `
        <tr><td colspan="4">No data received</td></tr>`;
      return;
    }

    // ✅ Filter halftime 1–0 or 0–1
    const filtered = data.response.filter(m => {
      const ht = m.score?.halftime;
      return ht && ((ht.home === 1 && ht.away === 0) || (ht.home === 0 && ht.away === 1));
    });

    renderRows(filtered);
  } catch (err) {
    document.getElementById("matches").innerHTML = `
      <tr><td colspan="4">Network error</td></tr>`;
  }
}

function renderRows(matches) {
  const tableBody = document.getElementById("matches");
  tableBody.innerHTML = "";

  if (!matches.length) {
    tableBody.innerHTML = `<tr><td colspan="4">No qualifying matches at the moment.</td></tr>`;
    return;
  }

  matches.forEach(m => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${m.league?.name || "-"}</td>
      <td>${m.teams?.home?.name || "-"}</td>
      <td>${m.score?.halftime?.home}-${m.score?.halftime?.away}</td>
      <td>${m.teams?.away?.name || "-"}</td>
    `;
    tableBody.appendChild(row);
  });
}

// Initial fetch
fetchMatches();

// Auto-refresh every 60s
setInterval(fetchMatches, 60000);
