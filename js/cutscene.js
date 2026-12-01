/**
 * ============================================================================
 * PANTALLAS DE CARGA, FADE-OUT TIPO RESIDENT EVIL, CINEMÁTICA Y CONFIG (FILE:// SAFE)
 * ============================================================================
 */

(function (globalScope) {
  const SS = (globalScope.SinSalida = globalScope.SinSalida || {});

  async function leerFechaLanzamiento(idioma = 'es') {
    const traducir = (...args) => (SS.traducir ? SS.traducir(...args) : args[1]);
    const defecto = traducir(idioma, 'demo_fecha_defecto');

    try {
      // En file:// muchos navegadores bloquean fetch() local por CORS: usar respaldo inmediato sin errores
      if (typeof window !== 'undefined' && window.location && window.location.protocol === 'file:') {
        return defecto;
      }
      const resp = await fetch('./FECHA_LANZAMIENTO.txt', { cache: 'no-store' });
      if (!resp.ok) return defecto;
      const texto = await resp.text();
      const lineas = texto
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l.length > 0 && !l.startsWith('#'));
      return lineas.length > 0 ? lineas.join(' · ') : defecto;
    } catch {
      return defecto;
    }
  }

  async function leerSteamLink() {
    const defecto =
      typeof SS.CONFIG_BASE?.STEAM_LINK_DEFECTO === 'string'
        ? SS.CONFIG_BASE.STEAM_LINK_DEFECTO.trim()
        : '';

    try {
      if (typeof window !== 'undefined' && window.location && window.location.protocol === 'file:') {
        return defecto;
      }
      const resp = await fetch('./STEAM_LINK.txt', { cache: 'no-store' });
      if (!resp.ok) return defecto;
      const texto = await resp.text();
      const lineas = texto
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l.length > 0 && !l.startsWith('#'));
      return lineas.length > 0 ? lineas[0] : defecto;
    } catch {
      return defecto;
    }
  }

  async function leerCreatorConfig() {
    const base = SS.CONFIG_BASE?.CREATOR_CONFIG_DEFECTO || {
      creatorName: 'aln',
      creatorIcon: './assets/sprites/creator_icon.png',
    };
    try {
      if (typeof window !== 'undefined' && window.location && window.location.protocol === 'file:') {
        return { ...base };
      }
      const resp = await fetch('./CREATOR_CONFIG.json', { cache: 'no-store' });
      if (!resp.ok) return { ...base };
      const data = await resp.json();
      return {
        creatorName:
          typeof data?.creatorName === 'string' && data.creatorName.trim()
            ? data.creatorName.trim()
            : base.creatorName,
        creatorIcon:
          typeof data?.creatorIcon === 'string' && data.creatorIcon.trim()
            ? data.creatorIcon.trim()
            : base.creatorIcon,
      };
    } catch {
      return { ...base };
    }
  }

  class ControladorCarga {
    constructor() {
      this.el = document.getElementById('pantalla-carga');
      this.textoEl = document.getElementById('carga-texto');
      this.subEl = document.getElementById('carga-subtitulo');
      this.fadeEl = document.getElementById('fade-transicion');
      this.activa = false;
      this.restante = 0;
      this.alTerminar = null;
      this._fadeTimer = null;
      this._inicioTimer = null;
    }

    iniciar(titulo, subtitulo, duracionSeg, alTerminar) {
      this.activa = true;
      this.restante = duracionSeg;
      this.alTerminar = alTerminar;

      if (this.textoEl) this.textoEl.textContent = titulo || '';
      if (this.subEl) this.subEl.textContent = subtitulo || '';
      const caja = this.el?.querySelector('.carga-caja');
      if (caja) {
        caja.style.animation = 'none';
        void caja.offsetWidth;
        caja.style.animation = '';
      }
      this.el?.classList.remove('oculto');
    }

    dispararFadeInRapido() {
      if (!this.fadeEl) return;
      if (this._fadeTimer) clearTimeout(this._fadeTimer);
      this.fadeEl.classList.remove('oculto', 'fade-activo', 'fade-negro-activo', 'fade-inicio-re');
      void this.fadeEl.offsetWidth;
      this.fadeEl.classList.add('fade-activo');
      this._fadeTimer = setTimeout(() => {
        this.fadeEl?.classList.add('oculto');
        this.fadeEl?.classList.remove('fade-activo');
      }, 1260);
    }

    dispararFadeNegro() {
      if (!this.fadeEl) return;
      if (this._fadeTimer) clearTimeout(this._fadeTimer);
      this.fadeEl.classList.remove('oculto', 'fade-activo', 'fade-negro-activo', 'fade-inicio-re');
      void this.fadeEl.offsetWidth;
      this.fadeEl.classList.add('fade-negro-activo');
      this._fadeTimer = setTimeout(() => {
        this.fadeEl?.classList.add('oculto');
        this.fadeEl?.classList.remove('fade-negro-activo');
      }, 960);
    }

    /**
     * Fade-out gradual a negro tras el golpe metálico fuerte con eco (tipo Resident Evil).
     */
    dispararFadeOutInicio(duracionMs, alCompletar) {
      if (!this.fadeEl) {
        alCompletar?.();
        return;
      }
      if (this._inicioTimer) clearTimeout(this._inicioTimer);
      if (this._fadeTimer) clearTimeout(this._fadeTimer);
      this.fadeEl.classList.remove('oculto', 'fade-activo', 'fade-negro-activo', 'fade-inicio-re');
      this.fadeEl.style.animationDuration = `${duracionMs}ms`;
      void this.fadeEl.offsetWidth;
      this.fadeEl.classList.add('fade-inicio-re');
      this._inicioTimer = setTimeout(() => {
        this.fadeEl?.classList.remove('fade-inicio-re');
        this.fadeEl?.style.removeProperty('animation-duration');
        alCompletar?.();
      }, duracionMs);
    }

    actualizar(dt) {
      if (!this.activa) return;
      this.restante -= dt;
      if (this.restante <= 0) {
        this.activa = false;
        this.el?.classList.add('oculto');
        this.dispararFadeInRapido();
        const cb = this.alTerminar;
        this.alTerminar = null;
        if (cb) cb();
      }
    }

    cancelar() {
      this.activa = false;
      this.alTerminar = null;
      this.el?.classList.add('oculto');
      if (this._fadeTimer) clearTimeout(this._fadeTimer);
      if (this._inicioTimer) clearTimeout(this._inicioTimer);
      this.fadeEl?.classList.add('oculto');
      this.fadeEl?.classList.remove('fade-activo', 'fade-negro-activo', 'fade-inicio-re');
      this.fadeEl?.style.removeProperty('animation-duration');
    }
  }

  class ControladorCinematica {
    constructor(alFinalizar) {
      this.el = document.getElementById('pantalla-cinematica');
      this.canvas = document.getElementById('cinematica-canvas');
      this.textoEl = document.getElementById('cinematica-texto');
      this.btnOmitir = document.getElementById('btn-omitir-cinematica');
      this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
      if (this.ctx) this.ctx.imageSmoothingEnabled = false;

      this.alFinalizar = alFinalizar;
      this.activa = false;
      this.tieneOsito = false;
      this.tiempo = 0;
      this.idioma = 'es';
      this.duracionTotal = 28.8;
      this._jumpscareDisparado = false;

      // Multitud de siluetas negras altas observando entre la niebla
      this.multitud = [
        { x: 58, y: 142, esc: 26, delay: 0.04 },
        { x: 96, y: 132, esc: 25, delay: 0.12 },
        { x: 134, y: 146, esc: 28, delay: 0.2 },
        { x: 174, y: 130, esc: 26, delay: 0.28 },
        { x: 214, y: 144, esc: 27, delay: 0.36 },
        { x: 256, y: 132, esc: 26, delay: 0.44 },
        { x: 298, y: 145, esc: 28, delay: 0.52 },
        { x: 338, y: 130, esc: 27, delay: 0.6 },
        { x: 378, y: 142, esc: 26, delay: 0.68 },
        { x: 418, y: 134, esc: 27, delay: 0.76 },
      ];

      this.btnOmitir?.addEventListener('click', () => {
        this.terminar();
      });
    }

    iniciar(idioma = 'es', tieneOsito = false) {
      this.idioma = idioma;
      this.tieneOsito = Boolean(tieneOsito);
      this.activa = true;
      this.tiempo = 0;
      this.duracionTotal = 28.8;
      this._jumpscareDisparado = false;
      this.el?.classList.remove('oculto');
      SS.motorAudio?.silencioAbsoluto(false);
      this._dibujarFrame();
    }

    actualizar(dt) {
      if (!this.activa) return;
      const traducir = (...args) => (SS.traducir ? SS.traducir(...args) : args[1]);
      this.tiempo += dt;

      if (this.tiempo >= 22.2 && !this._jumpscareDisparado) {
        this._jumpscareDisparado = true;
        SS.motorAudio?.reproducirJumpscareFinal?.(() => this.terminar());
      }

      let claveTexto = '';
      if (this.tiempo < 4.4) claveTexto = 'cine_ext_1';
      else if (this.tiempo < 9.0) claveTexto = 'cine_ext_2';
      else if (this.tiempo < 13.8) claveTexto = 'cine_ext_3';
      else if (this.tiempo < 17.8) claveTexto = 'cine_ext_4';
      else if (this.tiempo < 22.2) claveTexto = 'cine_ext_5';

      if (this.textoEl) {
        this.textoEl.textContent = claveTexto ? traducir(this.idioma, claveTexto) : '';
      }

      this._dibujarFrame();

      if (this.tiempo >= this.duracionTotal) {
        this.terminar();
      }
    }

    /**
     * Silueta negra alta y delgada idéntica a las del aula del menú principal:
     * cabeza ovalada negra (#000), hombros/brazos largos delgados y ojos blancos ovalados (SIN dientes).
     */
    _dibujarSiluetaQuieta(ctx, x, y, tam, rotacionMirada, ojosVisibles = true, espasmo = 0) {
      ctx.save();
      ctx.translate(Math.round(x + espasmo), Math.round(y));
      const s = tam / 44;
      ctx.scale(s, s);

      ctx.fillStyle = 'rgba(0,0,0,0.88)';
      ctx.fillRect(-13, 22, 26, 4);

      // Torso y hombros de uniforme escolar negro absoluto
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.moveTo(-13, 24);
      ctx.lineTo(-10.5, -17);
      ctx.lineTo(10.5, -17);
      ctx.lineTo(13, 24);
      ctx.closePath();
      ctx.fill();

      // Brazos rígidos pegados al costado
      ctx.fillRect(-14, -14, 3.8, 33);
      ctx.fillRect(10.2, -14, 3.8, 33);

      // Cuello delgado y cabeza ovalada alargada totalmente negra
      ctx.fillRect(-3.4, -30, 6.8, 15);
      ctx.beginPath();
      ctx.ellipse(0, -39, 10, 13, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 0.9;
      ctx.stroke();

      if (ojosVisibles) {
        const fx = Math.cos(rotacionMirada) * 1.4;
        const fy = Math.sin(rotacionMirada) * 0.9;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(-4.1 + fx * 0.5, -40 + fy * 0.4, 3.1, 4.0, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(4.1 + fx * 0.5, -40 + fy * 0.4, 3.1, 4.0, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#141414';
        ctx.fillRect(Math.round(-4.2 + fx), Math.round(-40 + fy), 1.4, 1.4);
        ctx.fillRect(Math.round(3.8 + fx), Math.round(-40 + fy), 1.4, 1.4);
      }
      ctx.restore();
    }

    _dibujarPrimerPlanoNina(ctx, w, h, local) {
      ctx.fillStyle = '#030303';
      ctx.fillRect(0, 0, w, h);

      const cx = Math.round(w * 0.5);
      const cy = Math.round(h * 0.49);
      const temblorX = Math.sin(local * 19) > 0.72 ? 1 : 0;
      const temblorY = Math.cos(local * 15) * 0.6;

      // Halo tenue nocturno para recortar la silueta sin bordes rectangulares
      const halo = ctx.createRadialGradient(cx, cy - 8, 14, cx, cy - 8, 135);
      halo.addColorStop(0, 'rgba(72,72,72,0.42)');
      halo.addColorStop(1, 'rgba(3,3,3,0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, w, h);

      // Hombros encogidos y cuello marinero del uniforme
      ctx.fillStyle = '#111111';
      ctx.beginPath();
      ctx.moveTo(cx - 98, h);
      ctx.quadraticCurveTo(cx - 68, cy + 56, cx - 34, cy + 52);
      ctx.lineTo(cx + 34, cy + 52);
      ctx.quadraticCurveTo(cx + 68, cy + 56, cx + 98, h);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#e0e0e0';
      ctx.beginPath();
      ctx.moveTo(cx - 34, cy + 52);
      ctx.lineTo(cx, cy + 82);
      ctx.lineTo(cx + 34, cy + 52);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#222222';
      ctx.fillRect(cx - 3, cy + 64, 6, 13);

      ctx.save();
      ctx.translate(temblorX, temblorY);

      // Cabello largo orgánico cayendo alrededor de hombros y mejillas
      ctx.fillStyle = '#070707';
      ctx.beginPath();
      ctx.ellipse(cx, cy - 10, 58, 68, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx - 58, cy - 10);
      ctx.quadraticCurveTo(cx - 64, cy + 48, cx - 50, cy + 92);
      ctx.lineTo(cx + 50, cy + 92);
      ctx.quadraticCurveTo(cx + 64, cy + 48, cx + 58, cy - 10);
      ctx.closePath();
      ctx.fill();

      // Cuello frágil sombreado
      ctx.fillStyle = '#ababab';
      ctx.fillRect(cx - 11, cy + 36, 22, 22);
      ctx.fillStyle = '#737373';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 42, 14, 7, 0, 0, Math.PI);
      ctx.fill();

      // Rostro pálido ovalado con sombra lateral y ojeras
      ctx.fillStyle = '#e2e2e2';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 48);
      ctx.bezierCurveTo(cx + 42, cy - 48, cx + 40, cy + 16, cx + 18, cy + 38);
      ctx.quadraticCurveTo(cx, cy + 49, cx - 18, cy + 38);
      ctx.bezierCurveTo(cx - 40, cy + 16, cx - 42, cy - 48, cx, cy - 48);
      ctx.fill();

      ctx.fillStyle = 'rgba(40,40,40,0.22)';
      ctx.beginPath();
      ctx.ellipse(cx - 24, cy + 14, 10, 22, 0.25, 0, Math.PI * 2);
      ctx.ellipse(cx + 24, cy + 14, 10, 22, -0.25, 0, Math.PI * 2);
      ctx.fill();

      // Mechones laterales de cabello sobre las mejillas y flequillo irregular
      ctx.fillStyle = '#060606';
      ctx.beginPath();
      ctx.moveTo(cx - 44, cy - 52);
      ctx.lineTo(cx + 44, cy - 52);
      ctx.lineTo(cx + 46, cy + 48);
      ctx.quadraticCurveTo(cx + 36, cy + 28, cx + 33, cy - 14);
      ctx.lineTo(cx + 22, cy - 30);
      ctx.lineTo(cx + 12, cy - 16);
      ctx.lineTo(cx + 2, cy - 31);
      ctx.lineTo(cx - 10, cy - 15);
      ctx.lineTo(cx - 22, cy - 30);
      ctx.lineTo(cx - 33, cy - 14);
      ctx.quadraticCurveTo(cx - 36, cy + 28, cx - 46, cy + 48);
      ctx.closePath();
      ctx.fill();

      // Moño blanco nítido en el costado izquierdo del pelo
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - 48, cy - 52, 13, 6);
      ctx.fillRect(cx - 44, cy - 46, 5, 5);

      // Cejas tensas, ojeras oscuras, ojos abiertos temblando y mini lágrimas de miedo y pánico
      const pupX = Math.round(Math.sin(local * 1.4) * 3.5);
      for (let i = 0; i < 2; i++) {
        const lado = i === 0 ? -1 : 1;
        const ex = cx + lado * 16;
        ctx.fillStyle = '#242424';
        ctx.fillRect(ex - 10, cy - 21, 20, 2);
        ctx.fillStyle = 'rgba(30,30,30,0.35)';
        ctx.beginPath();
        ctx.ellipse(ex, cy - 5, 11, 8, 0, 0, Math.PI);
        ctx.fill();

        ctx.fillStyle = '#0b0b0b';
        ctx.beginPath();
        ctx.ellipse(ex, cy - 11, 10, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(ex, cy - 11, 8.5, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#040404';
        ctx.beginPath();
        ctx.arc(ex + pupX * 0.7, cy - 11, 2.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ex + pupX * 0.7 - 1, cy - 12, 1, 1);

        // Acumulación cristalina de lágrima en el párpado inferior + gotitas rodando por la mejilla
        const tx = ex - lado * 4;
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.fillRect(tx - 1, cy - 7, 3, 2);
        ctx.fillStyle = 'rgba(215,215,215,0.58)';
        ctx.fillRect(tx, cy - 5, 1, 16);

        const lagrimaA = (local * 0.62 + i * 0.45) % 1;
        const lagrimaB = (local * 0.62 + i * 0.45 + 0.5) % 1;
        const dyA = cy - 4 + lagrimaA * 24;
        const dyB = cy - 4 + lagrimaB * 21;

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(tx), Math.round(dyA), 2, 3);
        ctx.fillStyle = 'rgba(240,240,240,0.85)';
        ctx.fillRect(Math.round(tx + lado * 2), Math.round(dyB), 2, 2);
      }

      // Nariz mínima y boca pequeña temblando entreabierta
      ctx.fillStyle = '#626262';
      ctx.fillRect(cx - 1, cy + 3, 2, 7);
      ctx.fillRect(cx - 2, cy + 10, 4, 1);
      ctx.fillStyle = '#181818';
      ctx.fillRect(cx - 7, cy + 21, 14, 2);
      ctx.fillStyle = '#484848';
      ctx.fillRect(cx - 4, cy + 24, 8, 1);

      // Vapor tenue de respiración nocturna
      const vProg = (local * 0.45) % 1;
      ctx.fillStyle = `rgba(255,255,255,${((1 - vProg) * 0.16).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(cx + 8 + vProg * 14, cy + 27 - vProg * 12, 8 + vProg * 10, 4 + vProg * 6, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    /**
     * Escena 5: Tres siluetas negras altas del menú emergiendo quietas de la oscuridad
     * clavando sus ojos blancos en la protagonista (cero dientes).
     */
    _dibujarSiluetasPrimerPlanoMenu(ctx, w, h, local) {
      ctx.fillStyle = '#020202';
      ctx.fillRect(0, 0, w, h);

      const siluetas = [
        { cx: Math.round(w * 0.22), cy: Math.round(h * 0.72), tam: 108, aparecer: 0.0 },
        { cx: Math.round(w * 0.5), cy: Math.round(h * 0.68), tam: 132, aparecer: 1.0 },
        { cx: Math.round(w * 0.78), cy: Math.round(h * 0.73), tam: 112, aparecer: 2.0 },
      ];

      for (let i = 0; i < siluetas.length; i++) {
        const s = siluetas[i];
        const alfa = Math.max(0, Math.min(1, (local - s.aparecer) / 1.3));
        if (alfa <= 0.02) continue;

        ctx.save();
        ctx.globalAlpha = alfa;

        const halo = ctx.createRadialGradient(s.cx, s.cy - 44, 14, s.cx, s.cy - 44, 92);
        halo.addColorStop(0, 'rgba(68,68,68,0.38)');
        halo.addColorStop(1, 'rgba(2,2,2,0)');
        ctx.fillStyle = halo;
        ctx.fillRect(s.cx - 96, s.cy - 140, 192, 184);

        const rot = Math.atan2(h - s.cy, w / 2 - s.cx);
        this._dibujarSiluetaQuieta(ctx, s.cx, s.cy, s.tam, rot, true, 0);
        ctx.restore();
      }
    }

    _dibujarJumpscareSilueta(ctx, w, h, local) {
      const flash = Math.floor(local * 42) % 3 === 0;
      ctx.fillStyle = flash ? '#111111' : '#000000';
      ctx.fillRect(0, 0, w, h);

      // Se abalanza rapidísimo hacia la pantalla con espasmos de cabeza no humanos y glitches
      const progreso = Math.max(0, Math.min(1, local / 0.85));
      const zoom = 0.72 + Math.pow(progreso, 0.58) * 1.48;
      const sx = Math.round((Math.random() - 0.5) * 24);
      const sy = Math.round((Math.random() - 0.5) * 18);
      const rotSnap =
        (Math.random() > 0.35 ? (Math.random() - 0.5) * 0.42 : Math.sin(local * 52) * 0.28);

      ctx.save();
      ctx.translate(Math.round(w / 2 + sx), Math.round(h / 2 + 12 + sy));
      ctx.scale(zoom, zoom);
      ctx.rotate(rotSnap);

      // Halo oscuro detrás de los hombros/cuello
      ctx.fillStyle = '#060606';
      ctx.beginPath();
      ctx.moveTo(-110, 170);
      ctx.lineTo(-76, 38);
      ctx.lineTo(76, 38);
      ctx.lineTo(110, 170);
      ctx.closePath();
      ctx.fill();

      // Cuello alargado tenso con sombras sucias
      ctx.fillStyle = '#9a9a9a';
      ctx.fillRect(-16, 22, 32, 34);

      // Cabello largo oscuro despeinado rodeando el rostro pálido
      ctx.fillStyle = '#030303';
      ctx.beginPath();
      ctx.ellipse(0, -10, 68, 86, 0, 0, Math.PI * 2);
      ctx.fill();

      // Cara cadavérica pálida estirada verticalmente
      ctx.fillStyle = flash ? '#ededed' : '#dcdcdc';
      ctx.beginPath();
      ctx.moveTo(0, -76);
      ctx.bezierCurveTo(52, -74, 50, -8, 40, 44);
      ctx.quadraticCurveTo(22, 82, 0, 86);
      ctx.quadraticCurveTo(-22, 82, -40, 44);
      ctx.bezierCurveTo(-50, -8, -52, -74, 0, -76);
      ctx.fill();

      // Sombreado profundo en mejillas y pómulos hundidos
      ctx.fillStyle = 'rgba(20, 20, 20, 0.34)';
      ctx.beginPath();
      ctx.ellipse(-30, 8, 12, 26, 0.22, 0, Math.PI * 2);
      ctx.ellipse(30, 8, 12, 26, -0.22, 0, Math.PI * 2);
      ctx.fill();

      // Ojos ENORMES completamente negros vacíos (CERO pupilas, CERO brillos, CERO detalles)
      ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
      ctx.beginPath();
      ctx.ellipse(-21, -24, 19, 25, -0.06, 0, Math.PI * 2);
      ctx.ellipse(21, -24, 19, 25, 0.06, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.ellipse(-21, -25, 16, 23, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(21, -25, 16, 23, 0.05, 0, Math.PI * 2);
      ctx.fill();

      // Nariz mínima demacrada
      ctx.fillStyle = '#181818';
      ctx.fillRect(-3, -2, 2, 6);
      ctx.fillRect(1, -2, 2, 6);

      // Boca abierta hacia abajo de forma EXAGERADA y ENORME, completamente negra y vacía (SIN DIENTES)
      const estiramientoBoca = 1 + Math.min(0.45, local * 0.6);
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.moveTo(-21, 14);
      ctx.quadraticCurveTo(0, 6, 21, 14);
      ctx.bezierCurveTo(28, 36 * estiramientoBoca, 22, 74 * estiramientoBoca, 0, 78 * estiramientoBoca);
      ctx.bezierCurveTo(-22, 74 * estiramientoBoca, -28, 36 * estiramientoBoca, -21, 14);
      ctx.closePath();
      ctx.fill();

      // Grietas/venas oscuras en bordes de la boca sin añadir dientes
      ctx.strokeStyle = '#1a1a1a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-21, 16);
      ctx.lineTo(-27, 25);
      ctx.moveTo(21, 16);
      ctx.lineTo(27, 25);
      ctx.stroke();

      ctx.restore();

      // Glitches horizontales agresivos y desgarro de frame CRT
      for (let i = 0; i < 10; i++) {
        const fy = Math.floor(Math.random() * (h - 10));
        const fh = Math.floor(2 + Math.random() * 10);
        const dx = Math.round((Math.random() - 0.5) * 42);
        ctx.drawImage(this.canvas, 0, fy, w, fh, dx, fy, w, fh);
      }
      ctx.fillStyle = flash ? 'rgba(255,255,255,0.34)' : 'rgba(255,255,255,0.14)';
      for (let i = 0; i < 7; i++) {
        ctx.fillRect(0, Math.floor(Math.random() * h), w, 2);
      }
    }

    _dibujarReflejoCharco(ctx, w, h, local) {
      ctx.fillStyle = '#070707';
      ctx.fillRect(0, 0, w, h);

      // Asfalto mojado bajo sus zapatos + espejo negro del charco
      ctx.fillStyle = '#111111';
      ctx.fillRect(0, 56, w, h - 56);

      const cx = Math.round(w / 2);
      const cy = Math.round(h * 0.56);

      // Charco ovalado con reflejo frío
      ctx.fillStyle = '#040404';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 148, 62, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Ondas lentas sobre el agua
      const wave = (local * 0.7) % 1;
      ctx.strokeStyle = `rgba(255,255,255,${((1 - wave) * 0.16).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 4, 34 + wave * 64, 14 + wave * 24, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Siluetas inclinándose en el reflejo detrás de ella
      const silRef = [
        { rx: cx - 64, ry: cy - 10, esc: 52 },
        { rx: cx + 2, ry: cy - 18, esc: 64 },
        { rx: cx + 66, ry: cy - 8, esc: 54 },
      ];
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy, 144, 58, 0, 0, Math.PI * 2);
      ctx.clip();
      for (const sr of silRef) {
        this._dibujarSiluetaQuieta(ctx, sr.rx, sr.ry + 24, sr.esc, Math.PI / 2, true, 0);
      }
      ctx.restore();

      // Zapatitos de la protagonista al borde superior del charco
      ctx.fillStyle = '#dedede';
      ctx.fillRect(cx - 10, cy - 58, 7, 11);
      ctx.fillRect(cx + 3, cy - 58, 7, 11);
      ctx.fillStyle = '#050505';
      ctx.fillRect(cx - 11, cy - 49, 8, 5);
      ctx.fillRect(cx + 3, cy - 49, 8, 5);
    }

    _dibujarNiebla(ctx, w, h, t, densidad = 1) {
      for (let i = 0; i < 6; i++) {
        const y = 78 + i * 28;
        const cx = w * 0.5 + Math.sin(t * (0.45 + i * 0.08) + i * 1.7) * 34 + (i % 2 === 0 ? -40 : 40);
        const rx = 175;
        const ry = 22;
        ctx.save();
        ctx.translate(cx, y);
        ctx.scale(1, ry / rx);
        const grad = ctx.createRadialGradient(0, 0, 8, 0, 0, rx);
        grad.addColorStop(0, `rgba(218, 218, 218, ${(0.075 * densidad).toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(218, 218, 218, ${(0.032 * densidad).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(218, 218, 218, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    _dibujarCallejonExterior(ctx, w, h, t, mostrarCarteles = true) {
      // Cielo nocturno nublado y asfalto mojado del callejón trasero
      ctx.fillStyle = '#070707';
      ctx.fillRect(0, 0, w, 128);
      ctx.fillStyle = '#121212';
      ctx.fillRect(0, 128, w, h - 128);
      ctx.fillStyle = '#242424';
      ctx.fillRect(0, 126, w, 3);

      // Edificios laterales encerrando el callejón en perspectiva
      ctx.fillStyle = '#0c0c0c';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(132, 34);
      ctx.lineTo(132, 132);
      ctx.lineTo(0, 186);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w, 0);
      ctx.lineTo(348, 34);
      ctx.lineTo(348, 132);
      ctx.lineTo(w, 186);
      ctx.closePath();
      ctx.fill();

      // Postes de luz y halo difuso sin bordes rectangulares
      ctx.fillStyle = '#252525';
      ctx.fillRect(102, 26, 4, 114);
      ctx.fillRect(102, 26, 18, 3);
      const cone = ctx.createRadialGradient(118, 36, 4, 118, 112, 128);
      cone.addColorStop(0, 'rgba(235,235,235,0.22)');
      cone.addColorStop(0.55, 'rgba(235,235,235,0.07)');
      cone.addColorStop(1, 'rgba(235,235,235,0)');
      ctx.fillStyle = cone;
      ctx.fillRect(0, 0, w, h);

      if (mostrarCarteles) {
        const parpA = Math.sin(t * 7.2) > -0.78 ? 1 : 0.42;
        const parpB = Math.cos(t * 5.9) > -0.72 ? 1 : 0.35;

        // Letrero iluminado de COMISARÍA (izquierda)
        ctx.fillStyle = '#141414';
        ctx.fillRect(28, 42, 86, 20);
        ctx.strokeStyle = `rgba(242,242,242,${(0.85 * parpA).toFixed(2)})`;
        ctx.lineWidth = 1.4;
        ctx.strokeRect(28, 42, 86, 20);
        ctx.fillStyle = `rgba(248,248,248,${(0.92 * parpA).toFixed(2)})`;
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('COMISARÍA', 71, 52);

        // Letrero iluminado de CAFETERÍA (derecha)
        ctx.fillStyle = '#141414';
        ctx.fillRect(366, 46, 86, 20);
        ctx.strokeStyle = `rgba(242,242,242,${(0.85 * parpB).toFixed(2)})`;
        ctx.strokeRect(366, 46, 86, 20);
        ctx.fillStyle = `rgba(248,248,248,${(0.92 * parpB).toFixed(2)})`;
        ctx.fillText('CAFETERÍA', 409, 56);
      }

      // Reflejo en asfalto mojado
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.beginPath();
      ctx.ellipse(240, 198, 86, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    _dibujarFrame() {
      if (!this.ctx || !this.canvas) return;
      const dibujarSpriteOPlaceholder = SS.dibujarSpriteOPlaceholder;
      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;
      const t = this.tiempo;

      ctx.fillStyle = '#030303';
      ctx.fillRect(0, 0, w, h);

      if (t < 4.4) {
        // Escena 1: Sale por la puerta trasera al callejón nocturno cubierto de niebla
        const paso = Math.min(1, t / 4.2);
        this._dibujarCallejonExterior(ctx, w, h, t, false);
        // Marco de puerta trasera abierta detrás de ella
        ctx.fillStyle = '#181818';
        ctx.fillRect(212, 74, 56, 56);
        ctx.fillStyle = '#050505';
        ctx.fillRect(218, 80, 44, 50);

        const py = 148 + paso * 46;
        dibujarSpriteOPlaceholder?.(ctx, 'player', w / 2, py, 24, {
          tiempo: t,
          paso: t * 2.5,
          panico: 28,
          dirY: 1,
        });
        if (this.tieneOsito) {
          dibujarSpriteOPlaceholder?.(ctx, 'osito', w / 2 + 10, py - 2, 12, { tiempo: t });
        }
        this._dibujarNiebla(ctx, w, h, t, 1.15);
      } else if (t < 9.0) {
        // Escena 2: Letreros distantes de COMISARÍA y CAFETERÍA parpadeando entre la niebla
        this._dibujarCallejonExterior(ctx, w, h, t, true);
        const py = 196;
        dibujarSpriteOPlaceholder?.(ctx, 'player', w / 2, py, 26, {
          tiempo: t,
          panico: 36,
          dirY: -1,
        });
        if (this.tieneOsito) {
          dibujarSpriteOPlaceholder?.(ctx, 'osito', w / 2 + 11, py - 2, 13, { tiempo: t });
        }
        this._dibujarNiebla(ctx, w, h, t, 1.3);
      } else if (t < 13.8) {
        // Escena 3: Mirando asustada hacia izquierda y derecha en la acera húmeda (abrazando el osito si lo lleva)
        const local = t - 9.0;
        const miraX = Math.sin(local * 1.9);
        this._dibujarCallejonExterior(ctx, w, h, t, true);
        const py = 196;
        dibujarSpriteOPlaceholder?.(ctx, 'player', w / 2, py, 29, {
          tiempo: t,
          panico: 52,
          dirX: miraX,
          dirY: 0.2,
          respiracion: (Math.sin(t * 4) + 1) * 0.4,
        });
        if (this.tieneOsito) {
          dibujarSpriteOPlaceholder?.(ctx, 'osito', w / 2 + miraX * 3, py - 1, 14, { tiempo: t });
        }
        this._dibujarNiebla(ctx, w, h, t, 1.35);
      } else if (t < 17.8) {
        // Escena 4: Crujido seco detrás de la puerta — la niña gira lentamente la cabeza hacia atrás
        const local = t - 13.8;
        this._dibujarCallejonExterior(ctx, w, h, t, false);
        ctx.fillStyle = '#080808';
        ctx.fillRect(204, 70, 72, 62);
        ctx.strokeStyle = '#686868';
        ctx.lineWidth = 2;
        ctx.strokeRect(204, 70, 72, 62);

        const py = 190;
        dibujarSpriteOPlaceholder?.(ctx, 'player', w / 2, py, 30, {
          tiempo: t,
          panico: 72,
          dirY: -1,
        });
        if (this.tieneOsito) {
          dibujarSpriteOPlaceholder?.(ctx, 'osito', w / 2 + 11, py - 1, 14, { tiempo: t });
        }
        if (local > 1.4) {
          ctx.fillStyle = 'rgba(255,255,255,0.86)';
          ctx.fillRect(236, 98, 2, 2);
          ctx.fillRect(243, 98, 2, 2);
        }
        this._dibujarNiebla(ctx, w, h, t, 1.45);
      } else if (t < 22.2) {
        // Escena 5: Primera persona mirando hacia atrás y barriendo el callejón envuelto en niebla
        const local = t - 17.8;
        const paneoX = Math.round(Math.sin(local * 1.55) * 44);
        ctx.fillStyle = '#050505';
        ctx.fillRect(0, 0, w, h);

        ctx.save();
        ctx.translate(paneoX, 0);
        this._dibujarCallejonExterior(ctx, w, h, t, false);
        ctx.fillStyle = '#0a0a0a';
        ctx.fillRect(200, 62, 80, 68);
        const acercamiento = Math.max(0, Math.min(1, (local - 1.5) / 2.6));
        if (acercamiento > 0.08) {
          const tamSil = Math.round(48 + acercamiento * 86);
          this._dibujarSiluetaQuieta(ctx, w / 2, 134 + acercamiento * 26, tamSil, Math.PI / 2, true, 0);
        }
        ctx.restore();
        this._dibujarNiebla(ctx, w, h, t, 1.6);
      } else {
        // Screamer violento sin dientes sincronizado con Audio
        this._dibujarJumpscareSilueta(ctx, w, h, t - 22.2);
      }

      // Granulado crudo silencioso
      ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
      for (let i = 0; i < 84; i++) {
        ctx.fillRect(Math.floor(Math.random() * w), Math.floor(Math.random() * h), 2, 1);
      }
    }

    terminar() {
      if (!this.activa) return;
      this.activa = false;
      this.el?.classList.add('oculto');
      SS.motorAudio?.silencioAbsoluto(false);
      if (this.alFinalizar) this.alFinalizar();
    }

    cancelar() {
      this.activa = false;
      this.el?.classList.add('oculto');
    }
  }

  Object.assign(SS, {
    leerFechaLanzamiento,
    leerSteamLink,
    leerCreatorConfig,
    ControladorCarga,
    ControladorCinematica,
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
