/**
 * ============================================================================
 * PUNTO DE ENTRADA Y MÁQUINA DE ESTADOS DE "NO EXIT"
 * ============================================================================
 * - Funciona directo desde file:// sin módulos ES ni bloqueo CORS.
 * - Menú principal: aula nocturna en 1ª persona con 3 botones + icono Steam.
 * - Puertas cerradas/selladas sólidas + anti re-entrada rápida por cooldown.
 * - Flujo de un solo sentido: Puerta K -> Carga larga -> Escaleras -> Subsuelo
 *   (Capítulo II) con Checkpoint automático y botón REINTENTAR (CHECKPOINT).
 * - Prompt [F] nítido sobre la niña, pasos de zapatitos y audio por dificultad.
 */

(function (globalScope) {
  const SS = (globalScope.SinSalida = globalScope.SinSalida || {});
  const {
    CONFIG_BASE,
    DIFICULTADES,
    traducir,
    cargarOpciones,
    inicializarUIOpciones,
    motorAudio,
    ControladorCarga,
    ControladorCinematica,
    leerFechaLanzamiento,
    leerSteamLink,
    leerCreatorConfig,
    dibujarMapaSilentHill,
    crearControladorMenu,
    cargarSprites,
    crearNivel,
    crearJugador,
    prepararEnemigos,
    actualizarProgresionEnemigos,
    actualizarJugador,
    actualizarEnemigos,
    evaluarEstadoPanico,
    aplicarCambioPanico,
    obtenerZonaEn,
    detectarPuertaCercana,
    detectarNotaCercana,
    detectarPuzzleCercano,
    detectarLibretaCercana,
    hayLineaDeVision,
    calcularFactorCalmaLibreta,
    obtenerTextoAcertijoEscalera,
    moverPiezaPuzzleDeslizante,
    generarPuzzleLogico,
    validarRespuestaPuzzle,
    detectarCasilleroCercano,
    estaOcultoEnCasillero,
    iniciarEntrarCasillero,
    iniciarSalirCasillero,
    calcularDestinoPuerta,
    encontrarSpawnSeguro,
    detectarEscaleras,
    alcanzoSalida,
    crearEstadoInventario,
    actualizarTemporizadoresLoot,
    detectarRecogibleCercano,
    confirmarRecogerObjeto,
    rechazarRecogerObjeto,
    usarItemInventario,
    botarItemInventario,
    combinarItemsInventario,
    esCombinableItem,
    obtenerTextosItem,
    intentarAbrirPuertaConLlave,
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
  } = SS;

  const canvasJuego = document.getElementById('juego-canvas');
  const canvasMapa = document.getElementById('mapa-canvas');

  const hudPiso = document.getElementById('hud-piso');
  const hudEstadoPanico = document.getElementById('hud-estado-panico');
  const hudLoot = document.getElementById('hud-loot');
  const hudMensajeLoot = document.getElementById('hud-mensaje-loot');

  const renderizador = new SS.RenderizadorJuego(canvasJuego);
  const controladorCarga = new ControladorCarga();
  const teclas = new Set();

  const opciones = cargarOpciones();

  const estado = {
    modo: 'creator_intro',
    dificultad: 'normal',
    tiempoTotal: 0,
    tiempoRun: 0,
    introTimer: 3.4,
    advBloqueoTimer: 4.5,
    advAutoTimer: 22.0,
    panico: 0,
    panicoPico: 0,
    calmaInmuneTimer: 0,
    combinandoIndice: null,
    vistaMapa: { zoom: 1, panX: 0, panY: 0 },
    puzzleActivo: null,
    puzzleObjNivel: null,
    puzzleRotaciones: [],
    puzzleTablero: [],
    puzzleFocoTile: 0,
    puzzleFeedback: '',
    inspeccionEscena: 'nota',
    inspeccionCola: [],
    inspeccionIndice: 0,
    inspeccionAccionPendiente: null,
    enSafezone: false,
    salaOscura: false,
    mirandoS3: false,
    cercaS4: false,
    cercaS5: 0,
    enemigoCercanoTipo: 0,
    enemigosEnZona: 0,
    enemigoMoviendose: false,
    proximidadMax: 0,
    puertaCooldown: 0,
    puertaAvisoCooldown: 0,
    muerteNegroTimer: 0,
    proximamenteTimer: 0,
    resumenDerrotaPendiente: null,
    recogiblePendiente: null,
    checkpointAlcanzado: false,
    checkpointSnapshot: null,
    ultimoRespawnTipo: 'ninguno',
    ultimoGuardadoLibreta: null,
    zonasVisitadas: new Set(),
    nivel: null,
    jugador: null,
    enemigos: [],
    inventario: null,
    fechaLanzamiento: '2027',
    steamLink: '',
  };

  function refrescarFechaLanzamiento() {
    leerFechaLanzamiento(opciones.idioma).then((fecha) => {
      estado.fechaLanzamiento = fecha;
    });
  }
  refrescarFechaLanzamiento();

  function refrescarSteamLink() {
    if (typeof leerSteamLink !== 'function') return;
    leerSteamLink().then((url) => {
      estado.steamLink = url || '';
      menu.actualizarBotonSteam(estado.steamLink, opciones.idioma);
    });
  }

  function refrescarCreatorConfig() {
    if (typeof leerCreatorConfig !== 'function') return;
    leerCreatorConfig().then((cfg) => {
      menu.aplicarCreatorConfig?.(cfg);
    });
  }

  const controladorCinematica = new ControladorCinematica(() => {
    motorAudio.silencioAbsoluto(true);
    estado.proximamenteTimer = 4.6;
    cambiarModo('coming_soon', { fechaLanzamiento: estado.fechaLanzamiento || '2027' });
  });

  const menu = crearControladorMenu({
    alAbrirDificultad: () => cambiarModo('difficulty'),
    alElegirDificultad: (difId) => iniciarConGolpeResidentEvil(difId),
    alContinuarReciente: () => {
      const ultimo = obtenerUltimoGuardado?.();
      if (ultimo) {
        cargarPartidaGuardada(ultimo);
      } else {
        cambiarModo('continue_modal', {
          ranuras: listarRanurasGuardado(),
          autogenerado: obtenerAutoguardado(),
        });
      }
    },
    alAbrirContinuar: () =>
      cambiarModo('continue_modal', {
        ranuras: listarRanurasGuardado(),
        autogenerado: obtenerAutoguardado(),
      }),
    alCargarRanura: (idx) => {
      const ent = cargarRanura(idx);
      if (ent) cargarPartidaGuardada(ent);
    },
    alCargarAuto: () => {
      const ent = cargarAutoguardado();
      if (ent) cargarPartidaGuardada(ent);
    },
    alCerrarContinuar: () => cambiarModo('title'),
    alGuardarEnRanura: (idx) => {
      estado.ultimoRespawnTipo = 'libreta';
      const payload = serializarEstadoPartida(estado, opciones.idioma);
      const guardada = guardarEnRanura(idx, payload);
      if (guardada?.snapshot) {
        estado.ultimoGuardadoLibreta = { ...guardada.snapshot, ultimoGuardadoLibreta: null };
      }
      menu.actualizarBotonContinuar?.(hayPartidasGuardadas?.());
      return guardada;
    },
    alCerrarLibreta: () => {
      if (estado.modo === 'save_notebook') {
        motorAudio.reproducirClicUI(false);
        cambiarModo('playing');
      }
    },
    alAbrirOpciones: () => cambiarModo('options'),
    alSalir: () => {
      teclas.clear();
      cambiarModo('exit_screen');
    },
    alReanudar: (alternar) => {
      if (alternar && estado.modo === 'playing') cambiarModo('paused');
      else if (estado.modo === 'paused') cambiarModo('playing');
    },
    alReiniciar: () => iniciarNuevaPartida(estado.dificultad),
    alReintentarDerrota: () => reintentarDesdeCheckpointONuevo(),
    alVolverMenu: () => {
      controladorCarga.cancelar();
      controladorCinematica.cancelar();
      teclas.clear();
      estado.recogiblePendiente = null;
      estado.combinandoIndice = null;
      estado.calmaInmuneTimer = 0;
      cambiarModo('title');
    },
    alAlternarSilencio: () => motorAudio.alternarSilencio(),
    alAlternarMapa: () => alternarMapa(),
    alAlternarInventario: () => alternarInventario(),
    alCerrarTutorial: () => {
      if (estado.modo === 'tutorial') {
        cambiarModo('playing');
        controladorCarga.dispararFadeInRapido();
      }
    },
    alCerrarNota: () => {
      if (estado.modo === 'note') {
        motorAudio.reproducirNotaPapel?.(false);
        cambiarModo('playing');
      }
    },
    alResponderRecoger: (acepta) => responderRecogerObjeto(acepta),
    alAvanzarInspeccion: () => avanzarInspeccion(),
    alUsarItem: () => usarSeleccionadoInventario(),
    alBotarItem: () => botarSeleccionadoInventario(),
    alAlternarCombinar: () => alternarModoCombinar(),
    alCombinarSlot: (idx) => confirmarCombinarConSlot(idx),
    alAvanzarAdvertencia: () => avanzarDesdeAdvertencia(),
    alZoomMapa: (delta) => ajustarZoomMapa(delta),
    alPanMapa: (dx, dy) => moverPanMapa(dx, dy),
    alRotarTilePuzzle: (idx) => rotarTilePuzzle(idx),
    alInsertarPiezaPuzzle: () => insertarPiezaPuzzle(),
    alConfirmarPuzzle: () => confirmarPuzzleActivo(),
    alCerrarPuzzle: () => cerrarPuzzleActivo(),
    obtenerIdioma: () => opciones.idioma,
  });

  const uiOpciones = inicializarUIOpciones(
    opciones,
    (opActualizadas) => {
      menu.aplicarIdiomaUI(opActualizadas.idioma);
      menu.aplicarPreferenciasBody?.(opActualizadas);
      renderizador.aplicarOpcionesGraficas?.(opActualizadas);
      menu.actualizarBotonSteam(estado.steamLink, opActualizadas.idioma);
      refrescarFechaLanzamiento();
      if (estado.nivel) {
        estado.nivel.nombre = traducir(
          opActualizadas.idioma,
          estado.nivel.numero === 1 ? 'piso1_nombre' : 'piso2_nombre'
        );
      }
      actualizarHud();
    },
    () => cambiarModo('title'),
    {
      onHover: () => motorAudio.reproducirHoverUI(),
      onClick: (fuerte) => motorAudio.reproducirClicUI(fuerte),
    }
  );

  menu.aplicarIdiomaUI(opciones.idioma);
  menu.aplicarPreferenciasBody?.(opciones);
  renderizador.aplicarOpcionesGraficas?.(opciones);
  menu.actualizarBotonSteam(estado.steamLink, opciones.idioma);
  menu.actualizarBotonContinuar?.(hayPartidasGuardadas?.());
  refrescarSteamLink();
  refrescarCreatorConfig();

  function obtenerDificultadActiva() {
    return DIFICULTADES[estado.dificultad] || DIFICULTADES.normal;
  }

  function cambiarModo(nuevoModo, resumen = null) {
    estado.modo = nuevoModo;
    menu.mostrarEstado(nuevoModo, resumen);
    if (nuevoModo === 'playing') {
      teclas.clear();
    } else if (nuevoModo === 'options') {
      uiOpciones.reiniciarFoco();
    } else if (nuevoModo === 'title') {
      menu.actualizarBotonContinuar?.(hayPartidasGuardadas?.());
      motorAudio.resetearMusicaMenu?.();
    } else if (nuevoModo === 'coming_soon') {
      motorAudio.silencioAbsoluto(true);
    }
  }

  function volverAlMenuDesdeProximamente() {
    teclas.clear();
    motorAudio.silencioAbsoluto(true);
    cambiarModo('title');
    controladorCarga.dispararFadeInRapido();
  }

  function avanzarDesdeAdvertencia() {
    if (estado.modo !== 'warning' || estado.advBloqueoTimer > 0) return;
    cambiarModo('title');
    controladorCarga.dispararFadeInRapido();
  }

  function redibujarMapaModal() {
    if (!canvasMapa || !estado.nivel || !estado.inventario) return;
    const zoom = Math.max(1, Math.min(3.2, Number(estado.vistaMapa.zoom) || 1));
    const viewW = canvasMapa.width - 48;
    const viewH = canvasMapa.height - 58;
    const celda = Math.min(viewW / estado.nivel.columnas, viewH / estado.nivel.filas) * zoom;
    const maxPanX = Math.max(0, (estado.nivel.columnas * celda - viewW) / 2);
    const maxPanY = Math.max(0, (estado.nivel.filas * celda - viewH) / 2);
    estado.vistaMapa.zoom = zoom;
    estado.vistaMapa.panX = Math.max(-maxPanX, Math.min(maxPanX, estado.vistaMapa.panX));
    estado.vistaMapa.panY = Math.max(-maxPanY, Math.min(maxPanY, estado.vistaMapa.panY));
    dibujarMapaSilentHill(canvasMapa, estado.nivel, estado.inventario, opciones.idioma, estado.vistaMapa);
    menu.actualizarZoomMapaLabel?.(estado.vistaMapa.zoom);
  }

  function ajustarZoomMapa(deltaOrReset) {
    if (estado.modo !== 'map') return;
    if (deltaOrReset === 0) {
      estado.vistaMapa = { zoom: 1, panX: 0, panY: 0 };
    } else {
      const siguiente = Math.max(1, Math.min(3.2, Number((estado.vistaMapa.zoom + deltaOrReset).toFixed(2))));
      estado.vistaMapa.zoom = siguiente;
    }
    redibujarMapaModal();
  }

  function moverPanMapa(dx, dy) {
    if (estado.modo !== 'map') return;
    estado.vistaMapa.panX += dx;
    estado.vistaMapa.panY += dy;
    redibujarMapaModal();
  }

  function alternarMapa() {
    if (estado.modo === 'playing' && !estado.jugador?.colapsando) {
      estado.vistaMapa = { zoom: 1, panX: 0, panY: 0 };
      redibujarMapaModal();
      cambiarModo('map');
    } else if (estado.modo === 'map') {
      cambiarModo('playing');
    }
  }

  function alternarInventario() {
    if (estado.modo === 'playing' && !estado.jugador?.colapsando) {
      estado.combinandoIndice = null;
      menu.actualizarUIInventario(estado.inventario, opciones.idioma, null);
      cambiarModo('inventory');
    } else if (estado.modo === 'inventory') {
      estado.combinandoIndice = null;
      cambiarModo('playing');
    }
  }

  function alternarModoCombinar() {
    if (estado.modo !== 'inventory' || !estado.inventario) return;
    if (estado.combinandoIndice !== null) {
      estado.combinandoIndice = null;
      motorAudio.reproducirClicUI(false);
    } else {
      const idx = estado.inventario.seleccionado;
      const item = estado.inventario.items[idx];
      const combinable = esCombinableItem ? esCombinableItem(item) : item?.categoria === 'pieza_llave';
      if (!item || !combinable || estado.inventario.items.length < 2) {
        motorAudio.reproducirDenegado();
        return;
      }
      estado.combinandoIndice = idx;
      motorAudio.reproducirClicUI(true);
    }
    menu.actualizarUIInventario(estado.inventario, opciones.idioma, estado.combinandoIndice);
  }

  function confirmarCombinarConSlot(slotDestino) {
    if (estado.modo !== 'inventory' || !estado.inventario || estado.combinandoIndice === null) return;
    if (slotDestino === estado.combinandoIndice) {
      estado.combinandoIndice = null;
      motorAudio.reproducirClicUI(false);
      menu.actualizarUIInventario(estado.inventario, opciones.idioma, null);
      return;
    }

    const res = combinarItemsInventario(
      estado.combinandoIndice,
      slotDestino,
      estado.inventario,
      opciones.idioma
    );
    estado.combinandoIndice = null;

    if (res.combinado) {
      motorAudio.reproducirClicUI(true);
    } else {
      motorAudio.reproducirDenegado();
    }

    menu.actualizarUIInventario(estado.inventario, opciones.idioma, null);
    actualizarHud();
  }

  function responderRecogerObjeto(acepta) {
    if (estado.modo !== 'pickup' || !estado.recogiblePendiente) return;
    const pendiente = estado.recogiblePendiente;
    estado.recogiblePendiente = null;

    if (acepta) {
      const res = confirmarRecogerObjeto(pendiente, estado.nivel, estado.inventario, opciones.idioma);
      if (res?.lleno) {
        motorAudio.reproducirDenegado();
      } else {
        motorAudio.reproducirClicUI(true);
        if (res?.recogido && res.alivioPanico) {
          estado.panico = Math.max(0, estado.panico - res.alivioPanico);
        }
      }
    } else {
      motorAudio.reproducirClicUI(false);
      rechazarRecogerObjeto(pendiente);
    }

    actualizarHud();
    cambiarModo('playing');
  }

  function usarSeleccionadoInventario() {
    if (!estado.inventario || !estado.jugador || !estado.nivel) return;
    if (estado.combinandoIndice !== null) {
      estado.combinandoIndice = null;
    }
    const res = usarItemInventario(
      estado.inventario.seleccionado,
      { inventario: estado.inventario, panico: estado.panico, dificultad: estado.dificultad },
      opciones.idioma
    );

    if (res.usado) {
      estado.panico = res.panico;
      if (res.calmaSeg > 0) {
        estado.calmaInmuneTimer = Math.max(estado.calmaInmuneTimer, res.calmaSeg);
      }
      motorAudio.reproducirUsoItem?.(res.tipo);
    } else {
      motorAudio.reproducirDenegado();
    }

    menu.actualizarUIInventario(estado.inventario, opciones.idioma, null);
    actualizarHud();

    if (res.usado) {
      cambiarModo('playing');
    }
  }

  function botarSeleccionadoInventario() {
    if (!estado.inventario || !estado.jugador || !estado.nivel) return;
    estado.combinandoIndice = null;
    const soltado = botarItemInventario(
      estado.inventario.seleccionado,
      estado.nivel,
      estado.jugador,
      estado.inventario,
      opciones.idioma
    );
    if (soltado) {
      motorAudio.reproducirBotarItem?.(soltado.categoria === 'llave');
    }
    menu.actualizarUIInventario(estado.inventario, opciones.idioma, null);
    actualizarHud();
  }

  /**
   * Al pulsar dificultad: para la música del menú, suena un golpe metálico fuerte
   * con eco tipo Resident Evil clásico y hace fade-out gradual antes de empezar.
   */
  function iniciarConGolpeResidentEvil(difId = 'normal') {
    estado.dificultad = DIFICULTADES[difId] ? difId : 'normal';
    teclas.clear();
    controladorCarga.cancelar();
    controladorCinematica.cancelar();

    motorAudio.reproducirGolpeMetalicoInicio();
    cambiarModo('starting_fade');

    controladorCarga.dispararFadeOutInicio(1650, () => {
      iniciarNuevaPartida(estado.dificultad);
    });
  }

  function prepararEstadoPartida(difId = 'normal') {
    const idioma = opciones.idioma;
    estado.dificultad = DIFICULTADES[difId] ? difId : 'normal';

    const nivel1 = crearNivel(1, estado.dificultad, idioma);
    const nivel2 = crearNivel(2, estado.dificultad, idioma);
    const totalLoot =
      nivel1.lootItems.filter((i) => !['llave', 'pieza_llave', 'pieza_puzzle'].includes(i.categoria)).length +
      nivel2.lootItems.filter((i) => !['llave', 'pieza_llave', 'pieza_puzzle'].includes(i.categoria)).length;

    const spawnSeguro = encontrarSpawnSeguro(
      nivel1,
      nivel1.spawnJugador.x,
      nivel1.spawnJugador.y,
      CONFIG_BASE.JUGADOR_RADIO,
      true
    );

    estado.nivel = nivel1;
    estado.jugador = crearJugador(spawnSeguro);
    estado.enemigos = nivel1.enemigos;
    prepararEnemigos(estado.enemigos, nivel1);

    estado.zonasVisitadas = new Set();
    actualizarProgresionEnemigos(
      estado.nivel,
      estado.enemigos,
      estado.jugador,
      estado.zonasVisitadas,
      false,
      estado.dificultad
    );

    estado.inventario = crearEstadoInventario(totalLoot);
    estado.panico = 0;
    estado.panicoPico = 0;
    estado.calmaInmuneTimer = 0;
    estado.combinandoIndice = null;
    estado.tiempoRun = 0;
    estado.salaOscura = false;
    estado.enemigoMoviendose = false;
    estado.puertaCooldown = 0.8;
    estado.puertaAvisoCooldown = 0;
    estado.resumenDerrotaPendiente = null;
    estado.recogiblePendiente = null;
    estado.inspeccionCola = [];
    estado.inspeccionIndice = 0;
    estado.inspeccionAccionPendiente = null;
    estado.checkpointAlcanzado = false;
    estado.checkpointSnapshot = null;
    estado.ultimoRespawnTipo = 'ninguno';
    estado.ultimoGuardadoLibreta = null;

    renderizador.centrarInmediato(estado.jugador, estado.nivel);
    actualizarHud();
  }

  function iniciarNuevaPartida(difId = estado.dificultad) {
    controladorCarga.cancelar();
    controladorCinematica.cancelar();
    menu.ocultarBannerCheckpoint();
    prepararEstadoPartida(difId);

    const idioma = opciones.idioma;
    cambiarModo('loading');
    controladorCarga.iniciar(
      traducir(idioma, 'carga_inicio_t'),
      traducir(idioma, 'carga_inicio_s'),
      3.4,
      () => {
        const verificado = encontrarSpawnSeguro(
          estado.nivel,
          estado.jugador.x,
          estado.jugador.y,
          estado.jugador.radio,
          true
        );
        estado.jugador.x = verificado.x;
        estado.jugador.y = verificado.y;
        renderizador.centrarInmediato(estado.jugador, estado.nivel);
        cambiarModo('playing');
        controladorCarga.dispararFadeInRapido();
      }
    );
  }

  function cargarPartidaGuardada(entrada) {
    const restaurado = restaurarEstadoDesdeSnapshot?.(entrada, opciones.idioma);
    if (!restaurado) return;

    teclas.clear();
    controladorCarga.cancelar();
    controladorCinematica.cancelar();
    menu.ocultarBannerCheckpoint();

    estado.dificultad = restaurado.dificultad;
    estado.nivel = restaurado.nivel;
    estado.jugador = restaurado.jugador;
    estado.enemigos = restaurado.enemigos;
    estado.inventario = restaurado.inventario;
    estado.panico = restaurado.panico;
    estado.panicoPico = restaurado.panicoPico;
    estado.tiempoRun = restaurado.tiempoRun;
    estado.calmaInmuneTimer = restaurado.calmaInmuneTimer;
    estado.zonasVisitadas = restaurado.zonasVisitadas;
    estado.checkpointAlcanzado = restaurado.checkpointAlcanzado;
    estado.checkpointSnapshot = restaurado.checkpointSnapshot;
    estado.ultimoRespawnTipo =
      restaurado.ultimoRespawnTipo || (restaurado.checkpointAlcanzado ? 'checkpoint' : 'ninguno');
    estado.ultimoGuardadoLibreta =
      restaurado.ultimoGuardadoLibreta ||
      (!entrada?.esAutoguardado && entrada?.snapshot ? { ...entrada.snapshot, ultimoGuardadoLibreta: null } : null);
    estado.combinandoIndice = null;
    estado.salaOscura = false;
    estado.enemigoMoviendose = false;
    estado.puertaCooldown = 0.85;
    estado.puertaAvisoCooldown = 0;
    estado.resumenDerrotaPendiente = null;
    estado.recogiblePendiente = null;
    estado.inspeccionCola = [];
    estado.inspeccionIndice = 0;
    estado.inspeccionAccionPendiente = null;

    motorAudio.silencioMusicaMenuInmediato?.();
    motorAudio.reproducirClicUI(true);
    const idioma = opciones.idioma;
    renderizador.centrarInmediato(estado.jugador, estado.nivel);
    actualizarHud();
    cambiarModo('loading');
    controladorCarga.iniciar(
      traducir(idioma, 'carga_inicio_t'),
      traducir(idioma, 'carga_inicio_s'),
      2.0,
      () => {
        renderizador.centrarInmediato(estado.jugador, estado.nivel);
        cambiarModo('playing');
        controladorCarga.dispararFadeInRapido();
        if (entrada?.esAutoguardado) {
          menu.mostrarBannerCheckpoint?.();
        }
      }
    );
  }

  function guardarSnapshotCheckpoint() {
    if (!estado.inventario) return;
    estado.checkpointAlcanzado = true;
    estado.ultimoRespawnTipo = 'checkpoint';
    estado.checkpointSnapshot = {
      dificultad: estado.dificultad,
      items: estado.inventario.items.map((it) => ({ ...it })),
      mapasObtenidos: { ...estado.inventario.mapasObtenidos },
      llavesUsadas: [...(estado.inventario.llavesUsadas || [])],
      objetosRecogidos: estado.inventario.objetosRecogidos,
      totalObjetos: estado.inventario.totalObjetos,
      panicoPico: estado.panicoPico,
    };
  }

  function reintentarDesdeCheckpointONuevo() {
    if (estado.ultimoRespawnTipo === 'libreta' && estado.ultimoGuardadoLibreta) {
      const restaurado = restaurarEstadoDesdeSnapshot?.({ snapshot: estado.ultimoGuardadoLibreta }, opciones.idioma);
      if (restaurado) {
        controladorCarga.cancelar();
        controladorCinematica.cancelar();
        menu.ocultarBannerCheckpoint();
        const idioma = opciones.idioma;

        estado.dificultad = restaurado.dificultad;
        estado.nivel = restaurado.nivel;
        estado.jugador = restaurado.jugador;
        estado.enemigos = restaurado.enemigos;
        estado.inventario = restaurado.inventario;
        estado.panico = restaurado.panico;
        estado.panicoPico = restaurado.panicoPico;
        estado.tiempoRun = restaurado.tiempoRun;
        estado.calmaInmuneTimer = restaurado.calmaInmuneTimer;
        estado.zonasVisitadas = restaurado.zonasVisitadas;
        estado.checkpointAlcanzado = restaurado.checkpointAlcanzado;
        estado.checkpointSnapshot = restaurado.checkpointSnapshot;
        estado.ultimoRespawnTipo = 'libreta';
        estado.combinandoIndice = null;
        estado.salaOscura = false;
        estado.enemigoMoviendose = false;
        estado.puertaCooldown = 0.95;
        estado.puertaAvisoCooldown = 0;
        estado.resumenDerrotaPendiente = null;
        estado.recogiblePendiente = null;
        estado.inspeccionCola = [];
        estado.inspeccionIndice = 0;
        estado.inspeccionAccionPendiente = null;

        renderizador.centrarInmediato(estado.jugador, estado.nivel);
        actualizarHud();
        cambiarModo('loading');
        controladorCarga.iniciar(
          traducir(idioma, 'carga_inicio_t'),
          traducir(idioma, 'libreta_titulo'),
          2.6,
          () => {
            renderizador.centrarInmediato(estado.jugador, estado.nivel);
            cambiarModo('playing');
            controladorCarga.dispararFadeInRapido();
          }
        );
        return;
      }
    }

    if (!estado.checkpointAlcanzado || !estado.checkpointSnapshot) {
      iniciarNuevaPartida(estado.dificultad);
      return;
    }

    controladorCarga.cancelar();
    controladorCinematica.cancelar();
    const idioma = opciones.idioma;
    const snap = estado.checkpointSnapshot;
    estado.dificultad = snap.dificultad || estado.dificultad;

    const nivel2 = crearNivel(2, estado.dificultad, idioma);
    const spawnSeguro = encontrarSpawnSeguro(
      nivel2,
      nivel2.spawnJugador.x,
      nivel2.spawnJugador.y,
      CONFIG_BASE.JUGADOR_RADIO,
      true
    );

    estado.nivel = nivel2;
    estado.jugador = crearJugador(spawnSeguro);
    estado.enemigos = nivel2.enemigos;
    prepararEnemigos(estado.enemigos, nivel2);

    estado.zonasVisitadas = new Set();
    actualizarProgresionEnemigos(
      estado.nivel,
      estado.enemigos,
      estado.jugador,
      estado.zonasVisitadas,
      false,
      estado.dificultad
    );

    estado.inventario = crearEstadoInventario(snap.totalObjetos);
    estado.inventario.items = snap.items.map((it) => ({ ...it }));
    estado.inventario.mapasObtenidos = { ...snap.mapasObtenidos };
    estado.inventario.llavesUsadas = [...snap.llavesUsadas];
    estado.inventario.objetosRecogidos = snap.objetosRecogidos;
    estado.panico = 0;
    estado.panicoPico = snap.panicoPico || 0;
    estado.calmaInmuneTimer = 0;
    estado.combinandoIndice = null;
    estado.salaOscura = false;
    estado.enemigoMoviendose = false;
    estado.puertaCooldown = 0.95;
    estado.puertaAvisoCooldown = 0;
    estado.resumenDerrotaPendiente = null;
    estado.recogiblePendiente = null;
    estado.ultimoRespawnTipo = 'checkpoint';

    renderizador.centrarInmediato(estado.jugador, estado.nivel);
    actualizarHud();

    cambiarModo('loading');
    controladorCarga.iniciar(
      traducir(idioma, 'carga_bajar_t'),
      traducir(idioma, 'checkpoint_guardado'),
      3.2,
      () => {
        const verificado = encontrarSpawnSeguro(
          estado.nivel,
          estado.jugador.x,
          estado.jugador.y,
          estado.jugador.radio,
          true
        );
        estado.jugador.x = verificado.x;
        estado.jugador.y = verificado.y;
        renderizador.centrarInmediato(estado.jugador, estado.nivel);
        cambiarModo('playing');
        controladorCarga.dispararFadeInRapido();
        menu.mostrarBannerCheckpoint();
        motorAudio.reproducirCheckpoint();
      }
    );
  }

  function cruzarPuerta(puerta) {
    const idioma = opciones.idioma;

    if (puerta.sellada) {
      if (estado.puertaAvisoCooldown <= 0) {
        motorAudio.reproducirPuertaCerrada();
        estado.inventario.ultimoMensaje = traducir(idioma, 'msg_puerta_sellada');
        estado.inventario.tiempoMensaje = 3.0;
        estado.puertaAvisoCooldown = 1.05;
        actualizarHud();
      }
      return;
    }

    if (puerta.requiereLlave) {
      const apertura = intentarAbrirPuertaConLlave(estado.inventario, puerta, idioma);
      if (!apertura.abierta) {
        if (estado.puertaAvisoCooldown <= 0) {
          motorAudio.reproducirPuertaCerrada();
          const llaveNombre =
            puerta.requiereLlave === 'llave_salida'
              ? traducir(idioma, 'item_llave2_nom')
              : traducir(idioma, 'item_llave1_nom');
          estado.inventario.ultimoMensaje = traducir(idioma, 'msg_puerta_cerrada', { nombre: llaveNombre });
          estado.inventario.tiempoMensaje = 3.2;
          estado.puertaAvisoCooldown = 1.05;
          actualizarHud();
        }
        return;
      }
      actualizarHud();
    }

    teclas.clear();
    const esAlaEscaleras = Boolean(puerta.esEntradaEscaleras);
    if (puerta.sellaAlCruzar || esAlaEscaleras) {
      // Avance de un solo sentido hacia la zona de escaleras
      puerta.sellada = true;
    }

    estado.puertaCooldown = esAlaEscaleras ? 4.55 : 3.35;
    motorAudio.reproducirPuerta();

    const destino = calcularDestinoPuerta(estado.nivel, puerta, estado.jugador);
    estado.jugador.x = destino.x;
    estado.jugador.y = destino.y;
    renderizador.centrarInmediato(estado.jugador, estado.nivel);

    cambiarModo('loading');
    controladorCarga.iniciar(
      traducir(idioma, esAlaEscaleras ? 'carga_escaleras_ala_t' : 'carga_puerta_t'),
      traducir(idioma, esAlaEscaleras ? 'carga_escaleras_ala_s' : 'carga_puerta_s'),
      esAlaEscaleras ? 4.4 : 3.2,
      () => {
        const verificado = encontrarSpawnSeguro(
          estado.nivel,
          estado.jugador.x,
          estado.jugador.y,
          estado.jugador.radio,
          true
        );
        estado.jugador.x = verificado.x;
        estado.jugador.y = verificado.y;
        renderizador.centrarInmediato(estado.jugador, estado.nivel);
        cambiarModo('playing');
        controladorCarga.dispararFadeInRapido();
      }
    );
  }

  function bajarAlSubsuelo() {
    teclas.clear();
    if (typeof motorAudio.reproducirDescensoEscaleras === 'function') {
      motorAudio.reproducirDescensoEscaleras();
    }
    const idioma = opciones.idioma;

    const nivel2 = crearNivel(2, estado.dificultad, idioma);
    const spawnSeguro = encontrarSpawnSeguro(
      nivel2,
      nivel2.spawnJugador.x,
      nivel2.spawnJugador.y,
      CONFIG_BASE.JUGADOR_RADIO,
      true
    );

    estado.nivel = nivel2;
    estado.jugador = crearJugador(spawnSeguro);
    estado.jugador.calmaInmuneTimer = estado.calmaInmuneTimer;
    estado.enemigos = nivel2.enemigos;
    prepararEnemigos(estado.enemigos, nivel2);
    estado.zonasVisitadas = new Set();
    actualizarProgresionEnemigos(
      estado.nivel,
      estado.enemigos,
      estado.jugador,
      estado.zonasVisitadas,
      false,
      estado.dificultad
    );
    estado.puertaCooldown = 4.95;
    estado.puertaAvisoCooldown = 0;
    estado.salaOscura = false;

    guardarSnapshotCheckpoint();
    guardarAutoguardado?.(serializarEstadoPartida?.(estado, idioma));
    menu.actualizarBotonContinuar?.(hayPartidasGuardadas?.());

    renderizador.centrarInmediato(estado.jugador, estado.nivel);
    actualizarHud();

    cambiarModo('loading');
    controladorCarga.iniciar(
      traducir(idioma, 'carga_bajar_t'),
      traducir(idioma, 'carga_bajar_s'),
      4.8,
      () => {
        const verificado = encontrarSpawnSeguro(
          estado.nivel,
          estado.jugador.x,
          estado.jugador.y,
          estado.jugador.radio,
          true
        );
        estado.jugador.x = verificado.x;
        estado.jugador.y = verificado.y;
        renderizador.centrarInmediato(estado.jugador, estado.nivel);
        cambiarModo('playing');
        controladorCarga.dispararFadeInRapido();
        menu.mostrarBannerCheckpoint();
        motorAudio.reproducirCheckpoint();
      }
    );
  }

  function actualizarHud() {
    const idioma = opciones.idioma;
    document.body.dataset.panico = String(Math.round(estado.panico));
    document.body.dataset.safezone = String(estado.enSafezone);
    document.body.dataset.piso = String(estado.nivel?.numero || 1);

    if (hudPiso && estado.nivel) {
      hudPiso.textContent = traducir(idioma, estado.nivel.numero === 1 ? 'piso1_nombre' : 'piso2_nombre');
    }
    if (hudLoot && estado.inventario) {
      hudLoot.textContent = traducir(idioma, 'hud_bolsa', {
        n: estado.inventario.items.length,
        cap: estado.inventario.capacidad,
        obj: estado.inventario.objetosRecogidos,
        tot: estado.inventario.totalObjetos,
      });
    }
    if (hudEstadoPanico) {
      if (estado.jugador?.colapsando) hudEstadoPanico.textContent = traducir(idioma, 'hud_estado_colapso');
      else if (estado.calmaInmuneTimer > 0) hudEstadoPanico.textContent = traducir(idioma, 'hud_estado_calma');
      else if (estaOcultoEnCasillero(estado.jugador)) hudEstadoPanico.textContent = traducir(idioma, 'hud_estado_oculto');
      else if (estado.enSafezone) hudEstadoPanico.textContent = traducir(idioma, 'hud_estado_respiro');
      else if (estado.panico >= 75) hudEstadoPanico.textContent = traducir(idioma, 'hud_estado_panico');
      else if (estado.panico >= 35) hudEstadoPanico.textContent = traducir(idioma, 'hud_estado_tension');
      else hudEstadoPanico.textContent = traducir(idioma, 'hud_estado_pasillo');
    }
    if (hudMensajeLoot && estado.inventario) {
      if (estado.inventario.tiempoMensaje > 0 && estado.inventario.ultimoMensaje) {
        hudMensajeLoot.textContent = estado.inventario.ultimoMensaje;
        hudMensajeLoot.classList.remove('oculto');
      } else {
        hudMensajeLoot.classList.add('oculto');
      }
    }
    const tieneOsito = Boolean(estado.inventario?.items?.some((it) => it && it.categoria === 'osito'));
    menu.actualizarHudOsito?.(tieneOsito, estado.inventario?.ositoRecargaRestante || 0, idioma);
  }

  function obtenerInteraccionCercanaF() {
    if (estado.modo !== 'playing' || !estado.jugador || !estado.nivel || estado.jugador.colapsando) {
      return null;
    }
    const j = estado.jugador;
    const nivel = estado.nivel;
    const idioma = opciones.idioma;

    if (j.casilleroFase === 'entrando' || j.casilleroFase === 'saliendo') {
      return null;
    }

    if (j.casilleroFase === 'dentro') {
      return {
        tipo: 'salir_casillero',
        obj: j.enCasillero,
        prompt: traducir(idioma, 'prompt_casillero_salir_corta'),
      };
    }

    const recogible = detectarRecogibleCercano(nivel, j, 28);
    if (recogible) {
      return {
        tipo: 'recogible',
        obj: recogible,
        prompt: traducir(idioma, 'prompt_recoger_corta'),
      };
    }

    const libreta = detectarLibretaCercana?.(nivel, j.x, j.y, 28);
    if (libreta) {
      return {
        tipo: 'libreta',
        obj: libreta,
        prompt: traducir(idioma, 'prompt_libreta_corta'),
      };
    }

    const puzzle = detectarPuzzleCercano(nivel, j.x, j.y, 28);
    if (puzzle) {
      return {
        tipo: 'puzzle',
        obj: puzzle,
        prompt: traducir(idioma, 'prompt_puzzle_corta'),
      };
    }

    const nota = detectarNotaCercana(nivel, j.x, j.y, 28);
    if (nota) {
      return {
        tipo: 'nota',
        obj: nota,
        prompt: traducir(idioma, 'prompt_nota_corta'),
      };
    }

    const casillero = detectarCasilleroCercano(nivel, j.x, j.y, 28);
    if (casillero) {
      return {
        tipo: 'casillero',
        obj: casillero,
        prompt: traducir(idioma, 'prompt_casillero_entrar_corta'),
      };
    }

    if (nivel.numero === 1 && detectarEscaleras(nivel, j.x, j.y)) {
      return {
        tipo: 'escaleras',
        obj: nivel.escaleras,
        prompt: traducir(idioma, 'prompt_escaleras_corta'),
      };
    }

    if (nivel.numero === 2 && alcanzoSalida(nivel, j.x, j.y, j.radio)) {
      return {
        tipo: 'salida',
        obj: nivel.salida,
        prompt: traducir(idioma, 'prompt_salida_corta'),
      };
    }

    const puerta = detectarPuertaCercana(nivel, j.x, j.y);
    if (puerta) {
      return {
        tipo: 'puerta',
        obj: puerta,
        prompt: traducir(idioma, 'prompt_puerta_corta'),
      };
    }

    return null;
  }

  function tieneOsitoEnBolsa() {
    return Boolean(estado.inventario?.items?.some((it) => it && it.categoria === 'osito'));
  }

  function iniciarInspeccion(escena, claves, alCompletar = null) {
    const idioma = opciones.idioma;
    const lineas = (Array.isArray(claves) ? claves : [claves])
      .map((c) => traducir(idioma, c))
      .filter((t) => Boolean(t));
    if (lineas.length === 0) {
      if (typeof alCompletar === 'function') alCompletar();
      return;
    }
    teclas.clear();
    estado.inspeccionEscena = escena || 'nota';
    estado.inspeccionCola = lineas;
    estado.inspeccionIndice = 0;
    estado.inspeccionAccionPendiente = typeof alCompletar === 'function' ? alCompletar : null;
    motorAudio.reproducirHoverUI?.();
    cambiarModo('inspect', {
      escena: estado.inspeccionEscena,
      texto: lineas[0],
      tieneMas: lineas.length > 1,
    });
  }

  function avanzarInspeccion() {
    if (estado.modo !== 'inspect') return;
    motorAudio.reproducirClicUI(false);
    if (estado.inspeccionIndice + 1 < estado.inspeccionCola.length) {
      estado.inspeccionIndice += 1;
      cambiarModo('inspect', {
        escena: estado.inspeccionEscena,
        texto: estado.inspeccionCola[estado.inspeccionIndice],
        tieneMas: estado.inspeccionIndice + 1 < estado.inspeccionCola.length,
      });
      return;
    }
    const cb = estado.inspeccionAccionPendiente;
    estado.inspeccionCola = [];
    estado.inspeccionIndice = 0;
    estado.inspeccionAccionPendiente = null;
    if (typeof cb === 'function') cb();
    else cambiarModo('playing');
  }

  function cerrarInspeccionSinAccion() {
    if (estado.modo !== 'inspect') return;
    estado.inspeccionCola = [];
    estado.inspeccionIndice = 0;
    estado.inspeccionAccionPendiente = null;
    cambiarModo('playing');
  }

  function tienePiezaPuzzleActiva() {
    if (!estado.puzzleActivo || !estado.inventario) return false;
    const req = estado.puzzleActivo.piezaRequeridaId;
    if (!req) return false;
    return estado.inventario.items.some((it) => it.categoria === 'pieza_puzzle' && it.piezaId === req);
  }

  function refrescarModalPuzzle() {
    if (!estado.puzzleActivo) return;
    const esDeslizante = estado.puzzleActivo.tipo === 'deslizante_4';
    menu.prepararModalPuzzle?.(
      estado.puzzleActivo,
      esDeslizante ? estado.puzzleTablero : estado.puzzleRotaciones,
      opciones.idioma,
      estado.puzzleFeedback,
      estado.puzzleFocoTile,
      tienePiezaPuzzleActiva()
    );
  }

  function abrirModalPuzzle(puzzleObj) {
    if (!puzzleObj || !estado.nivel) return;
    const idioma = opciones.idioma;
    const yaInsertada = Boolean(puzzleObj.piezaInsertada);
    const puzzle = generarPuzzleLogico(estado.dificultad, estado.nivel.numero, idioma, yaInsertada);
    estado.puzzleActivo = puzzle;
    estado.puzzleObjNivel = puzzleObj;
    if (puzzle.tipo === 'deslizante_4') {
      if (!Array.isArray(puzzleObj.tablero) || puzzleObj.tablero.length !== 4) {
        puzzleObj.tablero = [...puzzle.tableroInicial];
      }
      estado.puzzleTablero = [...puzzleObj.tablero];
      estado.puzzleRotaciones = [];
    } else {
      estado.puzzleRotaciones = [...puzzle.rotacionesIniciales];
      estado.puzzleTablero = [];
    }
    estado.puzzleFocoTile = 0;
    estado.puzzleFeedback = '';
    motorAudio.reproducirClicUI(true);
    cambiarModo('puzzle', {
      puzzle,
      rotaciones: puzzle.tipo === 'deslizante_4' ? estado.puzzleTablero : estado.puzzleRotaciones,
      feedback: '',
      focoTile: 0,
      tienePiezaEnBolsa: tienePiezaPuzzleActiva(),
    });
  }

  function rotarTilePuzzle(idx) {
    if (estado.modo !== 'puzzle' || !estado.puzzleActivo) return;
    if (estado.puzzleActivo.tipo === 'deslizante_4') {
      if (idx < 0 || idx >= 4) return;
      estado.puzzleFocoTile = idx;
      const mov = moverPiezaPuzzleDeslizante(estado.puzzleTablero, idx);
      if (!mov.movido) {
        motorAudio.reproducirDenegado?.();
        refrescarModalPuzzle();
        return;
      }
      estado.puzzleTablero = mov.tablero;
      if (estado.puzzleObjNivel) {
        estado.puzzleObjNivel.tablero = [...mov.tablero];
      }
      estado.puzzleFeedback = '';
      motorAudio.reproducirHoverUI?.();
      refrescarModalPuzzle();
      return;
    }

    const total = estado.puzzleActivo.totalPiezas || 12;
    if (idx < 0 || idx >= total) return;
    estado.puzzleFocoTile = idx;
    if (idx === estado.puzzleActivo.indiceFaltante && !estado.puzzleObjNivel?.piezaInsertada) {
      estado.puzzleFeedback = traducir(opciones.idioma, 'puzzle_falta_pieza');
      motorAudio.reproducirDenegado?.();
      refrescarModalPuzzle();
      return;
    }
    estado.puzzleRotaciones[idx] = ((Number(estado.puzzleRotaciones[idx]) || 0) + 1) % 4;
    estado.puzzleFeedback = '';
    motorAudio.reproducirHoverUI?.();
    refrescarModalPuzzle();
  }

  function insertarPiezaPuzzle() {
    if (estado.modo !== 'puzzle' || !estado.puzzleActivo || !estado.puzzleObjNivel) return;
    if (estado.puzzleActivo.tipo === 'deslizante_4' || estado.puzzleObjNivel.piezaInsertada) return;
    const idioma = opciones.idioma;
    const req = estado.puzzleActivo.piezaRequeridaId;
    const idxItem = estado.inventario?.items?.findIndex(
      (it) => it.categoria === 'pieza_puzzle' && it.piezaId === req
    );
    if (idxItem === undefined || idxItem < 0) {
      estado.puzzleFeedback = traducir(idioma, 'puzzle_falta_pieza');
      motorAudio.reproducirDenegado?.();
      refrescarModalPuzzle();
      return;
    }
    estado.inventario.items.splice(idxItem, 1);
    if (estado.inventario.seleccionado >= estado.inventario.items.length) {
      estado.inventario.seleccionado = Math.max(0, estado.inventario.items.length - 1);
    }
    estado.puzzleObjNivel.piezaInsertada = true;
    estado.puzzleActivo.piezaInsertada = true;
    estado.puzzleFocoTile = estado.puzzleActivo.indiceFaltante ?? 11;
    estado.puzzleFeedback = traducir(idioma, 'puzzle_pieza_colocada');
    motorAudio.reproducirClicUI(true);
    actualizarHud();
    refrescarModalPuzzle();
  }

  function cerrarPuzzleActivo() {
    if (estado.modo !== 'puzzle') return;
    estado.puzzleActivo = null;
    estado.puzzleObjNivel = null;
    estado.puzzleFeedback = '';
    cambiarModo('playing');
  }

  function confirmarPuzzleActivo() {
    if (estado.modo !== 'puzzle' || !estado.puzzleActivo) return;
    const idioma = opciones.idioma;
    const esDeslizante = estado.puzzleActivo.tipo === 'deslizante_4';
    const insertada = esDeslizante ? true : Boolean(estado.puzzleObjNivel?.piezaInsertada);
    const datosValidar = esDeslizante ? estado.puzzleTablero : estado.puzzleRotaciones;
    const correcto = validarRespuestaPuzzle(estado.puzzleActivo, datosValidar, insertada);
    if (!correcto) {
      estado.puzzleFeedback = traducir(
        idioma,
        insertada ? 'puzzle_error_panico' : 'puzzle_error_incompleto'
      );
      motorAudio.reproducirDenegado?.();
      if (estado.dificultad === 'pesadilla' && insertada) {
        estado.panico = aplicarCambioPanico(estado.panico, 10, 1);
        if (estado.panico > estado.panicoPico) estado.panicoPico = estado.panico;
        actualizarHud();
      }
      refrescarModalPuzzle();
      return;
    }

    if (estado.puzzleObjNivel) {
      estado.puzzleObjNivel.resuelto = true;
    }
    const piso = estado.nivel?.numero || 1;
    const itemBase =
      piso === 1
        ? {
            id: `key_escaleras_${Date.now()}`,
            categoria: 'llave',
            llaveId: 'llave_escaleras',
            piezaId: '',
            pisoOrigen: 1,
          }
        : {
            id: `keypart_b_${piso}_${Date.now()}`,
            categoria: 'pieza_llave',
            llaveId: '',
            piezaId: 'pieza_salida_b',
            pisoOrigen: 2,
          };
    const txt = obtenerTextosItem(itemBase, idioma);
    const premio = {
      ...itemBase,
      etiqueta: txt.etiqueta,
      nombre: txt.nombre,
      descripcion: txt.descripcion,
    };

    if (estado.inventario && estado.inventario.items.length < estado.inventario.capacidad) {
      estado.inventario.items.push(premio);
      estado.inventario.seleccionado = estado.inventario.items.length - 1;
    } else if (estado.nivel?.lootItems && estado.jugador) {
      estado.nivel.lootItems.push({
        ...premio,
        x: estado.jugador.x,
        y: estado.jugador.y,
        col: Math.floor(estado.jugador.x / estado.nivel.tile),
        fila: Math.floor(estado.jugador.y / estado.nivel.tile),
        recogido: false,
        yaContado: true,
        cooldownRecoger: 1.5,
        ignorarHastaAlejar: true,
        soporte: '',
        soltadoPorJugador: true,
      });
    }

    if (estado.inventario) {
      estado.inventario.ultimoMensaje = traducir(idioma, 'puzzle_ok_msg', { nombre: txt.nombre });
      estado.inventario.tiempoMensaje = 3.6;
    }
    motorAudio.reproducirPuzzleOk?.();
    estado.puzzleActivo = null;
    estado.puzzleObjNivel = null;
    estado.puzzleFeedback = '';
    actualizarHud();
    cambiarModo('playing');
  }

  function ejecutarInteraccionF() {
    const accion = obtenerInteraccionCercanaF();
    if (!accion) return;

    const j = estado.jugador;
    const nivel = estado.nivel;
    const idioma = opciones.idioma;

    if (accion.tipo === 'salir_casillero') {
      iniciarSalirCasillero(j);
      motorAudio.reproducirCasillero?.(false);
      teclas.clear();
      return;
    }

    if (accion.tipo === 'recogible') {
      const rec = accion.obj;
      let escena = 'pildora';
      let claves = ['insp_pildora_1'];
      if (rec.tipo === 'map') {
        escena = 'mapa';
        claves = ['insp_mapa_1'];
      } else if (rec.categoria === 'osito') {
        escena = 'osito';
        claves = ['insp_osito_1', 'insp_osito_2'];
      } else if (rec.categoria === 'inhalador') {
        escena = 'inhalador';
        claves = ['insp_inhalador_1'];
      } else if (rec.categoria === 'llave') {
        escena = 'llave';
        claves = ['insp_llave_1'];
      } else if (rec.categoria === 'pieza_llave') {
        escena = 'pieza_llave';
        claves = ['insp_pieza_llave_1'];
      } else if (rec.categoria === 'pieza_puzzle') {
        escena = 'pieza_puzzle';
        claves = ['insp_pieza_puzzle_1'];
      }
      iniciarInspeccion(escena, claves, () => {
        rec.bolsaLlena =
          rec.tipo !== 'map' && estado.inventario.items.length >= estado.inventario.capacidad;
        estado.recogiblePendiente = rec;
        teclas.clear();
        motorAudio.reproducirClicUI(true);
        cambiarModo('pickup', rec);
      });
      return;
    }

    if (accion.tipo === 'libreta') {
      teclas.clear();
      motorAudio.reproducirHoverUI();
      cambiarModo('save_notebook', { ranuras: listarRanurasGuardado() });
      return;
    }

    if (accion.tipo === 'puzzle') {
      teclas.clear();
      if (accion.obj.resuelto) {
        if (estado.inventario) {
          estado.inventario.ultimoMensaje = traducir(idioma, 'puzzle_resuelto_ya');
          estado.inventario.tiempoMensaje = 2.6;
        }
        motorAudio.reproducirClicUI(false);
        actualizarHud();
        return;
      }
      if (nivel.numero === 2) {
        const claves = tieneOsitoEnBolsa() ? ['insp_puzzle_2', 'insp_puzzle_2_osito'] : ['insp_puzzle_2'];
        iniciarInspeccion('puzzle_2', claves, () => abrirModalPuzzle(accion.obj));
      } else {
        iniciarInspeccion('puzzle_1', ['insp_puzzle_1'], () => abrirModalPuzzle(accion.obj));
      }
      return;
    }

    if (accion.tipo === 'nota') {
      teclas.clear();
      iniciarInspeccion('nota', ['insp_nota_1'], () => {
        const textoNota =
          accion.obj.esAcertijoEscalera && typeof obtenerTextoAcertijoEscalera === 'function'
            ? obtenerTextoAcertijoEscalera(estado.dificultad, idioma)
            : traducir(idioma, accion.obj.claveTexto);
        motorAudio.reproducirNotaPapel?.(true);
        cambiarModo('note', { texto: textoNota });
      });
      return;
    }

    if (accion.tipo === 'casillero') {
      teclas.clear();
      const res = iniciarEntrarCasillero(j, accion.obj, nivel, estado.enemigos, estado.dificultad);
      motorAudio.reproducirCasillero?.(true);
      if (estado.inventario) {
        estado.inventario.ultimoMensaje = traducir(
          idioma,
          res.visto ? 'msg_casillero_descubierto' : 'msg_casillero_oculto'
        );
        estado.inventario.tiempoMensaje = 3.0;
      }
      actualizarHud();
      return;
    }

    if (accion.tipo === 'escaleras') {
      iniciarInspeccion('escaleras', ['insp_escaleras_1'], () => bajarAlSubsuelo());
      return;
    }

    if (accion.tipo === 'salida') {
      const conOsito = tieneOsitoEnBolsa();
      const claves = conOsito ? ['insp_salida_1', 'insp_salida_osito'] : ['insp_salida_1'];
      iniciarInspeccion('salida', claves, () => {
        motorAudio.silencioAbsoluto(true);
        cambiarModo('cutscene');
        controladorCinematica.iniciar(idioma, conOsito);
      });
      return;
    }

    if (accion.tipo === 'puerta') {
      const puerta = accion.obj;
      if (estado.puertaCooldown > 0 && !puerta.sellada && !puerta.requiereLlave) {
        return;
      }
      if (puerta.sellada) {
        iniciarInspeccion('puerta_sellada', ['insp_puerta_sellada_1'], () => cruzarPuerta(puerta));
      } else if (puerta.requiereLlave) {
        const tieneLlave = estado.inventario?.items?.some(
          (it) => it.categoria === 'llave' && it.llaveId === puerta.requiereLlave
        );
        if (tieneLlave) {
          iniciarInspeccion('puerta_llave', ['insp_puerta_llave_1'], () => cruzarPuerta(puerta));
        } else {
          const claves = ['insp_puerta_llave_1', 'insp_puerta_llave_2'];
          if (tieneOsitoEnBolsa()) claves.push('insp_puerta_llave_osito');
          iniciarInspeccion('puerta_llave', claves, () => cruzarPuerta(puerta));
        }
      } else {
        iniciarInspeccion('puerta_abierta', ['insp_puerta_abierta_1'], () => cruzarPuerta(puerta));
      }
    }
  }

  window.addEventListener('keydown', (e) => {
    if (estado.modo === 'warning') {
      if ((e.code === 'Enter' || e.code === 'Space') && estado.advBloqueoTimer <= 0) {
        e.preventDefault();
        motorAudio.iniciar();
        motorAudio.reintentarAudioBloqueado?.();
        motorAudio.reproducirClicUI(true);
        avanzarDesdeAdvertencia();
        return;
      }
      e.preventDefault();
      return;
    }

    if (estado.modo === 'creator_intro') {
      e.preventDefault();
      return;
    }

    motorAudio.iniciar();
    motorAudio.reintentarAudioBloqueado?.();

    if (estado.modo === 'title') {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        motorAudio.reproducirClicUI(true);
        cambiarModo('difficulty');
      }
      return;
    }

    if (estado.modo === 'exit_screen') {
      if (e.code === 'Escape' || e.code === 'Enter') {
        e.preventDefault();
        motorAudio.reproducirClicUI(false);
        cambiarModo('title');
      }
      return;
    }

    if (estado.modo === 'difficulty') {
      if (e.code === 'Escape') {
        e.preventDefault();
        cambiarModo('title');
      }
      return;
    }

    if (estado.modo === 'continue_modal') {
      if (e.code === 'Escape') {
        e.preventDefault();
        motorAudio.reproducirClicUI(false);
        cambiarModo('title');
      }
      return;
    }

    if (estado.modo === 'save_notebook') {
      if (e.code === 'Escape' || e.code === 'KeyF') {
        e.preventDefault();
        motorAudio.reproducirClicUI(false);
        cambiarModo('playing');
      }
      return;
    }

    if (estado.modo === 'pickup') {
      if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyY' || e.code === 'KeyS') {
        e.preventDefault();
        responderRecogerObjeto(true);
      } else if (e.code === 'Escape' || e.code === 'KeyN') {
        e.preventDefault();
        responderRecogerObjeto(false);
      }
      return;
    }

    if (estado.modo === 'inspect') {
      if (e.code === 'Escape') {
        e.preventDefault();
        motorAudio.reproducirClicUI(false);
        cerrarInspeccionSinAccion();
      } else if (['KeyF', 'Enter', 'Space'].includes(e.code)) {
        e.preventDefault();
        avanzarInspeccion();
      }
      return;
    }

    if (estado.modo === 'note') {
      if (['KeyF', 'Escape', 'Enter', 'Space'].includes(e.code)) {
        e.preventDefault();
        motorAudio.reproducirNotaPapel?.(false);
        cambiarModo('playing');
      }
      return;
    }

    if (estado.modo === 'puzzle') {
      const esDeslizante = estado.puzzleActivo?.tipo === 'deslizante_4';
      if (e.code === 'Escape' || e.code === 'KeyF') {
        e.preventDefault();
        motorAudio.reproducirClicUI(false);
        cerrarPuzzleActivo();
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        if (esDeslizante) {
          estado.puzzleFocoTile = estado.puzzleFocoTile === 1 ? 0 : estado.puzzleFocoTile === 2 ? 3 : estado.puzzleFocoTile;
        } else {
          const f = Math.floor(estado.puzzleFocoTile / 3);
          const c = (estado.puzzleFocoTile % 3 + 2) % 3;
          estado.puzzleFocoTile = f * 3 + c;
        }
        motorAudio.reproducirHoverUI?.();
        refrescarModalPuzzle();
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        if (esDeslizante) {
          estado.puzzleFocoTile = estado.puzzleFocoTile === 0 ? 1 : estado.puzzleFocoTile === 3 ? 2 : estado.puzzleFocoTile;
        } else {
          const f = Math.floor(estado.puzzleFocoTile / 3);
          const c = (estado.puzzleFocoTile % 3 + 1) % 3;
          estado.puzzleFocoTile = f * 3 + c;
        }
        motorAudio.reproducirHoverUI?.();
        refrescarModalPuzzle();
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        if (esDeslizante) {
          estado.puzzleFocoTile = estado.puzzleFocoTile === 3 ? 0 : estado.puzzleFocoTile === 2 ? 1 : estado.puzzleFocoTile;
        } else {
          estado.puzzleFocoTile = (estado.puzzleFocoTile + 9) % 12;
        }
        motorAudio.reproducirHoverUI?.();
        refrescarModalPuzzle();
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        if (esDeslizante) {
          estado.puzzleFocoTile = estado.puzzleFocoTile === 0 ? 3 : estado.puzzleFocoTile === 1 ? 2 : estado.puzzleFocoTile;
        } else {
          estado.puzzleFocoTile = (estado.puzzleFocoTile + 3) % 12;
        }
        motorAudio.reproducirHoverUI?.();
        refrescarModalPuzzle();
      } else if (e.code === 'Space') {
        e.preventDefault();
        rotarTilePuzzle(estado.puzzleFocoTile);
      } else if (e.code === 'KeyE' && !esDeslizante) {
        e.preventDefault();
        insertarPiezaPuzzle();
      } else if (e.code === 'Enter') {
        e.preventDefault();
        confirmarPuzzleActivo();
      }
      return;
    }

    if (estado.modo === 'inventory') {
      if (e.code === 'Tab' || e.code === 'KeyI' || e.code === 'Escape') {
        e.preventDefault();
        motorAudio.reproducirClicUI(false);
        estado.combinandoIndice = null;
        cambiarModo('playing');
        return;
      }
      if (e.code === 'KeyC') {
        e.preventDefault();
        alternarModoCombinar();
        return;
      }
      if (e.code === 'KeyX' || e.code === 'Backspace') {
        e.preventDefault();
        botarSeleccionadoInventario();
        return;
      }
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        if (estado.combinandoIndice !== null) {
          confirmarCombinarConSlot(estado.inventario.seleccionado);
        } else {
          usarSeleccionadoInventario();
        }
        return;
      }
      if (
        ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyA', 'KeyD', 'KeyW', 'KeyS'].includes(e.code)
      ) {
        e.preventDefault();
        if (!estado.inventario) return;
        let idx = estado.inventario.seleccionado || 0;
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') idx = (idx + 5) % 6;
        else if (e.code === 'ArrowRight' || e.code === 'KeyD') idx = (idx + 1) % 6;
        else if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'ArrowDown' || e.code === 'KeyS') {
          idx = (idx + 3) % 6;
        }
        estado.inventario.seleccionado = idx;
        motorAudio.reproducirHoverUI();
        menu.actualizarUIInventario(estado.inventario, opciones.idioma, estado.combinandoIndice);
      }
      return;
    }

    if (estado.modo === 'map') {
      if (e.code === 'Equal' || e.code === 'NumpadAdd') {
        e.preventDefault();
        ajustarZoomMapa(0.35);
        return;
      }
      if (e.code === 'Minus' || e.code === 'NumpadSubtract') {
        e.preventDefault();
        ajustarZoomMapa(-0.35);
        return;
      }
      if (e.code === 'Digit0' || e.code === 'Numpad0') {
        e.preventDefault();
        ajustarZoomMapa(0);
        return;
      }
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        moverPanMapa(42, 0);
        return;
      }
      if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        moverPanMapa(-42, 0);
        return;
      }
      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        moverPanMapa(0, 42);
        return;
      }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        moverPanMapa(0, -42);
        return;
      }
    }

    if (estado.modo === 'coming_soon') {
      if (['Enter', 'Space', 'Escape'].includes(e.code) && estado.proximamenteTimer <= 3.7) {
        e.preventDefault();
        volverAlMenuDesdeProximamente();
      }
      return;
    }

    if (estado.modo === 'tutorial') {
      if (['Enter', 'Space', 'Escape', 'Tab'].includes(e.code)) {
        e.preventDefault();
        motorAudio.reproducirClicUI(true);
        cambiarModo('playing');
        controladorCarga.dispararFadeInRapido();
      }
      return;
    }

    if (estado.modo === 'options') {
      if (e.code === 'Escape') {
        e.preventDefault();
        motorAudio.reproducirClicUI(false);
        uiOpciones.descartarYVolver();
        return;
      }
      if (uiOpciones.manejarTecla(e.code)) {
        e.preventDefault();
      }
      return;
    }

    if (e.code === 'Tab' || e.code === 'KeyI') {
      if (estado.modo === 'playing' || estado.modo === 'inventory') {
        e.preventDefault();
        motorAudio.reproducirClicUI(false);
        alternarInventario();
      }
      return;
    }

    if (e.code === 'KeyN') {
      const sil = motorAudio.alternarSilencio();
      menu.actualizarIconoSilencio(sil);
      return;
    }

    if (e.code === 'KeyM') {
      if (estado.modo === 'playing' || estado.modo === 'map') {
        e.preventDefault();
        motorAudio.reproducirClicUI(false);
        alternarMapa();
      }
      return;
    }

    if (e.code === 'Escape' || e.code === 'KeyP') {
      if (estado.modo === 'map' || estado.modo === 'inventory') {
        e.preventDefault();
        cambiarModo('playing');
        return;
      }
      if (estado.modo === 'playing' && !estado.jugador?.colapsando) {
        e.preventDefault();
        cambiarModo('paused');
        return;
      }
      if (estado.modo === 'paused') {
        e.preventDefault();
        cambiarModo('playing');
        return;
      }
    }

    if (e.code === 'KeyR' && (estado.modo === 'playing' || estado.modo === 'paused')) {
      e.preventDefault();
      iniciarNuevaPartida(estado.dificultad);
      return;
    }

    if (estado.modo === 'gameover' && (e.code === 'Enter' || e.code === 'Space')) {
      e.preventDefault();
      reintentarDesdeCheckpointONuevo();
      return;
    }

    if (estado.modo === 'playing') {
      if (e.code === 'KeyF' && !e.repeat) {
        e.preventDefault();
        ejecutarInteraccionF();
        return;
      }
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      teclas.add(e.code);
    }
  });

  window.addEventListener('keyup', (e) => {
    teclas.delete(e.code);
  });
  window.addEventListener('blur', () => {
    teclas.clear();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) teclas.clear();
  });

  let ultimoT = performance.now();
  let fpsFrames = 0;
  let fpsAccum = 0;

  function loop(ahora) {
    const rawDt = (ahora - ultimoT) / 1000;
    ultimoT = ahora;
    const dt = Math.min(Math.max(rawDt, 0), 0.05);
    estado.tiempoTotal += dt;

    fpsFrames++;
    fpsAccum += Math.max(0, rawDt);
    if (fpsAccum >= 0.25) {
      menu.actualizarFPS?.(fpsFrames / fpsAccum, opciones.mostrarFPS);
      fpsFrames = 0;
      fpsAccum = 0;
    }

    if (estado.modo === 'creator_intro') {
      estado.introTimer -= dt;
      motorAudio.actualizar({ estado: 'creator_intro', opciones }, dt);
      if (estado.introTimer <= 0) {
        estado.advBloqueoTimer = 4.5;
        estado.advAutoTimer = 22.0;
        menu.actualizarBotonAdvertencia?.(estado.advBloqueoTimer, opciones.idioma);
        cambiarModo('warning');
      }
    } else if (estado.modo === 'warning') {
      estado.advBloqueoTimer = Math.max(0, estado.advBloqueoTimer - dt);
      estado.advAutoTimer = Math.max(0, estado.advAutoTimer - dt);
      menu.actualizarBotonAdvertencia?.(estado.advBloqueoTimer, opciones.idioma);
      motorAudio.actualizar({ estado: 'warning', opciones }, dt);
      if (estado.advAutoTimer <= 0) {
        avanzarDesdeAdvertencia();
      }
    } else if (['title', 'options', 'difficulty', 'continue_modal', 'exit_screen'].includes(estado.modo)) {
      renderizador.renderizarFondoMenu(estado.tiempoTotal, opciones);
      menu.actualizarSiluetaMenu();
      motorAudio.actualizar({ estado: estado.modo === 'exit_screen' ? 'paused' : estado.modo, opciones }, dt);
    } else if (estado.modo === 'starting_fade') {
      renderizador.renderizarFondoMenu(estado.tiempoTotal, opciones);
      motorAudio.actualizar({ estado: 'starting_fade', opciones }, dt);
    } else if (estado.modo === 'loading') {
      controladorCarga.actualizar(dt);
      motorAudio.actualizar({ estado: 'loading', opciones }, dt);
    } else if (estado.modo === 'muerte_negro') {
      estado.muerteNegroTimer -= dt;
      motorAudio.actualizar({ estado: 'muerte_negro', opciones }, dt);
      if (estado.muerteNegroTimer <= 0) {
        cambiarModo('gameover', estado.resumenDerrotaPendiente);
        controladorCarga.dispararFadeNegro();
      }
    } else if (estado.modo === 'cutscene') {
      controladorCinematica.actualizar(dt);
      motorAudio.actualizar({ estado: 'cutscene', opciones }, dt);
    } else if (estado.modo === 'coming_soon') {
      estado.proximamenteTimer -= dt;
      motorAudio.actualizar({ estado: 'coming_soon', opciones }, dt);
      if (estado.proximamenteTimer <= 0) {
        volverAlMenuDesdeProximamente();
      }
    } else if (estado.modo === 'playing') {
      const jugador = estado.jugador;
      const nivel = estado.nivel;
      const enemigos = estado.enemigos;
      const dif = obtenerDificultadActiva();

      if (estado.puertaCooldown > 0) estado.puertaCooldown = Math.max(0, estado.puertaCooldown - dt);
      if (estado.puertaAvisoCooldown > 0) estado.puertaAvisoCooldown = Math.max(0, estado.puertaAvisoCooldown - dt);
      if (estado.calmaInmuneTimer > 0) estado.calmaInmuneTimer = Math.max(0, estado.calmaInmuneTimer - dt);
      jugador.calmaInmuneTimer = estado.calmaInmuneTimer;

      actualizarTemporizadoresLoot(nivel, estado.inventario, dt, jugador);

      if (!jugador.colapsando) {
        estado.tiempoRun += dt;
        actualizarJugador(jugador, teclas, nivel, enemigos, dt, 1.0, estado.puertaCooldown > 0);

        const tieneLlavePiso = estado.inventario.items.some((i) => i.categoria === 'llave');
        actualizarProgresionEnemigos(
          nivel,
          enemigos,
          jugador,
          estado.zonasVisitadas,
          tieneLlavePiso,
          estado.dificultad
        );

        actualizarEnemigos(enemigos, jugador, nivel, dt, dif.multVelocidadEnemigos);

        const evalP = evaluarEstadoPanico(
          jugador,
          enemigos,
          nivel,
          dif.sensibilidadPanico,
          estado.dificultad,
          estado.calmaInmuneTimer > 0
        );
        estado.enSafezone = evalP.enSafezone;
        estado.salaOscura = Boolean(evalP.salaOscura);
        estado.mirandoS3 = evalP.mirandoS3;
        estado.cercaS4 = evalP.cercaS4;
        estado.cercaS5 = evalP.cercaS5;
        estado.enemigoCercanoTipo = evalP.enemigoCercanoTipo;
        estado.enemigosEnZona = evalP.enemigosEnZona;
        estado.enemigoMoviendose = Boolean(evalP.enemigoMoviendose);
        estado.proximidadMax = evalP.proximidadMax;

        estado.panico = aplicarCambioPanico(estado.panico, evalP.deltaPorSeg, dt);
        if (estado.panico > estado.panicoPico) estado.panicoPico = estado.panico;

        const zonaActual = jugador.enCasillero?.zonaId || obtenerZonaEn(nivel, jugador.x, jugador.y);
        const enemigosAudio = enemigos
          .filter((e) => e.activo !== false)
          .map((e) => ({
            tipo: e.tipo,
            dist: Math.hypot(e.x - jugador.x, e.y - jugador.y),
            mismaZona: e.zonaId === zonaActual,
            conVision:
              e.zonaId === zonaActual &&
              typeof hayLineaDeVision === 'function' &&
              hayLineaDeVision(nivel, jugador.x, jugador.y, e.x, e.y, true),
          }));
        const enPersecucion = enemigos.some(
          (e) =>
            e.activo !== false &&
            e.alerta &&
            e.zonaId === zonaActual &&
            (e.tipo === 2 || e.tipo === 4)
        );

        const calmaLibretaFactor =
          typeof calcularFactorCalmaLibreta === 'function'
            ? calcularFactorCalmaLibreta(nivel, jugador)
            : 1;

        motorAudio.actualizar(
          {
            estado: 'playing',
            opciones,
            panico: estado.panico,
            proximidadMax: estado.proximidadMax,
            enSafezone: estado.enSafezone,
            calmaLibretaFactor,
            ocultoEnCasillero: Boolean(evalP.ocultoEnCasillero),
            mirandoS3: estado.mirandoS3,
            cercaS4: estado.cercaS4,
            enemigoCercanoTipo: estado.enemigoCercanoTipo,
            enemigosEnZona: estado.enemigosEnZona,
            enemigoMoviendose: estado.enemigoMoviendose,
            enemigosAudio,
            enPersecucion,
            moviendo: jugador.moviendo,
            colapsando: false,
          },
          dt
        );

        actualizarHud();

        if (estado.modo === 'playing' && estado.panico >= CONFIG_BASE.PANICO_MAXIMO) {
          jugador.colapsando = true;
          jugador.progresoColapso = 0;
          teclas.clear();
          motorAudio.reproducirColapso();
          actualizarHud();
        }
      } else {
        actualizarJugador(jugador, teclas, nivel, enemigos, dt, 1.0, true);
        motorAudio.actualizar(
          {
            estado: 'playing',
            opciones,
            panico: 100,
            proximidadMax: 1,
            enSafezone: false,
            calmaLibretaFactor: 1,
            ocultoEnCasillero: false,
            mirandoS3: false,
            cercaS4: false,
            enemigoCercanoTipo: 1,
            enemigosEnZona: 1,
            enemigoMoviendose: false,
            enemigosAudio: [],
            enPersecucion: false,
            moviendo: false,
            colapsando: true,
          },
          dt
        );

        if (jugador.progresoColapso >= 1) {
          motorAudio.silencioAbsoluto(true, true);
          estado.resumenDerrotaPendiente = {
            tiempoSeg: estado.tiempoRun,
            objetos: estado.inventario.objetosRecogidos,
            totalObjetos: estado.inventario.totalObjetos,
            pisoNombre: nivel.nombre,
            tieneCheckpoint: estado.checkpointAlcanzado,
            respawnTipo: estado.ultimoRespawnTipo,
          };
          estado.muerteNegroTimer = 0.65;
          cambiarModo('muerte_negro');
        }
      }

      const promptF =
        estado.modo === 'playing' && !jugador.colapsando
          ? obtenerInteraccionCercanaF()?.prompt || ''
          : '';

      renderizador.renderizarPartida({
        nivel,
        jugador,
        enemigos,
        panico: estado.panico,
        enSafezone: estado.enSafezone,
        salaOscura: estado.salaOscura,
        mirandoS3: estado.mirandoS3,
        cercaS5: estado.cercaS5,
        pulsoRespiracion: motorAudio.obtenerPulsoRespiracion?.() || 0,
        tiempo: estado.tiempoTotal,
        opciones,
      });

      const proy = renderizador.obtenerProyeccionJugador(jugador);
      const rect = canvasJuego ? canvasJuego.getBoundingClientRect() : null;
      menu.actualizarPromptF('');
      menu.actualizarPromptFlotante(promptF, proy.xNorm, proy.yNorm, rect);
    } else {
      menu.actualizarPromptFlotante('');
      if (
        ['tutorial', 'pickup', 'inventory', 'map', 'note', 'puzzle', 'inspect', 'save_notebook', 'paused'].includes(
          estado.modo
        )
      ) {
        if (estado.nivel && estado.jugador) {
          renderizador.renderizarPartida({
            nivel: estado.nivel,
            jugador: estado.jugador,
            enemigos: estado.enemigos,
            panico: estado.panico,
            enSafezone: estado.enSafezone,
            salaOscura: estado.salaOscura,
            mirandoS3: estado.mirandoS3,
            cercaS5: estado.cercaS5,
            pulsoRespiracion: motorAudio.obtenerPulsoRespiracion?.() || 0,
            tiempo: estado.tiempoTotal,
            opciones,
          });
        }
      }
      motorAudio.actualizar({ estado: estado.modo, opciones }, dt);
    }

    requestAnimationFrame(loop);
  }

  cargarSprites();

  const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  if (params && (params.get('ending') === '1' || params.get('altending') === '1')) {
    const conOsito = params.get('osito') === '1' || params.get('altending') === '1';
    prepararEstadoPartida(params.get('dif') || 'normal');
    motorAudio.silencioAbsoluto(true);
    cambiarModo('cutscene');
    controladorCinematica.iniciar(opciones.idioma, conOsito);
  } else if (params && params.get('autostart') === '1') {
    const difParam = params.get('dif') || 'normal';
    prepararEstadoPartida(difParam);
    cambiarModo('playing');
  } else {
    estado.introTimer = 3.4;
    cambiarModo('creator_intro');
  }

  requestAnimationFrame(loop);
})(typeof globalThis !== 'undefined' ? globalThis : window);
