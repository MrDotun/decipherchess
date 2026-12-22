/* GarboChess worker for Decipher classroom — fast local analysis */
importScripts('garbochess.js');

self.onmessage = function (e) {
  var data = e.data || {};
  if (data.cmd !== 'analyze') return;
  try {
    ResetGame();
    var fen = data.fen || '';
    var result = InitializeFromFen(fen);
    if (result && result.length) {
      postMessage({ ok: false, error: String(result) });
      return;
    }
    var depth = Math.min(8, Math.max(2, data.depth || 5));
    g_timeout = data.timeout || 80;
    Search(function (bestMove, value, timeTaken, ply) {
      var uci = null;
      var san = null;
      try {
        if (bestMove) {
          uci = FormatMove(bestMove);
          san = GetMoveSAN(bestMove);
        }
      } catch (err) {}
      // value is from side-to-move perspective in GarboChess; convert to White POV
      var parts = fen.split(' ');
      var whiteToMove = parts[1] !== 'b';
      var evalCp = typeof value === 'number' ? value : 0;
      // Garbo uses ~100 per pawn roughly scaled (materialTable pawn 800)
      // Normalize to ~centipawns: value/8 ≈ cp
      var cp = Math.round(evalCp / 8);
      if (!whiteToMove) cp = -cp;
      postMessage({
        ok: true,
        uci: uci,
        san: san,
        cp: cp,
        raw: evalCp,
        ply: ply,
        ms: timeTaken
      });
    }, depth, null);
  } catch (err) {
    postMessage({ ok: false, error: String(err && err.message ? err.message : err) });
  }
};
