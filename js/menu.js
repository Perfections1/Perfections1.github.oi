/**
 * ============================================================================
 * MENÚ PRINCIPAL (SOLO 3 BOTONES + STEAM), DIFICULTADES, CONFIRMACIÓN DE OBJETO
 * (SÍ/NO), PROMPT NÍTIDO SOBRE LA NIÑA, CHECKPOINT, IDIOMAS E INVENTARIO
 * ============================================================================
 */

(function (globalScope) {
  const SS = (globalScope.SinSalida = globalScope.SinSalida || {});

  function crearControladorMenu({
    alAbrirDificultad,
    alElegirDificultad,
    alContinuarReciente,
    alAbrirContinuar,
    alCargarRanura,
    alCargarAuto,
    alCerrarContinuar,
    alGuardarEnRanura,
    alCerrarLibreta,
    alAbrirOpciones,
    alSalir,
    alReanudar,
    alReiniciar,
    alReintentarDerrota,
    alVolverMenu,
    alAlternarSilencio,
    alAlternarMapa,
    alAlternarInventario,
    alCerrarTutorial,
    alCerrarNota,
    alResponderRecoger,
    alAvanzarInspeccion,
    alUsarItem,
    alBotarItem,
    alAlternarCombinar,
    alCombinarSlot,
    alAvanzarAdvertencia,
    alZoomMapa,
    alPanMapa,
    alRotarTilePuzzle,
    alInsertarPiezaPuzzle,
    alConfirmarPuzzle,
    alCerrarPuzzle,
    obtenerIdioma,
  }) {
    const motorAudio = SS.motorAudio;
    const dibujarSpriteOPlaceholder = SS.dibujarSpriteOPlaceholder;
    const obtenerTextosItem = SS.obtenerTextosItem;
    const obtenerClaveSpriteItem = SS.obtenerClaveSpriteItem;
    const traducir = (...args) => (SS.traducir ? SS.traducir(...args) : args[1]);

    const pantallaAdvertencia = document.getElementById('pantalla-advertencia');
    const btnAdvContinuar = document.getElementById('btn-adv-continuar');
    const advTimerEstadoEl = document.getElementById('adv-timer-estado');
    const pantallaIntroAln = document.getElementById('pantalla-intro-aln');
    const creatorIconImg = document.getElementById('creator-icon-img');
    const creatorIconFallback = document.getElementById('creator-icon-fallback');
    const creatorNameTexto = document.getElementById('creator-name-texto');

    const pantallaMenu = document.getElementById('pantalla-menu');
    const pantallaDificultad = document.getElementById('pantalla-dificultad');
    const pantallaOpciones = document.getElementById('pantalla-opciones');
    const pantallaSalir = document.getElementById('pantalla-salir');
    const pantallaPausa = document.getElementById('pantalla-pausa');
    const pantallaMuerteNegro = document.getElementById('pantalla-muerte-negro');
    const pantallaDerrota = document.getElementById('pantalla-derrota');
    const pantallaProximamente = document.getElementById('pantalla-proximamente');
    const proximamenteFechaEl = document.getElementById('proximamente-fecha');
    const modalMapa = document.getElementById('modal-mapa');
    const canvasMapa = document.getElementById('mapa-canvas');
    const btnMapaZoomOut = document.getElementById('btn-mapa-zoom-out');
    const btnMapaZoomIn = document.getElementById('btn-mapa-zoom-in');
    const btnMapaZoomReset = document.getElementById('btn-mapa-zoom-reset');
    const mapaZoomValorEl = document.getElementById('mapa-zoom-valor');
    const modalInventario = document.getElementById('modal-inventario');
    const modalTutorial = document.getElementById('modal-tutorial');
    const modalContinuar = document.getElementById('modal-continuar');
    const btnContRanuras = document.getElementById('btn-cont-ranuras');
    const btnContAuto = document.getElementById('btn-cont-auto');
    const contAutoInfoEl = document.getElementById('cont-auto-info');
    const contSlotsListaEl = document.getElementById('cont-slots-lista');
    const btnContVolver = document.getElementById('btn-cont-volver');
    const modalLibreta = document.getElementById('modal-libreta');
    const libretaSlotsEl = document.getElementById('libreta-slots');
    const libretaConfirmarEl = document.getElementById('libreta-confirmar');
    const btnLibretaConfSi = document.getElementById('btn-libreta-conf-si');
    const btnLibretaConfNo = document.getElementById('btn-libreta-conf-no');
    const btnLibretaCerrar = document.getElementById('btn-libreta-cerrar');
    const modalRecoger = document.getElementById('modal-recoger');
    const modalNota = document.getElementById('modal-nota');
    const modalPuzzle = document.getElementById('modal-puzzle');
    const puzzleTituloEl = document.getElementById('puzzle-titulo');
    const puzzleSubtituloEl = document.getElementById('puzzle-subtitulo');
    const puzzlePistasEl = document.getElementById('puzzle-pistas');
    const puzzleTableroCanvas = document.getElementById('puzzle-tablero');
    const ctxPuzzleTablero = puzzleTableroCanvas ? puzzleTableroCanvas.getContext('2d') : null;
    if (ctxPuzzleTablero) ctxPuzzleTablero.imageSmoothingEnabled = false;
    const btnPuzzleInsertar = document.getElementById('btn-puzzle-insertar');
    const puzzleFeedbackEl = document.getElementById('puzzle-feedback');
    const btnPuzzleConfirmar = document.getElementById('btn-puzzle-confirmar');
    const btnPuzzleCerrar = document.getElementById('btn-puzzle-cerrar');
    const modalInspeccion = document.getElementById('modal-inspeccion');
    const canvasInspeccion = document.getElementById('inspeccion-canvas');
    const ctxInspeccion = canvasInspeccion ? canvasInspeccion.getContext('2d') : null;
    if (ctxInspeccion) ctxInspeccion.imageSmoothingEnabled = false;
    const inspeccionDialogoEl = document.getElementById('inspeccion-dialogo-texto');
    const btnInspeccionSiguiente = document.getElementById('inspeccion-siguiente');
    const notaModalTextoEl = document.getElementById('nota-modal-texto');
    const btnNotaCerrar = document.getElementById('btn-nota-cerrar');
    const hudPromptF = document.getElementById('hud-prompt-f');
    const hudFpsEl = document.getElementById('hud-fps');
    const hudOsitoEl = document.getElementById('hud-osito-recarga');
    const promptFlotanteEl = document.getElementById('prompt-jugador-flotante');

    const btnJugar = document.getElementById('btn-jugar');
    const btnContinuar = document.getElementById('btn-continuar');
    const btnCargarPartida = document.getElementById('btn-cargar-partida');
    const btnOpciones = document.getElementById('btn-opciones');
    const btnSalir = document.getElementById('btn-salir');
    const btnMenuSteam = document.getElementById('btn-menu-steam');
    const steamBtnTexto = document.getElementById('steam-btn-texto');
    const btnSalirVolver = document.getElementById('btn-salir-volver');

    const btnsDificultad = document.querySelectorAll('.btn-dificultad');
    const btnDifVolver = document.getElementById('btn-dif-volver');

    let ranuraPendienteSobrescribir = null;
    let bloqueadoAnimLibreta = false;
    let autoEntradaCache = null;

    const btnHudInventario = document.getElementById('btn-hud-inventario');
    const btnHudMapa = document.getElementById('btn-hud-mapa');
    const btnHudSilencio = document.getElementById('btn-hud-silencio');
    const btnHudPausa = document.getElementById('btn-hud-pausa');
    const btnHudReiniciar = document.getElementById('btn-hud-reiniciar');
    const btnCerrarMapa = document.getElementById('btn-cerrar-mapa');

    const btnTutorialCerrar = document.getElementById('btn-tutorial-cerrar');

    const canvasRecoger = document.getElementById('recoger-item-canvas');
    const ctxRecoger = canvasRecoger ? canvasRecoger.getContext('2d') : null;
    if (ctxRecoger) ctxRecoger.imageSmoothingEnabled = false;
    const recogerNombreEl = document.getElementById('recoger-item-nombre');
    const recogerDescEl = document.getElementById('recoger-item-desc');
    const btnRecogerSi = document.getElementById('btn-recoger-si');
    const btnRecogerNo = document.getElementById('btn-recoger-no');

    const checkpointBanner = document.getElementById('checkpoint-banner');
    const checkpointCanvas = document.getElementById('checkpoint-icon-canvas');
    const ctxCheckpoint = checkpointCanvas ? checkpointCanvas.getContext('2d') : null;
    if (ctxCheckpoint) ctxCheckpoint.imageSmoothingEnabled = false;
    let checkpointTimerId = null;

    const invSlotsEl = document.getElementById('inv-slots');
    const invCapacidadEl = document.getElementById('inv-capacidad');
    const invDetalleNombreEl = document.getElementById('inv-detalle-nombre');
    const invDetalleDescEl = document.getElementById('inv-detalle-desc');
    const invOsitoRecargaEl = document.getElementById('inv-osito-recarga');
    const invOsitoBarraEl = document.getElementById('inv-osito-barra-progreso');
    const invOsitoEstadoEl = document.getElementById('inv-osito-estado-texto');
    const btnInvUsar = document.getElementById('btn-inv-usar');
    const btnInvCombinar = document.getElementById('btn-inv-combinar');
    const btnInvBotar = document.getElementById('btn-inv-botar');
    const btnInvCerrar = document.getElementById('btn-inv-cerrar');

    const btnReanudar = document.getElementById('btn-reanudar');
    const btnPausaReiniciar = document.getElementById('btn-pausa-reiniciar');
    const btnPausaMenu = document.getElementById('btn-pausa-menu');

    const btnDerrotaReintentar = document.getElementById('btn-derrota-reintentar');
    const btnDerrotaMenu = document.getElementById('btn-derrota-menu');

    const canvasSilueta = document.getElementById('canvas-media-cara');

    window.addEventListener(
      'pointerdown',
      () => {
        motorAudio?.iniciar?.();
        motorAudio?.reintentarAudioBloqueado?.();
      },
      { passive: true }
    );

    btnAdvContinuar?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      motorAudio?.iniciar?.();
      motorAudio?.reintentarAudioBloqueado?.();
      motorAudio?.reproducirClicUI(true);
      alAvanzarAdvertencia?.();
    });

    document.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('mouseenter', () => {
        motorAudio?.reproducirHoverUI();
      });
    });

    btnMenuSteam?.addEventListener('mouseenter', () => {
      motorAudio?.reproducirHoverUI();
    });

    btnMenuSteam?.addEventListener('click', (e) => {
      motorAudio?.iniciar();
      if (btnMenuSteam.dataset.steamReady !== 'true') {
        e.preventDefault();
        motorAudio?.reproducirDenegado?.();
        btnMenuSteam.blur();
        return;
      }
      motorAudio?.reproducirClicUI(true);
    });

    document.getElementById('btn-omitir-cinematica')?.addEventListener('click', () => {
      motorAudio?.iniciar();
      motorAudio?.reproducirClicUI(false);
    });

    btnJugar?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      motorAudio?.iniciar();
      motorAudio?.reproducirClicUI(true);
      alAbrirDificultad();
    });

    btnContinuar?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      motorAudio?.iniciar();
      motorAudio?.reproducirClicUI(true);
      (alContinuarReciente || alAbrirContinuar)?.();
    });

    btnCargarPartida?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      motorAudio?.iniciar();
      motorAudio?.reproducirClicUI(true);
      alAbrirContinuar?.();
    });

    btnContRanuras?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      motorAudio?.reproducirHoverUI?.();
      contSlotsListaEl?.classList.remove('oculto');
      if (contAutoInfoEl) contAutoInfoEl.classList.add('oculto');
    });

    btnContAuto?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      if (!autoEntradaCache) {
        motorAudio?.reproducirDenegado?.();
        return;
      }
      motorAudio?.iniciar();
      alCargarAuto?.();
    });

    btnContVolver?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      motorAudio?.reproducirClicUI(false);
      (alCerrarContinuar || alVolverMenu)();
    });

    btnLibretaCerrar?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      if (bloqueadoAnimLibreta) return;
      motorAudio?.reproducirClicUI?.(false);
      alCerrarLibreta?.();
    });

    btnLibretaConfNo?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      if (bloqueadoAnimLibreta) return;
      ranuraPendienteSobrescribir = null;
      libretaConfirmarEl?.classList.add('oculto');
      motorAudio?.reproducirClicUI(false);
    });

    btnLibretaConfSi?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      if (bloqueadoAnimLibreta || ranuraPendienteSobrescribir === null) return;
      const idx = ranuraPendienteSobrescribir;
      ranuraPendienteSobrescribir = null;
      libretaConfirmarEl?.classList.add('oculto');
      ejecutarGuardadoEnSlotConAnim(idx, true);
    });

    btnsDificultad.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.currentTarget.blur();
        const difId = btn.dataset.dif || 'normal';
        motorAudio?.iniciar();
        alElegirDificultad(difId);
      });
    });

    btnDifVolver?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      motorAudio?.reproducirClicUI(false);
      alVolverMenu();
    });

    btnOpciones?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      motorAudio?.iniciar();
      motorAudio?.reproducirClicUI(true);
      alAbrirOpciones();
    });

    btnSalir?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      motorAudio?.iniciar();
      motorAudio?.reproducirClicUI(false);
      if (alSalir) alSalir();
    });

    btnSalirVolver?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      motorAudio?.iniciar();
      motorAudio?.reproducirClicUI(false);
      alVolverMenu();
    });

    btnTutorialCerrar?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      motorAudio?.iniciar();
      motorAudio?.reproducirClicUI(true);
      alCerrarTutorial();
    });

    btnNotaCerrar?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      motorAudio?.iniciar();
      alCerrarNota?.();
    });

    btnRecogerSi?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      motorAudio?.iniciar();
      alResponderRecoger(true);
    });

    btnRecogerNo?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      motorAudio?.iniciar();
      alResponderRecoger(false);
    });

    btnHudInventario?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      motorAudio?.iniciar();
      motorAudio?.reproducirClicUI(false);
      alAlternarInventario();
    });

    btnInvCerrar?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      motorAudio?.reproducirClicUI(false);
      alAlternarInventario();
    });

    btnInvUsar?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      alUsarItem();
    });

    btnInvCombinar?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      alAlternarCombinar?.();
    });

    btnInvBotar?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      alBotarItem();
    });

    btnHudMapa?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      motorAudio?.iniciar();
      motorAudio?.reproducirClicUI(false);
      alAlternarMapa();
    });

    btnCerrarMapa?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      motorAudio?.reproducirClicUI(false);
      alAlternarMapa();
    });

    btnMapaZoomIn?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      motorAudio?.reproducirHoverUI?.();
      alZoomMapa?.(0.35);
    });

    btnMapaZoomOut?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      motorAudio?.reproducirHoverUI?.();
      alZoomMapa?.(-0.35);
    });

    btnMapaZoomReset?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      motorAudio?.reproducirHoverUI?.();
      alZoomMapa?.(0);
    });

    if (canvasMapa) {
      let arrastrandoMapa = false;
      let ultimoX = 0;
      let ultimoY = 0;

      canvasMapa.addEventListener(
        'wheel',
        (e) => {
          e.preventDefault();
          alZoomMapa?.(e.deltaY < 0 ? 0.25 : -0.25);
        },
        { passive: false }
      );

      canvasMapa.addEventListener('pointerdown', (e) => {
        arrastrandoMapa = true;
        ultimoX = e.clientX;
        ultimoY = e.clientY;
        canvasMapa.setPointerCapture?.(e.pointerId);
      });

      canvasMapa.addEventListener('pointermove', (e) => {
        if (!arrastrandoMapa) return;
        const rect = canvasMapa.getBoundingClientRect();
        const escX = rect.width > 0 ? canvasMapa.width / rect.width : 1;
        const escY = rect.height > 0 ? canvasMapa.height / rect.height : 1;
        const dx = (e.clientX - ultimoX) * escX;
        const dy = (e.clientY - ultimoY) * escY;
        ultimoX = e.clientX;
        ultimoY = e.clientY;
        alPanMapa?.(dx, dy);
      });

      const terminarArrastre = (e) => {
        arrastrandoMapa = false;
        if (e.pointerId !== undefined) {
          canvasMapa.releasePointerCapture?.(e.pointerId);
        }
      };
      canvasMapa.addEventListener('pointerup', terminarArrastre);
      canvasMapa.addEventListener('pointercancel', terminarArrastre);
    }

    puzzleTableroCanvas?.addEventListener('click', (e) => {
      const rect = puzzleTableroCanvas.getBoundingClientRect();
      if (!rect || rect.width <= 0 || rect.height <= 0) return;
      const nx = Math.max(0, Math.min(0.999, (e.clientX - rect.left) / rect.width));
      const ny = Math.max(0, Math.min(0.999, (e.clientY - rect.top) / rect.height));
      let idx = 0;
      if (puzzleTableroCanvas.dataset.tipo === 'deslizante_4') {
        const col = nx < 0.5 ? 0 : 1;
        const fila = ny < 0.5 ? 0 : 1;
        idx = fila === 0 ? (col === 0 ? 0 : 1) : (col === 1 ? 2 : 3);
      } else {
        const col = Math.floor(nx * 3);
        const fila = Math.floor(ny * 4);
        idx = fila * 3 + col;
      }
      motorAudio?.iniciar?.();
      alRotarTilePuzzle?.(idx);
    });

    btnPuzzleInsertar?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      motorAudio?.iniciar?.();
      alInsertarPiezaPuzzle?.();
    });

    btnPuzzleConfirmar?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      motorAudio?.iniciar?.();
      alConfirmarPuzzle?.();
    });

    btnPuzzleCerrar?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      motorAudio?.reproducirClicUI(false);
      alCerrarPuzzle?.();
    });

    btnInspeccionSiguiente?.addEventListener('click', (e) => {
      e.stopPropagation();
      e.currentTarget.blur();
      motorAudio?.iniciar?.();
      alAvanzarInspeccion?.();
    });

    modalInspeccion?.addEventListener('click', (e) => {
      if (e.target === btnInspeccionSiguiente) return;
      motorAudio?.iniciar?.();
      alAvanzarInspeccion?.();
    });

    btnHudSilencio?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      motorAudio?.iniciar();
      const sil = alAlternarSilencio();
      actualizarIconoSilencio(sil);
      if (!sil) motorAudio?.reproducirClicUI(false);
    });

    btnHudPausa?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      motorAudio?.iniciar();
      motorAudio?.reproducirClicUI(false);
      alReanudar(true);
    });

    btnHudReiniciar?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      motorAudio?.iniciar();
      motorAudio?.reproducirClicUI(true);
      alReiniciar();
    });

    btnReanudar?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      motorAudio?.reproducirClicUI(false);
      alReanudar(false);
    });

    btnPausaReiniciar?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      motorAudio?.reproducirClicUI(true);
      alReiniciar();
    });

    btnPausaMenu?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      motorAudio?.reproducirClicUI(false);
      alVolverMenu();
    });

    btnDerrotaReintentar?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      motorAudio?.iniciar();
      motorAudio?.reproducirClicUI(true);
      (alReintentarDerrota || alReiniciar)();
    });

    btnDerrotaMenu?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      motorAudio?.reproducirClicUI(false);
      alVolverMenu();
    });

    function actualizarIconoSilencio(silenciado) {
      if (!btnHudSilencio) return;
      btnHudSilencio.setAttribute('aria-pressed', String(silenciado));
      btnHudSilencio.classList.toggle('esta-silenciado', silenciado);
    }

    function actualizarBotonAdvertencia(segRestantes = 0, idioma = 'es') {
      const pendiente = Math.max(0, Number(segRestantes) || 0);
      if (btnAdvContinuar) {
        btnAdvContinuar.disabled = pendiente > 0;
        btnAdvContinuar.textContent = traducir(idioma, 'adv_btn_continuar');
      }
      if (advTimerEstadoEl) {
        advTimerEstadoEl.textContent =
          pendiente > 0
            ? traducir(idioma, 'adv_espera_seg', { s: Math.ceil(pendiente) })
            : traducir(idioma, 'adv_espera');
      }
    }

    function actualizarZoomMapaLabel(zoom = 1) {
      if (mapaZoomValorEl) {
        mapaZoomValorEl.textContent = `${Math.round((Number(zoom) || 1) * 100)}%`;
      }
    }

    function formatearEtiquetaEntrada(entrada, idioma = 'es') {
      if (!entrada) return traducir(idioma, 'libreta_vacia');
      const datos = entrada.resumen || entrada;
      const tiempoStr =
        datos.tiempoTexto ||
        (SS.formatearTiempoMMSS ? SS.formatearTiempoMMSS(datos.tiempoSeg) : '00:00');
      const difClave =
        datos.dificultad === 'facil'
          ? 'dif_facil_nombre'
          : datos.dificultad === 'pesadilla'
          ? 'dif_pesadilla_nombre'
          : 'dif_normal_nombre';
      const difNombre = traducir(idioma, difClave);
      const pisoStr = traducir(idioma, datos.piso === 2 ? 'piso_2_corto' : 'piso_1_corto');
      return `${tiempoStr} · ${difNombre} · ${pisoStr}`;
    }

    function actualizarBotonContinuar(hayGuardados = false) {
      btnContinuar?.classList.toggle('oculto', !hayGuardados);
      btnCargarPartida?.classList.toggle('oculto', !hayGuardados);
    }

    function prepararModalContinuar(ranuras = [], autoEntrada = null, idioma = 'es') {
      autoEntradaCache = autoEntrada || null;
      if (btnContAuto) {
        btnContAuto.disabled = !autoEntrada;
      }
      if (contAutoInfoEl) {
        if (autoEntrada) {
          contAutoInfoEl.textContent = `${traducir(idioma, 'continuar_auto')}: ${formatearEtiquetaEntrada(autoEntrada, idioma)}`;
          contAutoInfoEl.classList.remove('oculto');
        } else {
          contAutoInfoEl.classList.add('oculto');
        }
      }
      if (!contSlotsListaEl) return;
      contSlotsListaEl.innerHTML = '';
      for (let i = 0; i < 5; i++) {
        const entrada = ranuras[i] || null;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'libreta-slot';
        btn.disabled = !entrada;

        const spanNum = document.createElement('span');
        spanNum.className = 'libreta-slot-num';
        spanNum.textContent = `[${i + 1}]`;

        const spanTxt = document.createElement('span');
        spanTxt.className = 'libreta-slot-texto';
        spanTxt.textContent = formatearEtiquetaEntrada(entrada, idioma);

        btn.appendChild(spanNum);
        btn.appendChild(spanTxt);
        btn.addEventListener('mouseenter', () => motorAudio?.reproducirHoverUI());
        btn.addEventListener('click', () => {
          if (!entrada) return;
          motorAudio?.iniciar();
          alCargarRanura?.(i);
        });
        contSlotsListaEl.appendChild(btn);
      }
    }

    function ejecutarGuardadoEnSlotConAnim(idx, sobrescribir = false) {
      if (!libretaSlotsEl) return;
      const idioma = obtenerIdioma ? obtenerIdioma() : 'es';
      const btnSlot = libretaSlotsEl.querySelector(`[data-slot="${idx}"]`);
      const ejecutarEscritura = () => {
        const nuevaEntrada = alGuardarEnRanura?.(idx);
        const spanTxt = btnSlot?.querySelector('.libreta-slot-texto');
        if (spanTxt && nuevaEntrada) {
          spanTxt.textContent = formatearEtiquetaEntrada(nuevaEntrada, idioma);
        }
        if (btnSlot) {
          btnSlot.dataset.ocupado = 'true';
          btnSlot.classList.remove('anim-borrador', 'anim-escribiendo');
          void btnSlot.offsetWidth;
          btnSlot.classList.add('anim-escribiendo');
          motorAudio?.reproducirClicUI?.(true);
        }
        setTimeout(() => {
          btnSlot?.classList.remove('anim-escribiendo');
          bloqueadoAnimLibreta = false;
        }, 580);
      };

      if (sobrescribir && btnSlot) {
        bloqueadoAnimLibreta = true;
        btnSlot.classList.remove('anim-escribiendo', 'anim-borrador');
        void btnSlot.offsetWidth;
        btnSlot.classList.add('anim-borrador');
        motorAudio?.reproducirHoverUI?.();
        setTimeout(ejecutarEscritura, 430);
      } else {
        bloqueadoAnimLibreta = true;
        ejecutarEscritura();
      }
    }

    function prepararModalLibreta(ranuras = [], idioma = 'es') {
      ranuraPendienteSobrescribir = null;
      bloqueadoAnimLibreta = false;
      libretaConfirmarEl?.classList.add('oculto');
      if (!libretaSlotsEl) return;
      libretaSlotsEl.innerHTML = '';

      for (let i = 0; i < 5; i++) {
        const entrada = ranuras[i] || null;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'libreta-slot';
        btn.dataset.slot = String(i);
        btn.dataset.ocupado = entrada ? 'true' : 'false';

        const spanNum = document.createElement('span');
        spanNum.className = 'libreta-slot-num';
        spanNum.textContent = `[${i + 1}]`;

        const spanTxt = document.createElement('span');
        spanTxt.className = 'libreta-slot-texto';
        spanTxt.textContent = formatearEtiquetaEntrada(entrada, idioma);

        btn.appendChild(spanNum);
        btn.appendChild(spanTxt);
        btn.addEventListener('mouseenter', () => motorAudio?.reproducirHoverUI());
        btn.addEventListener('click', () => {
          if (bloqueadoAnimLibreta) return;
          if (btn.dataset.ocupado === 'true') {
            ranuraPendienteSobrescribir = i;
            const msgEl = document.getElementById('libreta-confirmar-msg');
            if (msgEl) {
              msgEl.textContent = traducir(idioma, 'libreta_sobrescribir', { n: i + 1 });
            }
            libretaConfirmarEl?.classList.remove('oculto');
            motorAudio?.reproducirClicUI(false);
          } else {
            ranuraPendienteSobrescribir = null;
            libretaConfirmarEl?.classList.add('oculto');
            ejecutarGuardadoEnSlotConAnim(i, false);
          }
        });
        libretaSlotsEl.appendChild(btn);
      }
    }

    const arteJigsawCache = {};

    function obtenerIlustracionJigsaw(numeroPiso = 1) {
      const clave = numeroPiso === 2 ? 2 : 1;
      if (arteJigsawCache[clave]) return arteJigsawCache[clave];

      const cv = document.createElement('canvas');
      cv.width = 192;
      cv.height = 256;
      const c = cv.getContext('2d');
      c.imageSmoothingEnabled = false;

      // Grabado sombrío vertical 3x4 (64px por pieza -> 192x256)
      c.fillStyle = '#0e0e0e';
      c.fillRect(0, 0, 192, 256);

      c.strokeStyle = '#555555';
      c.lineWidth = 3;
      c.strokeRect(8, 8, 176, 240);

      if (clave === 1) {
        // Piso 1 vertical: puerta alta escolar, luna creciente arriba, ojo vigilando y peldaños en esquina 11
        c.fillStyle = '#1b1b1b';
        c.fillRect(14, 14, 164, 228);

        c.fillStyle = '#2b2b2b';
        c.beginPath();
        c.moveTo(14, 242);
        c.lineTo(56, 174);
        c.lineTo(136, 174);
        c.lineTo(178, 242);
        c.closePath();
        c.fill();

        // Marco alto de puerta central
        c.fillStyle = '#080808';
        c.fillRect(54, 48, 84, 134);
        c.strokeStyle = '#d4d4d4';
        c.lineWidth = 3;
        c.strokeRect(54, 48, 84, 134);

        // Ventanuco superior con ojo blanco vigilando
        c.fillStyle = '#d8d8d8';
        c.fillRect(72, 62, 48, 26);
        c.fillStyle = '#070707';
        c.beginPath();
        c.ellipse(96, 75, 18, 8, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#ffffff';
        c.fillRect(93, 72, 6, 6);

        // Manija y cerradura
        c.fillStyle = '#f0f0f0';
        c.fillRect(122, 118, 8, 8);

        // Luna creciente pálida arriba izquierda
        c.fillStyle = '#e8e8e8';
        c.beginPath();
        c.arc(38, 34, 15, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#1b1b1b';
        c.beginPath();
        c.arc(44, 30, 11, 0, Math.PI * 2);
        c.fill();

        // Silueta alta al pie del marco izquierdo
        c.fillStyle = '#050505';
        c.fillRect(26, 116, 18, 56);
        c.beginPath();
        c.ellipse(35, 104, 9, 12, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#ffffff';
        c.fillRect(31, 102, 2, 3);
        c.fillRect(37, 102, 2, 3);

        // Peldaños en la esquina inferior derecha (pieza faltante 11)
        c.strokeStyle = '#e2e2e2';
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(132, 198);
        c.lineTo(152, 198);
        c.lineTo(152, 214);
        c.lineTo(168, 214);
        c.lineTo(168, 232);
        c.lineTo(182, 232);
        c.stroke();
        c.fillStyle = '#ffffff';
        c.fillRect(148, 178, 12, 6);
        c.fillRect(160, 180, 16, 3);
      } else {
        // Piso 2 vertical: calderas, cartel EXIT superior, puerta encadenada y llave abajo derecha (pieza 11)
        c.fillStyle = '#181818';
        c.fillRect(14, 14, 164, 228);

        // Tuberías verticales laterales
        c.fillStyle = '#8b8b8b';
        c.fillRect(22, 14, 9, 228);
        c.fillRect(161, 14, 9, 228);
        c.fillStyle = '#cfcfcf';
        c.fillRect(14, 54, 164, 8);

        // Cartel EXIT arriba
        c.fillStyle = '#f2f2f2';
        c.fillRect(62, 24, 68, 22);
        c.fillStyle = '#090909';
        c.font = 'bold 15px monospace';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('EXIT', 96, 36);

        // Arco vertical de salida
        c.fillStyle = '#060606';
        c.fillRect(50, 76, 92, 152);
        c.strokeStyle = '#e4e4e4';
        c.lineWidth = 3;
        c.strokeRect(50, 76, 92, 152);

        // Rejas cruzadas + ojo/cerradura central
        c.strokeStyle = '#6f6f6f';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(74, 76);
        c.lineTo(74, 228);
        c.moveTo(118, 76);
        c.lineTo(118, 228);
        c.stroke();

        // Cadenas y llave en la esquina inferior derecha (pieza faltante 11)
        c.strokeStyle = '#d4d4d4';
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(64, 156);
        c.lineTo(176, 226);
        c.moveTo(176, 156);
        c.lineTo(128, 236);
        c.stroke();
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.arc(160, 224, 10, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#090909';
        c.fillRect(156, 220, 8, 8);
      }

      // Círculo guía sutil para orientar fácilmente rotaciones
      c.strokeStyle = 'rgba(255,255,255,0.22)';
      c.lineWidth = 1;
      c.beginPath();
      c.arc(96, 128, 56, 0, Math.PI * 2);
      c.stroke();

      arteJigsawCache[clave] = cv;
      return cv;
    }

    function dibujarFichaDeslizante(ctx, cx, cy, radio, animal, etiqueta, enfocado) {
      ctx.save();
      ctx.translate(cx, cy);

      // Hueco circular tallado en el tablero
      ctx.fillStyle = '#111111';
      ctx.beginPath();
      ctx.arc(0, 0, radio + 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = enfocado ? '#ffffff' : '#6c6c6c';
      ctx.lineWidth = enfocado ? 3 : 1.5;
      ctx.stroke();

      if (!animal) {
        ctx.strokeStyle = '#383838';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, radio - 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#565656';
        ctx.font = 'bold 18px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('·', 0, 0);
        ctx.restore();
        return;
      }

      // Disco de madera/piedra pálida con grabado animal en alto contraste B&N
      ctx.fillStyle = '#e6e2d8';
      ctx.beginPath();
      ctx.arc(0, 0, radio - 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1a1a1a';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#141414';
      ctx.strokeStyle = '#141414';
      if (animal === 'aguila') {
        // Alas extendidas y pico curvo hacia la izquierda
        ctx.beginPath();
        ctx.moveTo(-26, -6);
        ctx.lineTo(-9, -15);
        ctx.lineTo(0, -8);
        ctx.lineTo(9, -15);
        ctx.lineTo(26, -6);
        ctx.lineTo(14, 4);
        ctx.lineTo(4, -2);
        ctx.lineTo(7, 13);
        ctx.lineTo(-7, 13);
        ctx.lineTo(-4, -2);
        ctx.lineTo(-14, 4);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, -13, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(-7, -14, 4, 2);
      } else if (animal === 'tigre') {
        // Cabeza de tigre con orejas redondas y rayas frontales marcadas
        ctx.beginPath();
        ctx.arc(-13, -12, 5, 0, Math.PI * 2);
        ctx.arc(13, -12, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, -2, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e6e2d8';
        ctx.fillRect(-10, -11, 4, 2);
        ctx.fillRect(6, -11, 4, 2);
        ctx.fillRect(-1.5, -13, 3, 5);
        ctx.fillRect(-6, -5, 4, 3);
        ctx.fillRect(2, -5, 4, 3);
        ctx.fillRect(-5, 3, 10, 6);
        ctx.fillStyle = '#141414';
        ctx.fillRect(-2, 4, 4, 2);
      } else {
        // Gatito con orejas puntiagudas y bigotes finos
        ctx.beginPath();
        ctx.moveTo(-14, -4);
        ctx.lineTo(-12, -19);
        ctx.lineTo(-4, -11);
        ctx.lineTo(4, -11);
        ctx.lineTo(12, -19);
        ctx.lineTo(14, -4);
        ctx.arc(0, 0, 14, 0, Math.PI);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#e6e2d8';
        ctx.fillRect(-7, -5, 4, 4);
        ctx.fillRect(3, -5, 4, 4);
        ctx.fillRect(-1.5, 0, 3, 2);
        ctx.fillStyle = '#141414';
        ctx.fillRect(-6, -4, 2, 2);
        ctx.fillRect(4, -4, 2, 2);
        ctx.strokeStyle = '#e6e2d8';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-12, 1);
        ctx.lineTo(-4, 2);
        ctx.moveTo(12, 1);
        ctx.lineTo(4, 2);
        ctx.stroke();
      }

      if (etiqueta) {
        ctx.fillStyle = '#121212';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(etiqueta, 0, radio - 12);
      }
      ctx.restore();
    }

    function prepararModalPuzzle(
      puzzle,
      rotaciones = [],
      idioma = 'es',
      feedback = '',
      focoTile = 0,
      tienePiezaEnBolsa = false
    ) {
      if (!puzzle) return;
      if (puzzleTituloEl) {
        puzzleTituloEl.textContent = puzzle.titulo || traducir(idioma, 'puzzle_titulo');
      }
      if (puzzleSubtituloEl) {
        puzzleSubtituloEl.textContent =
          puzzle.subtitulo ||
          traducir(idioma, puzzle.tipo === 'deslizante_4' ? 'puzzle2_sub' : 'puzzle_sub_pieza1');
      }
      if (puzzlePistasEl) {
        puzzlePistasEl.innerHTML = '';
        for (const textoPista of puzzle.pistas || []) {
          const item = document.createElement('div');
          item.className = 'puzzle-pista-item';
          item.textContent = textoPista;
          puzzlePistasEl.appendChild(item);
        }
      }

      const esDeslizante = puzzle.tipo === 'deslizante_4';
      if (btnPuzzleInsertar) {
        btnPuzzleInsertar.classList.toggle('oculto', esDeslizante || Boolean(puzzle.piezaInsertada));
        btnPuzzleInsertar.textContent = traducir(idioma, 'puzzle_btn_insertar');
        btnPuzzleInsertar.classList.toggle('btn-feo-primario', Boolean(tienePiezaEnBolsa && !puzzle.piezaInsertada));
      }

      if (ctxPuzzleTablero && puzzleTableroCanvas) {
        if (esDeslizante) {
          puzzleTableroCanvas.width = 240;
          puzzleTableroCanvas.height = 240;
          puzzleTableroCanvas.dataset.tipo = 'deslizante_4';
          puzzleTableroCanvas.classList.add('deslizante-4');
          ctxPuzzleTablero.imageSmoothingEnabled = false;

          ctxPuzzleTablero.fillStyle = '#161616';
          ctxPuzzleTablero.fillRect(0, 0, 240, 240);
          ctxPuzzleTablero.strokeStyle = '#6c6c6c';
          ctxPuzzleTablero.lineWidth = 3;
          ctxPuzzleTablero.strokeRect(8, 8, 224, 224);

          // Guías circulares conectando las 4 ranuras (0=TL, 1=TR, 2=BR, 3=BL)
          const coords = [
            { x: 68, y: 68 },
            { x: 172, y: 68 },
            { x: 172, y: 172 },
            { x: 68, y: 172 },
          ];
          ctxPuzzleTablero.strokeStyle = '#484848';
          ctxPuzzleTablero.lineWidth = 10;
          ctxPuzzleTablero.strokeRect(68, 68, 104, 104);

          const etq = puzzle.etiquetasPiezas || {};
          for (let i = 0; i < 4; i++) {
            const animal = Array.isArray(rotaciones) ? rotaciones[i] : null;
            dibujarFichaDeslizante(
              ctxPuzzleTablero,
              coords[i].x,
              coords[i].y,
              40,
              animal,
              animal ? etq[animal] || '' : '',
              i === focoTile
            );
          }
        } else {
          puzzleTableroCanvas.width = 192;
          puzzleTableroCanvas.height = 256;
          puzzleTableroCanvas.dataset.tipo = 'jigsaw_3x4';
          puzzleTableroCanvas.classList.remove('deslizante-4');
          ctxPuzzleTablero.imageSmoothingEnabled = false;

          const arte = obtenerIlustracionJigsaw(puzzle.numeroPiso);
          const tam = 64;
          const faltante = puzzle.indiceFaltante ?? 11;
          ctxPuzzleTablero.fillStyle = '#060606';
          ctxPuzzleTablero.fillRect(0, 0, 192, 256);

          for (let i = 0; i < 12; i++) {
            const col = i % 3;
            const fila = Math.floor(i / 3);
            const dx = col * tam;
            const dy = fila * tam;

            if (i === faltante && !puzzle.piezaInsertada) {
              ctxPuzzleTablero.fillStyle = '#080808';
              ctxPuzzleTablero.fillRect(dx + 2, dy + 2, tam - 4, tam - 4);
              ctxPuzzleTablero.strokeStyle = '#6c6c6c';
              ctxPuzzleTablero.lineWidth = 2;
              ctxPuzzleTablero.strokeRect(dx + 5, dy + 5, tam - 10, tam - 10);
              ctxPuzzleTablero.fillStyle = '#9a9a9a';
              ctxPuzzleTablero.font = 'bold 24px monospace';
              ctxPuzzleTablero.textAlign = 'center';
              ctxPuzzleTablero.textBaseline = 'middle';
              ctxPuzzleTablero.fillText('?', dx + tam / 2, dy + tam / 2);
            } else {
              const rot = ((Number(rotaciones[i]) || 0) % 4 + 4) % 4;
              ctxPuzzleTablero.save();
              ctxPuzzleTablero.translate(dx + tam / 2, dy + tam / 2);
              ctxPuzzleTablero.rotate((rot * Math.PI) / 2);
              ctxPuzzleTablero.drawImage(
                arte,
                dx,
                dy,
                tam,
                tam,
                -tam / 2,
                -tam / 2,
                tam,
                tam
              );
              ctxPuzzleTablero.restore();
              ctxPuzzleTablero.strokeStyle = '#383838';
              ctxPuzzleTablero.lineWidth = 1;
              ctxPuzzleTablero.strokeRect(dx + 0.5, dy + 0.5, tam - 1, tam - 1);
            }

            if (i === focoTile) {
              ctxPuzzleTablero.strokeStyle = '#ffffff';
              ctxPuzzleTablero.lineWidth = 2.5;
              ctxPuzzleTablero.strokeRect(dx + 2, dy + 2, tam - 4, tam - 4);
            }
          }
        }
      }
      if (puzzleFeedbackEl) {
        if (feedback) {
          puzzleFeedbackEl.textContent = feedback;
          puzzleFeedbackEl.classList.remove('oculto');
        } else {
          puzzleFeedbackEl.classList.add('oculto');
        }
      }
    }

    function prepararModalInspeccion(escena = 'nota', texto = '', tieneMas = false) {
      if (inspeccionDialogoEl) {
        inspeccionDialogoEl.textContent = texto || '';
      }
      if (btnInspeccionSiguiente) {
        btnInspeccionSiguiente.textContent = tieneMas ? '▶' : '■';
      }
      if (!ctxInspeccion || !canvasInspeccion) return;
      const w = canvasInspeccion.width;
      const h = canvasInspeccion.height;
      const c = ctxInspeccion;

      // Fondo sombrío PS1 en primera persona
      c.fillStyle = '#070707';
      c.fillRect(0, 0, w, h);
      const grad = c.createRadialGradient(w / 2, h / 2 - 8, 18, w / 2, h / 2, 165);
      grad.addColorStop(0, '#242424');
      grad.addColorStop(1, '#040404');
      c.fillStyle = grad;
      c.fillRect(0, 0, w, h);

      if (escena === 'puerta_llave' || escena === 'puerta_sellada' || escena === 'puerta_abierta' || escena === 'salida') {
        // Marco de puerta en primer plano
        c.fillStyle = '#151515';
        c.fillRect(84, 12, 152, 148);
        c.strokeStyle = escena === 'salida' ? '#ffffff' : '#bcbcbc';
        c.lineWidth = 3;
        c.strokeRect(88, 16, 144, 142);
        c.fillStyle = '#0c0c0c';
        c.fillRect(102, 28, 116, 48);
        c.fillRect(102, 88, 116, 56);
        if (escena === 'salida') {
          c.fillStyle = '#efefef';
          c.fillRect(126, 20, 68, 14);
          c.fillStyle = '#0a0a0a';
          c.font = 'bold 10px monospace';
          c.textAlign = 'center';
          c.fillText('EXIT', 160, 30);
          c.fillStyle = 'rgba(255,255,255,0.28)';
          c.fillRect(88, 150, 144, 10);
        }
        // Pomo metálico y bocallave o tranca
        c.fillStyle = '#e6e6e6';
        c.beginPath();
        c.arc(204, 86, 8, 0, Math.PI * 2);
        c.fill();
        if (escena === 'puerta_llave') {
          c.fillStyle = '#111111';
          c.fillRect(202, 95, 4, 8);
          c.beginPath();
          c.arc(204, 94, 3, 0, Math.PI * 2);
          c.fill();
        } else if (escena === 'puerta_sellada') {
          c.fillStyle = '#5c5c5c';
          c.fillRect(72, 74, 176, 12);
          c.strokeStyle = '#d4d4d4';
          c.lineWidth = 1;
          c.strokeRect(72, 74, 176, 12);
        }
      } else if (escena === 'escaleras') {
        // Escalones descendiendo a lo oscuro
        for (let i = 0; i < 8; i++) {
          const inset = i * 11;
          const shade = Math.max(12, 95 - i * 11);
          c.fillStyle = `rgb(${shade},${shade},${shade})`;
          c.fillRect(62 + inset, 22 + i * 16, 196 - inset * 2, 12);
        }
        c.strokeStyle = '#d8d8d8';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(58, 22);
        c.lineTo(138, 150);
        c.moveTo(262, 22);
        c.lineTo(182, 150);
        c.stroke();
      } else if (escena === 'nota') {
        // Hoja arrugada con trazos ilegibles sobre madera
        c.fillStyle = '#201e1a';
        c.fillRect(0, 112, w, 48);
        c.fillStyle = '#d6ccb8';
        c.fillRect(98, 26, 124, 108);
        c.fillStyle = '#8b806e';
        c.fillRect(206, 26, 16, 16);
        c.fillStyle = '#22201d';
        for (let y = 44; y <= 116; y += 12) {
          c.fillRect(112, y, 86 - ((y * 7) % 28), 2);
        }
      } else if (escena === 'puzzle_2') {
        c.fillStyle = '#181818';
        c.fillRect(94, 16, 132, 128);
        c.strokeStyle = '#dadada';
        c.lineWidth = 2;
        c.strokeRect(94, 16, 132, 128);
        const pts = [[130, 52], [190, 52], [190, 108], [130, 108]];
        pts.forEach(([px, py], idx) => {
          c.fillStyle = idx === 2 ? '#0b0b0b' : '#dcd8ce';
          c.beginPath();
          c.arc(px, py, 20, 0, Math.PI * 2);
          c.fill();
          c.strokeStyle = '#5c5c5c';
          c.stroke();
        });
      } else if (escena === 'puzzle_1') {
        c.fillStyle = '#1b1b1b';
        c.fillRect(104, 18, 112, 124);
        c.strokeStyle = '#e0e0e0';
        c.lineWidth = 2;
        c.strokeRect(104, 18, 112, 124);
        c.fillStyle = '#555555';
        for (let fy = 0; fy < 4; fy++) {
          for (let fx = 0; fx < 3; fx++) {
            if (fy === 3 && fx === 2) continue;
            c.fillRect(112 + fx * 32, 26 + fy * 28, 28, 24);
          }
        }
      } else {
        // Superficie (lavabo/escritorio) con sprite ampliado centrado
        c.fillStyle = '#161616';
        c.fillRect(0, 106, w, 54);
        c.fillStyle = '#323232';
        c.fillRect(0, 106, w, 3);
        const spriteMap = {
          osito: 'osito',
          pildora: 'pildora',
          inhalador: 'inhalador',
          mapa: 'map_item',
          llave: 'key_item',
          pieza_llave: 'key_part',
          pieza_puzzle: 'puzzle_piece',
        };
        dibujarSpriteOPlaceholder?.(c, spriteMap[escena] || 'pildora', w / 2, 76, 62, { tiempo: 0 });
      }

      // Scanlines suaves sobre la escena
      c.fillStyle = 'rgba(0,0,0,0.22)';
      for (let y = 0; y < h; y += 3) {
        c.fillRect(0, y, w, 1);
      }
    }

    function actualizarBotonSteam(url = '', idioma = 'es') {
      if (!btnMenuSteam) return;
      const limpia = typeof url === 'string' ? url.trim() : '';
      const esValido = /^(https?:\/\/|steam:\/\/)/i.test(limpia);

      if (esValido) {
        btnMenuSteam.href = limpia;
        btnMenuSteam.dataset.steamReady = 'true';
        const txtAbrir = traducir(idioma, 'menu_steam_abrir');
        btnMenuSteam.title = txtAbrir;
        btnMenuSteam.setAttribute('aria-label', txtAbrir);
        if (steamBtnTexto) {
          steamBtnTexto.setAttribute('data-i18n', 'menu_steam_abrir');
          steamBtnTexto.textContent = txtAbrir;
        }
      } else {
        btnMenuSteam.href = '#';
        btnMenuSteam.dataset.steamReady = 'false';
        const txtPend = traducir(idioma, 'menu_steam_pendiente');
        btnMenuSteam.title = traducir(idioma, 'msg_steam_vacio');
        btnMenuSteam.setAttribute('aria-label', txtPend);
        if (steamBtnTexto) {
          steamBtnTexto.setAttribute('data-i18n', 'menu_steam_pendiente');
          steamBtnTexto.textContent = txtPend;
        }
      }
    }

    function aplicarCreatorConfig(cfg) {
      if (!cfg) return;
      if (creatorNameTexto && cfg.creatorName) {
        creatorNameTexto.textContent = cfg.creatorName;
      }
      if (creatorIconImg && cfg.creatorIcon) {
        creatorIconImg.onload = () => {
          creatorIconImg.classList.remove('oculto');
          creatorIconFallback?.classList.add('oculto');
        };
        creatorIconImg.onerror = () => {
          creatorIconImg.classList.add('oculto');
          creatorIconFallback?.classList.remove('oculto');
        };
        creatorIconImg.alt = cfg.creatorName || 'aln';
        creatorIconImg.src = cfg.creatorIcon;
      }
    }

    function aplicarIdiomaUI(idioma = 'es') {
      document.documentElement.lang = idioma;
      document.querySelectorAll('[data-i18n]').forEach((el) => {
        const clave = el.getAttribute('data-i18n');
        if (clave) {
          el.textContent = traducir(idioma, clave);
        }
      });
    }

    function aplicarPreferenciasBody(op = {}) {
      document.body.dataset.crt = op.lineasCRT === false ? 'off' : 'on';
      document.body.dataset.ayudasF = op.mostrarAyudasF === false ? 'off' : 'on';
      document.body.dataset.libretaRosa = op.colorLibretaRosa === false ? 'off' : 'on';
      document.body.dataset.fps = op.mostrarFPS ? 'on' : 'off';
    }

    function actualizarFPS(fps = 60, visible = false) {
      if (!hudFpsEl) return;
      document.body.dataset.fps = visible ? 'on' : 'off';
      if (!visible) return;
      hudFpsEl.textContent = `${Math.max(0, Math.round(fps))} FPS`;
    }

    function actualizarHudOsito(tieneOsito = false, restanteSeg = 0, idioma = 'es') {
      if (!hudOsitoEl) return;
      if (!tieneOsito) {
        hudOsitoEl.classList.add('oculto');
        return;
      }
      const seg = Math.max(0, Math.ceil(Number(restanteSeg) || 0));
      hudOsitoEl.classList.remove('oculto');
      hudOsitoEl.classList.toggle('listo', seg === 0);
      hudOsitoEl.textContent =
        seg > 0 ? traducir(idioma, 'hud_osito_recarga', { s: seg }) : traducir(idioma, 'hud_osito_listo');
    }

    /**
     * El fondo del menú se dibuja directamente en #juego-canvas (aula de noche en 1ª persona),
     * por lo que ocultamos cualquier capa superpuesta sobre el aula.
     */
    function actualizarSiluetaMenu() {
      canvasSilueta?.classList.add('oculto');
    }

    function mostrarBannerCheckpoint() {
      if (!checkpointBanner) return;
      if (ctxCheckpoint && checkpointCanvas) {
        ctxCheckpoint.fillStyle = '#070707';
        ctxCheckpoint.fillRect(0, 0, checkpointCanvas.width, checkpointCanvas.height);
        dibujarSpriteOPlaceholder?.(
          ctxCheckpoint,
          'checkpoint',
          checkpointCanvas.width / 2,
          checkpointCanvas.height / 2,
          30,
          { tiempo: 0 }
        );
      }
      checkpointBanner.classList.remove('oculto');
      if (checkpointTimerId) {
        clearTimeout(checkpointTimerId);
      }
      checkpointTimerId = setTimeout(() => {
        checkpointBanner.classList.add('oculto');
        checkpointTimerId = null;
      }, 3600);
    }

    function ocultarBannerCheckpoint() {
      if (checkpointTimerId) {
        clearTimeout(checkpointTimerId);
        checkpointTimerId = null;
      }
      checkpointBanner?.classList.add('oculto');
    }

    function actualizarPromptF(textoPrompt = '') {
      if (!hudPromptF) return;
      if (textoPrompt) {
        hudPromptF.textContent = textoPrompt;
        hudPromptF.classList.remove('oculto');
      } else {
        hudPromptF.classList.add('oculto');
      }
    }

    function actualizarPromptFlotante(textoPrompt = '', xNorm = 0.5, yNorm = 0.5, canvasRect = null) {
      if (!promptFlotanteEl) return;
      if (!textoPrompt || !canvasRect || canvasRect.width <= 0 || canvasRect.height <= 0) {
        promptFlotanteEl.classList.add('oculto');
        return;
      }
      const xRaw = canvasRect.left + xNorm * canvasRect.width;
      const yRaw = canvasRect.top + yNorm * canvasRect.height;
      const maxX = Math.max(44, (globalScope.innerWidth || 1280) - 44);
      const maxY = Math.max(54, (globalScope.innerHeight || 720) - 28);
      const px = Math.max(44, Math.min(maxX, xRaw));
      const py = Math.max(54, Math.min(maxY, yRaw));

      promptFlotanteEl.textContent = textoPrompt;
      promptFlotanteEl.style.left = `${px.toFixed(1)}px`;
      promptFlotanteEl.style.top = `${py.toFixed(1)}px`;
      promptFlotanteEl.classList.remove('oculto');
    }

    function prepararModalRecoger(pendiente, idioma = 'es') {
      if (!pendiente) return;
      const txt = obtenerTextosItem(pendiente, idioma);
      if (recogerNombreEl) recogerNombreEl.textContent = txt.nombre;
      if (recogerDescEl) {
        recogerDescEl.textContent =
          pendiente.bolsaLlena && pendiente.tipo !== 'map'
            ? `${txt.descripcion} — ${traducir(idioma, 'msg_bolsa_llena')}`
            : txt.descripcion;
      }
      if (ctxRecoger && canvasRecoger) {
        ctxRecoger.fillStyle = '#070707';
        ctxRecoger.fillRect(0, 0, canvasRecoger.width, canvasRecoger.height);
        dibujarSpriteOPlaceholder?.(
          ctxRecoger,
          pendiente.claveSprite,
          canvasRecoger.width / 2,
          canvasRecoger.height / 2,
          44,
          { tiempo: 0 }
        );
      }
    }

    function actualizarUIInventario(inventario, idioma = 'es', combinandoIndice = null) {
      if (!invSlotsEl || !inventario) return;
      invSlotsEl.innerHTML = '';

      if (invCapacidadEl) {
        invCapacidadEl.textContent = `${inventario.items.length}/${inventario.capacidad}`;
      }

      for (let i = 0; i < inventario.capacidad; i++) {
        const item = inventario.items[i] || null;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'inv-slot';
        if (i === inventario.seleccionado) btn.classList.add('inv-slot-activo');
        if (combinandoIndice !== null && i === combinandoIndice) btn.classList.add('inv-slot-combinar');
        if (!item) btn.classList.add('inv-slot-vacio');
        btn.dataset.slot = String(i);

        if (item) {
          const txt = obtenerTextosItem(item, idioma);
          btn.setAttribute('aria-label', `${txt.nombre} (${i + 1})`);
          const icono = document.createElement('canvas');
          icono.width = 28;
          icono.height = 28;
          icono.className = 'inv-slot-icono';
          const ictx = icono.getContext('2d');
          if (ictx) {
            ictx.imageSmoothingEnabled = false;
            const clave = obtenerClaveSpriteItem
              ? obtenerClaveSpriteItem(item)
              : item.categoria === 'llave'
              ? 'key_item'
              : item.categoria === 'inhalador'
              ? 'inhalador'
              : 'pildora';
            dibujarSpriteOPlaceholder?.(ictx, clave, 14, 14, 22, { tiempo: 0 });
          }
          const spanNombre = document.createElement('span');
          spanNombre.className = 'inv-slot-nombre';
          spanNombre.textContent = txt.nombre;
          btn.appendChild(icono);
          btn.appendChild(spanNombre);
        } else {
          btn.setAttribute('aria-label', `Slot ${i + 1}`);
          const vacio = document.createElement('span');
          vacio.className = 'inv-slot-vacio-marca';
          vacio.textContent = '·';
          btn.appendChild(vacio);
        }

        btn.addEventListener('mouseenter', () => motorAudio?.reproducirHoverUI());
        btn.addEventListener('click', () => {
          if (combinandoIndice !== null) {
            alCombinarSlot?.(i);
            return;
          }
          motorAudio?.reproducirHoverUI?.();
          inventario.seleccionado = i;
          actualizarUIInventario(inventario, idioma, null);
        });

        invSlotsEl.appendChild(btn);
      }

      const sel = inventario.items[inventario.seleccionado] || null;
      const selTxt = sel ? obtenerTextosItem(sel, idioma) : null;
      const origenComb =
        combinandoIndice !== null && inventario.items[combinandoIndice]
          ? obtenerTextosItem(inventario.items[combinandoIndice], idioma)
          : null;

      if (invDetalleNombreEl) {
        invDetalleNombreEl.textContent = selTxt
          ? `[${selTxt.etiqueta}] ${selTxt.nombre}`
          : traducir(idioma, 'inv_sin_sel');
      }
      if (invDetalleDescEl) {
        if (origenComb) {
          invDetalleDescEl.textContent = traducir(idioma, 'inv_combinar_sel', {
            nombre: origenComb.nombre,
          });
        } else {
          invDetalleDescEl.textContent = selTxt
            ? selTxt.descripcion
            : traducir(idioma, 'inv_sin_sel_desc');
        }
      }
      if (invOsitoRecargaEl) {
        const tieneOsito = inventario.items.some((it) => it && it.categoria === 'osito');
        invOsitoRecargaEl.classList.toggle('oculto', !tieneOsito);
        if (tieneOsito) {
          const restante = Math.max(0, Number(inventario.ositoRecargaRestante) || 0);
          const max = Math.max(1, Number(inventario.ositoRecargaMax) || 80);
          const pct = restante <= 0 ? 100 : Math.max(0, Math.min(100, ((max - restante) / max) * 100));
          if (invOsitoBarraEl) {
            invOsitoBarraEl.style.width = `${pct.toFixed(1)}%`;
          }
          if (invOsitoEstadoEl) {
            invOsitoEstadoEl.textContent =
              restante <= 0
                ? traducir(idioma, 'inv_osito_estado_listo')
                : traducir(idioma, 'inv_osito_estado_recarga', { s: Math.ceil(restante) });
          }
        }
      }
      if (btnInvUsar) {
        const usable = Boolean(
          sel &&
            sel.categoria !== 'llave' &&
            sel.categoria !== 'pieza_llave' &&
            sel.categoria !== 'pieza_puzzle'
        );
        btnInvUsar.disabled = !usable || combinandoIndice !== null;
        btnInvUsar.textContent = traducir(idioma, 'inv_usar');
      }
      if (btnInvCombinar) {
        const esCombinable = SS.esCombinableItem ? SS.esCombinableItem(sel) : Boolean(sel && sel.categoria === 'pieza_llave');
        const puedeIniciarComb = Boolean(esCombinable && inventario.items.length >= 2);
        btnInvCombinar.disabled = combinandoIndice === null ? !puedeIniciarComb : false;
        btnInvCombinar.textContent = traducir(
          idioma,
          combinandoIndice !== null ? 'inv_combinar_cancelar' : 'inv_combinar'
        );
      }
      if (btnInvBotar) {
        btnInvBotar.disabled = !sel || combinandoIndice !== null;
        btnInvBotar.textContent = traducir(idioma, 'inv_botar');
      }
    }

    function mostrarEstado(estado, datosExtra = null) {
      const idioma = obtenerIdioma ? obtenerIdioma() : 'es';
      document.body.dataset.state = estado;

      pantallaAdvertencia?.classList.toggle('oculto', estado !== 'warning');
      pantallaIntroAln?.classList.toggle('oculto', estado !== 'creator_intro');
      pantallaMenu?.classList.toggle('oculto', estado !== 'title');
      pantallaDificultad?.classList.toggle('oculto', estado !== 'difficulty');
      modalContinuar?.classList.toggle('oculto', estado !== 'continue_modal');
      pantallaOpciones?.classList.toggle('oculto', estado !== 'options');
      pantallaSalir?.classList.toggle('oculto', estado !== 'exit_screen');
      pantallaPausa?.classList.toggle('oculto', estado !== 'paused');
      pantallaMuerteNegro?.classList.toggle('oculto', estado !== 'muerte_negro');
      pantallaDerrota?.classList.toggle('oculto', estado !== 'gameover');
      modalMapa?.classList.toggle('oculto', estado !== 'map');
      modalInventario?.classList.toggle('oculto', estado !== 'inventory');
      modalTutorial?.classList.toggle('oculto', estado !== 'tutorial');
      modalLibreta?.classList.toggle('oculto', estado !== 'save_notebook');
      modalRecoger?.classList.toggle('oculto', estado !== 'pickup');
      modalNota?.classList.toggle('oculto', estado !== 'note');
      modalPuzzle?.classList.toggle('oculto', estado !== 'puzzle');
      modalInspeccion?.classList.toggle('oculto', estado !== 'inspect');

      if (pantallaProximamente) {
        if (estado === 'coming_soon') {
          pantallaProximamente.classList.remove('oculto', 'activo');
          void pantallaProximamente.offsetWidth;
          pantallaProximamente.classList.add('activo');
          if (proximamenteFechaEl) {
            proximamenteFechaEl.textContent = datosExtra?.fechaLanzamiento || '2027';
          }
        } else {
          pantallaProximamente.classList.add('oculto');
          pantallaProximamente.classList.remove('activo');
        }
      }

      canvasSilueta?.classList.add('oculto');
      if (estado !== 'playing') {
        actualizarPromptF('');
        actualizarPromptFlotante('');
        if (
          [
            'warning',
            'creator_intro',
            'title',
            'gameover',
            'exit_screen',
            'loading',
            'cutscene',
            'coming_soon',
          ].includes(estado)
        ) {
          ocultarBannerCheckpoint();
        }
      }

      const asignarStart = (el, activo) => {
        if (!el) return;
        if (activo) el.setAttribute('data-start', 'true');
        else el.removeAttribute('data-start');
      };
      asignarStart(btnJugar, estado === 'title');
      asignarStart(btnDerrotaReintentar, estado === 'gameover');

      if (estado === 'inspect' && datosExtra) {
        prepararModalInspeccion(
          datosExtra.escena || 'nota',
          datosExtra.texto || '',
          Boolean(datosExtra.tieneMas)
        );
      }

      if (estado === 'note' && notaModalTextoEl) {
        notaModalTextoEl.textContent = datosExtra?.texto || '';
      }

      if (estado === 'puzzle' && datosExtra?.puzzle) {
        prepararModalPuzzle(
          datosExtra.puzzle,
          datosExtra.rotaciones || [],
          idioma,
          datosExtra.feedback || '',
          datosExtra.focoTile || 0,
          Boolean(datosExtra.tienePiezaEnBolsa)
        );
      }

      if (estado === 'pickup' && datosExtra) {
        prepararModalRecoger(datosExtra, idioma);
      }

      if (estado === 'gameover') {
        if (btnDerrotaReintentar) {
          const claveReintentar =
            datosExtra?.respawnTipo === 'libreta'
              ? 'derrota_reintentar_libreta'
              : datosExtra?.tieneCheckpoint
              ? 'derrota_reintentar_cp'
              : 'derrota_reintentar';
          btnDerrotaReintentar.textContent = traducir(idioma, claveReintentar);
        }
        if (datosExtra) {
          const elTiempo = document.getElementById('derrota-tiempo');
          const elObjetos = document.getElementById('derrota-objetos');
          const elPiso = document.getElementById('derrota-piso');
          if (elTiempo) elTiempo.textContent = `${datosExtra.tiempoSeg.toFixed(1)}s`;
          if (elObjetos) elObjetos.textContent = `${datosExtra.objetos}/${datosExtra.totalObjetos}`;
          if (elPiso) elPiso.textContent = datosExtra.pisoNombre;
        }
      }

      if (estado === 'continue_modal' && datosExtra) {
        prepararModalContinuar(datosExtra.ranuras || [], datosExtra.autogenerado || null, idioma);
      }

      if (estado === 'save_notebook' && datosExtra) {
        prepararModalLibreta(datosExtra.ranuras || [], idioma);
      }
    }

    return {
      mostrarEstado,
      aplicarIdiomaUI,
      aplicarPreferenciasBody,
      aplicarCreatorConfig,
      actualizarFPS,
      actualizarHudOsito,
      actualizarIconoSilencio,
      actualizarBotonAdvertencia,
      actualizarBotonContinuar,
      actualizarBotonesResume: actualizarBotonContinuar,
      prepararModalContinuar,
      prepararModalLibreta,
      prepararModalInspeccion,
      actualizarZoomMapaLabel,
      prepararModalPuzzle,
      actualizarSiluetaMenu,
      actualizarAulaMenu: actualizarSiluetaMenu,
      actualizarBotonSteam,
      actualizarUIInventario,
      mostrarBannerCheckpoint,
      ocultarBannerCheckpoint,
      actualizarPromptF,
      actualizarPromptFlotante,
    };
  }

  Object.assign(SS, { crearControladorMenu });
})(typeof globalThis !== 'undefined' ? globalThis : window);
