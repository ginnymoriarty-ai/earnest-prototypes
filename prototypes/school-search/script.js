// --- Search Logic ---

function getDidYouMean(query) {
  const q = query.trim().toLowerCase();
  return (typeof TYPO_SYNONYMS !== 'undefined' && TYPO_SYNONYMS.has(q)) ? SYNONYMS[q] : null;
}

function searchSchools(query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const results = [];

  // Synonym lookup (prepend canonical match)
  const canonical = SYNONYMS[q];
  if (canonical) {
    const match = CLEAN_SCHOOLS.find(s => s.name === canonical);
    if (match) results.push(match);
  }

  // Filter by substring
  const filtered = CLEAN_SCHOOLS.filter(s => s.name.toLowerCase().includes(q));

  // Sort: starts-with first, then rest alphabetically
  filtered.sort((a, b) => {
    const aStarts = a.name.toLowerCase().startsWith(q);
    const bStarts = b.name.toLowerCase().startsWith(q);
    if (aStarts && !bStarts) return -1;
    if (!aStarts && bStarts) return 1;
    return a.name.localeCompare(b.name);
  });

  // Merge, deduplicate by name
  const seen = new Set(results.map(r => r.name));
  for (const s of filtered) {
    if (!seen.has(s.name)) {
      results.push(s);
      seen.add(s.name);
    }
  }

  return results.slice(0, 8);
}

function brokenSearchSchools(query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  // No synonym lookup, no fuzzy — exact substring only, alphabetical sort
  return BROKEN_SCHOOLS
    .filter(s => s.name.toLowerCase().includes(q))
    .sort((a, b) => a.name.localeCompare(b.name))
    .slice(0, 8);
}

// --- Improved Search UI ---

function initImprovedSearch() {
  const input = document.getElementById('improved-input');
  const list = document.getElementById('improved-results');
  const empty = document.getElementById('improved-empty');
  const didYouMeanEl = document.getElementById('improved-did-you-mean');
  let debounceTimer = null;

  function renderResults(results) {
    list.innerHTML = '';
    results.forEach((school, i) => {
      const li = document.createElement('li');
      li.className = 'result-item' + (i === 0 ? ' result-top' : '');
      const nameSpan = document.createElement('span');
      nameSpan.className = 'result-name';
      nameSpan.textContent = school.name;
      const locSpan = document.createElement('span');
      locSpan.className = 'result-location';
      locSpan.textContent = school.city + ', ' + school.state;
      li.append(nameSpan, locSpan);
      li.addEventListener('click', () => {
        input.value = school.name;
        list.innerHTML = '';
        empty.hidden = true;
        if (didYouMeanEl) didYouMeanEl.hidden = true;
      });
      list.appendChild(li);
    });
  }

  input.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    const q = input.value.trim();
    if (!q) {
      list.innerHTML = '';
      empty.hidden = true;
      if (didYouMeanEl) didYouMeanEl.hidden = true;
      return;
    }
    debounceTimer = setTimeout(() => {
      const results = searchSchools(q);
      const suggestion = getDidYouMean(q);
      if (didYouMeanEl) {
        if (suggestion) {
          didYouMeanEl.innerHTML = 'Did you mean: <strong>' + suggestion + '</strong>?';
          didYouMeanEl.hidden = false;
        } else {
          didYouMeanEl.hidden = true;
        }
      }
      renderResults(results);
      if (results.length === 0) {
        empty.innerHTML = `Can't find your school? <a class="help-link" href="#">Contact our Help Center</a>`;
        empty.hidden = false;
      } else {
        empty.hidden = true;
      }
    }, 150);
  });
}

// --- Broken Search UI ---

function initBrokenSearch() {
  const input = document.getElementById('broken-input');
  const list = document.getElementById('broken-results');
  const empty = document.getElementById('broken-empty');

  function renderResults(results) {
    list.innerHTML = '';
    results.forEach(school => {
      const li = document.createElement('li');
      li.className = 'result-item';
      const nameSpan = document.createElement('span');
      nameSpan.className = 'result-name';
      nameSpan.textContent = school.name;
      const locSpan = document.createElement('span');
      locSpan.className = 'result-location';
      locSpan.textContent = school.city + ', ' + school.state;
      li.append(nameSpan, locSpan);
      li.addEventListener('click', () => {
        input.value = school.name;
        list.innerHTML = '';
        empty.hidden = true;
      });
      list.appendChild(li);
    });
  }

  input.addEventListener('input', () => {
    const q = input.value.trim();
    if (!q) {
      list.innerHTML = '';
      empty.hidden = true;
      return;
    }
    // Flash the error state briefly on every keystroke — replicates the actual bug
    list.innerHTML = '';
    empty.hidden = false;
    setTimeout(() => {
      const results = brokenSearchSchools(q);
      renderResults(results);
      if (results.length === 0) {
        empty.hidden = false;
      } else {
        empty.hidden = true;
      }
    }, 400);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('improved-input') && typeof initImprovedSearch === 'function') initImprovedSearch();
  if (document.getElementById('broken-input') && typeof initBrokenSearch === 'function') initBrokenSearch();
});
