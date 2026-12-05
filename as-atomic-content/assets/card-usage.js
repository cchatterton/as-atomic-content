(function () {
  'use strict';

  const root = document.getElementById('asac-card-usage-scan');
  if (!root) {
    return;
  }

  const button = document.getElementById('asac-card-usage-button');
  const status = document.getElementById('asac-card-usage-status');
  const results = document.getElementById('asac-card-usage-results');
  const lastScan = document.getElementById('asac-card-usage-last-scan');
  const saved = document.getElementById('asac-card-usage-saved');

  function addResult(item) {
    const counts = new Map();
    item.blocks.forEach(function (name) {
      counts.set(name, (counts.get(name) || 0) + 1);
    });

    const labels = Array.from(counts, function (entry) {
      return entry[0] + (entry[1] > 1 ? ' ×' + entry[1] : '');
    });
    const row = document.createElement('li');
    const link = document.createElement('a');
    link.href = item.edit_url;
    link.textContent = item.title;
    link.setAttribute('aria-label', 'Edit ' + item.type + ': ' + item.title);
    row.appendChild(link);
    row.appendChild(document.createTextNode(' — ' + item.type + ' (' + item.status + '), ' + labels.join(', ')));
    results.appendChild(row);
  }

  try {
    const savedItems = JSON.parse(saved.textContent);
    savedItems.forEach(addResult);
    if (savedItems.length) {
      status.textContent = 'Showing ' + savedItems.length + ' saved content ' + (savedItems.length === 1 ? 'item.' : 'items.');
    }
  } catch (error) {
    status.textContent = 'Saved scan results could not be loaded.';
  }

  async function scanPage(page, scanId) {
    const body = new URLSearchParams({
      action: 'asac_card_usage_scan',
      card_id: root.dataset.cardId,
      nonce: root.dataset.nonce,
      scan_id: scanId,
      page: String(page)
    });
    const response = await fetch(root.dataset.ajaxUrl, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
      body: body.toString()
    });
    const result = await response.json();
    if (response.status === 403 && result === -1) {
      throw new Error('The scan session expired. Reload this page and try again.');
    }
    if (!response.ok || !result.success || !result.data || !Array.isArray(result.data.items)) {
      throw new Error(result.data && result.data.message ? result.data.message : 'The scan could not continue.');
    }
    return result.data;
  }

  button.addEventListener('click', async function () {
    button.disabled = true;
    const previous = results.cloneNode(true);
    results.replaceChildren();
    status.textContent = 'Scanning saved content…';
    let found = 0;
    const scanId = window.crypto && window.crypto.randomUUID
      ? window.crypto.randomUUID()
      : String(Date.now()) + String(Math.random()).replace('.', '');

    try {
      for (let page = 1; ; page += 1) {
        const data = await scanPage(page, scanId);
        data.items.forEach(addResult);
        found += data.items.length;
        status.textContent = 'Scanned ' + Math.min(page * 100, data.total) + ' of ' + data.total + ' items…';
        if (page >= data.pages) {
          lastScan.textContent = data.last_scanned;
          break;
        }
      }
      status.textContent = found
        ? 'Found ' + found + (found === 1 ? ' content item.' : ' content items.')
        : 'No AlphaBlock or AlphaCard references found in content you can edit.';
    } catch (error) {
      results.replaceChildren(...Array.from(previous.childNodes));
      status.textContent = (error && error.message ? error.message : 'The scan could not continue.') + ' Previous saved results are shown. Try again.';
    } finally {
      button.disabled = false;
    }
  });
}());
