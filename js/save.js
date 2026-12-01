/**
 * ============================================================================
 * SISTEMA DE GUARDADO (5 RANURAS EN LIBRETA + AUTOGUARDADO EN LOCALSTORAGE)
 * ============================================================================
 * Compatible con file://, navegador y tests en Node (vm) sin dependencias ES.
 */

(function (globalScope) {
  const SS = (globalScope.SinSalida = globalScope.SinSalida || {});
  const CLAVE_SAVES = 'no_exit_saves_v1';
  const TOTAL_RANURAS_GUARDADO = 5;

  function _obtenerStorage(storageOpt) {
    if (storageOpt && typeof storageOpt.getItem === 'function' && typeof storageOpt.setItem === 'function') {
      return storageOpt;
    }
    try {
      if (typeof localStorage !== 'undefined') return localStorage;
    } catch {
      // Storage bloqueado
    }
    return null;
  }

  function formatearTiempoMMSS(segundos = 0) {
    const total = Math.max(0, Math.floor(Number(segundos) || 0));
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function leerAlmacenGuardado(storageOpt = null) {
    const base = {
      slots: new Array(TOTAL_RANURAS_GUARDADO).fill(null),
      autosave: null,
    };
    const st = _obtenerStorage(storageOpt);
    if (!st) return base;
    try {
      const raw = st.getItem(CLAVE_SAVES);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.slots)) {
        for (let i = 0; i < TOTAL_RANURAS_GUARDADO; i++) {
          const entrada = parsed.slots[i];
          base.slots[i] = entrada && entrada.snapshot ? entrada : null;
        }
      }
      if (parsed && parsed.autosave && parsed.autosave.snapshot) {
        base.autosave = parsed.autosave;
      }
    } catch {
      // JSON corrupto o bloqueado
    }
    return base;
  }

  function _escribirAlmacenGuardado(data, storageOpt = null) {
    const st = _obtenerStorage(storageOpt);
    if (!st) return false;
    try {
      st.setItem(CLAVE_SAVES, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  }

  function hayPartidasGuardadas(storageOpt = null) {
    const data = leerAlmacenGuardado(storageOpt);
    if (data.autosave && data.autosave.snapshot) return true;
    return data.slots.some((s) => Boolean(s && s.snapshot));
  }

  function listarRanurasGuardado(storageOpt = null) {
    return leerAlmacenGuardado(storageOpt).slots;
  }

  function obtenerAutoguardado(storageOpt = null) {
    return leerAlmacenGuardado(storageOpt).autosave || null;
  }

  function obtenerUltimoGuardado(storageOpt = null) {
    const data = leerAlmacenGuardado(storageOpt);
    let mejor = null;
    let mejorFecha = -Infinity;
    const candidatos = [];
    if (data.autosave && data.autosave.snapshot) {
      candidatos.push(data.autosave);
    }
    for (let i = 0; i < data.slots.length; i++) {
      const s = data.slots[i];
      if (s && s.snapshot) candidatos.push(s);
    }
    for (const c of candidatos) {
      const ts = Number(c.savedAt) || 0;
      if (!mejor || ts >= mejorFecha) {
        mejor = c;
        mejorFecha = ts;
      }
    }
    return mejor;
  }

  function _clonarItemSimple(it) {
    return {
      id: it.id,
      categoria: it.categoria,
      etiqueta: it.etiqueta || '',
      nombre: it.nombre || '',
      descripcion: it.descripcion || '',
      llaveId: it.llaveId || '',
      piezaId: it.piezaId || '',
      pisoOrigen: it.pisoOrigen || 1,
    };
  }

  function _obtenerEtiquetaZonaActual(nivel, jugador, idioma = 'es') {
    const traducir = SS.traducir || ((_, k) => k);
    if (nivel && Array.isArray(nivel.etiquetasMapa) && jugador) {
      const jc = jugador.x / (nivel.tile || 24);
      const jf = jugador.y / (nivel.tile || 24);
      let mejor = null;
      let mejorDist = Infinity;
      for (const etq of nivel.etiquetasMapa) {
        const d = Math.hypot(jc - etq.col, jf - etq.fila);
        if (d < mejorDist) {
          mejorDist = d;
          mejor = etq;
        }
      }
      if (mejor && mejor.textos) {
        return mejor.textos[idioma] || mejor.textos.es || '';
      }
    }
    return traducir(idioma, nivel?.numero === 2 ? 'piso2_nombre' : 'piso1_nombre');
  }

  function serializarEstadoPartida(estado, idioma = 'es') {
    if (!estado || !estado.nivel || !estado.jugador || !estado.inventario) return null;
    const nivel = estado.nivel;
    const j = estado.jugador;
    const inv = estado.inventario;

    const snapshot = {
      version: 1,
      dificultad: estado.dificultad || 'normal',
      piso: nivel.numero === 2 ? 2 : 1,
      tiempoRun: Number(estado.tiempoRun) || 0,
      panico: Number(estado.panico) || 0,
      panicoPico: Number(estado.panicoPico) || 0,
      calmaInmuneTimer: Number(estado.calmaInmuneTimer) || 0,
      checkpointAlcanzado: Boolean(estado.checkpointAlcanzado),
      ultimoRespawnTipo: estado.ultimoRespawnTipo === 'libreta' || estado.ultimoRespawnTipo === 'checkpoint'
        ? estado.ultimoRespawnTipo
        : (estado.checkpointAlcanzado ? 'checkpoint' : 'ninguno'),
      ultimoGuardadoLibreta: estado.ultimoGuardadoLibreta
        ? { ...estado.ultimoGuardadoLibreta, ultimoGuardadoLibreta: null }
        : null,
      checkpointSnapshot: estado.checkpointSnapshot
        ? {
            dificultad: estado.checkpointSnapshot.dificultad,
            items: (estado.checkpointSnapshot.items || []).map(_clonarItemSimple),
            mapasObtenidos: { ...(estado.checkpointSnapshot.mapasObtenidos || {}) },
            llavesUsadas: [...(estado.checkpointSnapshot.llavesUsadas || [])],
            objetosRecogidos: Number(estado.checkpointSnapshot.objetosRecogidos) || 0,
            totalObjetos: Number(estado.checkpointSnapshot.totalObjetos) || inv.totalObjetos,
            panicoPico: Number(estado.checkpointSnapshot.panicoPico) || 0,
          }
        : null,
      zonasVisitadas: Array.from(estado.zonasVisitadas || []),
      jugador: {
        x: Number(j.x),
        y: Number(j.y),
        dirX: Number(j.dirX) || 0,
        dirY: Number(j.dirY) || 1,
        anguloMirada: Number(j.anguloMirada) || Math.PI / 2,
        postCasilleroTimer: Number(j.postCasilleroTimer) || 0,
      },
      inventario: {
        capacidad: Number(inv.capacidad) || 6,
        items: (inv.items || []).map(_clonarItemSimple),
        objetosRecogidos: Number(inv.objetosRecogidos) || 0,
        totalObjetos: Number(inv.totalObjetos) || 0,
        seleccionado: Number(inv.seleccionado) || 0,
        mapasObtenidos: {
          1: Boolean(inv.mapasObtenidos?.[1]),
          2: Boolean(inv.mapasObtenidos?.[2]),
        },
        llavesUsadas: [...(inv.llavesUsadas || [])],
        ositoRecargaRestante: Math.max(0, Number(inv.ositoRecargaRestante) || 0),
        ositoRecargaMax: Math.max(1, Number(inv.ositoRecargaMax) || 80),
      },
      nivelEstado: {
        mapaRecogido: Boolean(nivel.mapaItem?.recogido),
        puertas: (nivel.puertas || []).map((p) => ({
          id: p.id,
          requiereLlave: p.requiereLlave || '',
          abiertaConLlave: Boolean(p.abiertaConLlave),
          sellada: Boolean(p.sellada),
        })),
        puzzles: (nivel.puzzles || []).map((pz) => ({
          id: pz.id,
          resuelto: Boolean(pz.resuelto),
          piezaInsertada: Boolean(pz.piezaInsertada),
          tablero: Array.isArray(pz.tablero) ? [...pz.tablero] : null,
        })),
        lootItems: (nivel.lootItems || []).map((it) => ({
          id: it.id,
          x: Number(it.x),
          y: Number(it.y),
          col: Number(it.col),
          fila: Number(it.fila),
          recogido: Boolean(it.recogido),
          yaContado: Boolean(it.yaContado),
          categoria: it.categoria,
          llaveId: it.llaveId || '',
          piezaId: it.piezaId || '',
          soporte: it.soporte || '',
          soltadoPorJugador: Boolean(it.soltadoPorJugador),
        })),
        enemigos: (estado.enemigos || []).map((e) => ({
          id: e.id,
          tipo: e.tipo,
          x: Number(e.x),
          y: Number(e.y),
          dirX: Number(e.dirX) || 0,
          dirY: Number(e.dirY) || 0,
          angulo: Number(e.angulo) || 0,
          alerta: Boolean(e.alerta),
          pausaPatrulla: Number(e.pausaPatrulla) || 0,
          sprintTimer: Number(e.sprintTimer) || 0,
          perdidaVistaTimer: Number(e.perdidaVistaTimer) || 0,
          activo: e.activo !== false,
          oleada: Number(e.oleada) || 0,
          zonaId: Number(e.zonaId) || 0,
        })),
      },
    };

    const resumen = {
      dificultad: snapshot.dificultad,
      piso: snapshot.piso,
      zonaNombre: _obtenerEtiquetaZonaActual(nivel, j, idioma),
      tiempoSeg: snapshot.tiempoRun,
      tiempoTexto: formatearTiempoMMSS(snapshot.tiempoRun),
      panico: Math.round(snapshot.panico),
    };

    return { snapshot, resumen };
  }

  function guardarEnRanura(slotIdx, payload, storageOpt = null) {
    const idx = Number(slotIdx);
    if (!Number.isInteger(idx) || idx < 0 || idx >= TOTAL_RANURAS_GUARDADO) return null;
    if (!payload || !payload.snapshot) return null;

    const data = leerAlmacenGuardado(storageOpt);
    const entrada = {
      slotIndex: idx,
      savedAt: Date.now(),
      resumen: payload.resumen || {},
      snapshot: payload.snapshot,
    };
    data.slots[idx] = entrada;
    _escribirAlmacenGuardado(data, storageOpt);
    return entrada;
  }

  function guardarAutoguardado(payload, storageOpt = null) {
    if (!payload || !payload.snapshot) return null;
    const data = leerAlmacenGuardado(storageOpt);
    const entrada = {
      esAutoguardado: true,
      savedAt: Date.now(),
      resumen: payload.resumen || {},
      snapshot: payload.snapshot,
    };
    data.autosave = entrada;
    _escribirAlmacenGuardado(data, storageOpt);
    return entrada;
  }

  function cargarRanura(slotIdx, storageOpt = null) {
    const idx = Number(slotIdx);
    if (!Number.isInteger(idx) || idx < 0 || idx >= TOTAL_RANURAS_GUARDADO) return null;
    const data = leerAlmacenGuardado(storageOpt);
    return data.slots[idx] || null;
  }

  function cargarAutoguardado(storageOpt = null) {
    return obtenerAutoguardado(storageOpt);
  }

  function restaurarEstadoDesdeSnapshot(entrada, idioma = 'es') {
    const snap = entrada?.snapshot ? entrada.snapshot : entrada;
    if (!snap || typeof snap !== 'object') return null;

    const {
      CONFIG_BASE,
      DIFICULTADES,
      crearNivel,
      crearJugador,
      prepararEnemigos,
      crearEstadoInventario,
      obtenerTextosItem,
      colisionaConPared,
      encontrarSpawnSeguro,
      obtenerZonaEn,
    } = SS;

    if (!crearNivel || !crearJugador || !crearEstadoInventario) return null;

    const difId = DIFICULTADES?.[snap.dificultad] ? snap.dificultad : 'normal';
    const piso = snap.piso === 2 ? 2 : 1;
    const nivel = crearNivel(piso, difId, idioma);
    const ne = snap.nivelEstado || {};

    if (nivel.mapaItem) {
      nivel.mapaItem.recogido = Boolean(ne.mapaRecogido);
    }

    if (Array.isArray(ne.puertas)) {
      const porId = new Map(ne.puertas.map((p) => [p.id, p]));
      for (const p of nivel.puertas) {
        const g = porId.get(p.id);
        if (g) {
          p.requiereLlave = g.requiereLlave || '';
          p.abiertaConLlave = Boolean(g.abiertaConLlave);
          p.sellada = Boolean(g.sellada);
        }
      }
    }

    if (Array.isArray(ne.puzzles)) {
      const porId = new Map(ne.puzzles.map((pz) => [pz.id, pz]));
      for (const pz of nivel.puzzles) {
        const g = porId.get(pz.id);
        if (g) {
          pz.resuelto = Boolean(g.resuelto);
          pz.piezaInsertada = Boolean(g.piezaInsertada);
          if (Array.isArray(g.tablero)) {
            pz.tablero = [...g.tablero];
          }
        }
      }
    }

    if (Array.isArray(ne.lootItems)) {
      nivel.lootItems = ne.lootItems.map((it) => {
        const base = {
          id: it.id,
          x: Number(it.x),
          y: Number(it.y),
          col: Number(it.col),
          fila: Number(it.fila),
          recogido: Boolean(it.recogido),
          yaContado: Boolean(it.yaContado),
          cooldownRecoger: 0,
          ignorarHastaAlejar: false,
          categoria: it.categoria,
          llaveId: it.llaveId || '',
          piezaId: it.piezaId || '',
          soporte: it.soporte || '',
          soltadoPorJugador: Boolean(it.soltadoPorJugador),
        };
        const txt = obtenerTextosItem ? obtenerTextosItem(base, idioma) : { etiqueta: '', nombre: '', descripcion: '' };
        return {
          ...base,
          etiqueta: txt.etiqueta,
          nombre: txt.nombre,
          descripcion: txt.descripcion,
        };
      });
    }

    prepararEnemigos?.(nivel.enemigos, nivel);
    if (Array.isArray(ne.enemigos)) {
      const porId = new Map(ne.enemigos.map((e) => [e.id, e]));
      for (const e of nivel.enemigos) {
        const g = porId.get(e.id);
        if (g) {
          e.x = Number(g.x);
          e.y = Number(g.y);
          e.dirX = Number(g.dirX) || 0;
          e.dirY = Number(g.dirY) || 0;
          e.angulo = Number(g.angulo) || 0;
          e.alerta = Boolean(g.alerta);
          e.pausaPatrulla = Number(g.pausaPatrulla) || 0;
          e.sprintTimer = Number(g.sprintTimer) || 0;
          e.perdidaVistaTimer = Number(g.perdidaVistaTimer) || 0;
          e.activo = g.activo !== false;
          e.zonaId = obtenerZonaEn ? obtenerZonaEn(nivel, e.x, e.y) || g.zonaId || e.zonaId : e.zonaId;
        }
      }
    }

    const radio = CONFIG_BASE?.JUGADOR_RADIO || 6.2;
    const jxRaw = Number(snap.jugador?.x) || nivel.spawnJugador.x;
    const jyRaw = Number(snap.jugador?.y) || nivel.spawnJugador.y;
    const posSegura =
      colisionaConPared && colisionaConPared(nivel, jxRaw, jyRaw, radio, true)
        ? encontrarSpawnSeguro(nivel, jxRaw, jyRaw, radio, false)
        : { x: jxRaw, y: jyRaw };

    const jugador = crearJugador(posSegura);
    jugador.dirX = Number(snap.jugador?.dirX) || 0;
    jugador.dirY = Number(snap.jugador?.dirY) || 1;
    jugador.anguloMirada = Number(snap.jugador?.anguloMirada) || Math.PI / 2;
    jugador.postCasilleroTimer = Number(snap.jugador?.postCasilleroTimer) || 0;
    jugador.calmaInmuneTimer = Number(snap.calmaInmuneTimer) || 0;

    const invSnap = snap.inventario || {};
    const inventario = crearEstadoInventario(Number(invSnap.totalObjetos) || 8);
    inventario.items = (invSnap.items || []).map((it) => {
      const base = _clonarItemSimple(it);
      const txt = obtenerTextosItem ? obtenerTextosItem(base, idioma) : base;
      return {
        ...base,
        etiqueta: txt.etiqueta || base.etiqueta,
        nombre: txt.nombre || base.nombre,
        descripcion: txt.descripcion || base.descripcion,
      };
    });
    inventario.objetosRecogidos = Number(invSnap.objetosRecogidos) || 0;
    inventario.seleccionado = Math.max(
      0,
      Math.min(Number(invSnap.seleccionado) || 0, Math.max(0, inventario.items.length - 1))
    );
    inventario.mapasObtenidos = {
      1: Boolean(invSnap.mapasObtenidos?.[1]),
      2: Boolean(invSnap.mapasObtenidos?.[2]),
    };
    inventario.llavesUsadas = [...(invSnap.llavesUsadas || [])];
    inventario.ositoRecargaRestante = Math.max(0, Number(invSnap.ositoRecargaRestante) || 0);
    inventario.ositoRecargaMax = Math.max(
      1,
      Number(invSnap.ositoRecargaMax) || SS.OSITO_RECARGA_SEG?.[difId] || 80
    );

    return {
      dificultad: difId,
      nivel,
      jugador,
      enemigos: nivel.enemigos,
      inventario,
      panico: Number(snap.panico) || 0,
      panicoPico: Number(snap.panicoPico) || 0,
      tiempoRun: Number(snap.tiempoRun) || 0,
      calmaInmuneTimer: Number(snap.calmaInmuneTimer) || 0,
      zonasVisitadas: new Set(Array.isArray(snap.zonasVisitadas) ? snap.zonasVisitadas : []),
      checkpointAlcanzado: Boolean(snap.checkpointAlcanzado),
      checkpointSnapshot: snap.checkpointSnapshot || null,
      ultimoRespawnTipo:
        snap.ultimoRespawnTipo === 'libreta' || snap.ultimoRespawnTipo === 'checkpoint'
          ? snap.ultimoRespawnTipo
          : (snap.checkpointAlcanzado ? 'checkpoint' : 'ninguno'),
      ultimoGuardadoLibreta: snap.ultimoGuardadoLibreta || null,
    };
  }

  Object.assign(SS, {
    TOTAL_RANURAS_GUARDADO,
    formatearTiempoMMSS,
    leerAlmacenGuardado,
    hayPartidasGuardadas,
    listarRanurasGuardado,
    obtenerAutoguardado,
    obtenerUltimoGuardado,
    serializarEstadoPartida,
    guardarEnRanura,
    guardarAutoguardado,
    cargarRanura,
    cargarAutoguardado,
    restaurarEstadoDesdeSnapshot,
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
