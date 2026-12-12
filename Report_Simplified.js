// ── Simplified report for the accountant ──────────────────────────────────────

function buildSimplifiedReport(agg, label, cfg) {
  var sheet    = resetSheet(SIMPLIFIED_SHEET);
  var byMonth  = agg.months.length > 1;
  var exclVat  = function(cost) { return cost / cfg.VAT_FACTOR; };
  var costHdr  = 'exkl. moms (' + CURRENCY + ')';
  var headers  = byMonth
    ? ['Lägenhetsnummer'].concat(monthHeaders(agg.months, costHdr))
    : ['Lägenhetsnummer', 'Energi (kWh)', 'Kostnad ' + costHdr];
  var NCOL     = headers.length;

  writeTitle(sheet, ORG_NAME + ' Laddboxar, förbrukning ' + label, NCOL);

  var note = 'Belopp exkl. moms. Genererad: ' + generatedAt();
  if (byMonth) note += '\nEn laddning räknas till den månad då den avslutades.';
  if (agg.unpricedKwh > 0.0005) {
    note += '\nOBS: ' + agg.unpricedKwh.toFixed(3) + ' kWh kunde inte prissättas och ingår inte i beloppen.';
  }
  writeNote(sheet, 2, note, NCOL);

  writeHeader(sheet, 3, headers);

  var rows = agg.rows.map(function(r) {
    return [r.name].concat(byMonth
      ? monthValues(r, exclVat)
      : [round(r.energy, 3), round(exclVat(r.cost), 2)]);
  });
  writeRows(sheet, 4, rows, 10);

  var sumCols = [];
  for (var c = 2; c <= NCOL; c++) sumCols.push(c);
  writeTotals(sheet, rows.length + 4, NCOL, sumCols, 4);

  setMonthFormats(sheet, 4, rows.length + 1, 2, NCOL - 1);
  if (rows.length) sheet.getRange(4, NCOL, rows.length, 1).setFontWeight('bold');
  setColumnWidths(sheet, byMonth
    ? [200].concat(headers.slice(1).map(function() { return 120; }))
    : [200, 130, 200]);
}
