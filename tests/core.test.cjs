const test = require('node:test');
const assert = require('node:assert/strict');
const { filterDeliveries, summarize, toCsv } = require('../src/core.js');

const sample = [
  { id: 'SF-001', fecha: '2026-11-01', zona: 'Norte', transportadora: 'Ruta A', estado: 'Entregada a tiempo', retrasoMinutos: 0, causa: '' },
  { id: 'SF-002', fecha: '2026-11-02', zona: 'Norte', transportadora: 'Ruta B', estado: 'Entregada tarde', retrasoMinutos: 35, causa: 'Congestión' },
  { id: 'SF-003', fecha: '2026-11-03', zona: 'Sur', transportadora: 'Ruta A', estado: 'Novedad', retrasoMinutos: null, causa: 'Dirección incompleta' },
  { id: 'SF-004', fecha: '2026-11-04', zona: 'Sur', transportadora: 'Ruta B', estado: 'En ruta', retrasoMinutos: null, causa: '' },
];

test('resume puntualidad usando solo entregas finalizadas', () => {
  assert.deepEqual(summarize(sample), {
    total: 4,
    entregadas: 2,
    aTiempo: 1,
    tarde: 1,
    novedades: 1,
    enRuta: 1,
    puntualidadPct: 50,
    retrasoPromedio: 35,
  });
});

test('filtra por zona, transportadora, estado y texto sin distinguir mayúsculas', () => {
  const result = filterDeliveries(sample, {
    zona: 'norte',
    transportadora: 'ruta b',
    estado: 'Entregada tarde',
    busqueda: 'sf-002',
  });
  assert.deepEqual(result.map((row) => row.id), ['SF-002']);
});

test('exporta CSV con campos entrecomillados y comillas escapadas', () => {
  const csv = toCsv([{ ...sample[1], causa: 'Cliente, avisó: "llega tarde"' }]);
  assert.match(csv, /^id,fecha,zona,transportadora,estado,retraso_minutos,causa\r\n/);
  assert.match(csv, /"Cliente, avisó: ""llega tarde"""/);
});
