/* SofHand Radar de Entregas — datos sintéticos para demostración. MIT License. */
(function attachRadarCore(root) {
  'use strict';

  const demoRows = [
    { id: 'SF-001', fecha: '2026-11-02', zona: 'Norte', transportadora: 'Operador A', estado: 'Entregada a tiempo', retrasoMinutos: 0, causa: '' },
    { id: 'SF-002', fecha: '2026-11-03', zona: 'Centro', transportadora: 'Operador A', estado: 'Entregada a tiempo', retrasoMinutos: 0, causa: '' },
    { id: 'SF-003', fecha: '2026-11-04', zona: 'Sur', transportadora: 'Operador B', estado: 'Entregada a tiempo', retrasoMinutos: 0, causa: '' },
    { id: 'SF-004', fecha: '2026-11-05', zona: 'Centro', transportadora: 'Operador C', estado: 'Entregada a tiempo', retrasoMinutos: 0, causa: '' },
    { id: 'SF-005', fecha: '2026-11-06', zona: 'Norte', transportadora: 'Operador A', estado: 'Entregada a tiempo', retrasoMinutos: 0, causa: '' },
    { id: 'SF-006', fecha: '2026-11-07', zona: 'Sur', transportadora: 'Operador B', estado: 'Entregada a tiempo', retrasoMinutos: 0, causa: '' },
    { id: 'SF-007', fecha: '2026-11-08', zona: 'Centro', transportadora: 'Operador A', estado: 'Entregada a tiempo', retrasoMinutos: 0, causa: '' },
    { id: 'SF-008', fecha: '2026-11-09', zona: 'Norte', transportadora: 'Operador B', estado: 'Entregada a tiempo', retrasoMinutos: 0, causa: '' },
    { id: 'SF-009', fecha: '2026-11-10', zona: 'Sur', transportadora: 'Operador C', estado: 'Entregada a tiempo', retrasoMinutos: 0, causa: '' },
    { id: 'SF-010', fecha: '2026-11-11', zona: 'Norte', transportadora: 'Operador A', estado: 'Entregada a tiempo', retrasoMinutos: 0, causa: '' },
    { id: 'SF-011', fecha: '2026-11-12', zona: 'Centro', transportadora: 'Operador B', estado: 'Entregada a tiempo', retrasoMinutos: 0, causa: '' },
    { id: 'SF-012', fecha: '2026-11-13', zona: 'Norte', transportadora: 'Operador C', estado: 'Entregada a tiempo', retrasoMinutos: 0, causa: '' },
    { id: 'SF-013', fecha: '2026-11-14', zona: 'Norte', transportadora: 'Operador A', estado: 'Entregada tarde', retrasoMinutos: 25, causa: 'Congestión vial' },
    { id: 'SF-014', fecha: '2026-11-15', zona: 'Sur', transportadora: 'Operador B', estado: 'Entregada tarde', retrasoMinutos: 45, causa: 'Lluvia en ruta' },
    { id: 'SF-015', fecha: '2026-11-16', zona: 'Centro', transportadora: 'Operador C', estado: 'Entregada tarde', retrasoMinutos: 60, causa: 'Demora de cargue' },
    { id: 'SF-016', fecha: '2026-11-17', zona: 'Sur', transportadora: 'Operador A', estado: 'Entregada tarde', retrasoMinutos: 35, causa: 'Congestión vial' },
    { id: 'SF-017', fecha: '2026-11-18', zona: 'Norte', transportadora: 'Operador B', estado: 'Entregada tarde', retrasoMinutos: 50, causa: 'Dirección corregida' },
    { id: 'SF-018', fecha: '2026-11-19', zona: 'Centro', transportadora: 'Operador C', estado: 'Entregada tarde', retrasoMinutos: 30, causa: 'Demora de cargue' },
    { id: 'SF-019', fecha: '2026-11-20', zona: 'Sur', transportadora: 'Operador A', estado: 'Novedad', retrasoMinutos: null, causa: 'Destinatario ausente' },
    { id: 'SF-020', fecha: '2026-11-21', zona: 'Norte', transportadora: 'Operador B', estado: 'Novedad', retrasoMinutos: null, causa: 'Dirección incompleta' },
    { id: 'SF-021', fecha: '2026-11-22', zona: 'Sur', transportadora: 'Operador C', estado: 'Novedad', retrasoMinutos: null, causa: 'Paquete averiado' },
    { id: 'SF-022', fecha: '2026-11-23', zona: 'Centro', transportadora: 'Operador A', estado: 'En ruta', retrasoMinutos: null, causa: '' },
    { id: 'SF-023', fecha: '2026-11-24', zona: 'Norte', transportadora: 'Operador B', estado: 'En ruta', retrasoMinutos: null, causa: '' },
    { id: 'SF-024', fecha: '2026-11-25', zona: 'Sur', transportadora: 'Operador C', estado: 'En ruta', retrasoMinutos: null, causa: '' },
  ];

  const normalize = (value) => String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('es-CO')
    .trim();

  function filterDeliveries(rows, filters = {}) {
    const zone = normalize(filters.zona);
    const carrier = normalize(filters.transportadora);
    const status = normalize(filters.estado);
    const query = normalize(filters.busqueda);

    return rows.filter((row) => {
      if (zone && zone !== 'todas' && normalize(row.zona) !== zone) return false;
      if (carrier && carrier !== 'todos' && normalize(row.transportadora) !== carrier) return false;
      if (status && status !== 'todos' && normalize(row.estado) !== status) return false;
      if (query) {
        const haystack = normalize([row.id, row.zona, row.transportadora, row.estado, row.causa].join(' '));
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }

  function summarize(rows) {
    const entregadas = rows.filter((row) => row.estado === 'Entregada a tiempo' || row.estado === 'Entregada tarde');
    const aTiempo = rows.filter((row) => row.estado === 'Entregada a tiempo').length;
    const tardeRows = rows.filter((row) => row.estado === 'Entregada tarde');
    const retrasoTotal = tardeRows.reduce((sum, row) => sum + (Number(row.retrasoMinutos) || 0), 0);

    return {
      total: rows.length,
      entregadas: entregadas.length,
      aTiempo,
      tarde: tardeRows.length,
      novedades: rows.filter((row) => row.estado === 'Novedad').length,
      enRuta: rows.filter((row) => row.estado === 'En ruta').length,
      puntualidadPct: entregadas.length ? Math.round((aTiempo / entregadas.length) * 100) : 0,
      retrasoPromedio: tardeRows.length ? Math.round(retrasoTotal / tardeRows.length) : 0,
    };
  }

  function toCsv(rows) {
    const headers = ['id', 'fecha', 'zona', 'transportadora', 'estado', 'retraso_minutos', 'causa'];
    const cell = (value) => {
      const text = value == null ? '' : String(value);
      return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
    };
    return [headers.join(','), ...rows.map((row) => headers.map((key) => cell(
      key === 'retraso_minutos' ? row.retrasoMinutos : row[key],
    )).join(','))].join('\r\n') + '\r\n';
  }

  const api = Object.freeze({ demoRows, filterDeliveries, summarize, toCsv, normalize });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.SofhandRadar = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
