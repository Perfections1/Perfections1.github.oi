/**
 * ============================================================================
 * MAPA ESTILO SILENT HILL (PLANO CRUDO SIN MARCADORES DE POSICIÓN)
 * ============================================================================
 * Traducido a ES / EN / JA. No muestra jugador, escaleras ni salida.
 */

(function (globalScope) {
  const SS = (globalScope.SinSalida = globalScope.SinSalida || {});

  function dibujarMapaSilentHill(canvas, nivel, inventario, idioma = 'es', vista = { zoom: 1, panX: 0, panY: 0 }) {
    if (!canvas || !nivel) return;
    const traducir = (...args) => (SS.traducir ? SS.traducir(...args) : args[1]);
    const tieneMapaDePiso = SS.tieneMapaDePiso;

    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    ctx.fillStyle = '#090909';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
    for (let i = 0; i < 220; i++) {
      const rx = (i * 73) % w;
      const ry = (i * 41) % h;
      ctx.fillRect(rx, ry, 2, 1);
    }

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(w / 2, 10);
    ctx.lineTo(w / 2 + 2, h - 10);
    ctx.stroke();

    const tienePlano = tieneMapaDePiso(inventario, nivel.numero);

    if (!tienePlano) {
      ctx.strokeStyle = '#666666';
      ctx.strokeRect(24, 24, w - 48, h - 48);

      ctx.fillStyle = '#d4d4d4';
      ctx.font = 'bold 16px "Courier New", monospace';
      ctx.textAlign = 'center';

      if (nivel.numero === 2 && inventario.mapasObtenidos[1]) {
        ctx.fillText(traducir(idioma, 'mapa_no_sirve_t'), w / 2, h / 2 - 14);
        ctx.font = '13px "Courier New", monospace';
        ctx.fillStyle = '#8f8f8f';
        ctx.fillText(traducir(idioma, 'mapa_no_sirve_s'), w / 2, h / 2 + 16);
      } else {
        ctx.fillText(traducir(idioma, 'mapa_sin_t'), w / 2, h / 2 - 14);
        ctx.font = '13px "Courier New", monospace';
        ctx.fillStyle = '#8f8f8f';
        ctx.fillText(traducir(idioma, 'mapa_sin_s'), w / 2, h / 2 + 16);
      }
      return;
    }

    const zoom = Math.max(1, Math.min(3.2, Number(vista?.zoom) || 1));
    const margenX = 24;
    const margenTop = 30;
    const margenBottom = 28;
    const viewW = w - margenX * 2;
    const viewH = h - margenTop - margenBottom;

    const cols = nivel.columnas;
    const filas = nivel.filas;
    const celdaBase = Math.min(viewW / cols, viewH / filas);
    const celda = celdaBase * zoom;
    const mapaAncho = cols * celda;
    const mapaAlto = filas * celda;

    const maxPanX = Math.max(0, (mapaAncho - viewW) / 2);
    const maxPanY = Math.max(0, (mapaAlto - viewH) / 2);
    const panX = Math.max(-maxPanX, Math.min(maxPanX, Number(vista?.panX) || 0));
    const panY = Math.max(-maxPanY, Math.min(maxPanY, Number(vista?.panY) || 0));

    const offX = (w - mapaAncho) / 2 + panX;
    const offY = margenTop + (viewH - mapaAlto) / 2 + panY;

    ctx.save();
    ctx.beginPath();
    ctx.rect(margenX - 2, margenTop - 2, viewW + 4, viewH + 4);
    ctx.clip();

    for (let f = 0; f < filas; f++) {
      for (let c = 0; c < cols; c++) {
        const px = offX + c * celda;
        const py = offY + f * celda;
        if (px + celda < margenX - 4 || px > w - margenX + 4 || py + celda < margenTop - 4 || py > h - margenBottom + 4) {
          continue;
        }

        if (nivel.grilla[f][c] !== 1) {
          const esEscalera = Boolean(nivel.grillaEscaleras?.[f]?.[c]);
          const esBano = Boolean(nivel.grillaBano?.[f]?.[c]);
          ctx.fillStyle = esEscalera ? '#272727' : esBano ? '#242424' : '#181818';
          ctx.fillRect(px, py, celda + 0.5, celda + 0.5);
          if (esBano && (f + c) % 2 === 0) {
            ctx.fillStyle = 'rgba(255,255,255,0.06)';
            ctx.fillRect(px + 0.5, py + 0.5, celda - 1, celda - 1);
          }
          if (esEscalera) {
            ctx.strokeStyle = 'rgba(255,255,255,0.09)';
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            ctx.moveTo(px, py + celda);
            ctx.lineTo(px + celda, py);
            ctx.stroke();
          }
        } else {
          ctx.fillStyle = '#dcdcdc';
          const grosorBorde = Math.max(1.2, Math.min(2.2, celda * 0.14));
          if (f + 1 < filas && nivel.grilla[f + 1][c] !== 1) {
            ctx.fillRect(px, py + celda - grosorBorde, celda, grosorBorde);
          }
          if (f - 1 >= 0 && nivel.grilla[f - 1][c] !== 1) {
            ctx.fillRect(px, py, celda, grosorBorde);
          }
          if (c + 1 < cols && nivel.grilla[f][c + 1] !== 1) {
            ctx.fillRect(px + celda - grosorBorde, py, grosorBorde, celda);
          }
          if (c - 1 >= 0 && nivel.grilla[f][c - 1] !== 1) {
            ctx.fillRect(px, py, grosorBorde, celda);
          }
        }
      }
    }

    // Puertas idénticas en el plano (cero pistas de llave/sellado)
    ctx.strokeStyle = '#a4a4a4';
    ctx.lineWidth = Math.max(1.2, Math.min(2.2, zoom * 1.1));
    const dLen = Math.max(3.5, Math.min(6, celda * 0.4));
    for (const p of nivel.puertas) {
      const px = offX + (p.col + 0.5) * celda;
      const py = offY + (p.fila + 0.5) * celda;
      ctx.beginPath();
      ctx.moveTo(px - dLen, py - dLen * 0.55);
      ctx.lineTo(px + dLen, py + dLen * 0.55);
      ctx.stroke();
    }

    const tamFuente = Math.max(9, Math.min(15, Math.round(9 * Math.sqrt(zoom))));
    ctx.fillStyle = '#ececec';
    ctx.font = `bold ${tamFuente}px "Courier New", monospace`;
    ctx.textAlign = 'center';
    for (const etq of nivel.etiquetasMapa || []) {
      const ex = offX + etq.col * celda;
      const ey = offY + etq.fila * celda;
      const texto = (etq.textos && etq.textos[idioma]) || etq.texto || '';
      ctx.fillText(texto, ex, ey);
    }

    ctx.restore();

    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 1;
    ctx.strokeRect(margenX - 2, margenTop - 2, viewW + 4, viewH + 4);

    ctx.font = '10px "Times New Roman", serif';
    ctx.fillStyle = 'rgba(225, 225, 225, 0.72)';
    ctx.textAlign = 'left';
    ctx.fillText(
      traducir(idioma, nivel.numero === 1 ? 'mapa_pie1' : 'mapa_pie2'),
      22,
      20
    );
    ctx.textAlign = 'right';
    ctx.fillText(
      `${Math.round(zoom * 100)}% · ${traducir(idioma, 'mapa_sin_marcadores')}`,
      w - 22,
      h - 10
    );
  }

  Object.assign(SS, { dibujarMapaSilentHill });
})(typeof globalThis !== 'undefined' ? globalThis : window);
