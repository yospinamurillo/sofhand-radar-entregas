/* Interacción de la demo local. No realiza peticiones de red. */
(() => {
  'use strict';
  const core = window.SofhandRadar;
  if (!core) return;

  const byId = (id) => document.getElementById(id);
  const zoneSelect = byId('filter-zone');
  const carrierSelect = byId('filter-carrier');
  const statusSelect = byId('filter-status');
  const searchInput = byId('filter-search');
  const tableBody = byId('records-body');
  const emptyState = byId('empty-state');
  const exportButton = byId('export-button');

  function addOptions(select, values, firstLabel) {
    for (const value of values) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = value;
      select.append(option);
    }
    select.options[0].textContent = firstLabel;
  }

  addOptions(zoneSelect, [...new Set(core.demoRows.map((row) => row.zona))].sort(), 'Todas las zonas');
  addOptions(carrierSelect, [...new Set(core.demoRows.map((row) => row.transportadora))].sort(), 'Todos los operadores');

  function filters() {
    return {
      zona: zoneSelect.value,
      transportadora: carrierSelect.value,
      estado: statusSelect.value,
      busqueda: searchInput.value,
    };
  }

  function setText(id, value) { byId(id).textContent = value; }

  function formatDate(value) {
    const [year, month, day] = value.split('-').map(Number);
    return new Intl.DateTimeFormat('es-CO', { day: '2-digit', month: 'short', timeZone: 'UTC' })
      .format(new Date(Date.UTC(year, month - 1, day)));
  }

  function statusClass(status) {
    if (status === 'Entregada a tiempo') return 'status-ontime';
    if (status === 'Entregada tarde') return 'status-late';
    if (status === 'Novedad') return 'status-issue';
    return 'status-route';
  }

  function renderMetrics(rows) {
    const stats = core.summarize(rows);
    setText('metric-total', String(stats.total));
    setText('metric-total-note', `${stats.entregadas} entregadas · ${stats.enRuta} en ruta`);
    setText('metric-punctuality', `${stats.puntualidadPct}%`);
    setText('metric-punctuality-note', `${stats.aTiempo} de ${stats.entregadas} entregadas`);
    setText('metric-late', String(stats.tarde));
    setText('metric-late-note', `${stats.retrasoPromedio} min promedio · solo tardías`);
    setText('metric-issues', String(stats.novedades));
  }

  function renderCarrierChart(rows) {
    const host = byId('carrier-chart');
    host.replaceChildren();
    const names = [...new Set(rows.map((row) => row.transportadora))].sort();
    const metrics = names.map((name) => {
      const group = rows.filter((row) => row.transportadora === name);
      const stats = core.summarize(group);
      return { name, ...stats };
    }).filter((item) => item.entregadas > 0)
      .sort((a, b) => b.puntualidadPct - a.puntualidadPct || a.name.localeCompare(b.name, 'es'));

    if (!metrics.length) {
      const note = document.createElement('p');
      note.className = 'empty-state';
      note.textContent = 'No hay entregas finalizadas con esta combinación de filtros.';
      host.append(note);
      return;
    }

    for (const item of metrics) {
      const row = document.createElement('div');
      row.className = 'carrier-row';
      const label = document.createElement('span');
      label.className = 'carrier-name';
      label.textContent = item.name;
      const bar = document.createElement('div');
      bar.className = 'carrier-bar';
      bar.setAttribute('role', 'img');
      bar.setAttribute('aria-label', `${item.name}: ${item.puntualidadPct}% a tiempo, ${item.tarde} entregas tarde`);
      const onTime = document.createElement('span');
      onTime.className = 'bar-ontime';
      onTime.style.width = `${item.puntualidadPct}%`;
      const late = document.createElement('span');
      late.className = 'bar-late';
      late.style.width = `${100 - item.puntualidadPct}%`;
      bar.append(onTime, late);
      const percent = document.createElement('span');
      percent.className = 'carrier-value';
      percent.textContent = `${item.puntualidadPct}%`;
      const meta = document.createElement('span');
      meta.className = 'carrier-meta';
      meta.textContent = `${item.entregadas} entregadas · ${item.tarde} tarde`;
      row.append(label, bar, percent, meta);
      host.append(row);
    }
  }

  function renderIssues(rows) {
    const host = byId('issue-list');
    host.replaceChildren();
    const counts = new Map();
    for (const row of rows) {
      if (row.estado !== 'Novedad') continue;
      const cause = row.causa || 'Sin causa registrada';
      counts.set(cause, (counts.get(cause) || 0) + 1);
    }
    const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'es'));
    if (!sorted.length) {
      const note = document.createElement('p');
      note.className = 'empty-state';
      note.textContent = 'No hay novedades en los registros filtrados.';
      host.append(note);
      return;
    }
    for (const [cause, count] of sorted) {
      const row = document.createElement('div');
      row.className = 'issue-row';
      const label = document.createElement('span');
      label.className = 'issue-cause';
      const dot = document.createElement('i');
      dot.className = 'issue-dot';
      dot.setAttribute('aria-hidden', 'true');
      label.append(dot, document.createTextNode(cause));
      const number = document.createElement('span');
      number.className = 'issue-count';
      number.textContent = String(count);
      row.append(label, number);
      host.append(row);
    }
  }

  function renderTable(rows) {
    tableBody.replaceChildren();
    for (const record of rows) {
      const tr = document.createElement('tr');
      const values = [record.id, formatDate(record.fecha), record.zona, record.transportadora];
      for (const value of values) {
        const td = document.createElement('td');
        td.textContent = value;
        tr.append(td);
      }
      const statusCell = document.createElement('td');
      const pill = document.createElement('span');
      pill.className = `status-pill ${statusClass(record.estado)}`;
      pill.textContent = record.estado;
      statusCell.append(pill);
      tr.append(statusCell);

      const delayCell = document.createElement('td');
      delayCell.className = 'numeric';
      delayCell.textContent = record.retrasoMinutos == null ? '—' : record.retrasoMinutos === 0 ? '—' : `${record.retrasoMinutos} min`;
      tr.append(delayCell);

      const causeCell = document.createElement('td');
      causeCell.textContent = record.causa || '—';
      tr.append(causeCell);
      tableBody.append(tr);
    }
    emptyState.hidden = rows.length > 0;
    setText('result-count', `${rows.length} ${rows.length === 1 ? 'guía' : 'guías'} · ordenadas por fecha`);
    exportButton.disabled = rows.length === 0;
  }

  function render() {
    const rows = core.filterDeliveries(core.demoRows, filters())
      .slice()
      .sort((a, b) => b.fecha.localeCompare(a.fecha) || a.id.localeCompare(b.id));
    renderMetrics(rows);
    renderCarrierChart(rows);
    renderIssues(rows);
    renderTable(rows);
  }

  for (const select of [zoneSelect, carrierSelect, statusSelect]) select.addEventListener('change', render);
  searchInput.addEventListener('input', render);

  byId('reset-button').addEventListener('click', () => {
    zoneSelect.value = '';
    carrierSelect.value = '';
    statusSelect.value = '';
    searchInput.value = '';
    render();
    zoneSelect.focus();
  });

  exportButton.addEventListener('click', () => {
    const rows = core.filterDeliveries(core.demoRows, filters());
    if (!rows.length) return;
    const blob = new Blob(['\uFEFF', core.toCsv(rows)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sofhand-radar-entregas-demo.csv';
    link.click();
    URL.revokeObjectURL(url);
  });

  render();
})();
