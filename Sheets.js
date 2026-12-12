// ── Orchestration: fetch, price, and build all report sheets ─────────────────

var DETAILED_SHEET   = 'Detaljerad rapport';
var SIMPLIFIED_SHEET = 'Förenklad rapport';
var SESSIONS_SHEET   = 'Sessioner';
var SPOT_SHEET       = 'Spotpriser';

// Returns a summary message, shown in the login dialog when finished.
function buildSheets(token, fromMs, toMs, label) {
  var cfg      = getConfig();
  var sessions = fetchZaptecSessions(token, fromMs, toMs);

  // Prices are needed for the full time span of every session, including
  // sessions that started before the period or run past its end.
  var range  = sessionTimeRange(sessions, fromMs, toMs);
  var prices = fetchSpotPrices(range.from, range.to);

  var agg = aggregateSessions(sessions, prices.spotMap, cfg);
  addMonthlyTotals(agg, fromMs, toMs);

  buildDetailedReport(agg, label, cfg, prices.spotMap, fromMs, toMs);
  buildSimplifiedReport(agg, label, cfg);
  buildSessionsSheet(agg, label, cfg);
  buildSpotPricesSheet(prices, fromMs, toMs, label, cfg);

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  ss.setActiveSheet(ss.getSheetByName(DETAILED_SHEET));

  return summaryMessage(agg, prices, label);
}

function summaryMessage(agg, prices, label) {
  var lines = [
    'Rapport för ' + label + ' är klar.',
    '',
    agg.sessionCount + ' sessioner, ' + prices.count + ' kvartspriser.',
    agg.totalEnergy.toFixed(2) + ' kWh  →  ' + agg.totalCost.toFixed(2) + ' ' + CURRENCY + ' inkl. moms.',
    agg.meters.map(function(m) { return m.name + ': ' + m.energy.toFixed(2) + ' kWh'; }).join(', ') + '.',
    priceSourceSummary(prices)
  ];

  var warnings = [];
  if (prices.missingDays.length) {
    warnings.push('Spotpriser saknas helt eller delvis för: ' + prices.missingDays.join(', ') + '.');
  }
  var noSpotKwh = agg.unpricedKwh - agg.untimedKwh;
  if (noSpotKwh > 0.0005) {
    warnings.push(noSpotKwh.toFixed(3) + ' kWh saknar spotpris och ingår inte i kostnaden. Kör rapporten igen senare.');
  }
  if (agg.untimedKwh > 0.0005) {
    warnings.push(agg.untimedKwh.toFixed(3) + ' kWh saknar tidpunkt i Zaptec och ingår inte i kostnaden.');
  }
  if (agg.flaggedCount) {
    warnings.push(agg.flaggedCount + ' sessioner har en notering. Se kolumnen Notering i fliken Sessioner.');
  }
  if (warnings.length) lines.push('', '⚠️ Kontrollera:', warnings.join('\n'));
  return lines.join('\n');
}
