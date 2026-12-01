/**
 * ============================================================================
 * MOTOR DE AUDIO BLINDADO (SOLO ARCHIVOS MP3 REALES EN /assets/audio/)
 * ============================================================================
 * - Cero osciladores sintetizados, WaveShapers o ruidos artificiales.
 * - Solo reproduce los .mp3 configurados en /assets/audio/ y los sonidos del
 *   cursor (Cursor1.mp3 mover/seleccionar, Cursor2.mp3 aceptar, Cursor3.mp3 atrás).
 * - Música y Efectos estrictamente separados según sus volúmenes de Opciones.
 * - Enemigos suenan siempre en loop continuo atenuado por distancia (con
 *   reintento automático hacia rutasAlt si falla la ruta primaria).
 * - Calma gradual cerca de la Libreta (calmaLibretaFactor) hasta el silencio.
 * - Screamer2.mp3 prioritario en el jumpscare final; gritos protegidos al morir.
 * ============================================================================
 */

(function (globalScope) {
  const SS = (globalScope.SinSalida = globalScope.SinSalida || {});

  function clamp01(v) {
    return Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));
  }

  function boostCurva(vol, exp = 0.65) {
    const v = clamp01(vol);
    return v <= 0 ? 0 : clamp01(Math.pow(v, exp));
  }

  function calcularAtenuacionSonidoEnemigo(dist, mismaZona = true, conVision = true, distMax = 340) {
    if (!Number.isFinite(dist) || dist >= distMax) return 0;
    const d = Math.max(0, dist);
    const factorDist = Math.pow(1 - d / distMax, 1.35);
    const factorMuro = conVision && mismaZona ? 1.0 : mismaZona ? 0.74 : conVision ? 0.82 : 0.54;
    return clamp01(factorDist * factorMuro);
  }

  class MotorAudio {
    constructor() {
      this.inicializado = false;
      this.silenciado = false;

      this.volMusicaActual = 6 / 8;
      this.volEfectosActual = 7 / 8;

      this.rutasDisponibles = new Set();
      this.rutasFallidas = new Set();
      this.manifestCargado = false;
      this._manifestIniciado = false;
      this.oneShotsActivos = new Set();
      this.oneShotsProtegidos = new Map();
      this.menuBloqueadoPorAutoplay = false;

      // Bus Web Audio opcional para amplificar con limitador suave sin distorsión
      this._audioCtx = null;
      this._limiterNode = null;

      // Canales MP3 dedicados
      this.audioSongMenu = null;
      this.audioPersecusion = null;
      this.audioPasos = null;
      this.audioFondoActual = null;
      this.fondoPausaTimer = 0.7;
      this.ultimoIndiceFondo = -1;

      this.audioRespiracion = null;
      this.respiracionPausaTimer = 0.45;
      this.pulsoRespiracion = 0;
      this._rateRespActual = 1.0;

      // Mapear 1..4 con su ruta origen para permitir fallback instantáneo
      this.audiosEnemigos = {};
    }

    _asegurarBusAmplificado() {
      if (typeof window === 'undefined') return null;
      if (!this._audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        try {
          const ctx = new Ctx();
          const limiter = ctx.createDynamicsCompressor();
          limiter.threshold.value = -4;
          limiter.knee.value = 12;
          limiter.ratio.value = 10;
          limiter.attack.value = 0.002;
          limiter.release.value = 0.09;
          limiter.connect(ctx.destination);
          this._audioCtx = ctx;
          this._limiterNode = limiter;
        } catch {
          return null;
        }
      }
      if (this._audioCtx && this._audioCtx.state === 'suspended') {
        this._audioCtx.resume().catch(() => {});
      }
      return this._audioCtx;
    }

    _aplicarGananciaElemento(audio, ganancia = 1.0) {
      if (!audio) return false;
      const ctx = this._asegurarBusAmplificado();
      if (!ctx || !this._limiterNode) return false;
      try {
        if (!audio.__gainNode) {
          const src = ctx.createMediaElementSource(audio);
          const gain = ctx.createGain();
          src.connect(gain);
          gain.connect(this._limiterNode);
          audio.__sourceNode = src;
          audio.__gainNode = gain;
        }
        audio.__gainNode.gain.value = Math.max(0, Math.min(12, ganancia));
        return true;
      } catch {
        return false;
      }
    }

    _rutas() {
      return SS.CONFIG_BASE?.AUDIO_RUTAS || {};
    }

    _cargarManifiesto() {
      if (this._manifestIniciado) return;
      this._manifestIniciado = true;
      if (typeof window === 'undefined' || typeof fetch !== 'function') return;
      if (window.location?.protocol === 'file:') {
        this.manifestCargado = true;
        return;
      }

      fetch('./assets/audio/manifest.json', { cache: 'no-store' })
        .then((resp) => (resp.ok ? resp.json() : null))
        .then((data) => {
          if (data && Array.isArray(data.archivos)) {
            this.rutasDisponibles = new Set(data.archivos);
          }
          this.manifestCargado = true;
        })
        .catch(() => {
          this.manifestCargado = true;
        });
    }

    _puedeUsarArchivo(ruta) {
      if (!ruta || typeof Audio === 'undefined') return false;
      if (this.rutasFallidas.has(ruta)) return false;
      if (typeof window !== 'undefined' && window.location?.protocol !== 'file:') {
        return this.manifestCargado && this.rutasDisponibles.has(ruta);
      }
      return true;
    }

    _resolverRuta(rutaPrincipal, rutaAlterna = null) {
      if (this._puedeUsarArchivo(rutaPrincipal)) return rutaPrincipal;
      if (rutaAlterna && this._puedeUsarArchivo(rutaAlterna)) return rutaAlterna;
      return null;
    }

    _crearAudioElemento(ruta, loop = false, alError = null) {
      try {
        const audio = new Audio(encodeURI(ruta));
        audio.loop = loop;
        audio.preload = 'auto';
        audio._rutaOrigen = ruta;
        audio.addEventListener('error', () => {
          this.rutasFallidas.add(ruta);
          if (typeof alError === 'function') alError(audio);
        });
        return audio;
      } catch {
        this.rutasFallidas.add(ruta);
        return null;
      }
    }

    _reproducirOneShotArchivo(
      ruta,
      factorVol = 1.0,
      esMusica = false,
      proteccion = null,
      gananciaExtra = 1.0,
      alTerminar = null
    ) {
      if (this.silenciado || !this._puedeUsarArchivo(ruta)) return false;
      const baseVol = esMusica ? this.volMusicaActual : this.volEfectosActual;
      if (baseVol <= 0) return false;
      const exp = proteccion === 'inicio' ? 0.38 : 0.65;
      const volFinal = clamp01(factorVol * boostCurva(baseVol, exp));
      if (volFinal <= 0) return false;

      const audio = this._crearAudioElemento(ruta, false);
      if (!audio) return false;
      audio.volume = gananciaExtra > 1 ? 1.0 : volFinal;
      if (gananciaExtra > 1) {
        this._aplicarGananciaElemento(audio, gananciaExtra * volFinal);
      }

      let finalizado = false;
      const finalizar = () => {
        if (finalizado) return;
        finalizado = true;
        this.oneShotsActivos.delete(audio);
        this.oneShotsProtegidos.delete(audio);
        if (typeof alTerminar === 'function') alTerminar();
      };
      audio.addEventListener('ended', finalizar, { once: true });
      audio.addEventListener('error', finalizar, { once: true });
      this.oneShotsActivos.add(audio);
      if (proteccion) {
        const etiqueta = typeof proteccion === 'string' ? proteccion : 'protegido';
        this.oneShotsProtegidos.set(audio, etiqueta);
      }

      try {
        const p = audio.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {
            finalizar();
          });
        }
        return audio;
      } catch {
        finalizar();
        return false;
      }
    }

    _pausarAudioSuave(audio) {
      if (!audio) return;
      try {
        if (!audio.paused) audio.pause();
        audio.currentTime = 0;
      } catch {
        // Ignorar
      }
    }

    _detenerCanalesAmbiente(incluirMenu = true) {
      if (incluirMenu) {
        this._pausarAudioSuave(this.audioSongMenu);
      }
      this._pausarAudioSuave(this.audioPersecusion);
      this._pausarAudioSuave(this.audioPasos);
      this._pausarAudioSuave(this.audioFondoActual);
      this.audioFondoActual = null;
      this._pausarAudioSuave(this.audioRespiracion);
      this.audioRespiracion = null;
      for (const a of Object.values(this.audiosEnemigos)) {
        this._pausarAudioSuave(a);
      }
    }

    iniciar() {
      this._cargarManifiesto();
      this.inicializado = true;
      this._asegurarBusAmplificado();
      this.reintentarAudioBloqueado();
    }

    reintentarAudioBloqueado() {
      if (this.silenciado) return;
      if (this.menuBloqueadoPorAutoplay && this.audioSongMenu && this.audioSongMenu.paused) {
        this.audioSongMenu.volume = clamp01(boostCurva(this.volMusicaActual, 0.72));
        this.audioSongMenu
          .play()
          .then(() => {
            this.menuBloqueadoPorAutoplay = false;
          })
          .catch(() => {});
      }
    }

    resetearMusicaMenu() {
      this.iniciar();
      this._detenerCanalesAmbiente(false);

      const rutaMenu = this._rutas().songMenu;
      if (this._puedeUsarArchivo(rutaMenu)) {
        if (!this.audioSongMenu) {
          this.audioSongMenu = this._crearAudioElemento(rutaMenu, true, () => {
            this.audioSongMenu = null;
          });
        }
        if (this.audioSongMenu) {
          const v = this.silenciado ? 0 : clamp01(boostCurva(this.volMusicaActual, 0.72));
          this.audioSongMenu.volume = v;
          if (v <= 0) {
            this._pausarAudioSuave(this.audioSongMenu);
          } else if (this.audioSongMenu.paused) {
            this.audioSongMenu.play().catch(() => {
              this.menuBloqueadoPorAutoplay = true;
            });
          } else {
            this.menuBloqueadoPorAutoplay = false;
          }
        }
      }
    }

    _actualizarFondoAleatorioMP3(dt, activo, calmaFactor = 1.0) {
      const lista = this._rutas().fondo;
      const vol = clamp01(boostCurva(this.volMusicaActual, 0.72) * 0.9 * calmaFactor);
      if (!activo || this.silenciado || vol <= 0.005 || !Array.isArray(lista) || lista.length === 0) {
        this._pausarAudioSuave(this.audioFondoActual);
        this.audioFondoActual = null;
        return;
      }

      if (this.audioFondoActual) {
        if (!this.audioFondoActual.ended && !this.audioFondoActual.paused) {
          this.audioFondoActual.volume = vol;
          return;
        }
        if (this.audioFondoActual.ended) {
          this.audioFondoActual = null;
          this.fondoPausaTimer = 1.8 + Math.random() * 2.0;
          return;
        }
      }

      this.fondoPausaTimer -= dt;
      if (this.fondoPausaTimer > 0) return;

      const disponibles = lista
        .map((ruta, idx) => ({ ruta, idx }))
        .filter((item) => this._puedeUsarArchivo(item.ruta));
      if (disponibles.length === 0) {
        this.fondoPausaTimer = 2.8;
        return;
      }

      let elegido = disponibles[Math.floor(Math.random() * disponibles.length)];
      if (disponibles.length > 1 && elegido.idx === this.ultimoIndiceFondo) {
        elegido = disponibles[(disponibles.indexOf(elegido) + 1) % disponibles.length];
      }
      this.ultimoIndiceFondo = elegido.idx;

      const audio = this._crearAudioElemento(elegido.ruta, false, () => {
        if (this.audioFondoActual === audio) this.audioFondoActual = null;
      });
      if (!audio) {
        this.fondoPausaTimer = 2.8;
        return;
      }
      audio.volume = vol;
      this.audioFondoActual = audio;
      audio.play().catch(() => {
        this.audioFondoActual = null;
        this.fondoPausaTimer = 2.2;
      });
    }

    obtenerPulsoRespiracion() {
      return Math.max(0, Math.min(1, this.pulsoRespiracion || 0));
    }

    _actualizarRespiracionMP3(dt, panico, amenazaLocal, activo, moviendo = false, calmaFactor = 1.0) {
      this.pulsoRespiracion = Math.max(0, (this.pulsoRespiracion || 0) - dt * 1.45);
      const ruta = this._rutas().respiracion;
      const estres = clamp01(Math.max(panico / 100, (amenazaLocal || 0) * 0.88));
      const factor = Math.max(0.28, estres, moviendo ? 0.38 : 0.22);
      const volBase = clamp01((0.82 + factor * 0.18) * boostCurva(this.volEfectosActual, 0.34) * calmaFactor);
      const rateObjetivo = 1.0 + estres * 0.42;
      this._rateRespActual += (rateObjetivo - this._rateRespActual) * Math.min(1, dt * 3.0);

      if (!activo || this.silenciado || volBase <= 0.005 || !this._puedeUsarArchivo(ruta)) {
        if (this.audioRespiracion && !this.audioRespiracion.ended) {
          this._pausarAudioSuave(this.audioRespiracion);
        }
        this.audioRespiracion = null;
        return;
      }

      const aplicarDinamicaResp = (audio) => {
        if (!audio) return;
        audio.volume = volBase;
        this._aplicarGananciaElemento(audio, 1.9 * volBase);
        try {
          audio.preservesPitch = false;
          audio.mozPreservesPitch = false;
          audio.webkitPreservesPitch = false;
          audio.playbackRate = Math.max(0.95, Math.min(1.5, this._rateRespActual));
        } catch {
          // Ignorar navegadores sin soporte
        }
      };

      if (this.audioRespiracion) {
        if (!this.audioRespiracion.ended && !this.audioRespiracion.paused) {
          aplicarDinamicaResp(this.audioRespiracion);
          const dur =
            Number.isFinite(this.audioRespiracion.duration) && this.audioRespiracion.duration > 0
              ? this.audioRespiracion.duration
              : 0.9;
          const prog = Math.min(1, this.audioRespiracion.currentTime / dur);
          this.pulsoRespiracion = Math.max(this.pulsoRespiracion, Math.sin(prog * Math.PI));
          return;
        }
        if (this.audioRespiracion.ended) {
          this.audioRespiracion = null;
          this.respiracionPausaTimer = Math.max(0.26, 2.15 - estres * 1.75);
          return;
        }
      }

      this.respiracionPausaTimer -= dt;
      if (this.respiracionPausaTimer > 0) return;

      const audio = this._crearAudioElemento(ruta, false, () => {
        if (this.audioRespiracion === audio) this.audioRespiracion = null;
      });
      if (!audio) {
        this.respiracionPausaTimer = 1.0;
        return;
      }
      aplicarDinamicaResp(audio);
      this.audioRespiracion = audio;
      this.pulsoRespiracion = 1.0;
      audio.play().catch(() => {
        this.audioRespiracion = null;
        this.respiracionPausaTimer = 0.95;
      });
    }

    _actualizarPersecusionMP3(enPersecucion, intensidad = 0.7, calmaFactor = 1.0) {
      const ruta = this._rutas().persecusion;
      const vol = clamp01((0.36 + intensidad * 0.2) * boostCurva(this.volMusicaActual, 0.72) * calmaFactor);
      if (!enPersecucion || this.silenciado || vol <= 0.005 || !this._puedeUsarArchivo(ruta)) {
        this._pausarAudioSuave(this.audioPersecusion);
        return false;
      }
      if (!this.audioPersecusion) {
        this.audioPersecusion = this._crearAudioElemento(ruta, true, () => {
          this.audioPersecusion = null;
        });
      }
      if (!this.audioPersecusion) return false;
      this.audioPersecusion.volume = vol;
      if (this.audioPersecusion.paused) {
        this.audioPersecusion.play().catch(() => {});
      }
      return true;
    }

    /**
     * Enemigos activos suenan en loop continuo atenuado suavemente por distancia
     * real (incluyendo atenuación gradual detrás de paredes sin cortes bruscos).
     */
    _actualizarEnemigosMP3Distancia(enemigosAudio = [], activo = false, enSafezone = false, calmaFactor = 1.0) {
      const rutasPri = this._rutas().enemigos || {};
      const rutasAlt = this._rutas().enemigosAlt || {};
      let reproduciendoAlguno = false;
      const distMax = 340;
      const volEf = boostCurva(this.volEfectosActual, 0.6);

      const mejorPorTipo = {};
      if (activo && Array.isArray(enemigosAudio)) {
        for (const info of enemigosAudio) {
          if (!info || !info.tipo) continue;
          const dist = Number.isFinite(info.dist) ? info.dist : distMax;
          const aten = calcularAtenuacionSonidoEnemigo(
            dist,
            info.mismaZona === true,
            info.conVision === true,
            distMax
          );
          if (aten <= 0.01) continue;
          const prev = mejorPorTipo[info.tipo];
          if (!prev || aten > prev.aten) {
            mejorPorTipo[info.tipo] = { ...info, dist, aten };
          }
        }
      }

      for (const tNum of [1, 2, 3, 4]) {
        const ruta = this._resolverRuta(rutasPri[tNum], rutasAlt[tNum]);
        const dato = mejorPorTipo[tNum];
        const debeSonar = Boolean(activo && !this.silenciado && volEf > 0 && calmaFactor > 0.01 && ruta && dato);
        let audio = this.audiosEnemigos[tNum] || null;

        if (!debeSonar) {
          this._pausarAudioSuave(audio);
          continue;
        }

        if (audio && (audio._rutaOrigen !== ruta || this.rutasFallidas.has(audio._rutaOrigen))) {
          this._pausarAudioSuave(audio);
          audio = null;
          delete this.audiosEnemigos[tNum];
        }

        if (!audio) {
          audio = this._crearAudioElemento(ruta, true, () => {
            if (this.audiosEnemigos[tNum] === audio) {
              delete this.audiosEnemigos[tNum];
            }
          });
          if (audio) this.audiosEnemigos[tNum] = audio;
        }

        if (audio) {
          const multSafe = enSafezone ? 0.55 : 1.0;
          const vol = clamp01((0.04 + dato.aten * 0.96) * multSafe * volEf * calmaFactor);
          audio.volume = vol;
          if (vol > 0 && audio.paused) {
            audio.play().catch(() => {});
          }
          reproduciendoAlguno = true;
        }
      }
      return reproduciendoAlguno;
    }

    _actualizarPasosArchivo(moviendo) {
      const ruta = this._rutas().pasos;
      const vol = clamp01(boostCurva(this.volEfectosActual, 0.36) * 1.15);
      if (!this._puedeUsarArchivo(ruta)) {
        this._pausarAudioSuave(this.audioPasos);
        return false;
      }
      if (!moviendo || this.silenciado || vol <= 0) {
        if (this.audioPasos && !this.audioPasos.paused) {
          this.audioPasos.pause();
        }
        return true;
      }
      if (!this.audioPasos) {
        this.audioPasos = this._crearAudioElemento(ruta, true, () => {
          this.audioPasos = null;
        });
      }
      if (!this.audioPasos) return false;
      this.audioPasos.volume = vol;
      if (this.audioPasos.paused) {
        this.audioPasos.play().catch(() => {});
      }
      return true;
    }

    actualizar(params, dt = 0.016) {
      this._cargarManifiesto();
      this.volMusicaActual = this.silenciado ? 0 : (params?.opciones?.volumenMusica ?? 6 / 8);
      this.volEfectosActual = this.silenciado ? 0 : (params?.opciones?.volumenEfectos ?? 7 / 8);

      const {
        estado,
        panico = 0,
        proximidadMax = 0,
        enSafezone = false,
        ocultoEnCasillero = false,
        enemigosEnZona = 0,
        enemigosAudio = [],
        enPersecucion = false,
        moviendo = false,
        colapsando = false,
        calmaLibretaFactor = 1,
      } = params;

      const calma = Math.max(0, Math.min(1, Number.isFinite(calmaLibretaFactor) ? calmaLibretaFactor : 1));
      const enMenu =
        estado === 'title' ||
        estado === 'options' ||
        estado === 'difficulty' ||
        estado === 'continue_modal' ||
        estado === 'exit_screen';

      const rutaMenu = this._rutas().songMenu;
      const volMenu = this.silenciado ? 0 : clamp01(boostCurva(this.volMusicaActual, 0.72));
      if (enMenu && this._puedeUsarArchivo(rutaMenu) && volMenu > 0) {
        if (!this.audioSongMenu) {
          this.audioSongMenu = this._crearAudioElemento(rutaMenu, true, () => {
            this.audioSongMenu = null;
          });
        }
        if (this.audioSongMenu) {
          this.audioSongMenu.volume = volMenu;
          if (this.audioSongMenu.paused) {
            this.audioSongMenu.play().catch(() => {
              this.menuBloqueadoPorAutoplay = true;
            });
          } else {
            this.menuBloqueadoPorAutoplay = false;
          }
        }
      } else {
        this._pausarAudioSuave(this.audioSongMenu);
      }

      const enPartidaActiva = estado === 'playing' && !colapsando;
      const mantenerFondo =
        (estado === 'playing' || estado === 'note' || estado === 'save_notebook' || estado === 'inspect') &&
        !colapsando;
      const calmaEfectiva = estado === 'save_notebook' ? 0 : calma;
      const amenazaLocal = enemigosEnZona > 0 ? proximidadMax : 0;
      const persiguiendoReal = Boolean(enPartidaActiva && !enSafezone && !ocultoEnCasillero && enPersecucion);

      const listaAudioEnemigos = Array.isArray(enemigosAudio) ? enemigosAudio : [];

      this._actualizarFondoAleatorioMP3(dt, mantenerFondo, calmaEfectiva);
      this._actualizarRespiracionMP3(
        dt,
        panico,
        amenazaLocal,
        enPartidaActiva && !ocultoEnCasillero,
        moviendo,
        calmaEfectiva
      );
      this._actualizarPersecusionMP3(persiguiendoReal, amenazaLocal, calmaEfectiva);
      this._actualizarEnemigosMP3Distancia(listaAudioEnemigos, enPartidaActiva, enSafezone, calmaEfectiva);
      this._actualizarPasosArchivo(enPartidaActiva && moviendo);
    }

    silencioMusicaMenuInmediato() {
      this._pausarAudioSuave(this.audioSongMenu);
      this.menuBloqueadoPorAutoplay = false;
    }

    reproducirGolpeMetalicoInicio() {
      this.iniciar();
      this.silencioMusicaMenuInmediato();
      // Amplificación real x7.5 con limitador suave para que Hud/Iniciar.mp3 suene fuerte y claro
      this._reproducirOneShotArchivo(this._rutas().iniciar, 1.0, false, 'inicio', 7.5);
    }

    reproducirJumpscareFinal(alTerminar = null) {
      const r = this._rutas();
      let terminado = false;
      let timerRespaldo = null;
      const notificarFin = () => {
        if (terminado) return;
        terminado = true;
        if (timerRespaldo) {
          clearTimeout(timerRespaldo);
          timerRespaldo = null;
        }
        if (typeof alTerminar === 'function') alTerminar();
      };

      timerRespaldo = setTimeout(notificarFin, 2400);

      const ruta = this._resolverRuta(r.screamer2, r.screamer);
      const audio = ruta ? this._reproducirOneShotArchivo(ruta, 1.0, false, 'screamer', 1.4, notificarFin) : false;
      if (!audio) {
        return;
      }
      audio.addEventListener(
        'loadedmetadata',
        () => {
          if (terminado) return;
          if (Number.isFinite(audio.duration) && audio.duration > 0.25 && audio.duration < 8) {
            clearTimeout(timerRespaldo);
            timerRespaldo = setTimeout(notificarFin, Math.ceil(audio.duration * 1000) + 180);
          }
        },
        { once: true }
      );
    }

    reproducirScreamerSecundario(cual = 2) {
      const r = this._rutas();
      const ruta = cual === 3 ? r.screamer3 : r.screamer2;
      this._reproducirOneShotArchivo(ruta, 0.96, false, 'screamer');
    }

    reproducirSonidoProximamente() {
      // Sin sonidos sintetizados artificiales
    }

    reproducirMetalicoObjeto() {
      // Sin sonidos sintetizados artificiales
    }

    reproducirHoverUI() {
      this._reproducirOneShotArchivo(this._rutas().hud?.hover, 0.88, false);
    }

    reproducirClicUI(fuerte = false) {
      const hud = this._rutas().hud;
      const ruta = fuerte ? hud?.ok : hud?.back;
      this._reproducirOneShotArchivo(ruta, fuerte ? 0.96 : 0.9, false);
    }

    reproducirPuerta() {
      this._reproducirOneShotArchivo(this._rutas().otros?.abrirPuerta, 0.96, false);
    }

    reproducirDescensoEscaleras() {
      // Nunca reproduce Abrir puertas.mp3 ni sonidos sintéticos
    }

    reproducirPuzzleTecla() {
      this.reproducirHoverUI();
    }

    reproducirPuzzleOk() {
      this.reproducirClicUI(true);
    }

    reproducirPuertaCerrada() {
      this._reproducirOneShotArchivo(this._rutas().hud?.back, 0.9, false);
    }

    reproducirDenegado() {
      this._reproducirOneShotArchivo(this._rutas().hud?.back, 0.9, false);
    }

    reproducirCheckpoint() {
      this.reproducirClicUI(true);
    }

    reproducirLoot() {
      this.reproducirClicUI(true);
    }

    reproducirUsoItem(categoria = 'pildora') {
      if (categoria === 'osito') {
        this.reproducirClicUI(true);
        return;
      }
      const otros = this._rutas().otros;
      const ruta = categoria === 'inhalador' ? otros?.inhalador : otros?.pildoras;
      if (this._reproducirOneShotArchivo(ruta, 0.96, false)) return;
      this.reproducirClicUI(true);
    }

    reproducirBotarItem(esLlave = false) {
      const otros = this._rutas().otros;
      const ruta = esLlave ? otros?.dejarLlave : otros?.dejar;
      if (this._reproducirOneShotArchivo(ruta, 0.92, false)) return;
      this.reproducirClicUI(false);
    }

    reproducirCasillero() {
      // Sin osciladores artificiales
    }

    reproducirNotaPapel(abriendo = true) {
      const otros = this._rutas().otros;
      const ruta = abriendo ? otros?.cogerNota : otros?.cerrarNota;
      this._reproducirOneShotArchivo(ruta, 0.94, false);
    }

    reproducirColapso() {
      const gritos = this._rutas().gritos;
      if (!Array.isArray(gritos) || gritos.length === 0) return;
      const disponibles = gritos.filter((r) => this._puedeUsarArchivo(r));
      if (disponibles.length === 0) return;
      const ruta = disponibles[Math.floor(Math.random() * disponibles.length)];
      this._reproducirOneShotArchivo(ruta, 1.0, false, 'grito');
    }

    silencioAbsoluto(detenerOneShots = false, mantenerGritos = false) {
      this._detenerCanalesAmbiente(true);
      if (detenerOneShots) {
        for (const a of Array.from(this.oneShotsActivos)) {
          const tag = this.oneShotsProtegidos.get(a);
          if (tag === 'inicio' || tag === 'protegido') continue;
          if (mantenerGritos && tag === 'grito') continue;
          this._pausarAudioSuave(a);
          this.oneShotsActivos.delete(a);
          this.oneShotsProtegidos.delete(a);
        }
      }
    }

    alternarSilencio() {
      this.silenciado = !this.silenciado;
      if (this.silenciado) {
        this._detenerCanalesAmbiente(true);
        for (const a of Array.from(this.oneShotsActivos)) {
          this._pausarAudioSuave(a);
        }
        this.oneShotsActivos.clear();
        this.oneShotsProtegidos.clear();
      }
      return this.silenciado;
    }
  }

  SS.calcularAtenuacionSonidoEnemigo = calcularAtenuacionSonidoEnemigo;
  SS.motorAudio = new MotorAudio();
})(typeof globalThis !== 'undefined' ? globalThis : window);
