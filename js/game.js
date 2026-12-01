/**
 * ============================================================================
 * NÚCLEO DEL JUEGO "SIN SALIDA":
 * - Fondo del menú: Aula de noche en 1ª persona con pupitres, pizarra y muchas
 *   siluetas negras quietas mirando fijo al jugador (movimiento sutil de cámara)
 * - Protagonista de pocos píxeles clara, píldoras pequeñas inequívocas,
 *   inhaladores claros, icono propio de checkpoint y 5 monstruos aterradores
 * - Puertas bloqueadas con colisión firme + anti re-entrada rápida + avance de un solo sentido
 * - Variedad ligera en salas (notas/garabatos, interruptores, manchas y pupitres)
 * ============================================================================
 */

(function (globalScope) {
  const SS = (globalScope.SinSalida = globalScope.SinSalida || {});
  const getConfig = () => SS.CONFIG_BASE;
  const traducir = (...args) => (SS.traducir ? SS.traducir(...args) : args[1]);

  // ============================================================================
  // 1. CARGA AUTOMÁTICA DE SPRITES + PLACEHOLDERS PS1 B&N
  // ============================================================================

  const registroSprites = {};
  let spritesIniciados = false;

  function asegurarRegistro() {
    const cfg = getConfig();
    if (!cfg) return;
    for (const clave of Object.keys(cfg.RUTAS_SPRITES)) {
      if (!registroSprites[clave]) {
        registroSprites[clave] = { img: null, cargado: false, fallido: false };
      }
    }
  }

  function cargarImagenSprite(entrada, ruta) {
    if (!entrada || !ruta) return;
    try {
      const img = new Image();
      img.onload = () => {
        if (img.naturalWidth > 0 && img.naturalHeight > 0) {
          entrada.img = img;
          entrada.cargado = true;
          entrada.fallido = false;
        } else {
          entrada.fallido = true;
        }
      };
      img.onerror = () => {
        entrada.cargado = false;
        entrada.fallido = true;
      };
      img.src = ruta;
    } catch {
      entrada.cargado = false;
      entrada.fallido = true;
    }
  }

  function cargarSprites() {
    if (spritesIniciados) return;
    spritesIniciados = true;
    asegurarRegistro();
    const cfg = getConfig();
    if (!cfg || typeof Image === 'undefined') return;

    const esFile =
      typeof window !== 'undefined' &&
      window.location &&
      window.location.protocol === 'file:';

    if (!esFile && typeof fetch === 'function') {
      fetch('./assets/sprites/manifest.json', { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          const disponibles = new Set(Array.isArray(data?.archivos) ? data.archivos : []);
          for (const [clave, ruta] of Object.entries(cfg.RUTAS_SPRITES)) {
            const nombreArchivo = String(ruta).split('/').pop();
            if (disponibles.has(nombreArchivo)) {
              cargarImagenSprite(registroSprites[clave], ruta);
            }
          }
        })
        .catch(() => {
          // Sin sprites personalizados: placeholders PS1 activos sin 404
        });
      return;
    }

    for (const [clave, ruta] of Object.entries(cfg.RUTAS_SPRITES)) {
      cargarImagenSprite(registroSprites[clave], ruta);
    }
  }

  /**
   * Dibuja una silueta negra completamente quieta (#000) con dos ojos blancos fijos.
   * Usada en el aula nocturna del menú (sin animación corporal).
   */
  /**
   * Dibuja una silueta negra de estudiante/profesor (#000) con dos ojos blancos fijos.
   * Las mesas quedan fijas; aquí solo aplicamos un leve desplazamiento/presión sutil.
   */
  function dibujarSiluetaQuieta(ctx, cx, cy, escala, opts = {}) {
    const mirandoAlumno = opts.mirandoAlumno !== false;
    const dx = opts.desfaseX || 0;
    const dy = opts.desfaseY || 0;
    const inclinar = opts.inclinar || 0;

    ctx.save();
    ctx.translate(Math.round(cx + dx), Math.round(cy + dy));
    ctx.scale(escala, escala);

    // Halo negativo muy tenue para separar hombros y cráneo de la oscuridad sin perder el negro absoluto
    const contornoGlow = ctx.createRadialGradient(0, -14, 6, 0, -14, 34);
    contornoGlow.addColorStop(0, 'rgba(255,255,255,0.08)');
    contornoGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = contornoGlow;
    ctx.fillRect(-30, -48, 60, 74);

    // Torso y hombros estrechos de uniforme escolar negro absoluto
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.moveTo(-13.5, 25);
    ctx.lineTo(-11 + inclinar * 1.4, -17);
    ctx.lineTo(11 + inclinar * 1.4, -17);
    ctx.lineTo(13.5, 25);
    ctx.closePath();
    ctx.fill();

    // Solapa / cuello escolar apenas insinuado con trazo gris oscuro
    ctx.strokeStyle = 'rgba(255,255,255,0.09)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-5 + inclinar, -16.5);
    ctx.lineTo(inclinar, -9);
    ctx.lineTo(5 + inclinar, -16.5);
    ctx.stroke();

    // Brazos rígidos anormalmente largos pegados al costado
    ctx.fillStyle = '#000000';
    ctx.fillRect(Math.round(-14.5 + inclinar), -15, 3.8, 35);
    ctx.fillRect(Math.round(10.7 + inclinar), -15, 3.8, 35);

    // Cuello delgado con ladeo antinatural
    ctx.save();
    ctx.translate(inclinar * 1.6, -17);
    ctx.rotate(inclinar * 0.05);

    ctx.fillStyle = '#000000';
    ctx.fillRect(-3.2, -14, 6.4, 16);

    // Cabeza ovalada alargada totalmente negra
    ctx.beginPath();
    ctx.ellipse(0, -23, 10.2, 13.6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Contorno sutil frío para recortar la silueta
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 0.8;
    ctx.stroke();

    // Cuencas sombreadas y dos ojos blancos clavados mirando fijo
    const ojoW = mirandoAlumno ? 3.0 : 3.6;
    const ojoH = mirandoAlumno ? 3.9 : 4.5;
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.ellipse(-4.2, -23.5, ojoW + 1.1, ojoH + 1.0, 0, 0, Math.PI * 2);
    ctx.ellipse(4.2, -23.5, ojoW + 1.1, ojoH + 1.0, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-4.2, -23.5, ojoW, ojoH, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(4.2, -23.5, ojoW, ojoH, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pupila diminuta fija
    ctx.fillStyle = '#0c0c0c';
    ctx.fillRect(-4.4, -23.8, 1.3, 1.3);
    ctx.fillRect(3.6, -23.8, 1.3, 1.3);

    ctx.restore();
    ctx.restore();
  }

  /**
   * Menú Principal minimalista centrado en escopofobia: oscuridad densa con solo 4
   * siluetas negras altas mirando fijo desde la derecha, dejando la izquierda despejada.
   */
  function dibujarAulaMenu(ctx, x, y, ancho, alto, tiempo) {
    ctx.save();
    ctx.translate(x, y);

    ctx.fillStyle = '#020202';
    ctx.fillRect(0, 0, ancho, alto);

    const focoX = Math.round(ancho * 0.72);
    const focoY = Math.round(alto * 0.45);

    const halo = ctx.createRadialGradient(focoX, focoY, 10, focoX, focoY, ancho * 0.5);
    halo.addColorStop(0, 'rgba(68, 68, 68, 0.36)');
    halo.addColorStop(0.55, 'rgba(22, 22, 22, 0.2)');
    halo.addColorStop(1, 'rgba(2, 2, 2, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, ancho, alto);

    // Marco lejano de puerta escolar entreabierta entre la niebla negra
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 1;
    ctx.strokeRect(focoX - 24, 34, 48, 114);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.025)';
    ctx.fillRect(focoX - 23, 35, 46, 112);

    // Suelo oscuro lejano en perspectiva sutil
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.beginPath();
    ctx.moveTo(ancho * 0.42, alto);
    ctx.lineTo(focoX - 26, 148);
    ctx.moveTo(ancho, alto);
    ctx.lineTo(focoX + 26, 148);
    ctx.stroke();

    // Solo 4 siluetas altas inmóviles de distintas alturas clavando la mirada
    const cuatroSiluetas = [
      { cx: 0.55, cy: 0.78, esc: 0.84, fase: 0.6, ladeo: 0.14 },
      { cx: 0.69, cy: 0.84, esc: 1.12, fase: 2.1, ladeo: -0.1 },
      { cx: 0.82, cy: 0.81, esc: 0.96, fase: 3.6, ladeo: 0.16 },
      { cx: 0.94, cy: 0.88, esc: 1.18, fase: 5.0, ladeo: -0.18 },
    ];

    for (let i = 0; i < cuatroSiluetas.length; i++) {
      const m = cuatroSiluetas[i];
      const swayX = Math.sin(tiempo * 0.48 + m.fase) * (0.32 * m.esc);
      const swayY = Math.cos(tiempo * 0.36 + m.fase * 1.3) * (0.2 * m.esc);
      const headTilt = m.ladeo + Math.sin(tiempo * 0.42 + m.fase) * 0.16;
      dibujarSiluetaQuieta(ctx, ancho * m.cx, alto * m.cy, m.esc, {
        mirandoAlumno: false,
        desfaseX: swayX,
        desfaseY: swayY,
        inclinar: headTilt,
      });
    }

    // Tres pares de ojos apenas visibles en la penumbra profunda
    const ojosFondo = [
      [0.47, 0.42, 0.42],
      [0.88, 0.34, 0.45],
      [0.62, 0.48, 0.36],
    ];
    for (let i = 0; i < ojosFondo.length; i++) {
      const [ox, oy, op] = ojosFondo[i];
      const parp = Math.sin(tiempo * 0.6 + i * 2.3) > -0.95 ? 1 : 0.1;
      ctx.fillStyle = `rgba(255,255,255,${(op * parp).toFixed(2)})`;
      const px = Math.round(ancho * ox);
      const py = Math.round(alto * oy);
      ctx.fillRect(px, py, 2, 2);
      ctx.fillRect(px + 5, py, 2, 2);
    }

    const gradIzq = ctx.createLinearGradient(0, 0, ancho * 0.56, 0);
    gradIzq.addColorStop(0, 'rgba(0,0,0,0.92)');
    gradIzq.addColorStop(0.68, 'rgba(0,0,0,0.52)');
    gradIzq.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gradIzq;
    ctx.fillRect(0, 0, ancho, alto);

    const vig = ctx.createRadialGradient(focoX, focoY, 44, focoX, focoY, ancho * 0.68);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(0.75, 'rgba(0,0,0,0.44)');
    vig.addColorStop(1, 'rgba(0,0,0,0.88)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, ancho, alto);

    ctx.restore();
  }

  /**
   * Silueta alta usada en la cinemática final (mantiene compatibilidad con cutscene.js).
   */
  function dibujarSiluetaMenu(ctx, x, y, ancho, alto, tiempo, opts = {}) {
    asegurarRegistro();
    const entrada = registroSprites.menu_half_face;
    const escala = opts.escala ?? 1.0;
    const posXNorm = opts.posXNorm ?? 0.5;
    const posYNorm = opts.posYNorm ?? 0.54;

    ctx.save();
    ctx.translate(x, y);
    if (entrada && entrada.cargado && entrada.img) {
      const wImg = 72 * escala;
      const hImg = 152 * escala;
      ctx.drawImage(entrada.img, ancho * posXNorm - wImg / 2, alto * posYNorm - hImg * 0.45, wImg, hImg);
      ctx.restore();
      return;
    }
    const cx = ancho * posXNorm;
    const cy = alto * posYNorm;
    const grad = ctx.createRadialGradient(cx, cy - 20, 8, cx, cy - 20, 140 * escala);
    grad.addColorStop(0, 'rgba(85,85,85,0.45)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, ancho, alto);
    dibujarSiluetaQuieta(ctx, cx, cy + 28 * escala, escala * 1.4, false);
    ctx.restore();
  }

  function dibujarSpriteOPlaceholder(ctx, clave, x, y, tamano, estado = {}) {
    asegurarRegistro();
    const entrada = registroSprites[clave];
    const rx = Math.round(x);
    const ry = Math.round(y);
    const mitad = Math.round(tamano / 2);

    if (entrada && entrada.cargado && entrada.img) {
      ctx.save();
      const jitter = estado.alerta ? Math.round((Math.random() - 0.5) * 3) : 0;
      ctx.translate(rx + jitter, ry);
      if (estado.rotacion && clave !== 'sprite3') ctx.rotate(estado.rotacion);
      ctx.drawImage(entrada.img, -mitad, -mitad, tamano, tamano);
      ctx.restore();
      return;
    }

    dibujarPlaceholderGrotesco(ctx, clave, rx, ry, tamano, estado);
  }

  function dibujarPlaceholderGrotesco(ctx, clave, x, y, tamano, estado) {
    const t = estado.tiempo || 0;
    const paso = estado.paso || 0;
    const panico = estado.panico || 0;
    const mitad = Math.round(tamano / 2);

    ctx.save();
    ctx.translate(x, y);

    if (clave === 'player') {
      // Protagonista niña asustada: silueta nítida sin bordes artificiales ni artefactos en hombros
      const agonizando = Boolean(estado.agonizando);
      const prog = estado.progresoColapso || 0;
      const bob = agonizando ? 0 : Math.round(Math.sin(paso) * 0.75);
      const aliento = agonizando ? 0 : Math.sin(t * 2.6 + (estado.respiracion || 0) * 1.4) * 0.35;
      const temblor = agonizando
        ? Math.round(Math.sin(t * 46) * (0.6 + prog * 0.9))
        : panico > 65
        ? Math.round(Math.sin(t * 28) * 0.45)
        : 0;
      const pie = Math.round(Math.sin(paso * 1.25));

      ctx.save();
      ctx.scale(tamano / 16, tamano / 16);
      ctx.translate(temblor, bob);

      if (agonizando) {
        // Postura acurrucada temblando de miedo (sin rayos cortantes)
        ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
        ctx.beginPath();
        ctx.ellipse(0, 6.2, 5.4, 2.0, 0, 0, Math.PI * 2);
        ctx.fill();

        // Piernas recogidas y zapatitos bajo el cuerpo
        ctx.fillStyle = '#090909';
        ctx.fillRect(-4, 4, 8, 2);
        ctx.fillStyle = '#e8e8e8';
        ctx.fillRect(-3, 3, 2, 2);
        ctx.fillRect(1, 3, 2, 2);

        // Falda y suéter encorvado hacia delante
        ctx.fillStyle = '#111111';
        ctx.fillRect(-4, 1, 8, 3);
        ctx.fillStyle = '#2a2a2a';
        ctx.fillRect(-4, -2, 8, 4);

        // Cabeza agachada entre los brazos abrazándose
        ctx.fillStyle = '#070707';
        ctx.beginPath();
        ctx.arc(0, -3.6, 3.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f2f2f2';
        ctx.fillRect(-4, -2, 2, 3);
        ctx.fillRect(2, -2, 2, 3);
        ctx.fillStyle = '#d8d8d8';
        ctx.fillRect(-2, -1, 4, 1);

        ctx.restore();
        ctx.restore();
        return;
      }

      // Sombra de contacto suave
      ctx.fillStyle = 'rgba(0, 0, 0, 0.86)';
      ctx.beginPath();
      ctx.ellipse(0, 6.8, 4.3, 1.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Piernas pálidas + zapatitos Mary Jane definidos
      ctx.fillStyle = '#f0f0f0';
      ctx.fillRect(-2.5, 4, 1.8, 2.5 + (pie > 0 ? 0.6 : 0));
      ctx.fillRect(0.8, 4, 1.8, 2.5 + (pie < 0 ? 0.6 : 0));
      ctx.fillStyle = '#080808';
      ctx.fillRect(-2.7, 6 + (pie > 0 ? 0.6 : 0), 2.2, 1.6);
      ctx.fillRect(0.6, 6 + (pie < 0 ? 0.6 : 0), 2.2, 1.6);

      // Faldita plisada nítida
      ctx.fillStyle = '#121212';
      ctx.fillRect(-3.8, 1.2, 7.6, 3.0);
      ctx.fillStyle = '#292929';
      ctx.fillRect(-2, 1.4, 1, 2.6);
      ctx.fillRect(1, 1.4, 1, 2.6);

      ctx.translate(0, aliento);

      // Suéter marinero oscuro con cuello limpio y moñito centrado en el pecho
      ctx.fillStyle = '#2b2b2b';
      ctx.fillRect(-3.6, -1.8, 7.2, 3.2);
      ctx.fillStyle = '#f5f5f5';
      ctx.fillRect(-2.4, -1.8, 4.8, 1.1);
      ctx.fillRect(-1.2, -0.8, 2.4, 1.0);
      ctx.fillStyle = '#dcdcdc';
      ctx.fillRect(-0.6, -0.6, 1.2, 1.3);

      // Brazos encogidos junto al cuerpo (aspecto tímido)
      ctx.fillStyle = '#f0f0f0';
      ctx.fillRect(-4.3, -1.2, 1.1, 2.8);
      ctx.fillRect(3.2, -1.2, 1.1, 2.8);

      // Melena oscura redondeada con flequillo suave
      ctx.fillStyle = '#070707';
      ctx.beginPath();
      ctx.ellipse(0, -4.9, 4.3, 3.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-4.1, -5.0, 1.3, 4.0);
      ctx.fillRect(2.8, -5.0, 1.3, 4.0);

      // Rostro pálido tierno con ojitos grandes brillantes y cejas preocupadas
      ctx.fillStyle = '#f6f6f6';
      ctx.beginPath();
      ctx.ellipse(0, -4.3, 3.0, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#070707';
      ctx.fillRect(-3.0, -6.9, 6.0, 1.3);
      ctx.fillRect(-1.5, -5.8, 1.0, 0.7);
      ctx.fillRect(0.6, -5.8, 1.0, 0.7);

      // Cejas inclinadas de miedo
      ctx.fillStyle = '#2a2a2a';
      ctx.fillRect(-2.1, -5.4, 1.3, 0.6);
      ctx.fillRect(0.8, -5.4, 1.3, 0.6);

      // Ojos oscuros grandes con pequeño brillo tierno y pestañas sutiles
      ctx.fillStyle = '#050505';
      ctx.fillRect(-2.0, -4.7, 1.3, 1.5);
      ctx.fillRect(0.7, -4.7, 1.3, 1.5);
      ctx.fillStyle = '#070707';
      ctx.fillRect(-2.6, -5.0, 0.7, 0.4);
      ctx.fillRect(-2.4, -4.5, 0.5, 0.35);
      ctx.fillRect(1.9, -5.0, 0.7, 0.4);
      ctx.fillRect(1.9, -4.5, 0.5, 0.35);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-1.8, -4.6, 0.6, 0.6);
      ctx.fillRect(0.9, -4.6, 0.6, 0.6);

      if (panico > 42) {
        ctx.fillStyle = '#3c3c3c';
        ctx.fillRect(-0.6, -2.7, 1.2, 0.8);
      }

      // Aliento visible (vaho sutil centrado desde la boquita cuando la opción está activa)
      const resp = Number(estado.respiracion) || 0;
      if (estado.mostrarVaho !== false && resp > 0.16) {
        const dirV = Math.abs(estado.dirX || 0) > 0.2 ? Math.sign(estado.dirX) : 1;
        const offB = resp * 2.2;
        ctx.fillStyle = `rgba(244, 244, 244, ${(0.18 + resp * 0.34).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(dirV * (1.8 + offB), -2.9 - resp * 0.8, 0.9, 0, Math.PI * 2);
        ctx.arc(dirV * (3.1 + offB), -3.5 - resp * 1.4, 0.65, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
      ctx.restore();
      return;
    }

    if (clave === 'sprite1') {
      // EL CAMINADOR: figura alta macabra con torso hundido, costillas marcadas y cabeza ladeada sin dientes
      const esp = Math.sin(t * 22 + x) > 0.78 ? (Math.random() > 0.5 ? 1 : -1) : 0;
      const pasoL = Math.round(Math.sin(t * 4.4) * 2.0);

      ctx.fillStyle = 'rgba(0,0,0,0.92)';
      ctx.fillRect(-8, 10, 16, 4);

      // Piernas delgadas y largas
      ctx.fillStyle = '#080808';
      ctx.fillRect(-5, 3 + Math.max(0, pasoL), 2.5, 10);
      ctx.fillRect(2.5, 3 - Math.max(0, pasoL), 2.5, 10);
      ctx.fillStyle = '#d4d4d4';
      ctx.fillRect(-5, 11, 2.5, 2);
      ctx.fillRect(2.5, 11, 2.5, 2);

      // Torso demacrado con costillas oscuras visibles
      ctx.fillStyle = '#0c0c0c';
      ctx.beginPath();
      ctx.moveTo(-7 + esp, -13);
      ctx.lineTo(7 + esp, -11);
      ctx.lineTo(4 + esp, 4);
      ctx.lineTo(-5 + esp, 4);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#cfcfcf';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = '#d0d0d0';
      for (let r = -9; r <= -1; r += 3) {
        ctx.fillRect(-4 + esp, r, 3, 1);
        ctx.fillRect(1 + esp, r, 3, 1);
      }

      // Brazos largos huesudos casi tocando el suelo
      ctx.fillStyle = '#dcdcdc';
      ctx.fillRect(-9 + esp, -12, 2, 22);
      ctx.fillRect(7 + esp, -10, 2, 21);
      ctx.fillStyle = '#7e7e7e';
      ctx.fillRect(-10 + esp, 9, 2, 3);
      ctx.fillRect(8 + esp, 10, 2, 3);

      // Cabeza pálida inclinada con cuencas hundidas negras y boca abierta oscura sin dientes
      ctx.save();
      ctx.translate(esp, -16);
      ctx.rotate(-0.44);
      ctx.fillStyle = '#050505';
      ctx.fillRect(-6, -8, 12, 5);
      ctx.fillStyle = '#ededed';
      ctx.fillRect(-5, -6, 10, 12);
      ctx.fillStyle = '#8b8b8b';
      ctx.fillRect(-5, 4, 10, 2);
      ctx.fillStyle = '#000000';
      ctx.fillRect(-4, -4, 3, 5);
      ctx.fillRect(1, -4, 3, 4);
      ctx.fillRect(-2, 1, 4, 5);
      ctx.restore();
      ctx.restore();
      return;
    }

    if (clave === 'sprite2') {
      // LA SEGUIDORA: figura femenina retorcida con cuello quebrado hacia atrás y garras largas (cero dientes)
      const estirar = estado.alerta ? Math.round(Math.sin(t * 24) * 2.1) : 0;
      const ladeo = Math.round(Math.sin(t * 4.2) * 1.8);

      ctx.fillStyle = 'rgba(0,0,0,0.9)';
      ctx.fillRect(-7, 10, 14, 3);

      ctx.fillStyle = '#dcdcdc';
      ctx.fillRect(-4, 4, 2, 7);
      ctx.fillRect(2, 4, 2, 7);
      ctx.fillStyle = '#050505';
      ctx.fillRect(-4, 10, 3, 2);
      ctx.fillRect(1, 10, 3, 2);

      // Torso escolar rasgado con sombra en el pecho
      ctx.fillStyle = '#101010';
      ctx.fillRect(-6, 0, 12, 5);
      ctx.fillStyle = '#1c1c1c';
      ctx.fillRect(-5, -9 - estirar, 10, 9);
      ctx.fillStyle = '#e8e8e8';
      ctx.fillRect(-4, -9 - estirar, 8, 2);
      ctx.fillStyle = '#383838';
      ctx.fillRect(-2, -6 - estirar, 4, 5);

      // Brazos larguísimos caídos con dedos pálidos
      ctx.fillStyle = '#dedede';
      ctx.fillRect(-8, -8 - estirar, 2, 17);
      ctx.fillRect(6, -8 - estirar, 2, 18);
      ctx.fillStyle = '#9e9e9e';
      ctx.fillRect(-8, 9 - estirar, 2, 3);
      ctx.fillRect(6, 10 - estirar, 2, 3);

      // Cuello doblado antinaturalmente
      ctx.strokeStyle = '#ececec';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, -9 - estirar);
      ctx.lineTo(-4, -14 - estirar);
      ctx.lineTo(5 + ladeo, -11 - estirar);
      ctx.stroke();

      // Cabeza invertida con cabello negro despeinado, ojos huecos enormes y boca vacía sin dientes
      ctx.save();
      ctx.translate(5 + ladeo, -11 - estirar);
      ctx.rotate(1.74);
      ctx.fillStyle = '#040404';
      ctx.fillRect(-6, -8, 12, 16);
      ctx.fillStyle = '#f0f0f0';
      ctx.fillRect(-4, -5, 8, 10);
      ctx.fillStyle = '#000000';
      ctx.fillRect(-3, -3, 2, 4);
      ctx.fillRect(1, -3, 2, 4);
      ctx.fillRect(-2, 1, 4, 4);
      ctx.restore();
      ctx.restore();
      return;
    }

    if (clave === 'sprite3') {
      // EL MIRADOR: presencia altísima totalmente negra que fija dos ojos blancos brillantes (cero dientes)
      const ang = estado.rotacion || 0;
      const fx = Math.round(Math.cos(ang) * 1.8);
      const fy = Math.round(Math.sin(ang) * 1.4);
      const espasmo = estado.alerta && Math.sin(t * 34) > 0.76 ? 1 : 0;

      ctx.fillStyle = 'rgba(0,0,0,0.92)';
      ctx.fillRect(-7, 10, 14, 3);

      ctx.fillStyle = '#030303';
      ctx.fillRect(-3, 2, 2, 11);
      ctx.fillRect(1, 2, 2, 11);

      ctx.fillStyle = '#010101';
      ctx.strokeStyle = estado.alerta ? '#ffffff' : '#7a7a7a';
      ctx.lineWidth = 1;
      ctx.fillRect(-5 + espasmo, -13, 10, 16);
      ctx.strokeRect(-5 + espasmo, -13, 10, 16);
      ctx.fillStyle = '#dcdcdc';
      ctx.fillRect(-2 + espasmo, -13, 4, 1);

      ctx.fillStyle = '#010101';
      ctx.fillRect(-8 + espasmo, -12, 2, 22);
      ctx.fillRect(6 + espasmo, -12, 2, 22);
      ctx.fillStyle = '#dadada';
      ctx.fillRect(-8 + espasmo, 9, 2, 3);
      ctx.fillRect(6 + espasmo, 9, 2, 3);

      // Cuello estirado y cabeza estrecha con ojos blancos brillantes sin descanso
      ctx.fillStyle = '#020202';
      ctx.fillRect(-2 + espasmo, -16, 4, 4);
      ctx.fillRect(-5 + espasmo, -25, 10, 11);
      ctx.strokeStyle = '#bcbcbc';
      ctx.strokeRect(-5 + espasmo, -25, 10, 11);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-3 + fx + espasmo, -22 + fy, 2, 4);
      ctx.fillRect(1 + fx + espasmo, -22 + fy, 2, 4);
      ctx.restore();
      return;
    }

    if (clave === 'sprite4') {
      // EL CORREDOR: mucho más alto y muy alargado, contorsionado en espasmos y boca abismal negra sin dientes
      const espX = Math.round((Math.random() - 0.5) * (estado.alerta ? 4.8 : 1.8));
      const espY = Math.round((Math.random() - 0.5) * (estado.alerta ? 3.8 : 1.3));
      ctx.translate(espX, espY);

      ctx.fillStyle = 'rgba(0,0,0,0.92)';
      ctx.fillRect(-9, 11, 18, 3);

      // Piernas larguísimas articuladas en ángulo antinatural
      ctx.strokeStyle = '#dcdcdc';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-3, 2); ctx.lineTo(-8, 7); ctx.lineTo(-5, 13);
      ctx.moveTo(3, 2); ctx.lineTo(8, 7); ctx.lineTo(5, 13);
      ctx.stroke();

      // Torso muy estirado verticalmente con vértebras y costillas marcadas
      ctx.fillStyle = '#0f0f0f';
      ctx.fillRect(-4, -1, 8, 4);
      ctx.fillStyle = '#e8e8e8';
      ctx.fillRect(-4, -13, 8, 13);
      ctx.fillStyle = '#080808';
      ctx.fillRect(-1, -12, 2, 11);
      ctx.fillRect(-4, -9, 3, 1);
      ctx.fillRect(1, -9, 3, 1);
      ctx.fillRect(-4, -5, 3, 1);
      ctx.fillRect(1, -5, 3, 1);

      // Brazos extremadamente largos arqueados por encima y por debajo
      ctx.strokeStyle = '#f2f2f2';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-4, -11); ctx.lineTo(-11, -16); ctx.lineTo(-10, 9);
      ctx.moveTo(4, -11); ctx.lineTo(11, -15); ctx.lineTo(10, 10);
      ctx.stroke();

      // Cuello alargado y rostro muy largo, pálido, ojos huecos y boca negra caída (cero dientes)
      ctx.fillStyle = '#dcdcdc';
      ctx.fillRect(-2, -16, 4, 3);
      ctx.fillStyle = '#040404';
      ctx.fillRect(-5, -24, 10, 6);
      ctx.fillStyle = '#f4f4f4';
      ctx.fillRect(-4, -22, 8, 12);
      ctx.fillStyle = '#000000';
      ctx.fillRect(-3, -20, 2, 4);
      ctx.fillRect(1, -20, 2, 4);
      ctx.fillRect(-2, -15, 4, 5);
      ctx.restore();
      return;
    }

    if (clave === 'checkpoint') {
      // Icono propio de checkpoint PS1 rayado/sucio (cruz/ojo fracturado en placa metálica)
      ctx.fillStyle = '#080808';
      ctx.fillRect(-mitad, -mitad, tamano, tamano);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-mitad + 2, -mitad + 2, tamano - 4, tamano - 4);
      // Rayas sucias cruzadas y rombo central
      ctx.strokeStyle = '#8d8d8d';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-mitad + 3, -mitad + 3);
      ctx.lineTo(mitad - 3, mitad - 3);
      ctx.moveTo(mitad - 3, -mitad + 3);
      ctx.lineTo(-mitad + 3, mitad - 3);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(0, -Math.round(tamano * 0.3));
      ctx.lineTo(Math.round(tamano * 0.28), 0);
      ctx.lineTo(0, Math.round(tamano * 0.3));
      ctx.lineTo(-Math.round(tamano * 0.28), 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#000000';
      ctx.fillRect(-2, -3, 4, 6);
      ctx.restore();
      return;
    }

    if (clave === 'safezone') {
      ctx.fillStyle = '#090909';
      ctx.fillRect(-mitad, -mitad, tamano, tamano);
      ctx.strokeStyle = '#8b8b8b';
      ctx.strokeRect(-mitad + 1, -mitad + 1, tamano - 2, tamano - 2);
      ctx.fillStyle = '#242424';
      ctx.fillRect(-6, -8, 12, 16);
      ctx.fillStyle = '#e5e5e5';
      ctx.fillRect(-5, -7, 2, 14);
      ctx.fillRect(2, 0, 2, 2);
      ctx.restore();
      return;
    }

    if (clave === 'exit') {
      const pulso = Math.sin(t * 3.5) > 0;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-mitad, -mitad, tamano, tamano);
      ctx.fillStyle = '#090909';
      ctx.fillRect(-mitad + 2, -mitad + 2, tamano - 4, tamano - 4);
      ctx.fillStyle = '#f2f2f2';
      ctx.fillRect(-7, -8, 6, 16);
      ctx.fillRect(1, -8, 6, 16);
      ctx.fillStyle = '#0e0e0e';
      ctx.fillRect(-5, -5, 2, 5);
      ctx.fillRect(3, -5, 2, 5);
      ctx.fillStyle = pulso ? '#ffffff' : '#9a9a9a';
      ctx.fillRect(-6, -mitad - 2, 12, 3);
      ctx.restore();
      return;
    }

    if (clave === 'stairs') {
      // Escaleras grandes, destacadas y muy visibles
      const brillo = Math.sin(t * 3.8) > -0.2;
      ctx.fillStyle = '#050505';
      ctx.fillRect(-mitad, -mitad, tamano, tamano);
      ctx.strokeStyle = brillo ? '#ffffff' : '#bdbdbd';
      ctx.lineWidth = 2;
      ctx.strokeRect(-mitad + 1, -mitad + 1, tamano - 2, tamano - 2);

      const pasos = 6;
      const pasoH = Math.floor((tamano - 8) / pasos);
      for (let i = 0; i < pasos; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#f5f5f5' : '#6e6e6e';
        ctx.fillRect(-mitad + 4, -mitad + 4 + i * pasoH, tamano - 8 - i * 2, Math.max(2, pasoH - 1));
      }
      // Flecha indicadora hacia abajo
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(mitad - 8, -2, 2, 6);
      ctx.fillRect(mitad - 9, 2, 4, 2);
      ctx.restore();
      return;
    }

    if (clave === 'map_item') {
      const brilla = Math.sin(t * 5) > 0;
      ctx.fillStyle = brilla ? '#ffffff' : '#cfcfcf';
      ctx.fillRect(-6, -5, 12, 10);
      ctx.fillStyle = '#111111';
      ctx.fillRect(-4, -3, 8, 1);
      ctx.fillRect(-4, 0, 5, 1);
      ctx.fillRect(-2, 2, 6, 1);
      ctx.restore();
      return;
    }

    if (clave === 'key_item') {
      const brilla = Math.sin(t * 6.5) > -0.2;
      ctx.fillStyle = brilla ? '#ffffff' : '#bcbcbc';
      ctx.fillRect(-6, -3, 5, 5);
      ctx.fillStyle = '#090909';
      ctx.fillRect(-5, -2, 3, 3);
      ctx.fillStyle = brilla ? '#ffffff' : '#bcbcbc';
      ctx.fillRect(-1, -1, 7, 2);
      ctx.fillRect(3, 1, 1, 2);
      ctx.fillRect(5, 1, 1, 3);
      ctx.restore();
      return;
    }

    if (clave === 'pildora') {
      // Píldora más pequeña y con forma clara e inequívoca de cápsula bicolor redondeada
      const sc = tamano / 14;
      ctx.scale(sc, sc);
      const parpadeo = Math.sin(t * 6) > -0.35;

      // Borde negro redondeado de cápsula
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(-6, -3.5, 12, 7, 3.5) : ctx.fillRect(-6, -3, 12, 6);
      ctx.fill();

      // Mitad izquierda blanca
      ctx.fillStyle = parpadeo ? '#ffffff' : '#dddddd';
      ctx.beginPath();
      ctx.arc(-2.5, 0, 2.5, Math.PI * 0.5, Math.PI * 1.5);
      ctx.lineTo(0, -2.5);
      ctx.lineTo(0, 2.5);
      ctx.closePath();
      ctx.fill();

      // Mitad derecha gris oscuro
      ctx.fillStyle = '#666666';
      ctx.beginPath();
      ctx.arc(2.5, 0, 2.5, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.lineTo(0, 2.5);
      ctx.lineTo(0, -2.5);
      ctx.closePath();
      ctx.fill();

      // Línea divisoria y brillo superior
      ctx.fillStyle = '#111111';
      ctx.fillRect(0, -2.5, 1, 5);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-3, -1.5, 2, 1);

      ctx.restore();
      return;
    }

    if (clave === 'inhalador') {
      // Forma clara e inequívoca de inhalador médico en L (cartucho arriba + boquilla horizontal)
      const sc = tamano / 16;
      ctx.scale(sc, sc);
      const parpadeo = Math.sin(t * 5) > -0.2;

      // Sombra/contorno negro para recorte claro
      ctx.fillStyle = '#000000';
      ctx.fillRect(-5, -8, 6, 3);
      ctx.fillRect(-6, -5, 8, 12);
      ctx.fillRect(-4, 1, 11, 6);

      // Cartucho metálico superior sobresaliendo
      ctx.fillStyle = '#8c8c8c';
      ctx.fillRect(-4, -7, 4, 3);
      ctx.fillStyle = '#e5e5e5';
      ctx.fillRect(-3, -7, 1, 2);

      // Cuerpo principal en L blanco
      ctx.fillStyle = parpadeo ? '#ffffff' : '#dcdcdc';
      ctx.fillRect(-5, -4, 6, 10);
      ctx.fillRect(-4, 2, 10, 4);

      // Abertura negra de la boquilla derecha
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(4, 3, 2, 2);
      // Tapa/bisagra inferior
      ctx.fillStyle = '#5c5c5c';
      ctx.fillRect(-4, 5, 5, 1);

      ctx.restore();
      return;
    }

    if (clave === 'key_part_a') {
      const brilla = Math.sin(t * 6.0) > -0.2;
      ctx.fillStyle = '#000000';
      ctx.fillRect(-6, -3, 11, 6);
      ctx.fillStyle = brilla ? '#ffffff' : '#c6c6c6';
      ctx.fillRect(-5, -1, 9, 2);
      ctx.fillRect(0, 1, 1, 2);
      ctx.fillRect(3, 1, 1, 3);
      ctx.fillStyle = '#555555';
      ctx.fillRect(-5, -2, 2, 1);
      ctx.restore();
      return;
    }

    if (clave === 'key_part_b') {
      const brilla = Math.sin(t * 6.0) > -0.2;
      ctx.fillStyle = '#000000';
      ctx.fillRect(-6, -5, 11, 9);
      ctx.fillStyle = brilla ? '#ffffff' : '#c6c6c6';
      ctx.fillRect(-5, -4, 6, 6);
      ctx.fillStyle = '#080808';
      ctx.fillRect(-4, -3, 4, 4);
      ctx.fillStyle = brilla ? '#ffffff' : '#c6c6c6';
      ctx.fillRect(1, -2, 3, 2);
      ctx.restore();
      return;
    }

    if (clave === 'puzzle_piece') {
      const brilla = Math.sin(t * 5.2) > -0.2;
      ctx.fillStyle = '#080808';
      ctx.fillRect(-6, -6, 12, 12);
      ctx.fillStyle = brilla ? '#f4f4f4' : '#cccccc';
      ctx.fillRect(-5, -5, 10, 10);
      ctx.fillRect(-7, -2, 2, 4);
      ctx.fillStyle = '#181818';
      ctx.fillRect(-3, -3, 6, 6);
      ctx.fillStyle = '#e8e8e8';
      ctx.fillRect(-2, -1, 4, 2);
      ctx.restore();
      return;
    }

    if (clave === 'puzzle_box') {
      const pulso = Math.sin(t * 5) > 0;
      ctx.fillStyle = '#080808';
      ctx.fillRect(-7, -8, 14, 16);
      ctx.fillStyle = '#4c4c4c';
      ctx.fillRect(-6, -7, 12, 14);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.strokeRect(-6.5, -7.5, 13, 15);
      // Mini cuadrícula vertical 3x4 con hueco inferior derecho cuando falta la pieza
      for (let py = 0; py < 4; py++) {
        for (let px = 0; px < 3; px++) {
          if (estado.alerta && px === 2 && py === 3) {
            ctx.fillStyle = pulso ? '#111111' : '#2a2a2a';
          } else {
            ctx.fillStyle = (px + py) % 2 === 0 ? '#eaeaea' : '#9c9c9c';
          }
          ctx.fillRect(-4 + px * 3, -5 + py * 3, 2, 2);
        }
      }
      ctx.restore();
      return;
    }

    if (clave === 'music_box') {
      const sc = tamano / 12;
      ctx.scale(sc, sc);
      const giro = Math.sin(t * 3.8);
      const brillo = Math.sin(t * 5.2) > 0;
      // Caja de música abierta oscura con forro rosa pálido y bailarina girando
      ctx.fillStyle = '#080808';
      ctx.fillRect(-6, -6, 12, 12);
      // Tapa abierta superior con borde claro
      ctx.fillStyle = '#3c2531';
      ctx.fillRect(-5, -5, 10, 4);
      ctx.fillStyle = '#f29ac0';
      ctx.fillRect(-4, -4, 8, 2);
      // Base de la cajita
      ctx.fillStyle = '#1b1418';
      ctx.fillRect(-5, -1, 10, 6);
      ctx.strokeStyle = '#e8c4d4';
      ctx.lineWidth = 0.8;
      ctx.strokeRect(-5, -1, 10, 6);
      // Bailarina de ballet en el centro girando suavemente
      const tutuW = Math.max(2, Math.round(Math.abs(giro) * 4 + 2));
      ctx.fillStyle = '#fff5fa';
      ctx.fillRect(-1, -5, 2, 3);
      ctx.fillStyle = brillo ? '#f9bdd7' : '#f29ac0';
      ctx.fillRect(-Math.floor(tutuW / 2), -2, tutuW, 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-2, -6, 1, 2);
      ctx.fillRect(1, -6, 1, 2);
      ctx.restore();
      return;
    }

    if (clave === 'osito') {
      // Osito de peluche tierno B&N encontrado en el baño (sin dientes, textura suave)
      const brillo = (Math.sin(t * 2.8) + 1) * 0.5;
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(-5, -6, 3, 3);
      ctx.fillRect(2, -6, 3, 3);
      ctx.fillRect(-4, -5, 8, 6);
      ctx.fillRect(-5, 0, 10, 6);
      // Orejas redondas
      ctx.fillStyle = '#6f6f6f';
      ctx.fillRect(-4, -5, 2, 2);
      ctx.fillRect(2, -5, 2, 2);
      ctx.fillStyle = '#bdbdbd';
      ctx.fillRect(-4, -5, 1, 1);
      ctx.fillRect(3, -5, 1, 1);
      // Cabeza y hocico
      ctx.fillStyle = '#b6b6b6';
      ctx.fillRect(-3, -4, 6, 4);
      ctx.fillStyle = '#e5e5e5';
      ctx.fillRect(-2, -2, 4, 2);
      // Ojitos botón y naricita
      ctx.fillStyle = '#070707';
      ctx.fillRect(-2, -3, 1, 1);
      ctx.fillRect(1, -3, 1, 1);
      ctx.fillRect(-1, -2, 2, 1);
      // Cuerpo, bracitos y parchecito en la panza
      ctx.fillStyle = '#929292';
      ctx.fillRect(-4, 1, 8, 4);
      ctx.fillStyle = '#d4d4d4';
      ctx.fillRect(-2, 1, 4, 3);
      ctx.fillStyle = '#737373';
      ctx.fillRect(-5, 1, 2, 3);
      ctx.fillRect(3, 1, 2, 3);
      ctx.fillRect(-4, 5, 3, 2);
      ctx.fillRect(1, 5, 3, 2);
      if (brillo > 0.78) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-1, -3, 1, 1);
      }
      ctx.restore();
      return;
    }

    if (clave === 'notebook') {
      // Libreta de Gatitos y Unicornios: rosa cálido (el único color del mundo) o B&N según opción
      const esRosa = estado.colorRosa !== false;
      const brillo = Math.sin(t * 3.6) > 0;
      ctx.fillStyle = esRosa ? '#2a0d1a' : '#060606';
      ctx.fillRect(-8, -7, 16, 14);
      // Anillas del lomo izquierdo
      ctx.fillStyle = esRosa ? '#fbe3ee' : '#cfcfcf';
      ctx.fillRect(-7, -5, 2, 1);
      ctx.fillRect(-7, -2, 2, 1);
      ctx.fillRect(-7, 1, 2, 1);
      ctx.fillRect(-7, 4, 2, 1);
      // Tapa rosa cálido (o blanca en B&N) y recuadro interior
      ctx.fillStyle = esRosa ? '#f29ac0' : '#ececec';
      ctx.fillRect(-5, -6, 12, 12);
      ctx.fillStyle = esRosa ? '#d16797' : '#242424';
      ctx.fillRect(-5, -6, 2, 12);
      ctx.fillStyle = esRosa ? '#ffdcee' : '#181818';
      ctx.fillRect(-3, -5, 9, 10);
      // Silueta tierna (orejitas de gatito + cuerno de unicornio)
      ctx.fillStyle = esRosa ? (brillo ? '#7a2549' : '#9b3662') : (brillo ? '#ffffff' : '#dcdcdc');
      ctx.fillRect(-2, -3, 2, 2);
      ctx.fillRect(2, -3, 2, 2);
      ctx.fillRect(0, -4, 1, 3);
      ctx.fillRect(-2, -1, 6, 4);
      ctx.fillStyle = esRosa ? '#fff5fa' : '#090909';
      ctx.fillRect(-1, 0, 1, 1);
      ctx.fillRect(2, 0, 1, 1);
      // Hojita lateral crema
      ctx.fillStyle = esRosa ? '#fff6eb' : '#f5f5f5';
      ctx.fillRect(5, -4, 1, 8);
      ctx.restore();
      return;
    }

    ctx.restore();
  }

  // ============================================================================
  // 1B. LOS 4 ENEMIGOS ANORMALES DEL COLEGIO INFANTIL (CERO DIENTES)
  // ============================================================================

  const ENEMIGOS_INFO = {
    1: { tipo: 1, claveNombre: 'enemigo_1_nombre', nombre: 'EL CAMINADOR' },
    2: { tipo: 2, claveNombre: 'enemigo_2_nombre', nombre: 'LA SEGUIDORA' },
    3: { tipo: 3, claveNombre: 'enemigo_3_nombre', nombre: 'EL MIRADOR' },
    4: { tipo: 4, claveNombre: 'enemigo_4_nombre', nombre: 'EL CORREDOR' },
  };

  function obtenerInfoEnemigo(tipo, idioma = 'es') {
    const base = ENEMIGOS_INFO[tipo] || ENEMIGOS_INFO[1];
    return {
      ...base,
      nombre: traducir(idioma, base.claveNombre),
    };
  }

  // ============================================================================
  // 2. MAPAS GRANDES MULTIDIRECCIONALES (64x42) CON BAÑOS Y PANEL LÓGICO
  // ============================================================================
  // Símbolos:
  //   '#' pared | '.' suelo | '=' zona de escaleras distinta | 'b' cerámica de baño
  //   'v' lavabo (sólido) | 'w' mancha | 't' mesita | 'c' sillita | 'C' casillero (solo pasillos)
  //   'N' nota | 'D' puerta | 'K' puerta con llave (sin pista visual)
  //   'P' inicio | 'M' mapa | 'L' píldora/inhalador | 'a' pieza de llave A
  //   'Q' panel lógico | 'B' libreta de guardado | 'T' osito de peluche | 'R' nota acertijo | 'H' escaleras | 'E' salida | '1'..'4'

  const PLANTILLAS_PISOS = [
    {
      numero: 1,
      llaveInfo: {
        id: 'llave_escaleras',
      },
      etiquetasMapa: [
        { col: 7.5, fila: 4.5, textos: { es: 'SALA KINDER', en: 'KINDER ROOM', ja: 'きりん組' } },
        { col: 22, fila: 4.5, textos: { es: 'DIRECCIÓN', en: 'OFFICE', ja: '職員室' } },
        { col: 37.5, fila: 4.5, textos: { es: 'ENFERMERÍA', en: 'CLINIC', ja: '保健室' } },
        { col: 54, fila: 4.5, textos: { es: 'SALA DE DIBUJO', en: 'DRAWING ROOM', ja: 'お絵かき室' } },
        { col: 31, fila: 11.5, textos: { es: 'PASILLO NORTE', en: 'NORTH HALL', ja: '北廊下' } },
        { col: 12.5, fila: 20.5, textos: { es: 'CUENTACUENTOS', en: 'STORY ROOM', ja: '絵本室' } },
        { col: 27, fila: 20.5, textos: { es: 'PATIO CERRADO', en: 'INNER COURT', ja: '園庭' } },
        { col: 48.5, fila: 17.5, textos: { es: 'BAÑO DE NIÑAS', en: "GIRLS' RESTROOM", ja: '女子トイレ' } },
        { col: 48.5, fila: 23.5, textos: { es: 'BAÑO DE NIÑOS', en: "BOYS' RESTROOM", ja: '男子トイレ' } },
        { col: 31, fila: 29.8, textos: { es: 'PASILLO SUR', en: 'SOUTH HALL', ja: '南廊下' } },
        { col: 10.5, fila: 37, textos: { es: 'JUGUETERÍA', en: 'TOY STORAGE', ja: 'おもちゃ庫' } },
        { col: 31.5, fila: 37, textos: { es: 'SALA DE SIESTA', en: 'NAP ROOM', ja: 'お昼寝室' } },
        { col: 52.5, fila: 37, textos: { es: 'ESCALERAS', en: 'STAIRWELL', ja: '階段区画' } },
      ],
      filas: [
        // 0..63 (64 chars x 42 filas)
        '################################################################', // 0
        '#.............#..............#...............#.................#', // 1
        '#..P..........#......t....c..#....M..........#....t......c.....#', // 2
        '#.....t...c...#...Q..........#.........B.....#..........L......#', // 3
        '#.........N...#......w.......#.....L.........#....N............#', // 4
        '#..t......c...#.........N....#..........w....#.......t....c....#', // 5
        '#.............#..............#.......L.......#.................#', // 6
        '#.............#..............#...............#.................#', // 7
        '#######D##############D##############D################D#########', // 8
        '#...........C..............C......................C............#', // 9
        '#............##........................................##......#', // 10
        '#............##.....1....................w.............##......#', // 11
        '#...........................2..................................#', // 12
        '#..............................................................#', // 13
        '#....#######D#############D########....####################....#', // 14
        '#....#.............#..............#....#bbvbvbvbbbbb#bbbbb#....#', // 15
        '#....#...t.....t...#...##....##...#....#bbbbbbbbbbbb#bbLbb#....#', // 16
        '#....#.............#...##....##...#....DbbbbbbbbbbbbbbbbbbD....#', // 17
        '#....#......w......#..............#....#bbbbb1bbwbbb#bbbbb#....#', // 18
        '#....#.............#.......w......#....#bbTbbbbbbbbbbbbbbb#....#', // 19
        '#C...D.........2...D.......3......#....####################...C#', // 20
        '#....#.............#..............#....#bbbbbbbbbbbbbbbbbb#....#', // 21
        '#....#...c..L..c...#...##....##...#....#bbbbbbbbbbbb#bbbbr#....#', // 22
        '#....#.............#...##....##...#....DbbbbbbbbbbbbbbbbbbD....#', // 23
        '#....#.............#..............#....#bbbbb2bbNbbb#bbbbb#....#', // 24
        '#....#......t......#..............#....#bbbbbbbbbbbb#bbbbb#....#', // 25
        '#....#.............#..............#....#bbvbvbvbbbbb#bbbbb#....#', // 26
        '#....#######D#############D########....####################....#', // 27
        '#..............C................................C..............#', // 28
        '#.............................................1................#', // 29
        '#.......................3.................w....................#', // 30
        '#...............................C..............................#', // 31
        '##########D###################D###################K#############', // 32
        '#...................#.....................#====================#', // 33
        '#...t...........c...#....t............c...#====================#', // 34
        '#.........4.........#.....................#====L====3==========#', // 35
        '#.....L.............#.....................#======#####=========#', // 36
        '#...................#.....L.......w.......#===========2========#', // 37
        '#...t.........w.....#........2............#======#####=========#', // 38
        '#...................#.....................#================H===#', // 39
        '#...................#.....................#====================#', // 40
        '################################################################', // 41
      ],
    },
    {
      numero: 2,
      llaveInfo: {
        id: 'llave_salida',
      },
      etiquetasMapa: [
        { col: 7.5, fila: 4.5, textos: { es: 'ARCHIVO INFANTIL', en: 'KINDER ARCHIVE', ja: '園児資料室' } },
        { col: 17, fila: 4.5, textos: { es: 'BAÑO SUBTERRÁNEO', en: 'BASEMENT RESTROOM', ja: '地下トイレ' } },
        { col: 31.5, fila: 4.5, textos: { es: 'CALDERAS', en: 'BOILERS', ja: 'ボイラー室' } },
        { col: 52.5, fila: 4.5, textos: { es: 'SALIDA', en: 'EXIT HALL', ja: '出口ホール' } },
        { col: 31, fila: 11.5, textos: { es: 'PASILLO CALDERAS', en: 'BOILER HALL', ja: '北地下通路' } },
        { col: 12.5, fila: 20.5, textos: { es: 'DEPÓSITO', en: 'STORAGE', ja: '保管庫' } },
        { col: 27, fila: 20.5, textos: { es: 'SALA DE JUEGOS', en: 'PLAYROOM', ja: '遊戯室' } },
        { col: 48.5, fila: 20.5, textos: { es: 'CUBÍCULOS', en: 'CUBICLES', ja: '隔離室' } },
        { col: 31, fila: 29.8, textos: { es: 'PASILLO HONDO', en: 'DEEP HALL', ja: '深部廊下' } },
        { col: 9.5, fila: 37, textos: { es: 'ESCALERAS', en: 'STAIRS', ja: '階段下' } },
        { col: 30, fila: 37, textos: { es: 'SALA OSCURA', en: 'DARK ROOM', ja: '暗室' } },
        { col: 52, fila: 37, textos: { es: 'TALLER INFANTIL', en: 'CRAFT ROOM', ja: '工作室' } },
      ],
      filas: [
        '################################################################', // 0
        '#.............#vbvbv#.....................#....................#', // 1
        '#....L....a...#bbbbb#.....................#....................#', // 2
        '#.........t...#bbbbb#....t...........L....#..............E.....#', // 3
        '#.......w......bbbbb#.........2...........#.......3............#', // 4
        '#......c......#bbwbb#........w............#.............4......#', // 5
        '#.....1.......#bbbbb#.....................#....................#', // 6
        '#.............#bbbbb#.....................#....................#', // 7
        '##########D###################D###################K#############', // 8
        '#..............C.............................C.................#', // 9
        '#............##........................................##......#', // 10
        '#..................................1...................w.......#', // 11
        '#...............................................2..............#', // 12
        '#..............................................................#', // 13
        '#....#######D#############D########....#########D##########....#', // 14
        '#....#.............#..............#....#..................#....#', // 15
        '#....#....M........#...##....##...#....#........B.........#....#', // 16
        '#....#.......t.....#.......4......#....#..................#....#', // 17
        '#....#.........w...#..............#....#.....L........w...#....#', // 18
        '#....#......L......#......L.......#....#..................#....#', // 19
        '#C...D.............D..............#....D..................#...C#', // 20
        '#....#.............#..............#....#..................#....#', // 21
        '#....#...c.....N...#...##....##...#....#.......t.R........#....#', // 22
        '#....#.....2.......#...##....##...#....#..................#....#', // 23
        '#....#.............#..............#....#..................#....#', // 24
        '#....#.............#..............#....#..................#....#', // 25
        '#....#######D#############D########....#########D##########....#', // 26
        '#.......................C......................................#', // 27
        '#..............................................................#', // 28
        '#.................1.................2..........w...............#', // 29
        '#..............................................................#', // 30
        '#...............................................C..............#', // 31
        '##########D##################D####################D#############', // 32
        '#==================#.....................#.....................#', // 33
        '#=========Q========#.....................#........t............#', // 34
        '#=====P============#......L......w.......#.............L.......#', // 35
        '#==================#..........t..........#.........N...........#', // 36
        '#=========L========#.....................#.....................#', // 37
        '#==================#........1............#.....c...1...w.......#', // 38
        '#==================#.....................#.....................#', // 39
        '#==================#.....................#.....................#', // 40
        '################################################################', // 41
      ],
    },
  ];

  function construirZonasHabitacion(plantilla, grilla) {
    const filas = plantilla.filas.length;
    const columnas = plantilla.filas[0].length;
    const zonas = Array.from({ length: filas }, () => Array(columnas).fill(0));
    let siguienteZona = 1;

    for (let f = 0; f < filas; f++) {
      for (let c = 0; c < columnas; c++) {
        const ch = plantilla.filas[f][c];
        if (grilla[f][c] !== 0 || ch === 'D' || ch === 'K' || zonas[f][c] !== 0) continue;

        const id = siguienteZona++;
        const cola = [[c, f]];
        zonas[f][c] = id;

        while (cola.length > 0) {
          const [ac, af] = cola.shift();
          for (const [dc, df] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const nc = ac + dc;
            const nf = af + df;
            if (nf < 0 || nf >= filas || nc < 0 || nc >= columnas) continue;
            const nch = plantilla.filas[nf][nc];
            if (zonas[nf][nc] === 0 && grilla[nf][nc] === 0 && nch !== 'D' && nch !== 'K') {
              zonas[nf][nc] = id;
              cola.push([nc, nf]);
            }
          }
        }
      }
    }
    return zonas;
  }

  function obtenerZonaEn(nivel, x, y) {
    if (!nivel || !nivel.zonas) return 0;
    const c = Math.floor(x / nivel.tile);
    const f = Math.floor(y / nivel.tile);
    if (f < 0 || f >= nivel.filas || c < 0 || c >= nivel.columnas) return 0;
    return nivel.zonas[f][c] || 0;
  }

  function crearNivel(numeroPiso = 1, dificultadId = 'normal', idioma = 'es') {
    const cfg = getConfig();
    const dificultades = SS.DIFICULTADES || {};
    const dif = dificultades[dificultadId] || dificultades.normal || {
      distribucionLoot: ['pildora', 'pildora', 'pildora', 'inhalador', 'pildora'],
    };

    const plantilla = PLANTILLAS_PISOS.find((p) => p.numero === numeroPiso) || PLANTILLAS_PISOS[0];
    const tile = cfg.TAMANO_TILE;
    const filas = plantilla.filas.length;
    const columnas = plantilla.filas[0].length;
    const grilla = [];
    const grillaPuertas = Array.from({ length: filas }, () => Array(columnas).fill(false));
    const grillaEscaleras = Array.from({ length: filas }, () => Array(columnas).fill(false));
    const grillaBano = Array.from({ length: filas }, () => Array(columnas).fill(false));
    const manchas = [];
    const notas = [];
    const interruptores = [];
    const mobiliario = [];
    const casilleros = [];
    const puzzles = [];
    const puertas = [];
    const safezones = [];
    const libretas = [];
    const lootItems = [];
    const enemigos = [];

    let spawnJugador = { x: tile * 3, y: tile * 2 };
    let salida = null;
    let escaleras = null;
    let mapaItem = null;
    let idEnemigo = 1;
    let idLoot = 0;
    let idNota = 0;
    let idPuzzle = 0;
    let idCasillero = 0;
    let idLibreta = 0;

    const determinerSoporte = (c, f, esBanoCelda) => {
      if (esBanoCelda) return 'lavabo_repisa';
      if (numeroPiso === 1) {
        if (f <= 7 && c >= 15 && c <= 29) return 'escritorio';
        if (f <= 7 && c >= 30 && c <= 44) return 'camilla';
        if (f <= 7 && c >= 46) return 'mesa_dibujo';
        if (f >= 15 && f <= 26 && c <= 19) return 'estante';
        if (f >= 33 && c <= 20) return 'estante';
        if (f >= 33 && c >= 21 && c <= 42) return 'camilla';
        return 'mesita';
      }
      if (f <= 7 && c <= 20) return 'escritorio';
      if (f <= 7 && c >= 21 && c <= 42) return 'consola';
      if (f >= 15 && f <= 25 && c <= 19) return 'estante';
      if (f >= 15 && f <= 25 && c >= 40) return 'mostrador';
      if (f >= 33 && c >= 42) return 'mesa_dibujo';
      return 'mesita';
    };
    const soportesMapa = {};

    for (let f = 0; f < filas; f++) {
      const chars = plantilla.filas[f].split('');
      const filaNum = [];

      for (let c = 0; c < columnas; c++) {
        const ch = chars[c];
        const cx = (c + 0.5) * tile;
        const cy = (f + 0.5) * tile;
        const esCeldaBano =
          (numeroPiso === 1 && f >= 15 && f <= 26 && c >= 40 && c <= 57) ||
          (numeroPiso === 2 && f >= 1 && f <= 7 && c >= 15 && c <= 19);

        if (ch === '#') {
          filaNum.push(1);
        } else if (ch === 't') {
          filaNum.push(2);
          mobiliario.push({ tipo: 'mesa', col: c, fila: f, x: cx, y: cy });
        } else if (ch === 'c') {
          filaNum.push(3);
          mobiliario.push({ tipo: 'silla', col: c, fila: f, x: cx, y: cy });
        } else if (ch === 'C') {
          filaNum.push(4);
          idCasillero++;
          casilleros.push({
            id: `cas_${numeroPiso}_${idCasillero}`,
            col: c,
            fila: f,
            x: cx,
            y: cy,
            zonaId: 0,
            esPasillo: true,
            frente: { x: cx, y: cy },
          });
        } else if (ch === 'v') {
          filaNum.push(5);
          grillaBano[f][c] = true;
          mobiliario.push({ tipo: 'lavabo', col: c, fila: f, x: cx, y: cy });
        } else if (ch === 'N') {
          if (esCeldaBano) grillaBano[f][c] = true;
          const soporte = determinerSoporte(c, f, esCeldaBano);
          filaNum.push(6);
          soportesMapa[`${c},${f}`] = { tipo: soporte };
          idNota++;
          const numNotaGlobal = numeroPiso === 1 ? idNota : 4 + idNota;
          notas.push({
            id: `nota_${numeroPiso}_${idNota}`,
            claveTexto: `nota_${Math.min(6, numNotaGlobal)}`,
            x: cx,
            y: cy,
            col: c,
            fila: f,
            soporte,
            leidaCooldown: 0,
          });
        } else if (ch === 'Q') {
          if (numeroPiso === 2 && f >= 33 && c <= 18) grillaEscaleras[f][c] = true;
          const soporte = numeroPiso === 1 ? 'escritorio' : 'panel_pared';
          filaNum.push(6);
          soportesMapa[`${c},${f}`] = { tipo: soporte, esCajaFuerte: numeroPiso === 1 };
          idPuzzle++;
          const puzzleCfg =
            numeroPiso === 2 ? generarPuzzleDeslizante(dificultadId, idioma) : null;
          puzzles.push({
            id: `puzzle_${numeroPiso}_${idPuzzle}`,
            numeroPiso,
            col: c,
            fila: f,
            x: cx,
            y: cy,
            soporte,
            resuelto: false,
            tablero: puzzleCfg ? [...puzzleCfg.tableroInicial] : undefined,
          });
        } else if (ch === 'B') {
          const soporte = numeroPiso === 1 ? 'mesita' : 'mostrador';
          filaNum.push(6);
          soportesMapa[`${c},${f}`] = { tipo: soporte };
          idLibreta++;
          libretas.push({
            id: `libreta_${numeroPiso}_${idLibreta}`,
            col: c,
            fila: f,
            x: cx,
            y: cy,
            soporte,
            zonaId: 0,
          });
          safezones.push({ x: cx, y: cy, radio: tile * 1.15, col: c, fila: f });
        } else if (ch === 'T') {
          if (esCeldaBano) grillaBano[f][c] = true;
          const soporte = determinerSoporte(c, f, esCeldaBano);
          filaNum.push(6);
          soportesMapa[`${c},${f}`] = { tipo: soporte };
          lootItems.push({
            id: `osito_${numeroPiso}_${c}_${f}`,
            x: cx,
            y: cy,
            col: c,
            fila: f,
            soporte,
            soltadoPorJugador: false,
            recogido: false,
            yaContado: false,
            cooldownRecoger: 0,
            ignorarHastaAlejar: false,
            categoria: 'osito',
            etiqueta: traducir(idioma, 'item_osito_etq'),
            nombre: traducir(idioma, 'item_osito_nom'),
            descripcion: traducir(idioma, 'item_osito_desc'),
          });
        } else if (ch === 'R') {
          if (esCeldaBano) grillaBano[f][c] = true;
          const soporte = determinerSoporte(c, f, esCeldaBano);
          filaNum.push(6);
          soportesMapa[`${c},${f}`] = { tipo: soporte };
          notas.push({
            id: `nota_${numeroPiso}_riddle`,
            claveTexto: obtenerClaveNotaAcertijo(dificultadId),
            esAcertijoEscalera: true,
            x: cx,
            y: cy,
            col: c,
            fila: f,
            soporte,
            leidaCooldown: 0,
          });
        } else if (ch === 'M') {
          const soporte = determinerSoporte(c, f, esCeldaBano);
          filaNum.push(6);
          soportesMapa[`${c},${f}`] = { tipo: soporte };
          mapaItem = {
            x: cx,
            y: cy,
            col: c,
            fila: f,
            soporte,
            recogido: false,
            cooldownRecoger: 0,
            ignorarHastaAlejar: false,
          };
        } else if (ch === 'a') {
          if (esCeldaBano) grillaBano[f][c] = true;
          const soporte = determinerSoporte(c, f, esCeldaBano);
          filaNum.push(6);
          soportesMapa[`${c},${f}`] = { tipo: soporte };
          const esSalida = plantilla.llaveInfo.id === 'llave_salida';
          const piezaId = esSalida ? 'pieza_salida_a' : 'pieza_llave_a';
          lootItems.push({
            id: `keypart_a_${numeroPiso}_${c}_${f}`,
            x: cx,
            y: cy,
            col: c,
            fila: f,
            soporte,
            soltadoPorJugador: false,
            recogido: false,
            yaContado: false,
            cooldownRecoger: 0,
            ignorarHastaAlejar: false,
            categoria: 'pieza_llave',
            etiqueta: traducir(idioma, 'item_pieza_etq'),
            nombre: traducir(idioma, esSalida ? 'item_pieza2a_nom' : 'item_pieza1a_nom'),
            descripcion: traducir(idioma, esSalida ? 'item_pieza2a_desc' : 'item_pieza1a_desc'),
            llaveId: '',
            piezaId,
          });
        } else if (ch === 'r') {
          if (esCeldaBano) grillaBano[f][c] = true;
          const soporte = determinerSoporte(c, f, esCeldaBano);
          filaNum.push(6);
          soportesMapa[`${c},${f}`] = { tipo: soporte };
          const piezaId = numeroPiso === 2 ? 'pieza_puzzle_2' : 'pieza_puzzle_1';
          lootItems.push({
            id: `puzzle_piece_${numeroPiso}_${c}_${f}`,
            x: cx,
            y: cy,
            col: c,
            fila: f,
            soporte,
            soltadoPorJugador: false,
            recogido: false,
            yaContado: false,
            cooldownRecoger: 0,
            ignorarHastaAlejar: false,
            categoria: 'pieza_puzzle',
            etiqueta: traducir(idioma, 'item_pieza_etq'),
            nombre: traducir(idioma, numeroPiso === 2 ? 'item_puzzle2_nom' : 'item_puzzle1_nom'),
            descripcion: traducir(idioma, numeroPiso === 2 ? 'item_puzzle2_desc' : 'item_puzzle1_desc'),
            llaveId: '',
            piezaId,
          });
        } else if (ch === 'k') {
          const soporte = determinerSoporte(c, f, esCeldaBano);
          filaNum.push(6);
          soportesMapa[`${c},${f}`] = { tipo: soporte };
          const esSalida = plantilla.llaveInfo.id === 'llave_salida';
          lootItems.push({
            id: `key_${numeroPiso}_${c}_${f}`,
            x: cx,
            y: cy,
            col: c,
            fila: f,
            soporte,
            soltadoPorJugador: false,
            recogido: false,
            yaContado: false,
            cooldownRecoger: 0,
            ignorarHastaAlejar: false,
            categoria: 'llave',
            etiqueta: traducir(idioma, 'item_llave_etq'),
            nombre: traducir(idioma, esSalida ? 'item_llave2_nom' : 'item_llave1_nom'),
            descripcion: traducir(idioma, esSalida ? 'item_llave2_desc' : 'item_llave1_desc'),
            llaveId: plantilla.llaveInfo.id,
          });
        } else if (ch === 'L') {
          if (esCeldaBano) grillaBano[f][c] = true;
          const idxL = idLoot++;
          let cat = null;
          if (dificultadId === 'pesadilla') {
            if (numeroPiso === 1 && (idxL === 0 || idxL === 5)) {
              cat = 'pildora';
            } else if (numeroPiso === 2 && idxL === 0) {
              cat = 'pildora';
            } else if (numeroPiso === 2 && idxL === 3) {
              cat = 'inhalador';
            }
          } else if (dificultadId === 'normal') {
            if (numeroPiso === 1 && idxL < 5) {
              cat = idxL === 3 ? 'inhalador' : 'pildora';
            } else if (numeroPiso === 2 && idxL < 4) {
              cat = idxL === 2 ? 'inhalador' : 'pildora';
            }
          } else {
            const dist = dif.distribucionLoot;
            cat = dist[idxL % dist.length];
          }

          if (cat) {
            const soporte = determinerSoporte(c, f, esCeldaBano);
            filaNum.push(6);
            soportesMapa[`${c},${f}`] = { tipo: soporte };
            const esInh = cat === 'inhalador';
            lootItems.push({
              id: `loot_${numeroPiso}_${idxL}`,
              x: cx,
              y: cy,
              col: c,
              fila: f,
              soporte,
              soltadoPorJugador: false,
              recogido: false,
              yaContado: false,
              cooldownRecoger: 0,
              ignorarHastaAlejar: false,
              categoria: cat,
              etiqueta: traducir(idioma, esInh ? 'item_inhalador_etq' : 'item_pildora_etq'),
              nombre: traducir(idioma, esInh ? 'item_inhalador_nom' : 'item_pildora_nom'),
              descripcion: traducir(idioma, esInh ? 'item_inhalador_desc' : 'item_pildora_desc'),
            });
          } else {
            filaNum.push(0);
          }
        } else {
          filaNum.push(0);
          if (esCeldaBano) grillaBano[f][c] = true;
          if (ch === '=') {
            grillaEscaleras[f][c] = true;
          } else if (ch === 'b') {
            grillaBano[f][c] = true;
          } else if (ch === 'w') {
            manchas.push({ col: c, fila: f, x: cx, y: cy });
          } else if (ch === 'P') {
            spawnJugador = { x: cx, y: cy };
            if (f > 28) grillaEscaleras[f][c] = true;
          } else if (ch === 'D' || ch === 'K') {
            grillaPuertas[f][c] = true;
            const pasoVertical =
              f > 0 &&
              f < filas - 1 &&
              plantilla.filas[f - 1][c] !== '#' &&
              plantilla.filas[f + 1][c] !== '#';
            const llaveNombre =
              plantilla.llaveInfo.id === 'llave_salida'
                ? traducir(idioma, 'item_llave2_nom')
                : traducir(idioma, 'item_llave1_nom');
            puertas.push({
              id: `p_${numeroPiso}_${c}_${f}`,
              col: c,
              fila: f,
              x: cx,
              y: cy,
              ejePaso: pasoVertical ? 'vertical' : 'horizontal',
              requiereLlave: ch === 'K' ? plantilla.llaveInfo.id : '',
              nombreLlave: ch === 'K' ? llaveNombre : '',
              abiertaConLlave: ch !== 'K',
              sellada: false,
              sellaAlCruzar: numeroPiso === 1 && ch === 'K',
              esEntradaEscaleras: numeroPiso === 1 && ch === 'K',
            });
          } else if (ch === 'S') {
            safezones.push({ x: cx, y: cy, radio: tile * 0.72, col: c, fila: f });
          } else if (ch === 'H') {
            grillaEscaleras[f][c] = true;
            escaleras = { x: cx, y: cy, radio: tile * 0.62, col: c, fila: f };
          } else if (ch === 'E') {
            salida = { x: cx, y: cy, radio: tile * 0.58, col: c, fila: f };
          } else if (['1', '2', '3', '4'].includes(ch)) {
            let oleada = 1;
            if (numeroPiso === 1) {
              if ((f >= 9 && f <= 13) || (f >= 28 && f <= 31)) oleada = 0;
              else if (c >= 43 && f >= 33) oleada = 2;
              else oleada = 1;
            } else {
              if ((f >= 9 && f <= 13) || (f >= 27 && f <= 31)) oleada = 0;
              else if (c >= 43 && f <= 7) oleada = 2;
              else oleada = 1;
            }

            enemigos.push({
              id: idEnemigo++,
              tipo: Number(ch),
              x: cx,
              y: cy,
              dirX: ch === '1' ? 1 : 0,
              dirY: 0,
              angulo: Math.PI / 2,
              alerta: false,
              pausaPatrulla: 0,
              sprintTimer: 0,
              fase: idEnemigo * 1.41,
              zonaId: 0,
              oleada,
              activo: oleada === 0,
            });
          }
        }
      }
      grilla.push(filaNum);
    }

    if (dificultadId === 'facil') {
      const extrasFacil =
        numeroPiso === 1
          ? [
              { col: 8, fila: 2, categoria: 'pildora' },
              { col: 33, fila: 3, categoria: 'inhalador' },
              { col: 44, fila: 19, categoria: 'inhalador' },
              { col: 36, fila: 39, categoria: 'pildora' },
            ]
          : [
              { col: 6, fila: 6, categoria: 'inhalador' },
              { col: 34, fila: 6, categoria: 'pildora' },
              { col: 25, fila: 34, categoria: 'inhalador' },
            ];
      for (let i = 0; i < extrasFacil.length; i++) {
        const ex = extrasFacil[i];
        if (grilla[ex.fila]?.[ex.col] !== 0) continue;
        const esCeldaBano = Boolean(grillaBano[ex.fila]?.[ex.col]);
        const soporte = determinerSoporte(ex.col, ex.fila, esCeldaBano);
        grilla[ex.fila][ex.col] = 6;
        soportesMapa[`${ex.col},${ex.fila}`] = { tipo: soporte };
        const esInh = ex.categoria === 'inhalador';
        lootItems.push({
          id: `loot_facil_${numeroPiso}_${i}`,
          x: (ex.col + 0.5) * tile,
          y: (ex.fila + 0.5) * tile,
          col: ex.col,
          fila: ex.fila,
          soporte,
          soltadoPorJugador: false,
          recogido: false,
          yaContado: false,
          cooldownRecoger: 0,
          ignorarHastaAlejar: false,
          categoria: ex.categoria,
          etiqueta: traducir(idioma, esInh ? 'item_inhalador_etq' : 'item_pildora_etq'),
          nombre: traducir(idioma, esInh ? 'item_inhalador_nom' : 'item_pildora_nom'),
          descripcion: traducir(idioma, esInh ? 'item_inhalador_desc' : 'item_pildora_desc'),
        });
      }
    }

    const zonas = construirZonasHabitacion(plantilla, grilla);
    const zonasSave = new Set();
    for (const lib of libretas) {
      let zid = zonas[lib.fila]?.[lib.col] || 0;
      if (zid === 0) {
        for (const [dc, df] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
          const nc = lib.col + dc;
          const nf = lib.fila + df;
          if (nf >= 0 && nf < filas && nc >= 0 && nc < columnas && zonas[nf]?.[nc] > 0) {
            zid = zonas[nf][nc];
            break;
          }
        }
      }
      lib.zonaId = zid;
      if (lib.zonaId > 0) zonasSave.add(lib.zonaId);
    }
    for (let i = enemigos.length - 1; i >= 0; i--) {
      const e = enemigos[i];
      const ec = Math.floor(e.x / tile);
      const ef = Math.floor(e.y / tile);
      e.zonaId = zonas[ef]?.[ec] || 0;
      if (zonasSave.has(e.zonaId)) {
        enemigos.splice(i, 1);
      }
    }
    for (const cas of casilleros) {
      let frenteC = cas.col;
      let frenteF = cas.fila;
      for (const [dc, df] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
        const nc = cas.col + dc;
        const nf = cas.fila + df;
        if (nf >= 0 && nf < filas && nc >= 0 && nc < columnas && grilla[nf][nc] === 0 && !grillaPuertas[nf][nc]) {
          frenteC = nc;
          frenteF = nf;
          cas.zonaId = zonas[nf]?.[nc] || 0;
          break;
        }
      }
      cas.frente = { x: (frenteC + 0.5) * tile, y: (frenteF + 0.5) * tile };
    }

    const decoraciones = [];
    for (let f = 2; f < filas - 2; f++) {
      for (let c = 2; c < columnas - 2; c++) {
        if (grilla[f][c] !== 0 || grillaPuertas[f][c] || grillaBano[f][c]) continue;
        const hash = (c * 73 + f * 139 + numeroPiso * 31) % 97;
        const juntoParedNorte = grilla[f - 1][c] === 1;
        const cx = (c + 0.5) * tile;
        const cy = (f + 0.5) * tile;
        if (juntoParedNorte && c % 9 === 4 && f !== 9 && f !== 28) {
          decoraciones.push({
            tipo: numeroPiso === 2 && f <= 8 ? 'tuberia' : 'pizarra',
            x: cx,
            y: cy - tile * 0.42,
            col: c,
            fila: f,
          });
        } else if (juntoParedNorte && hash < 6) {
          decoraciones.push({ tipo: 'cubbies', x: cx, y: cy - tile * 0.34, col: c, fila: f });
        } else if (juntoParedNorte && hash >= 6 && hash < 11) {
          decoraciones.push({ tipo: 'rejilla', x: cx, y: cy - tile * 0.34, col: c, fila: f });
        } else if (hash === 17 || hash === 53) {
          decoraciones.push({
            tipo: 'dibujo',
            x: cx + ((hash % 5) - 2),
            y: cy + (((hash >> 1) % 5) - 2),
            col: c,
            fila: f,
          });
        } else if (hash === 29 || hash === 71) {
          decoraciones.push({
            tipo: 'bloques',
            x: cx + ((hash % 4) - 2),
            y: cy + ((hash % 3) - 1),
            col: c,
            fila: f,
          });
        }
      }
    }

    const lucesParpadeantes =
      numeroPiso === 1
        ? [
            { x: 18 * tile, y: 11 * tile, radio: 58, seed: 1.3 },
            { x: 42 * tile, y: 11 * tile, radio: 62, seed: 4.1 },
            { x: 48 * tile, y: 17 * tile, radio: 56, seed: 5.7 },
            { x: 24 * tile, y: 29.5 * tile, radio: 58, seed: 7.4 },
            { x: 52 * tile, y: 37 * tile, radio: 54, seed: 10.6 },
          ]
        : [
            { x: 22 * tile, y: 11 * tile, radio: 58, seed: 2.2 },
            { x: 44 * tile, y: 11 * tile, radio: 56, seed: 5.8 },
            { x: 24 * tile, y: 29 * tile, radio: 62, seed: 8.9 },
            { x: 52 * tile, y: 5 * tile, radio: 54, seed: 11.4 },
          ];

    return {
      numero: plantilla.numero,
      nombre: traducir(idioma, numeroPiso === 1 ? 'piso1_nombre' : 'piso2_nombre'),
      etiquetasMapa: plantilla.etiquetasMapa,
      filas,
      columnas,
      tile,
      anchoPx: columnas * tile,
      altoPx: filas * tile,
      grilla,
      grillaPuertas,
      grillaEscaleras,
      grillaBano,
      soportesMapa,
      zonas,
      zonasSave,
      salasApagadas: {},
      manchas,
      notas,
      puzzles,
      interruptores,
      mobiliario,
      casilleros,
      libretas,
      decoraciones,
      lucesParpadeantes,
      puertas,
      safezones,
      lootItems,
      mapaItem,
      escaleras,
      salida,
      spawnJugador,
      enemigos,
      dificultadId,
    };
  }

  function actualizarProgresionEnemigos(nivel, enemigos, jugador, zonasVisitadas, tieneLlavePiso = false, dificultadId = 'normal') {
    const dificultades = SS.DIFICULTADES || {};
    const dif = dificultades[dificultadId] || dificultades.normal || { umbralOleada1: 3, umbralOleada2: 5 };
    const zonaActual = obtenerZonaEn(nivel, jugador.x, jugador.y);
    if (zonaActual > 0) {
      zonasVisitadas.add(zonaActual);
    }

    const cantZonas = zonasVisitadas.size;
    let activadosAhora = 0;

    for (const e of enemigos) {
      if (e.activo) continue;
      // Nunca aparecer de la nada en la sala actual, salas ya visitadas o salas de guardado
      if (e.zonaId === zonaActual || zonasVisitadas.has(e.zonaId) || nivel.zonasSave?.has(e.zonaId)) {
        continue;
      }

      const cumpleOleada1 = e.oleada === 1 && cantZonas >= dif.umbralOleada1;
      const cumpleOleada2 = e.oleada === 2 && (cantZonas >= dif.umbralOleada2 || tieneLlavePiso);
      if (cumpleOleada1 || cumpleOleada2) {
        e.activo = true;
        activadosAhora++;
      }
    }
    return activadosAhora;
  }

  // ============================================================================
  // 3. COLISIONES SÓLIDAS DE PUERTAS CON LLAVE / SELLADAS / COOLDOWN
  // ============================================================================

  function esSolido(nivel, col, fila) {
    if (fila < 0 || fila >= nivel.filas || col < 0 || col >= nivel.columnas) return true;
    return nivel.grilla[fila][col] !== 0;
  }

  function esPared(nivel, col, fila) {
    if (fila < 0 || fila >= nivel.filas || col < 0 || col >= nivel.columnas) return true;
    return nivel.grilla[fila][col] === 1;
  }

  function esPuertaEnCelda(nivel, col, fila) {
    if (fila < 0 || fila >= nivel.filas || col < 0 || col >= nivel.columnas) return false;
    return Boolean(nivel.grillaPuertas?.[fila]?.[col]);
  }

  function esSolidoParaEnemigo(nivel, col, fila) {
    return esSolido(nivel, col, fila) || esPuertaEnCelda(nivel, col, fila);
  }

  function obtenerPuertaEnCelda(nivel, col, fila) {
    if (!esPuertaEnCelda(nivel, col, fila)) return null;
    return nivel.puertas.find((p) => p.col === col && p.fila === fila) || null;
  }

  function esPuertaBloqueadaParaJugador(nivel, col, fila, bloqueoGeneralPuertas = false) {
    if (!esPuertaEnCelda(nivel, col, fila)) return false;
    // Todas las puertas requieren pulsar F para abrir y cruzar; siguen siendo sólidas al caminar
    if (bloqueoGeneralPuertas) return true;
    const p = obtenerPuertaEnCelda(nivel, col, fila);
    return Boolean(p);
  }

  function colisionaConPared(nivel, x, y, radio, incluirPuertas = false, bloqueoGeneralPuertas = false) {
    const tile = nivel.tile;
    const minCol = Math.floor((x - radio) / tile);
    const maxCol = Math.floor((x + radio) / tile);
    const minFila = Math.floor((y - radio) / tile);
    const maxFila = Math.floor((y + radio) / tile);

    for (let f = minFila; f <= maxFila; f++) {
      for (let c = minCol; c <= maxCol; c++) {
        const bloqueado = incluirPuertas
          ? esSolidoParaEnemigo(nivel, c, f)
          : esSolido(nivel, c, f) || esPuertaBloqueadaParaJugador(nivel, c, f, bloqueoGeneralPuertas);
        if (!bloqueado) continue;
        const rx = c * tile;
        const ry = f * tile;
        const cx = Math.max(rx, Math.min(x, rx + tile));
        const cy = Math.max(ry, Math.min(y, ry + tile));
        const dx = x - cx;
        const dy = y - cy;
        if (dx * dx + dy * dy < radio * radio) return true;
      }
    }
    return false;
  }

  function moverConColision(
    nivel,
    x,
    y,
    dx,
    dy,
    radio,
    bloqueadores = [],
    incluirPuertas = false,
    bloqueoGeneralPuertas = false
  ) {
    let nx = x;
    let ny = y;

    const chocaBloq = (px, py) => {
      for (const b of bloqueadores) {
        const distX = px - b.x;
        const distY = py - b.y;
        const minD = radio + b.radio;
        if (distX * distX + distY * distY < minD * minD) return true;
      }
      return false;
    };

    if (dx !== 0) {
      const px = x + dx;
      if (!colisionaConPared(nivel, px, y, radio, incluirPuertas, bloqueoGeneralPuertas) && !chocaBloq(px, y)) {
        nx = px;
      }
    }
    if (dy !== 0) {
      const py = y + dy;
      if (!colisionaConPared(nivel, nx, py, radio, incluirPuertas, bloqueoGeneralPuertas) && !chocaBloq(nx, py)) {
        ny = py;
      }
    }
    return { x: nx, y: ny };
  }

  function hayLineaDeVision(nivel, x1, y1, x2, y2, bloquearEnPuertas = false) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.hypot(dx, dy);
    if (dist < 1) return true;

    const pasoPx = Math.max(4, nivel.tile / 4);
    const pasos = Math.ceil(dist / pasoPx);

    for (let i = 1; i < pasos; i++) {
      const t = i / pasos;
      const col = Math.floor((x1 + dx * t) / nivel.tile);
      const fila = Math.floor((y1 + dy * t) / nivel.tile);
      if (esPared(nivel, col, fila)) return false;
      if (bloquearEnPuertas && esPuertaEnCelda(nivel, col, fila)) return false;
    }
    return true;
  }

  function normalizarAngulo(a) {
    let ang = a;
    while (ang > Math.PI) ang -= Math.PI * 2;
    while (ang < -Math.PI) ang += Math.PI * 2;
    return ang;
  }

  function estaMirandoA(jugador, enemigo, nivel) {
    const cfg = getConfig();
    const dx = enemigo.x - jugador.x;
    const dy = enemigo.y - jugador.y;
    const dist = Math.hypot(dx, dy);
    if (dist > cfg.ENEMIGO3_RANGO_MIRADA || dist < 1) return false;
    const ang = Math.atan2(dy, dx);
    const dif = Math.abs(normalizarAngulo(ang - jugador.anguloMirada));
    if (dif > cfg.ENEMIGO3_ANGULO_MIRADA) return false;
    return hayLineaDeVision(nivel, jugador.x, jugador.y, enemigo.x, enemigo.y, true);
  }

  function estaEnSafezone(nivel, x, y) {
    for (const sz of nivel.safezones) {
      if (Math.hypot(x - sz.x, y - sz.y) <= sz.radio) return true;
    }
    return false;
  }

  function detectarPuertaCercana(nivel, x, y) {
    if (!nivel?.puertas) return null;
    const t = nivel.tile || 24;
    for (const p of nivel.puertas) {
      // Cubre todo el ancho del marco sin alcanzar el spawn post-puerta (1.18 * tile = 28.3px)
      const limX = p.ejePaso === 'horizontal' ? t * 1.02 : t * 0.86;
      const limY = p.ejePaso === 'vertical' ? t * 1.02 : t * 0.86;
      if (Math.abs(x - p.x) <= limX && Math.abs(y - p.y) <= limY) {
        return p;
      }
    }
    return null;
  }

  function detectarNotaCercana(nivel, x, y, radio = 28) {
    if (!nivel?.notas) return null;
    for (const n of nivel.notas) {
      if (Math.hypot(x - n.x, y - n.y) <= radio) {
        return n;
      }
    }
    return null;
  }

  function detectarPuzzleCercano(nivel, x, y, radio = 28) {
    if (!nivel?.puzzles) return null;
    for (const p of nivel.puzzles) {
      if (Math.hypot(x - p.x, y - p.y) <= radio) {
        return p;
      }
    }
    return null;
  }

  function detectarLibretaCercana(nivel, x, y, radio = 28) {
    if (!nivel?.libretas) return null;
    for (const lib of nivel.libretas) {
      if (Math.hypot(x - lib.x, y - lib.y) <= radio) {
        return lib;
      }
    }
    return null;
  }

  function obtenerClaveNotaAcertijo(dificultadId = 'normal') {
    if (dificultadId === 'facil') return 'nota_riddle_facil';
    if (dificultadId === 'pesadilla') return 'nota_riddle_pesadilla';
    return 'nota_riddle_normal';
  }

  function obtenerTextoAcertijoEscalera(dificultadId = 'normal', idioma = 'es') {
    const lang = ['es', 'en', 'ja'].includes(idioma) ? idioma : 'es';
    return traducir(lang, obtenerClaveNotaAcertijo(dificultadId));
  }

  function generarPuzzleDeslizante(dificultadId = 'normal', idioma = 'es') {
    const dif = ['facil', 'normal', 'pesadilla'].includes(dificultadId) ? dificultadId : 'normal';
    const lang = ['es', 'en', 'ja'].includes(idioma) ? idioma : 'es';
    // Orden cíclico horario 0=TL, 1=TR, 2=BR, 3=BL preservando A -> T -> G
    const tableroInicial =
      dif === 'facil'
        ? [null, 'aguila', 'tigre', 'gatito']
        : dif === 'pesadilla'
        ? ['tigre', 'gatito', null, 'aguila']
        : ['gatito', null, 'aguila', 'tigre'];

    return {
      tipo: 'deslizante_4',
      dificultadId: dif,
      numeroPiso: 2,
      totalRanuras: 4,
      tableroInicial: [...tableroInicial],
      meta: ['aguila', 'tigre', null, 'gatito'],
      piezaInsertada: true,
      titulo: traducir(lang, 'puzzle2_titulo'),
      subtitulo: traducir(lang, 'puzzle2_sub'),
      pistas: [
        traducir(lang, 'puzzle2_pista_1'),
        traducir(lang, 'puzzle2_pista_2'),
      ],
      etiquetasPiezas: {
        aguila: traducir(lang, 'puzzle2_pieza_aguila'),
        tigre: traducir(lang, 'puzzle2_pieza_tigre'),
        gatito: traducir(lang, 'puzzle2_pieza_gatito'),
      },
    };
  }

  function moverPiezaPuzzleDeslizante(tablero, indice) {
    if (!Array.isArray(tablero) || tablero.length !== 4) {
      return { movido: false, tablero: Array.isArray(tablero) ? [...tablero] : [] };
    }
    const vacio = tablero.indexOf(null);
    if (vacio < 0 || indice < 0 || indice > 3 || indice === vacio) {
      return { movido: false, tablero: [...tablero] };
    }
    const diff = Math.abs(indice - vacio);
    if (diff !== 1 && diff !== 3) {
      return { movido: false, tablero: [...tablero] };
    }
    const nuevo = [...tablero];
    nuevo[vacio] = nuevo[indice];
    nuevo[indice] = null;
    return { movido: true, tablero: nuevo };
  }

  function validarPuzzleDeslizante(tablero, meta = ['aguila', 'tigre', null, 'gatito']) {
    if (!Array.isArray(tablero) || !Array.isArray(meta) || tablero.length !== 4 || meta.length !== 4) {
      return false;
    }
    for (let i = 0; i < 4; i++) {
      if (tablero[i] !== meta[i]) return false;
    }
    return true;
  }

  function generarPuzzleLogico(dificultadId = 'normal', numeroPiso = 1, idioma = 'es', piezaInsertada = false) {
    const dif = ['facil', 'normal', 'pesadilla'].includes(dificultadId) ? dificultadId : 'normal';
    const piso = numeroPiso === 2 ? 2 : 1;
    const lang = ['es', 'en', 'ja'].includes(idioma) ? idioma : 'es';

    if (piso === 2) {
      return generarPuzzleDeslizante(dif, lang);
    }

    const rotBase =
      dif === 'pesadilla'
        ? [3, 2, 1, 3, 2, 1, 2, 3, 1, 3, 1, 2]
        : [1, 2, 3, 2, 1, 3, 2, 1, 3, 2, 3, 1];

    return {
      tipo: 'jigsaw_3x4',
      dificultadId: dif,
      numeroPiso: piso,
      filas: 4,
      columnas: 3,
      totalPiezas: 12,
      indiceFaltante: 11,
      piezaRequeridaId: 'pieza_puzzle_1',
      rotacionesIniciales: [...rotBase],
      piezaInsertada: Boolean(piezaInsertada),
      titulo: traducir(lang, 'puzzle_titulo'),
      subtitulo: traducir(lang, 'puzzle_sub_pieza1'),
      pistas: [
        traducir(lang, 'puzzle_pista_rotar'),
        traducir(lang, 'puzzle_pista_hueco'),
      ],
    };
  }

  function validarRespuestaPuzzle(puzzle, rotaciones, piezaInsertadaArg) {
    if (!puzzle) return false;
    if (puzzle.tipo === 'deslizante_4') {
      const tablero = Array.isArray(rotaciones)
        ? rotaciones
        : rotaciones && typeof rotaciones === 'object'
        ? rotaciones.tablero
        : null;
      return validarPuzzleDeslizante(tablero, puzzle.meta);
    }
    let rots = rotaciones;
    let insertada = piezaInsertadaArg;
    if (rotaciones && !Array.isArray(rotaciones) && typeof rotaciones === 'object') {
      rots = rotaciones.rotaciones;
      insertada = rotaciones.piezaInsertada;
    }
    const tienePieza = insertada !== undefined ? Boolean(insertada) : Boolean(puzzle.piezaInsertada);
    if (!tienePieza) return false;
    const total = puzzle.totalPiezas || 12;
    if (!Array.isArray(rots) || rots.length !== total) return false;
    for (let i = 0; i < total; i++) {
      const val = Number(rots[i]);
      if (!Number.isFinite(val) || ((Math.round(val) % 4) + 4) % 4 !== 0) return false;
    }
    return true;
  }

  function calcularFactorCalmaLibreta(nivel, jugador) {
    if (!nivel || !jugador || !Array.isArray(nivel.libretas) || nivel.libretas.length === 0) {
      return 1;
    }
    let minD = Infinity;
    for (const lib of nivel.libretas) {
      const d = Math.hypot(jugador.x - lib.x, jugador.y - lib.y);
      if (d < minD) minD = d;
    }
    if (!Number.isFinite(minD)) return 1;
    if (minD <= 28) return 0;
    if (minD >= 128) return 1;
    return Math.max(0, Math.min(1, (minD - 28) / 100));
  }

  function detectarCasilleroCercano(nivel, x, y, radio = 28) {
    if (!nivel?.casilleros) return null;
    let mejor = null;
    let mejorD = Infinity;
    for (const cas of nivel.casilleros) {
      const d = Math.hypot(x - cas.x, y - cas.y);
      if (d <= radio && d < mejorD) {
        mejorD = d;
        mejor = cas;
      }
    }
    return mejor;
  }

  function encontrarSpawnSeguro(nivel, x, y, radio = getConfig().JUGADOR_RADIO, evitarPuertas = true) {
    const t = nivel.tile;
    const minX = t + radio + 1;
    const maxX = nivel.anchoPx - t - radio - 1;
    const minY = t + radio + 1;
    const maxY = nivel.altoPx - t - radio - 1;

    const clampX = Math.max(minX, Math.min(maxX, x));
    const clampY = Math.max(minY, Math.min(maxY, y));

    const esValida = (px, py) => {
      if (px < minX || px > maxX || py < minY || py > maxY) return false;
      if (colisionaConPared(nivel, px, py, radio, true)) return false;
      if (evitarPuertas && detectarPuertaCercana(nivel, px, py)) return false;
      return true;
    };

    if (esValida(clampX, clampY)) {
      return { x: clampX, y: clampY };
    }

    const colBase = Math.floor(clampX / t);
    const filaBase = Math.floor(clampY / t);

    for (let r = 1; r <= 5; r++) {
      for (let df = -r; df <= r; df++) {
        for (let dc = -r; dc <= r; dc++) {
          const c = colBase + dc;
          const f = filaBase + df;
          if (esSolido(nivel, c, f) || esPuertaEnCelda(nivel, c, f)) continue;
          const cx = (c + 0.5) * t;
          const cy = (f + 0.5) * t;
          if (esValida(cx, cy)) {
            return { x: cx, y: cy };
          }
        }
      }
    }

    return { x: nivel.spawnJugador.x, y: nivel.spawnJugador.y };
  }

  function calcularDestinoPuerta(nivel, puerta, jugador) {
    const t = nivel.tile;
    const distanciaSalida = t * 1.18;
    let destX = puerta.x;
    let destY = puerta.y;

    if (puerta.ejePaso === 'vertical') {
      const haciaAbajo = jugador.y <= puerta.y;
      destY = puerta.y + (haciaAbajo ? distanciaSalida : -distanciaSalida);
    } else {
      const haciaDerecha = jugador.x <= puerta.x;
      destX = puerta.x + (haciaDerecha ? distanciaSalida : -distanciaSalida);
    }

    return encontrarSpawnSeguro(nivel, destX, destY, jugador.radio, true);
  }

  function detectarEscaleras(nivel, x, y) {
    if (!nivel.escaleras) return false;
    return Math.hypot(x - nivel.escaleras.x, y - nivel.escaleras.y) <= nivel.escaleras.radio + 4;
  }

  function alcanzoSalida(nivel, x, y, radio = getConfig().JUGADOR_RADIO) {
    if (!nivel.salida) return false;
    return Math.hypot(x - nivel.salida.x, y - nivel.salida.y) <= nivel.salida.radio + radio * 0.5;
  }

  /**
   * Detecta interruptores ambientales al caminar por la sala (las notas ahora se leen con F).
   */
  function actualizarDetallesAmbientales() {
    return null;
  }

  function estaOcultoEnCasillero(jugador) {
    return Boolean(jugador && jugador.oculto && !jugador.casilleroDescubierto);
  }

  function hayEnemigoViendoJugador(nivel, enemigos, jugador) {
    if (!nivel || !enemigos || !jugador) return false;
    const zonaJ = obtenerZonaEn(nivel, jugador.x, jugador.y);
    for (const e of enemigos) {
      if (e.activo === false) continue;
      if (zonaJ === 0 || (e.zonaId && e.zonaId !== zonaJ)) continue;
      const dist = Math.hypot(e.x - jugador.x, e.y - jugador.y);
      if (e.alerta && dist < 170) return true;
      if (dist <= 132 && hayLineaDeVision(nivel, e.x, e.y, jugador.x, jugador.y, true)) {
        return true;
      }
    }
    return false;
  }

  function iniciarEntrarCasillero(jugador, casillero, nivel, enemigos, dificultadId = 'normal') {
    if (!jugador || !casillero) return { visto: false };
    // En Fácil entrar al casillero siempre te protege incluso si un enemigo está cerca
    const visto = dificultadId === 'facil' ? false : hayEnemigoViendoJugador(nivel, enemigos, jugador);
    jugador.enCasillero = casillero;
    jugador.casilleroFase = 'entrando';
    jugador.casilleroAnim = 0;
    jugador.casilleroOrigenX = jugador.x;
    jugador.casilleroOrigenY = jugador.y;
    jugador.casilleroSalidaX = casillero.frente ? casillero.frente.x : jugador.x;
    jugador.casilleroSalidaY = casillero.frente ? casillero.frente.y : jugador.y;
    jugador.casilleroDescubierto = visto;
    jugador.oculto = !visto;
    jugador.moviendo = false;

    if (!visto && enemigos) {
      for (const e of enemigos) {
        if (e.zonaId === casillero.zonaId) {
          e.alerta = false;
          e.perdidaVistaTimer = 0;
        }
      }
    }
    return { visto };
  }

  function iniciarSalirCasillero(jugador) {
    if (!jugador || !jugador.enCasillero) return;
    jugador.casilleroFase = 'saliendo';
    jugador.casilleroAnim = 0;
    jugador.oculto = false;
    jugador.casilleroDescubierto = false;
    jugador.moviendo = false;
    // Al salir del casillero, la tensión vuelve despacio durante unos segundos
    jugador.postCasilleroTimer = 6.5;
  }

  function evaluarEstadoPanico(
    jugador,
    enemigos,
    nivel,
    sensibilidad = 1.0,
    dificultadId = 'normal',
    calmaInmune = false
  ) {
    const cfg = getConfig();
    const enSafezone = estaEnSafezone(nivel, jugador.x, jugador.y);
    const zonaJugador = jugador.enCasillero?.zonaId || obtenerZonaEn(nivel, jugador.x, jugador.y);
    const salaOscura = false;
    const escudoCalma = Boolean(calmaInmune || (jugador.calmaInmuneTimer || 0) > 0);

    if (estaOcultoEnCasillero(jugador)) {
      // Fácil calma dentro del casillero; Normal ni cura ni sube; Pesadilla baja la cordura (sube pánico) incluso con enemigos cerca
      const deltaCasillero = escudoCalma
        ? 0
        : dificultadId === 'facil'
        ? -14
        : dificultadId === 'pesadilla'
        ? 6.5 * sensibilidad
        : 0;
      return {
        enSafezone: false,
        ocultoEnCasillero: true,
        salaOscura: false,
        mirandoS3: false,
        cercaS4: false,
        cercaS5: 0,
        enemigoCercanoTipo: 0,
        enemigosEnZona: 0,
        enemigoMoviendose: false,
        proximidadMax: 0,
        deltaPorSeg: deltaCasillero,
      };
    }

    let deltaPorSeg = 0;
    let proximidadMax = 0;
    let mirandoS3 = false;
    let cercaS4 = false;
    let cercaS5 = 0;
    let enemigoCercanoTipo = 0;
    let enemigosEnZona = 0;
    let enemigoMoviendose = false;

    for (const e of enemigos) {
      if (e.activo === false) continue;
      if (zonaJugador === 0 || (e.zonaId && e.zonaId !== zonaJugador)) {
        continue;
      }

      const dist = Math.hypot(e.x - jugador.x, e.y - jugador.y);
      const conVision = dist < 195 && hayLineaDeVision(nivel, jugador.x, jugador.y, e.x, e.y, true);
      const percibidoReal = conVision || dist < cfg.TAMANO_TILE * 3.0;
      if (e.tipo !== 3 && dist < 185 && percibidoReal && (e.alerta || (e.pausaPatrulla || 0) <= 0)) {
        enemigoMoviendose = true;
      }

      if (e.tipo === 1) {
        if (dist < cfg.ENEMIGO1_RANGO * 1.45 && percibidoReal) enemigosEnZona++;
        if (dist < cfg.ENEMIGO1_RANGO && percibidoReal) {
          const intensidad = 1 - dist / cfg.ENEMIGO1_RANGO;
          if (intensidad > proximidadMax) {
            proximidadMax = intensidad;
            enemigoCercanoTipo = 1;
          }
          if (!enSafezone && !escudoCalma) deltaPorSeg += cfg.PANICO_SUBIDA_S1 * (0.4 + intensidad * 0.9);
        }
      } else if (e.tipo === 2) {
        if (dist < cfg.ENEMIGO2_DETECCION && percibidoReal) enemigosEnZona++;
        if (dist < cfg.ENEMIGO2_RANGO && percibidoReal) {
          const intensidad = 1 - dist / cfg.ENEMIGO2_RANGO;
          if (intensidad > proximidadMax) {
            proximidadMax = intensidad;
            enemigoCercanoTipo = 2;
          }
          if (!enSafezone && !escudoCalma) deltaPorSeg += cfg.PANICO_SUBIDA_S2 * (0.4 + intensidad);
        }
      } else if (e.tipo === 3) {
        if (dist < cfg.ENEMIGO3_RANGO_MIRADA && conVision) {
          enemigosEnZona++;
          const factorVista = 1 - (dist / cfg.ENEMIGO3_RANGO_MIRADA) * 0.45;
          if (estaMirandoA(jugador, e, nivel)) {
            mirandoS3 = true;
            const p = Math.min(1, 0.62 + factorVista * 0.38);
            if (p > proximidadMax) {
              proximidadMax = p;
              enemigoCercanoTipo = 3;
            }
            if (!enSafezone && !escudoCalma) deltaPorSeg += cfg.PANICO_SUBIDA_MIRADA_S3 * factorVista;
          } else {
            const p = Math.min(0.85, 0.38 + factorVista * 0.35);
            if (p > proximidadMax) {
              proximidadMax = p;
              enemigoCercanoTipo = 3;
            }
            if (!enSafezone && !escudoCalma) deltaPorSeg += cfg.PANICO_SUBIDA_VISTA_S3 * factorVista;
          }
          if (dist < cfg.ENEMIGO3_RANGO_ROCE && !enSafezone && !escudoCalma) {
            deltaPorSeg += cfg.PANICO_SUBIDA_ROCE_S3;
          }
        }
      } else if (e.tipo === 4) {
        if (dist < cfg.ENEMIGO4_DETECCION * 1.2 && percibidoReal) enemigosEnZona++;
        if (dist < cfg.ENEMIGO4_RANGO && percibidoReal) {
          const intensidad = 1 - dist / cfg.ENEMIGO4_RANGO;
          const p = Math.max(0.58, intensidad);
          if (p > proximidadMax) {
            proximidadMax = p;
            enemigoCercanoTipo = 4;
          }
          if (e.alerta) cercaS4 = true;
          if (!enSafezone && !escudoCalma) deltaPorSeg += cfg.PANICO_SUBIDA_S4 * (0.5 + intensidad);
        } else if (e.alerta && dist < cfg.ENEMIGO4_DETECCION && percibidoReal) {
          cercaS4 = true;
          if (0.48 > proximidadMax) {
            proximidadMax = 0.48;
            enemigoCercanoTipo = 4;
          }
        }
      }
    }

    if (escudoCalma || enSafezone) {
      deltaPorSeg = 0;
    } else if (deltaPorSeg > 0) {
      deltaPorSeg *= sensibilidad;
    } else if (enemigosEnZona > 0 && dificultadId !== 'facil') {
      deltaPorSeg = 0;
    } else if ((jugador.postCasilleroTimer || 0) > 0) {
      deltaPorSeg = (enemigosEnZona > 0 ? 3.2 : 1.65) * sensibilidad;
    } else {
      // Cero curación gratis caminando por pasillos o saliendo de salas; solo curan Píldoras e Inhaladores
      deltaPorSeg = 0;
    }

    return {
      enSafezone,
      salaOscura,
      mirandoS3,
      cercaS4,
      cercaS5,
      enemigoCercanoTipo,
      enemigosEnZona,
      enemigoMoviendose,
      proximidadMax: Math.max(0, Math.min(1, proximidadMax)),
      deltaPorSeg,
    };
  }

  function aplicarCambioPanico(actual, deltaPorSeg, dt) {
    return Math.max(0, Math.min(getConfig().PANICO_MAXIMO, actual + deltaPorSeg * dt));
  }

  // ============================================================================
  // 4. ENTIDADES
  // ============================================================================

  function crearJugador(spawn) {
    return {
      x: spawn.x,
      y: spawn.y,
      radio: getConfig().JUGADOR_RADIO,
      dirX: 0,
      dirY: 1,
      anguloMirada: Math.PI / 2,
      pasoDistancia: 0,
      ultimaHuellaDist: 0,
      huellaPie: 1,
      huellas: [],
      postCasilleroTimer: 0,
      moviendo: false,
      colapsando: false,
      progresoColapso: 0,
      enCasillero: null,
      casilleroFase: 'ninguno',
      casilleroAnim: 0,
      casilleroOrigenX: spawn.x,
      casilleroOrigenY: spawn.y,
      casilleroSalidaX: spawn.x,
      casilleroSalidaY: spawn.y,
      casilleroDescubierto: false,
      oculto: false,
    };
  }

  function prepararEnemigos(enemigos, nivel) {
    const cfg = getConfig();
    for (const e of enemigos) {
      e.zonaId = obtenerZonaEn(nivel, e.x, e.y);
      e.perdidaVistaTimer = 0;
      if (e.tipo === 1 || e.tipo === 2 || e.tipo === 4) {
        const libreH =
          !colisionaConPared(nivel, e.x + 12, e.y, cfg.ENEMIGO1_RADIO, true) ||
          !colisionaConPared(nivel, e.x - 12, e.y, cfg.ENEMIGO1_RADIO, true);
        e.dirX = libreH ? 1 : 0;
        e.dirY = libreH ? 0 : 1;
      }
    }
  }

  function actualizarJugador(
    jugador,
    teclas,
    nivel,
    enemigos,
    dt,
    multVelocidad = 1.0,
    bloqueoGeneralPuertas = false
  ) {
    const cfg = getConfig();
    if (jugador.postCasilleroTimer > 0) {
      jugador.postCasilleroTimer = Math.max(0, jugador.postCasilleroTimer - dt);
    }
    if (Array.isArray(jugador.huellas) && jugador.huellas.length > 0) {
      for (let i = jugador.huellas.length - 1; i >= 0; i--) {
        jugador.huellas[i].vida -= dt;
        if (jugador.huellas[i].vida <= 0) {
          jugador.huellas.splice(i, 1);
        }
      }
    }

    if (jugador.colapsando) {
      jugador.moviendo = false;
      jugador.progresoColapso = Math.min(1, jugador.progresoColapso + dt / cfg.DURACION_COLAPSO_SEG);
      return;
    }

    // Mini-animación de entrada / escondite / salida en casillero de pasillo
    if (jugador.casilleroFase === 'entrando' && jugador.enCasillero) {
      jugador.moviendo = false;
      jugador.casilleroAnim = Math.min(1, jugador.casilleroAnim + dt / 0.36);
      const t = jugador.casilleroAnim;
      jugador.x = jugador.casilleroOrigenX + (jugador.enCasillero.x - jugador.casilleroOrigenX) * t;
      jugador.y = jugador.casilleroOrigenY + (jugador.enCasillero.y - jugador.casilleroOrigenY) * t;
      if (t >= 1) {
        jugador.casilleroFase = 'dentro';
        jugador.x = jugador.enCasillero.x;
        jugador.y = jugador.enCasillero.y;
      }
      return;
    }

    if (jugador.casilleroFase === 'dentro' && jugador.enCasillero) {
      jugador.moviendo = false;
      jugador.x = jugador.enCasillero.x;
      jugador.y = jugador.enCasillero.y;
      return;
    }

    if (jugador.casilleroFase === 'saliendo' && jugador.enCasillero) {
      jugador.moviendo = false;
      jugador.casilleroAnim = Math.min(1, jugador.casilleroAnim + dt / 0.3);
      const t = jugador.casilleroAnim;
      jugador.x = jugador.enCasillero.x + (jugador.casilleroSalidaX - jugador.enCasillero.x) * t;
      jugador.y = jugador.enCasillero.y + (jugador.casilleroSalidaY - jugador.enCasillero.y) * t;
      if (t >= 1) {
        jugador.x = jugador.casilleroSalidaX;
        jugador.y = jugador.casilleroSalidaY;
        jugador.casilleroFase = 'ninguno';
        jugador.enCasillero = null;
        jugador.oculto = false;
        jugador.casilleroDescubierto = false;
      }
      return;
    }

    let vx = 0;
    let vy = 0;
    if (teclas.has('KeyA') || teclas.has('ArrowLeft')) vx -= 1;
    if (teclas.has('KeyD') || teclas.has('ArrowRight')) vx += 1;
    if (teclas.has('KeyW') || teclas.has('ArrowUp')) vy -= 1;
    if (teclas.has('KeyS') || teclas.has('ArrowDown')) vy += 1;

    if (vx !== 0 || vy !== 0) {
      const mag = Math.hypot(vx, vy);
      vx /= mag;
      vy /= mag;
      jugador.dirX = vx;
      jugador.dirY = vy;
      jugador.anguloMirada = Math.atan2(vy, vx);
      jugador.moviendo = true;

      const vel = cfg.JUGADOR_VELOCIDAD * multVelocidad;

      const bloqueadores = enemigos
        .filter((e) => e.activo !== false && e.tipo === 1)
        .map((e) => ({
          x: e.x,
          y: e.y,
          radio: cfg.ENEMIGO1_RADIO,
        }));

      const pos = moverConColision(
        nivel,
        jugador.x,
        jugador.y,
        vx * vel * dt,
        vy * vel * dt,
        jugador.radio,
        bloqueadores,
        false,
        bloqueoGeneralPuertas
      );
      const dist = Math.hypot(pos.x - jugador.x, pos.y - jugador.y);
      jugador.x = pos.x;
      jugador.y = pos.y;
      jugador.pasoDistancia += dist * 0.22;

      if (dist > 0.05 && jugador.pasoDistancia - (jugador.ultimaHuellaDist || 0) >= 2.1) {
        jugador.ultimaHuellaDist = jugador.pasoDistancia;
        const pie = jugador.huellaPie || 1;
        jugador.huellaPie = -pie;
        const perpX = -vy * 2.1 * pie;
        const perpY = vx * 2.1 * pie;
        if (!Array.isArray(jugador.huellas)) jugador.huellas = [];
        jugador.huellas.push({
          x: jugador.x + perpX,
          y: jugador.y + 4 + perpY,
          ang: jugador.anguloMirada,
          vida: 10.5,
        });
        if (jugador.huellas.length > 44) {
          jugador.huellas.shift();
        }
      }
    } else {
      jugador.moviendo = false;
    }
  }

  function _direccionPatrullaLibre(nivel, x, y, dx, dy, radio) {
    const paso = Math.max(10, nivel.tile * 0.55);
    const px = x + dx * paso;
    const py = y + dy * paso;
    if (colisionaConPared(nivel, px, py, radio, true)) return false;
    if (estaEnSafezone(nivel, px, py)) return false;
    return true;
  }

  function _patrullarEnemigo(e, nivel, vel, radio, dt, jugador, ignorarJugador) {
    if (e.pausaPatrulla > 0) {
      e.pausaPatrulla -= dt;
      return;
    }

    const tile = nivel.tile;
    const dirCardinales = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];

    if (Math.abs(e.dirX || 0) >= Math.abs(e.dirY || 0)) {
      e.dirX = e.dirX < 0 ? -1 : 1;
      e.dirY = 0;
    } else {
      e.dirX = 0;
      e.dirY = e.dirY < 0 ? -1 : 1;
    }

    const paso = vel * dt;
    const nx = e.x + e.dirX * paso;
    const ny = e.y + e.dirY * paso;
    const chocaJugador =
      !ignorarJugador && Math.hypot(nx - jugador.x, ny - jugador.y) < radio + jugador.radio + 1;
    const bloqueadoAdelante =
      colisionaConPared(nivel, nx, ny, radio, true) ||
      estaEnSafezone(nivel, nx, ny) ||
      chocaJugador;

    if (!bloqueadoAdelante) {
      e.x = nx;
      e.y = ny;
      e.pasosSegmento = (e.pasosSegmento || 0) + paso;

      // Posible giro ortogonal limpio al pasar cerca del centro de un cruce tras recorrer al menos 2.5 tiles
      if (e.pasosSegmento >= tile * 2.5) {
        const cx = (Math.floor(e.x / tile) + 0.5) * tile;
        const cy = (Math.floor(e.y / tile) + 0.5) * tile;
        if (Math.hypot(e.x - cx, e.y - cy) <= Math.max(2.6, paso + 1.2)) {
          const perps = dirCardinales.filter(
            ([dx, dy]) => (dx !== 0 || dy !== 0) && dx * e.dirX + dy * e.dirY === 0
          );
          const libres = perps.filter(([dx, dy]) => _direccionPatrullaLibre(nivel, cx, cy, dx, dy, radio));
          if (libres.length > 0 && Math.random() < 0.34) {
            const [gdx, gdy] = libres[Math.floor(Math.random() * libres.length)];
            e.x = cx;
            e.y = cy;
            e.dirX = gdx;
            e.dirY = gdy;
            e.pasosSegmento = 0;
          }
        }
      }
      return;
    }

    // Bloqueado al frente: priorizar giros perpendiculares (4 direcciones) antes de dar media vuelta
    const perpendiculares = dirCardinales.filter(
      ([dx, dy]) => dx * e.dirX + dy * e.dirY === 0 && _direccionPatrullaLibre(nivel, e.x, e.y, dx, dy, radio)
    );
    if (perpendiculares.length > 0) {
      const idx = Math.floor(((e.id || 1) * 7 + (e.pasosSegmento || 0) + Math.random() * 4) % perpendiculares.length);
      const [gdx, gdy] = perpendiculares[idx];
      e.dirX = gdx;
      e.dirY = gdy;
      e.pasosSegmento = 0;
      e.pausaPatrulla = 0.22;
      return;
    }

    // Callejón sin salida: invertir sentido o buscar única dirección libre
    const opuesto = [-e.dirX, -e.dirY];
    if (_direccionPatrullaLibre(nivel, e.x, e.y, opuesto[0], opuesto[1], radio)) {
      e.dirX = opuesto[0];
      e.dirY = opuesto[1];
    } else {
      const alguna = dirCardinales.find(([dx, dy]) => _direccionPatrullaLibre(nivel, e.x, e.y, dx, dy, radio));
      if (alguna) {
        e.dirX = alguna[0];
        e.dirY = alguna[1];
      } else {
        e.dirX = opuesto[0];
        e.dirY = opuesto[1];
      }
    }
    e.pasosSegmento = 0;
    e.pausaPatrulla = 0.34;
  }

  function actualizarEnemigos(enemigos, jugador, nivel, dt, multVelocidad = 1.0) {
    const cfg = getConfig();
    const enSafe = estaEnSafezone(nivel, jugador.x, jugador.y);
    const ocultoEnCasillero = estaOcultoEnCasillero(jugador);
    const ignorarJugador = enSafe || ocultoEnCasillero;
    const zonaJugador = jugador.enCasillero?.zonaId || obtenerZonaEn(nivel, jugador.x, jugador.y);

    for (const e of enemigos) {
      if (e.activo === false) continue;
      const mismaZona = zonaJugador !== 0 && e.zonaId === zonaJugador;

      if (e.tipo === 1) {
        _patrullarEnemigo(
          e,
          nivel,
          cfg.ENEMIGO1_VELOCIDAD * multVelocidad,
          cfg.ENEMIGO1_RADIO,
          dt,
          jugador,
          ignorarJugador
        );
      } else if (e.tipo === 2) {
        const dx = jugador.x - e.x;
        const dy = jugador.y - e.y;
        const dist = Math.hypot(dx, dy);
        const veAlJugador =
          mismaZona &&
          !ignorarJugador &&
          dist <= cfg.ENEMIGO2_DETECCION &&
          hayLineaDeVision(nivel, e.x, e.y, jugador.x, jugador.y, true);

        if (!mismaZona || ignorarJugador || dist > cfg.ENEMIGO2_ABANDONO) {
          e.alerta = false;
          e.perdidaVistaTimer = 0;
        } else if (veAlJugador) {
          e.alerta = true;
          e.perdidaVistaTimer = 0;
        } else if (e.alerta) {
          e.perdidaVistaTimer = (e.perdidaVistaTimer || 0) + dt;
          if (e.perdidaVistaTimer >= 1.15) {
            e.alerta = false;
            e.perdidaVistaTimer = 0;
            e.pausaPatrulla = 0.5;
          }
        }

        if (e.alerta && dist > cfg.ENEMIGO2_RADIO + jugador.radio + 2) {
          const pos = moverConColision(
            nivel,
            e.x,
            e.y,
            (dx / dist) * cfg.ENEMIGO2_VELOCIDAD * multVelocidad * dt,
            (dy / dist) * cfg.ENEMIGO2_VELOCIDAD * multVelocidad * dt,
            cfg.ENEMIGO2_RADIO,
            [],
            true
          );
          if (!estaEnSafezone(nivel, pos.x, pos.y)) {
            e.x = pos.x;
            e.y = pos.y;
          }
        } else if (!e.alerta) {
          _patrullarEnemigo(
            e,
            nivel,
            cfg.ENEMIGO2_VELOCIDAD * 0.45 * multVelocidad,
            cfg.ENEMIGO2_RADIO,
            dt,
            jugador,
            ignorarJugador
          );
        }
      } else if (e.tipo === 3) {
        if (mismaZona && !ignorarJugador) {
          e.angulo = Math.atan2(jugador.y - e.y, jugador.x - e.x);
          const d3 = Math.hypot(jugador.x - e.x, jugador.y - e.y);
          e.alerta =
            d3 <= cfg.ENEMIGO3_RANGO_MIRADA &&
            hayLineaDeVision(nivel, jugador.x, jugador.y, e.x, e.y, true);
        } else {
          e.alerta = false;
        }
      } else if (e.tipo === 4) {
        const dx = jugador.x - e.x;
        const dy = jugador.y - e.y;
        const dist = Math.hypot(dx, dy);
        const veAlJugador =
          mismaZona &&
          !ignorarJugador &&
          dist <= cfg.ENEMIGO4_DETECCION &&
          hayLineaDeVision(nivel, e.x, e.y, jugador.x, jugador.y, true);

        if (!mismaZona || ignorarJugador || dist > cfg.ENEMIGO4_DETECCION * 1.35) {
          e.alerta = false;
          e.perdidaVistaTimer = 0;
        } else if (veAlJugador) {
          e.alerta = true;
          e.perdidaVistaTimer = 0;
        } else if (e.alerta) {
          e.perdidaVistaTimer = (e.perdidaVistaTimer || 0) + dt;
          if (e.perdidaVistaTimer >= 0.95) {
            e.alerta = false;
            e.perdidaVistaTimer = 0;
            e.pausaPatrulla = 0.5;
          }
        }

        if (e.alerta && dist > cfg.ENEMIGO4_RADIO + jugador.radio + 2) {
          e.sprintTimer += dt;
          const zig = Math.sin(e.sprintTimer * 18) * 0.5;
          const ang = Math.atan2(dy, dx) + zig;
          const pos = moverConColision(
            nivel,
            e.x,
            e.y,
            Math.cos(ang) * cfg.ENEMIGO4_VELOCIDAD * multVelocidad * dt,
            Math.sin(ang) * cfg.ENEMIGO4_VELOCIDAD * multVelocidad * dt,
            cfg.ENEMIGO4_RADIO,
            [],
            true
          );
          if (!estaEnSafezone(nivel, pos.x, pos.y)) {
            e.x = pos.x;
            e.y = pos.y;
          }
        } else if (!e.alerta) {
          _patrullarEnemigo(
            e,
            nivel,
            cfg.ENEMIGO4_VELOCIDAD * 0.34 * multVelocidad,
            cfg.ENEMIGO4_RADIO,
            dt,
            jugador,
            ignorarJugador
          );
        }
      }
    }
  }

  // ============================================================================
  // 5. RENDERIZADOR PS1 LO-FI
  // ============================================================================

  class RenderizadorJuego {
    constructor(canvas) {
      const cfg = getConfig();
      this.canvas = canvas;
      this.baseAncho = cfg.CANVAS_ANCHO;
      this.baseAlto = cfg.CANVAS_ALTO;
      this.canvas.width = cfg.CANVAS_ANCHO;
      this.canvas.height = cfg.CANVAS_ALTO;
      this.ctx = canvas.getContext('2d', { alpha: false });
      this.ctx.imageSmoothingEnabled = false;

      this.ruidoCanvas = document.createElement('canvas');
      this.ruidoCanvas.width = 128;
      this.ruidoCanvas.height = 128;
      this.ruidoCtx = this.ruidoCanvas.getContext('2d');
      this._generarRuido();
      this.texturas = this._construirTexturasPS1(cfg.TAMANO_TILE);

      this.camX = 0;
      this.camY = 0;
    }

    aplicarOpcionesGraficas(opciones) {
      const resolver = SS.obtenerDimensionesResolucion;
      const dims = resolver ? resolver(opciones?.resolucion) : { ancho: this.baseAncho, alto: this.baseAlto };
      const ancho = dims.ancho || this.baseAncho;
      const alto = dims.alto || this.baseAlto;
      if (this.canvas.width !== ancho || this.canvas.height !== alto) {
        this.canvas.width = ancho;
        this.canvas.height = alto;
        this.ctx.imageSmoothingEnabled = false;
      }
    }

    _construirTexturasPS1(t) {
      const crearTile = (fn) => {
        const cv = document.createElement('canvas');
        cv.width = t;
        cv.height = t;
        const c = cv.getContext('2d');
        c.imageSmoothingEnabled = false;
        fn(c, t);
        return cv;
      };
      const bayer4 = [
        [0, 8, 2, 10],
        [12, 4, 14, 6],
        [3, 11, 1, 9],
        [15, 7, 13, 5],
      ];

      const texSuelo = (base, claro, oscuro, variante = 0) =>
        crearTile((c, tam) => {
          c.fillStyle = base;
          c.fillRect(0, 0, tam, tam);
          for (let y = 0; y < tam; y++) {
            for (let x = 0; x < tam; x++) {
              const b = bayer4[y & 3][x & 3];
              if ((x + y * 3 + variante) % 11 === 0 && b < 7) {
                c.fillStyle = claro;
                c.fillRect(x, y, 1, 1);
              } else if ((x * 5 + y * 2 + variante) % 13 === 0 && b > 8) {
                c.fillStyle = oscuro;
                c.fillRect(x, y, 1, 1);
              }
            }
          }
          // Junta de baldosa y grieta leve PS1
          c.fillStyle = '#202020';
          c.fillRect(0, 0, tam, 1);
          c.fillRect(0, 0, 1, tam);
          c.fillStyle = oscuro;
          c.fillRect(4 + variante * 3, 9, 5, 1);
          c.fillRect(8 + variante * 2, 10, 1, 3);
        });

      const texPared = crearTile((c, tam) => {
        c.fillStyle = '#050505';
        c.fillRect(0, 0, tam, tam);
        for (let y = 0; y < tam; y += 6) {
          c.fillStyle = '#151515';
          c.fillRect(1, y + 1, tam - 2, 1);
          const off = ((y / 6) % 2) * 10 + 4;
          c.fillRect(off, y + 1, 1, 5);
        }
        c.fillStyle = '#1c1c1c';
        c.fillRect(3, 4, 4, 1);
        c.fillRect(15, 16, 5, 1);
      });

      const texEscalera = crearTile((c, tam) => {
        c.fillStyle = '#1b1b1b';
        c.fillRect(0, 0, tam, tam);
        c.fillStyle = '#2c2c2c';
        for (let y = 2; y < tam; y += 6) {
          for (let x = ((y / 6) % 2) * 3; x < tam; x += 6) {
            c.fillRect(x, y, 3, 2);
          }
        }
        c.fillStyle = '#404040';
        c.fillRect(0, 4, tam, 1);
        c.fillRect(0, 12, tam, 1);
        c.fillRect(0, 20, tam, 1);
        c.fillStyle = '#0c0c0c';
        c.fillRect(0, 0, 1, tam);
      });

      const texBano = crearTile((c, tam) => {
        c.fillStyle = '#a8a8a8';
        c.fillRect(0, 0, tam, tam);
        const sub = Math.floor(tam / 2);
        for (let ty = 0; ty < 2; ty++) {
          for (let tx = 0; tx < 2; tx++) {
            c.fillStyle = (tx + ty) % 2 === 0 ? '#bcbcbc' : '#8c8c8c';
            c.fillRect(tx * sub, ty * sub, sub, sub);
          }
        }
        c.fillStyle = '#383838';
        c.fillRect(0, 0, tam, 1);
        c.fillRect(0, 0, 1, tam);
        c.fillRect(sub, 0, 1, tam);
        c.fillRect(0, sub, tam, 1);
        c.fillStyle = '#dadada';
        c.fillRect(3, 3, 2, 1);
        c.fillRect(sub + 3, sub + 3, 2, 1);
      });

      return {
        sueloA: texSuelo('#3a3a3a', '#484848', '#2a2a2a', 0),
        sueloB: texSuelo('#303030', '#3d3d3d', '#232323', 1),
        pared: texPared,
        escalera: texEscalera,
        bano: texBano,
      };
    }

    _generarRuido() {
      const w = this.ruidoCanvas.width;
      const h = this.ruidoCanvas.height;
      const img = this.ruidoCtx.createImageData(w, h);
      const d = img.data;
      for (let i = 0; i < d.length; i += 4) {
        const v = Math.random() > 0.5 ? 255 : 0;
        d[i] = v;
        d[i + 1] = v;
        d[i + 2] = v;
        d[i + 3] = Math.random() > 0.6 ? 65 : 0;
      }
      this.ruidoCtx.putImageData(img, 0, 0);
    }

    centrarInmediato(jugador, nivel) {
      const cfg = getConfig();
      this.camX = Math.max(0, Math.min(nivel.anchoPx - cfg.CANVAS_ANCHO, jugador.x - cfg.CANVAS_ANCHO / 2));
      this.camY = Math.max(0, Math.min(nivel.altoPx - cfg.CANVAS_ALTO, jugador.y - cfg.CANVAS_ALTO / 2));
    }

    obtenerProyeccionJugador(jugador) {
      const cfg = getConfig();
      return {
        xNorm: (jugador.x - this.camX) / cfg.CANVAS_ANCHO,
        yNorm: (jugador.y - this.camY - 14) / cfg.CANVAS_ALTO,
      };
    }

    renderizarFondoMenu(tiempo, opciones) {
      this.aplicarOpcionesGraficas(opciones);
      const w = this.baseAncho;
      const h = this.baseAlto;
      const sx = this.canvas.width / w;
      const sy = this.canvas.height / h;
      this.ctx.setTransform(sx, 0, 0, sy, 0, 0);
      dibujarAulaMenu(this.ctx, 0, 0, w, h, tiempo);
      const nivelGlitch = Math.max(1, Math.min(6, Number(opciones?.nivelGlitch) || 4));
      this._dibujarRuido(0.08 * (nivelGlitch / 4), tiempo);
    }

    renderizarPartida({
      nivel,
      jugador,
      enemigos,
      panico,
      enSafezone,
      salaOscura = false,
      mirandoS3,
      cercaS5,
      pulsoRespiracion = 0,
      tiempo,
      opciones,
    }) {
      this.aplicarOpcionesGraficas(opciones);
      const cfg = getConfig();
      const ctx = this.ctx;
      const w = this.baseAncho;
      const h = this.baseAlto;
      ctx.setTransform(this.canvas.width / w, 0, 0, this.canvas.height / h, 0, 0);

      const pNorm = Math.max(0, Math.min(1, panico / 100));
      const shakeActivo = opciones?.sacudidaCamara !== false;
      const libretaRosa = opciones?.colorLibretaRosa !== false;
      const mostrarVaho = opciones?.mostrarVaho !== false;
      const nivelGlitch = Math.max(1, Math.min(6, Number(opciones?.nivelGlitch) || 4));
      const idioma = opciones?.idioma || 'es';

      const objX = Math.max(0, Math.min(nivel.anchoPx - w, jugador.x - w / 2));
      const objY = Math.max(0, Math.min(nivel.altoPx - h, jugador.y - h / 2));
      this.camX += (objX - this.camX) * 0.16;
      this.camY += (objY - this.camY) * 0.16;

      const fuerzaTemblor = !shakeActivo
        ? 0
        : jugador.colapsando
        ? 3.2 + jugador.progresoColapso * 4.5
        : (pNorm > 0.35 ? (pNorm - 0.35) * 4.4 : 0) + cercaS5 * 2.2;
      const sx = fuerzaTemblor > 0 ? Math.round((Math.random() - 0.5) * fuerzaTemblor) : 0;
      const sy = fuerzaTemblor > 0 ? Math.round((Math.random() - 0.5) * fuerzaTemblor) : 0;

      const offX = Math.round(this.camX) + sx;
      const offY = Math.round(this.camY) + sy;

      ctx.fillStyle = '#040404';
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.translate(-offX, -offY);

      this._dibujarMapa(ctx, nivel, offX, offY, w, h, tiempo, jugador, opciones);

      for (const lib of nivel.libretas || []) {
        // Resplandor cálido rosa + partículas alrededor de la Libreta de Guardado
        const pulsoLib = (Math.sin(tiempo * 2.4) + 1) * 0.5;
        const radioLuz = 28 + pulsoLib * 8;
        const glow = ctx.createRadialGradient(lib.x, lib.y - 3, 2, lib.x, lib.y - 3, radioLuz);
        if (libretaRosa) {
          glow.addColorStop(0, `rgba(242, 154, 192, ${(0.38 + pulsoLib * 0.16).toFixed(2)})`);
          glow.addColorStop(0.55, 'rgba(209, 103, 151, 0.16)');
          glow.addColorStop(1, 'rgba(209, 103, 151, 0)');
        } else {
          glow.addColorStop(0, `rgba(255, 255, 255, ${(0.24 + pulsoLib * 0.1).toFixed(2)})`);
          glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
        }
        ctx.fillStyle = glow;
        ctx.fillRect(Math.round(lib.x - radioLuz), Math.round(lib.y - 3 - radioLuz), radioLuz * 2, radioLuz * 2);

        ctx.fillStyle = 'rgba(0,0,0,0.48)';
        ctx.fillRect(Math.round(lib.x - 7), Math.round(lib.y - 3), 14, 4);
        dibujarSpriteOPlaceholder(ctx, 'notebook', lib.x, lib.y - 3, 15, {
          tiempo,
          colorRosa: libretaRosa,
        });

        for (let sp = 0; sp < 4; sp++) {
          const ang = tiempo * 0.9 + sp * 1.57;
          const distP = 12 + Math.sin(tiempo * 2.1 + sp * 1.9) * 4;
          const px = Math.round(lib.x + Math.cos(ang) * distP);
          const py = Math.round(lib.y - 5 + Math.sin(ang * 1.3) * 7 - ((tiempo * 6 + sp * 4) % 9));
          ctx.fillStyle = libretaRosa ? 'rgba(255, 206, 229, 0.72)' : 'rgba(240, 240, 240, 0.52)';
          ctx.fillRect(px, py, 1, 1);
        }
      }
      if (nivel.escaleras) {
        // Escaleras destacadas y grandes para que quede claro el cambio de zona/capítulo
        dibujarSpriteOPlaceholder(ctx, 'stairs', nivel.escaleras.x, nivel.escaleras.y, Math.round(nivel.tile * 1.42), {
          tiempo,
        });
      }
      if (nivel.salida) {
        dibujarSpriteOPlaceholder(ctx, 'exit', nivel.salida.x, nivel.salida.y, nivel.tile + 2, { tiempo });
      }
      if (nivel.mapaItem && !nivel.mapaItem.recogido) {
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.fillRect(Math.round(nivel.mapaItem.x - 5), Math.round(nivel.mapaItem.y), 10, 3);
        dibujarSpriteOPlaceholder(ctx, 'map_item', nivel.mapaItem.x, nivel.mapaItem.y - 3, 11, { tiempo });
      }
      for (const pz of nivel.puzzles || []) {
        // Caja de rompecabezas 3x4 (Piso 1) o tablero circular deslizante de pared (Piso 2)
        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        ctx.fillRect(Math.round(pz.x - 6), Math.round(pz.y), 12, 4);
        dibujarSpriteOPlaceholder(ctx, 'puzzle_box', pz.x, pz.y - 3, 13, {
          tiempo,
          alerta: !pz.resuelto,
        });
      }
      for (const item of nivel.lootItems) {
        if (!item.recogido) {
          const claveSprite = SS.obtenerClaveSpriteItem
            ? SS.obtenerClaveSpriteItem(item)
            : item.categoria === 'llave'
            ? 'key_item'
            : item.categoria === 'inhalador'
            ? 'inhalador'
            : 'pildora';
          const tamItem =
            item.categoria === 'llave' || item.categoria === 'pieza_llave' || item.categoria === 'pieza_puzzle'
              ? 11
              : item.categoria === 'pildora'
              ? 9
              : 10;
          const sobreMueble = !item.soltadoPorJugador;
          const dy = sobreMueble ? -3 : 0;
          if (sobreMueble) {
            ctx.fillStyle = 'rgba(0,0,0,0.42)';
            ctx.fillRect(Math.round(item.x - 4), Math.round(item.y), 8, 3);
          }
          dibujarSpriteOPlaceholder(ctx, claveSprite, item.x, item.y + dy, tamItem, { tiempo });
        }
      }

      for (const e of enemigos) {
        if (e.activo === false) continue;
        const clave = `sprite${e.tipo}`;
        const tam =
          e.tipo === 4
            ? Math.round(cfg.ENEMIGO1_TAMANO * 1.32)
            : e.tipo === 3
            ? cfg.ENEMIGO3_TAMANO
            : cfg.ENEMIGO1_TAMANO;
        dibujarSpriteOPlaceholder(ctx, clave, e.x, e.y, tam, {
          tiempo: tiempo + e.fase,
          alerta: e.alerta,
          rotacion: e.tipo === 3 ? e.angulo : 0,
        });
      }

      const dentroCasillero =
        jugador.casilleroFase === 'dentro' ||
        (jugador.casilleroFase === 'entrando' && jugador.casilleroAnim >= 0.72);
      const escalaCasillero =
        jugador.casilleroFase === 'entrando'
          ? Math.max(0.45, 1 - jugador.casilleroAnim * 0.55)
          : jugador.casilleroFase === 'saliendo'
          ? 0.45 + jugador.casilleroAnim * 0.55
          : 1;

      if (jugador.colapsando) {
        const prog = jugador.progresoColapso;
        const convulsionX = Math.round(Math.sin(tiempo * 42) * (0.8 + prog * 1.1));
        const convulsionY = Math.round(Math.cos(tiempo * 38) * (0.5 + prog * 0.7));

        dibujarSpriteOPlaceholder(
          ctx,
          'player',
          jugador.x + convulsionX,
          jugador.y + convulsionY,
          cfg.JUGADOR_TAMANO_DIBUJO,
          {
            tiempo,
            panico: 100,
            agonizando: true,
            progresoColapso: prog,
            mostrarVaho: false,
          }
        );
      } else if (!dentroCasillero) {
        const respiracionVisual = Math.max(pulsoRespiracion || 0, (Math.sin(tiempo * 2.4) + 1) * 0.18);
        dibujarSpriteOPlaceholder(
          ctx,
          'player',
          jugador.x,
          jugador.y,
          Math.round(cfg.JUGADOR_TAMANO_DIBUJO * escalaCasillero),
          {
            tiempo,
            paso: jugador.pasoDistancia,
            panico,
            dirX: jugador.dirX,
            dirY: jugador.dirY,
            respiracion: respiracionVisual,
            mostrarVaho,
          }
        );
      }

      ctx.restore();

      const ocultoEnCasillero = estaOcultoEnCasillero(jugador);
      this._dibujarOscuridad(
        ctx,
        nivel,
        jugador,
        offX,
        offY,
        pNorm,
        enSafezone,
        salaOscura,
        ocultoEnCasillero,
        libretaRosa
      );
      if (pulsoRespiracion > 0.08 && !jugador.colapsando) {
        ctx.fillStyle = `rgba(255, 255, 255, ${(pulsoRespiracion * 0.045).toFixed(3)})`;
        ctx.fillRect(0, 0, w, 2);
        ctx.fillRect(0, h - 2, w, 2);
      }
      this._dibujarDistorsionYPanico(
        ctx,
        pNorm,
        enSafezone,
        ocultoEnCasillero,
        mirandoS3,
        cercaS5,
        tiempo,
        jugador.colapsando ? jugador.progresoColapso : 0,
        idioma,
        nivelGlitch
      );
    }

    _dibujarMapa(ctx, nivel, offX, offY, w, h, tiempo = 0, jugador = null, opciones = null) {
      const t = nivel.tile;
      const minC = Math.max(0, Math.floor(offX / t) - 1);
      const maxC = Math.min(nivel.columnas - 1, Math.ceil((offX + w) / t) + 1);
      const minF = Math.max(0, Math.floor(offY / t) - 1);
      const maxF = Math.min(nivel.filas - 1, Math.ceil((offY + h) / t) + 1);

      const camCX = offX + w * 0.5;
      const camCY = offY + h * 0.5;

      // Primera pasada: suelos, sombras proyectadas de paredes y mobiliario
      for (let f = minF; f <= maxF; f++) {
        for (let c = minC; c <= maxC; c++) {
          const px = c * t;
          const py = f * t;
          const celda = nivel.grilla[f][c];
          if (celda === 1) continue;

          const esZonaEscaleras = Boolean(nivel.grillaEscaleras?.[f]?.[c]);
          const esBano = Boolean(nivel.grillaBano?.[f]?.[c]);
          const hash = (c * 53 + f * 97 + (nivel.numero || 1) * 19) % 101;

          if (esZonaEscaleras) {
            if (this.texturas?.escalera) {
              ctx.drawImage(this.texturas.escalera, px, py);
            } else {
              ctx.fillStyle = (f + c) % 2 === 0 ? '#1b1b1b' : '#252525';
              ctx.fillRect(px, py, t, t);
            }
            if (Math.sin(tiempo * 7 + c + f) > 0.85) {
              ctx.fillStyle = 'rgba(255,255,255,0.08)';
              ctx.fillRect(px, py + 4, t, 2);
            }
          } else if (esBano && this.texturas?.bano) {
            ctx.drawImage(this.texturas.bano, px, py);
          } else if (this.texturas) {
            ctx.drawImage((f + c) % 2 === 0 ? this.texturas.sueloA : this.texturas.sueloB, px, py);
          } else {
            ctx.fillStyle = (f + c) % 2 === 0 ? '#3b3b3b' : '#2f2f2f';
            ctx.fillRect(px, py, t, t);
          }

          // Grietas finas y polvo determinístico en losas
          if (hash < 9) {
            ctx.fillStyle = 'rgba(0,0,0,0.34)';
            ctx.fillRect(px + 4 + (hash % 7), py + 6 + (hash % 5), 6, 1);
            ctx.fillRect(px + 9 + (hash % 7), py + 7 + (hash % 5), 3, 1);
          } else if (hash > 94) {
            ctx.fillStyle = 'rgba(255,255,255,0.06)';
            ctx.fillRect(px + 5, py + t - 5, 4, 2);
          }

          // Sombras proyectadas desde paredes vecinas (efecto 2.5D)
          if (f - 1 >= 0 && nivel.grilla[f - 1][c] === 1) {
            ctx.fillStyle = 'rgba(0,0,0,0.46)';
            ctx.fillRect(px, py, t, 6);
            ctx.fillStyle = 'rgba(0,0,0,0.20)';
            ctx.fillRect(px, py + 6, t, 3);
          }
          if (c - 1 >= 0 && nivel.grilla[f][c - 1] === 1) {
            ctx.fillStyle = 'rgba(0,0,0,0.28)';
            ctx.fillRect(px, py, 4, t);
          }
          if (c + 1 < nivel.columnas && nivel.grilla[f][c + 1] === 1) {
            ctx.fillStyle = 'rgba(0,0,0,0.20)';
            ctx.fillRect(px + t - 3, py, 3, t);
          }

          if (celda === 2) {
            // Mesita / pupitre escolar con textura, patas oscuras y cuaderno
            ctx.fillStyle = '#090909';
            ctx.fillRect(px + 3, py + 5, t - 6, t - 7);
            ctx.fillStyle = '#6f6f6f';
            ctx.fillRect(px + 4, py + 6, t - 8, t - 10);
            ctx.fillStyle = '#8b8b8b';
            ctx.fillRect(px + 5, py + 7, t - 10, t - 13);
            ctx.fillStyle = '#383838';
            ctx.fillRect(px + 5, py + t - 5, 2, 3);
            ctx.fillRect(px + t - 7, py + t - 5, 2, 3);
            ctx.fillStyle = '#ebebeb';
            ctx.fillRect(px + 7, py + 8, 7, 5);
            ctx.fillStyle = '#181818';
            ctx.fillRect(px + 8, py + 10, 4, 1);
            ctx.fillRect(px + 15, py + 8, 3, 1);
          } else if (celda === 3) {
            // Sillita escolar con respaldo marcado y patas oscuras
            ctx.fillStyle = '#0c0c0c';
            ctx.fillRect(px + 7, py + 6, t - 14, 11);
            ctx.fillStyle = '#5c5c5c';
            ctx.fillRect(px + 8, py + 7, t - 16, 2);
            ctx.fillStyle = '#b4b4b4';
            ctx.fillRect(px + 8, py + 10, t - 16, 5);
            ctx.fillStyle = '#202020';
            ctx.fillRect(px + 8, py + 15, 2, 2);
            ctx.fillRect(px + t - 10, py + 15, 2, 2);
          } else if (celda === 4) {
            // Casillero metálico escolar de pasillo
            const esEste = Boolean(jugador?.enCasillero && jugador.enCasillero.col === c && jugador.enCasillero.fila === f);
            const abriendo =
              esEste &&
              ((jugador.casilleroFase === 'entrando' && jugador.casilleroAnim < 0.72) ||
                (jugador.casilleroFase === 'saliendo' && jugador.casilleroAnim > 0.15));
            const cerradoDentro = esEste && !abriendo;

            ctx.fillStyle = '#0a0a0a';
            ctx.fillRect(px + 2, py + 1, t - 4, t - 2);
            ctx.fillStyle = abriendo ? '#1b1b1b' : '#6c6c6c';
            ctx.fillRect(px + 3, py + 2, t - 6, t - 4);
            ctx.strokeStyle = cerradoDentro ? '#ffffff' : '#d2d2d2';
            ctx.lineWidth = 1;
            ctx.strokeRect(px + 3.5, py + 2.5, t - 7, t - 5);

            if (abriendo) {
              ctx.fillStyle = '#9c9c9c';
              ctx.fillRect(px + 3, py + 2, 4, t - 4);
            } else {
              ctx.fillStyle = '#111111';
              ctx.fillRect(px + 6, py + 5, t - 12, 2);
              ctx.fillRect(px + 6, py + 8, t - 12, 2);
              ctx.fillRect(px + 6, py + 11, t - 12, 2);
              ctx.fillStyle = '#efefef';
              ctx.fillRect(px + t - 7, py + 14, 2, 4);
              if (cerradoDentro) {
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(px + 9, py + 8, 1, 2);
                ctx.fillRect(px + 13, py + 8, 1, 2);
              }
            }
          } else if (celda === 5) {
            // Lavabo / poceta de porcelana blanca del baño escolar
            ctx.fillStyle = '#161616';
            ctx.fillRect(px + 3, py + 4, t - 6, t - 7);
            ctx.fillStyle = '#ececec';
            ctx.fillRect(px + 4, py + 5, t - 8, t - 9);
            ctx.fillStyle = '#7c7c7c';
            ctx.fillRect(px + 6, py + 8, t - 12, t - 14);
            ctx.fillStyle = '#202020';
            ctx.fillRect(px + 11, py + 11, 2, 2);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(px + 11, py + 5, 2, 4);
          } else if (celda === 6) {
            // Mueble sólido dedicado donde reposan objetos, notas, libreta y paneles
            const sop = nivel.soportesMapa?.[`${c},${f}`]?.tipo || 'mesita';
            ctx.fillStyle = '#070707';
            ctx.fillRect(px + 2, py + 3, t - 4, t - 4);
            if (sop === 'escritorio') {
              ctx.fillStyle = '#545454';
              ctx.fillRect(px + 3, py + 4, t - 6, t - 7);
              ctx.fillStyle = '#727272';
              ctx.fillRect(px + 4, py + 5, t - 8, t - 10);
              ctx.fillStyle = '#2a2a2a';
              ctx.fillRect(px + 4, py + t - 5, 5, 3);
              ctx.fillRect(px + t - 9, py + t - 5, 5, 3);
            } else if (sop === 'camilla') {
              ctx.fillStyle = '#888888';
              ctx.fillRect(px + 3, py + 5, t - 6, t - 9);
              ctx.fillStyle = '#dedede';
              ctx.fillRect(px + 4, py + 6, 6, t - 11);
              ctx.fillStyle = '#484848';
              ctx.fillRect(px + 11, py + 7, t - 15, t - 13);
            } else if (sop === 'lavabo_repisa') {
              ctx.fillStyle = '#d8d8d8';
              ctx.fillRect(px + 3, py + 4, t - 6, t - 8);
              ctx.fillStyle = '#929292';
              ctx.fillRect(px + 5, py + 6, t - 10, t - 12);
              ctx.fillStyle = '#222222';
              ctx.fillRect(px + 11, py + 5, 2, 2);
            } else if (sop === 'panel_pared') {
              ctx.fillStyle = '#2c2c2c';
              ctx.fillRect(px + 2, py + 3, t - 4, t - 6);
              ctx.strokeStyle = '#d4d4d4';
              ctx.lineWidth = 1;
              ctx.strokeRect(px + 3.5, py + 4.5, t - 7, t - 9);
              ctx.fillStyle = '#8d8d8d';
              ctx.fillRect(px + 6, py + 7, 4, 4);
              ctx.fillRect(px + 14, py + 7, 4, 4);
              ctx.fillRect(px + 6, py + 14, 4, 4);
            } else if (sop === 'consola') {
              ctx.fillStyle = '#3c3c3c';
              ctx.fillRect(px + 3, py + 4, t - 6, t - 7);
              ctx.strokeStyle = '#9e9e9e';
              ctx.lineWidth = 1;
              ctx.strokeRect(px + 3.5, py + 4.5, t - 7, t - 8);
              ctx.fillStyle = '#bdbdbd';
              ctx.fillRect(px + 5, py + 6, 4, 2);
              ctx.fillRect(px + 13, py + 6, 4, 2);
            } else if (sop === 'estante' || sop === 'mostrador') {
              ctx.fillStyle = '#606060';
              ctx.fillRect(px + 3, py + 4, t - 6, t - 7);
              ctx.fillStyle = '#2c2c2c';
              ctx.fillRect(px + 3, py + Math.floor(t / 2), t - 6, 1);
              ctx.fillStyle = '#a0a0a0';
              ctx.fillRect(px + 4, py + 5, t - 8, 6);
            } else {
              // Mesita / mesa de dibujo
              ctx.fillStyle = '#747474';
              ctx.fillRect(px + 3, py + 4, t - 6, t - 8);
              ctx.fillStyle = '#969696';
              ctx.fillRect(px + 4, py + 5, t - 8, t - 11);
              ctx.fillStyle = '#303030';
              ctx.fillRect(px + 4, py + t - 5, 2, 3);
              ctx.fillRect(px + t - 6, py + t - 5, 2, 3);
            }
          }
        }
      }

      // Segunda pasada: Paredes con profundidad 2.5D hacia el centro de cámara, zócalos y detalles
      for (let f = minF; f <= maxF; f++) {
        for (let c = minC; c <= maxC; c++) {
          if (nivel.grilla[f][c] !== 1) continue;
          const px = c * t;
          const py = f * t;
          const hash = (c * 53 + f * 97 + (nivel.numero || 1) * 19) % 101;
          const abiertoSur = f + 1 < nivel.filas && nivel.grilla[f + 1][c] !== 1;
          const abiertoNorte = f - 1 >= 0 && nivel.grilla[f - 1][c] !== 1;
          const abiertoEste = c + 1 < nivel.columnas && nivel.grilla[f][c + 1] !== 1;
          const abiertoOeste = c - 1 >= 0 && nivel.grilla[f][c - 1] !== 1;

          // Pequeño desplazamiento perspectivo respecto al centro de cámara
          const dxCam = Math.max(-2.5, Math.min(2.5, ((px + t * 0.5 - camCX) / w) * 3.6));
          const dyCam = Math.max(-2.5, Math.min(2.5, ((py + t * 0.5 - camCY) / h) * 3.6));
          const caraSurH = abiertoSur ? 6 : 0;

          // Cara frontal extruida hacia el sur cuando linda con pasillo/sala
          if (abiertoSur) {
            ctx.fillStyle = '#242424';
            ctx.fillRect(px, py + t - caraSurH, t, caraSurH);
            ctx.fillStyle = '#3c3c3c';
            ctx.fillRect(px, py + t - 2, t, 2);
            // Grietas, humedad o papel pegado en la pared frontal
            if (hash % 13 === 0) {
              ctx.fillStyle = '#cfcac0';
              ctx.fillRect(px + 6, py + t - 5, 5, 3);
              ctx.fillStyle = '#2a2a2a';
              ctx.fillRect(px + 7, py + t - 4, 3, 1);
            } else if (hash % 11 === 0) {
              ctx.fillStyle = '#111111';
              ctx.fillRect(px + 10, py + t - 6, 1, 4);
              ctx.fillRect(px + 11, py + t - 3, 2, 1);
            }
          }

          // Caras laterales extruidas sutilmente según perspectiva de cámara
          if (abiertoEste && dxCam < -0.25) {
            ctx.fillStyle = '#1f1f1f';
            ctx.fillRect(px + t - 3, py, 3, t - caraSurH);
          }
          if (abiertoOeste && dxCam > 0.25) {
            ctx.fillStyle = '#1f1f1f';
            ctx.fillRect(px, py, 3, t - caraSurH);
          }

          // Tapa superior de la pared (con ligero desfase 2.5D y textura)
          const topX = Math.round(px + (abiertoOeste || abiertoEste ? dxCam * 0.45 : 0));
          const topY = Math.round(py + (abiertoNorte ? dyCam * 0.35 : 0));
          const topH = t - (abiertoSur ? caraSurH - 1 : 0);
          if (this.texturas?.pared) {
            ctx.drawImage(this.texturas.pared, 0, 0, t, topH, topX, topY, t, topH);
          } else {
            ctx.fillStyle = '#070707';
            ctx.fillRect(topX, topY, t, topH);
          }

          // Bisel luminoso de contraste en bordes expuestos
          ctx.fillStyle = '#d8d8d8';
          if (abiertoSur) ctx.fillRect(topX, topY + topH - 1, t, 1.5);
          if (abiertoNorte) ctx.fillRect(topX, topY, t, 1.5);
          ctx.fillStyle = '#9e9e9e';
          if (abiertoEste) ctx.fillRect(topX + t - 1.5, topY, 1.5, topH);
          if (abiertoOeste) ctx.fillRect(topX, topY, 1.5, topH);
        }
      }

      // Tubos de luz fluorescente parpadeando en silencio (cero ruido)
      for (const luz of nivel.lucesParpadeantes || []) {
        const parpadeo = Math.sin(tiempo * 8.7 + luz.seed) * Math.cos(tiempo * 21.3 + luz.seed * 2);
        if (parpadeo > -0.22) {
          const gl = ctx.createRadialGradient(luz.x, luz.y, 4, luz.x, luz.y, luz.radio);
          gl.addColorStop(0, parpadeo > 0.45 ? 'rgba(255,255,255,0.16)' : 'rgba(235,235,235,0.08)');
          gl.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = gl;
          ctx.fillRect(luz.x - luz.radio, luz.y - luz.radio, luz.radio * 2, luz.radio * 2);
        }
      }

      // Detalles del colegio infantil (pizarras, tuberías, cubbies, rejillas, dibujos y bloques ABC)
      for (const dec of nivel.decoraciones || []) {
        if (dec.tipo === 'pizarra') {
          ctx.fillStyle = '#141414';
          ctx.fillRect(Math.round(dec.x - 10), Math.round(dec.y - 3), 20, 5);
          ctx.strokeStyle = '#9c9c9c';
          ctx.lineWidth = 1;
          ctx.strokeRect(Math.round(dec.x - 10), Math.round(dec.y - 3), 20, 5);
          ctx.fillStyle = '#dcdcdc';
          ctx.fillRect(Math.round(dec.x - 7), Math.round(dec.y - 1), 6, 1);
          ctx.fillRect(Math.round(dec.x + 2), Math.round(dec.y - 1), 4, 1);
        } else if (dec.tipo === 'tuberia') {
          ctx.fillStyle = '#4c4c4c';
          ctx.fillRect(Math.round(dec.x - 11), Math.round(dec.y - 2), 22, 3);
          ctx.fillStyle = '#8e8e8e';
          ctx.fillRect(Math.round(dec.x - 5), Math.round(dec.y - 3), 3, 5);
          ctx.fillRect(Math.round(dec.x + 3), Math.round(dec.y - 3), 3, 5);
        } else if (dec.tipo === 'cubbies') {
          ctx.fillStyle = '#181818';
          ctx.fillRect(Math.round(dec.x - 8), Math.round(dec.y - 3), 16, 6);
          ctx.strokeStyle = '#686868';
          ctx.lineWidth = 1;
          ctx.strokeRect(Math.round(dec.x - 8), Math.round(dec.y - 3), 16, 6);
          ctx.fillStyle = '#888888';
          ctx.fillRect(Math.round(dec.x - 3), Math.round(dec.y - 3), 1, 6);
          ctx.fillRect(Math.round(dec.x + 2), Math.round(dec.y - 3), 1, 6);
        } else if (dec.tipo === 'rejilla') {
          ctx.fillStyle = '#0e0e0e';
          ctx.fillRect(Math.round(dec.x - 5), Math.round(dec.y - 3), 10, 6);
          ctx.fillStyle = '#4f4f4f';
          ctx.fillRect(Math.round(dec.x - 4), Math.round(dec.y - 2), 8, 1);
          ctx.fillRect(Math.round(dec.x - 4), Math.round(dec.y), 8, 1);
        } else if (dec.tipo === 'bloques') {
          ctx.fillStyle = '#dcdcdc';
          ctx.fillRect(Math.round(dec.x - 4), Math.round(dec.y - 2), 4, 4);
          ctx.fillStyle = '#8e8e8e';
          ctx.fillRect(Math.round(dec.x + 1), Math.round(dec.y), 4, 4);
          ctx.fillStyle = '#121212';
          ctx.fillRect(Math.round(dec.x - 3), Math.round(dec.y - 1), 2, 2);
        } else {
          // Dibujo infantil arrugado con garabatos
          ctx.fillStyle = '#c8c8c8';
          ctx.fillRect(Math.round(dec.x - 3), Math.round(dec.y - 2), 6, 5);
          ctx.fillStyle = '#242424';
          ctx.fillRect(Math.round(dec.x - 2), Math.round(dec.y - 1), 1, 1);
          ctx.fillRect(Math.round(dec.x + 1), Math.round(dec.y - 1), 1, 1);
          ctx.fillRect(Math.round(dec.x - 1), Math.round(dec.y + 1), 3, 1);
        }
      }

      // Manchas oscuras en el suelo para variedad
      for (const m of nivel.manchas || []) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
        ctx.fillRect(Math.round(m.x - 7), Math.round(m.y - 5), 14, 10);
        ctx.fillRect(Math.round(m.x - 4), Math.round(m.y - 8), 8, 15);
      }

      // Notas / hojas sucias, manchadas y arrugadas encima de su escritorio/mesita
      for (const n of nivel.notas || []) {
        ctx.fillStyle = 'rgba(0,0,0,0.52)';
        ctx.fillRect(Math.round(n.x - 5), Math.round(n.y - 1), 10, 4);
        // Papel envejecido sucio con esquina doblada/rasgada
        ctx.fillStyle = '#cfc6b3';
        ctx.fillRect(Math.round(n.x - 4), Math.round(n.y - 5), 8, 6);
        ctx.fillStyle = '#9b907d';
        ctx.fillRect(Math.round(n.x + 2), Math.round(n.y - 5), 2, 2);
        // Manchas oscuras y pliegues sobre la hoja
        ctx.fillStyle = '#5a5042';
        ctx.fillRect(Math.round(n.x - 4), Math.round(n.y - 2), 2, 2);
        ctx.fillRect(Math.round(n.x + 1), Math.round(n.y - 1), 2, 1);
        ctx.fillStyle = '#24201b';
        ctx.fillRect(Math.round(n.x - 3), Math.round(n.y - 4), 5, 1);
        ctx.fillRect(Math.round(n.x - 2), Math.round(n.y - 2), 4, 1);
      }

      // Todas las puertas lucen idénticas: sin candados ni marcas hasta probar con F
      for (const p of nivel.puertas) {
        const px = p.col * t;
        const py = p.fila * t;

        ctx.fillStyle = '#0c0c0c';
        ctx.fillRect(px, py, t, t);

        ctx.fillStyle = '#585858';
        ctx.fillRect(px + 2, py + 2, t - 4, t - 4);

        ctx.fillStyle = '#333333';
        ctx.fillRect(px + 5, py + 4, t - 10, 6);
        ctx.fillRect(px + 5, py + 13, t - 10, 7);

        ctx.strokeStyle = '#d6d6d6';
        ctx.lineWidth = 1;
        ctx.strokeRect(px + 2.5, py + 2.5, t - 5, t - 5);

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(px + t - 7, py + Math.floor(t / 2) - 1, 3, 2);
      }
    }

    _dibujarOscuridad(
      ctx,
      nivel,
      jugador,
      offX,
      offY,
      pNorm,
      enSafezone,
      salaOscura,
      ocultoEnCasillero = false,
      libretaRosa = true
    ) {
      const cfg = getConfig();
      const w = this.baseAncho;
      const h = this.baseAlto;
      const jx = jugador.x - offX;
      const jy = jugador.y - offY;
      const colapso = jugador.colapsando ? jugador.progresoColapso : 0;

      const radio = colapso > 0
        ? Math.max(38, 60 - colapso * 22)
        : ocultoEnCasillero
        ? 44
        : Math.max(
            24,
            cfg.RADIO_LUZ_JUGADOR * (1 - pNorm * 0.56) * (salaOscura ? 0.66 : 1.0) + (enSafezone ? 12 : 0)
          );
      const grad = ctx.createRadialGradient(jx, jy, radio * 0.22, jx, jy, radio);
      grad.addColorStop(0, enSafezone && libretaRosa ? 'rgba(242, 154, 192, 0.08)' : 'rgba(0,0,0,0)');
      grad.addColorStop(0.65, enSafezone && libretaRosa ? 'rgba(26, 8, 16, 0.62)' : 'rgba(0,0,0,0.66)');
      grad.addColorStop(1, 'rgba(0,0,0,0.99)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      if (nivel.salida) {
        const ex = nivel.salida.x - offX;
        const ey = nivel.salida.y - offY;
        const ge = ctx.createRadialGradient(ex, ey, 4, ex, ey, cfg.RADIO_LUZ_SALIDA);
        ge.addColorStop(0, 'rgba(255,255,255,0.16)');
        ge.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = ge;
        ctx.fillRect(ex - 60, ey - 60, 120, 120);
      }
    }

    _dibujarDistorsionYPanico(
      ctx,
      pNorm,
      enSafezone,
      ocultoEnCasillero,
      mirandoS3,
      cercaS5,
      tiempo,
      colapso,
      idioma,
      nivelGlitch = 4
    ) {
      const w = this.baseAncho;
      const h = this.baseAlto;
      const gFactor = Math.max(0.25, Math.min(1.6, (Number(nivelGlitch) || 4) / 4));

      const intensidadRuido = Math.min(0.92, (0.08 + Math.pow(pNorm, 1.3) * 0.52) * gFactor + colapso * 0.34);
      this._dibujarRuido(intensidadRuido, tiempo);

      if (pNorm > 0.1 || colapso > 0) {
        const grosor = Math.round(6 + pNorm * 44 + colapso * 34);
        const op = Math.min(0.97, pNorm * 0.72 + (mirandoS3 ? 0.18 : 0) + cercaS5 * 0.2 + colapso * 0.55);
        ctx.fillStyle = `rgba(0,0,0,${op.toFixed(2)})`;
        ctx.fillRect(0, 0, w, grosor);
        ctx.fillRect(0, h - grosor, w, grosor);
        ctx.fillRect(0, 0, grosor, h);
        ctx.fillRect(w - grosor, 0, grosor, h);

        const rayas = Math.floor((4 + pNorm * 20) * gFactor + colapso * 26);
        ctx.fillStyle = `rgba(255,255,255,${(0.14 + pNorm * 0.36 + colapso * 0.32).toFixed(2)})`;
        for (let i = 0; i < rayas; i++) {
          const y = Math.floor(Math.random() * h);
          if (y > grosor * 1.35 && y < h - grosor * 1.35 && pNorm < 0.72 && colapso === 0) continue;
          const lw = Math.floor(14 + Math.random() * 140);
          const lx = Math.floor(Math.random() * Math.max(1, w - lw));
          ctx.fillRect(lx, y, lw, colapso > 0 ? 2 : 1);
        }
      }

      const probDesgarro =
        (colapso > 0 ? 0.72 : mirandoS3 ? 0.42 : pNorm > 0.48 ? (pNorm - 0.48) * 0.72 : 0.04) * gFactor;

      if (probDesgarro > 0 && Math.random() < probDesgarro) {
        const franjas = colapso > 0 ? 5 : Math.max(1, Math.round(2 * gFactor));
        const cw = this.canvas.width;
        const syScale = this.canvas.height / h;
        for (let i = 0; i < franjas; i++) {
          const fy = Math.floor(Math.random() * (h - 14));
          const fh = Math.floor(3 + Math.random() * 12);
          const dx = Math.round((Math.random() - 0.5) * (8 + pNorm * 14 + colapso * 24) * gFactor);
          ctx.drawImage(
            this.canvas,
            0,
            Math.round(fy * syScale),
            cw,
            Math.max(1, Math.round(fh * syScale)),
            dx,
            fy,
            w,
            fh
          );
        }
      }
    }

    _dibujarRuido(alpha, tiempo) {
      if (alpha <= 0.01) return;
      const ctx = this.ctx;
      const ox = Math.floor((tiempo * 211) % 64);
      const oy = Math.floor((tiempo * 337) % 64);
      ctx.save();
      ctx.globalAlpha = Math.min(0.95, alpha);
      for (let y = -oy; y < this.baseAlto; y += 128) {
        for (let x = -ox; x < this.baseAncho; x += 128) {
          ctx.drawImage(this.ruidoCanvas, x, y);
        }
      }
      ctx.restore();
    }
  }

  Object.assign(SS, {
    cargarSprites,
    dibujarAulaMenu,
    dibujarSiluetaMenu,
    dibujarMediaCara: dibujarAulaMenu,
    dibujarSpriteOPlaceholder,
    ENEMIGOS_INFO,
    obtenerInfoEnemigo,
    PLANTILLAS_PISOS,
    obtenerZonaEn,
    crearNivel,
    actualizarProgresionEnemigos,
    actualizarDetallesAmbientales,
    esSolido,
    esPared,
    esPuertaEnCelda,
    esPuertaBloqueadaParaJugador,
    esSolidoParaEnemigo,
    colisionaConPared,
    moverConColision,
    hayLineaDeVision,
    normalizarAngulo,
    estaMirandoA,
    estaEnSafezone,
    detectarPuertaCercana,
    detectarNotaCercana,
    detectarPuzzleCercano,
    detectarLibretaCercana,
    calcularFactorCalmaLibreta,
    obtenerClaveNotaAcertijo,
    obtenerTextoAcertijoEscalera,
    generarPuzzleDeslizante,
    moverPiezaPuzzleDeslizante,
    validarPuzzleDeslizante,
    generarPuzzleLogico,
    validarRespuestaPuzzle,
    detectarCasilleroCercano,
    estaOcultoEnCasillero,
    iniciarEntrarCasillero,
    iniciarSalirCasillero,
    encontrarSpawnSeguro,
    calcularDestinoPuerta,
    detectarEscaleras,
    alcanzoSalida,
    evaluarEstadoPanico,
    aplicarCambioPanico,
    crearJugador,
    prepararEnemigos,
    actualizarJugador,
    actualizarEnemigos,
    RenderizadorJuego,
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
