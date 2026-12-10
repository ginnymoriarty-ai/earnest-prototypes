// --- Search Logic ---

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

// --- UI Wiring (added in Tasks 5 and 6) ---

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('improved-input') && typeof initImprovedSearch === 'function') initImprovedSearch();
  if (document.getElementById('broken-input') && typeof initBrokenSearch === 'function') initBrokenSearch();
});
