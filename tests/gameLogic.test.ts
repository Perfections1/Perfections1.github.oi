import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

function cargarSinSalidaVM() {
  const sandbox: Record<string, any> = {
    Math,
    Object,
    Array,
    Set,
    Map,
    JSON,
    Number,
    String,
    Boolean,
    RegExp,
    console,
  };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);

  for (const archivo of ['js/options.js', 'js/audio.js', 'js/loot.js', 'js/game.js', 'js/save.js']) {
    const ruta = path.resolve(process.cwd(), archivo);
    const codigo = fs.readFileSync(ruta, 'utf8');
    vm.runInContext(codigo, sandbox, { filename: archivo });
  }
  return sandbox.SinSalida;
}

const SS = cargarSinSalidaVM();
const {
  CONFIG_BASE,
  DIFICULTADES,
  IDIOMAS_DISPONIBLES,
  TRADUCCIONES,
  traducir,
  OPCIONES_DEFECTO,
  RESOLUCIONES_DISPONIBLES,
  sanitizarOpciones,
  PLANTILLAS_PISOS,
  ENEMIGOS_INFO,
  obtenerInfoEnemigo,
  crearNivel,
  prepararEnemigos,
  actualizarProgresionEnemigos,
  actualizarDetallesAmbientales,
  crearJugador,
  actualizarJugador,
  actualizarEnemigos,
  esSolido,
  esPuertaBloqueadaParaJugador,
  esSolidoParaEnemigo,
  colisionaConPared,
  moverConColision,
  hayLineaDeVision,
  estaMirandoA,
  estaEnSafezone,
  detectarPuertaCercana,
  detectarNotaCercana,
  detectarPuzzleCercano,
  generarPuzzleLogico,
  validarRespuestaPuzzle,
  generarPuzzleDeslizante,
  moverPiezaPuzzleDeslizante,
  validarPuzzleDeslizante,
  obtenerClaveNotaAcertijo,
  obtenerTextoAcertijoEscalera,
  detectarCasilleroCercano,
  estaOcultoEnCasillero,
  iniciarEntrarCasillero,
  iniciarSalirCasillero,
  calcularDestinoPuerta,
  encontrarSpawnSeguro,
  detectarEscaleras,
  alcanzoSalida,
  evaluarEstadoPanico,
  aplicarCambioPanico,
  obtenerZonaEn,
  CAPACIDAD_INVENTARIO,
  OSITO_RECARGA_SEG,
  PLANTILLAS_OBJETOS,
  esCombinableItem,
  crearEstadoInventario,
  actualizarTemporizadoresLoot,
  detectarRecogibleCercano,
  confirmarRecogerObjeto,
  rechazarRecogerObjeto,
  intentarRecogerCercano,
  usarItemInventario,
  botarItemInventario,
  combinarItemsInventario,
  resolverRecetaCombinacion,
  obtenerClaveSpriteItem,
  intentarAbrirPuertaConLlave,
  tieneMapaDePiso,
  TOTAL_RANURAS_GUARDADO,
  formatearTiempoMMSS,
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
  detectarLibretaCercana,
  calcularFactorCalmaLibreta,
  calcularAtenuacionSonidoEnemigo,
} = SS;

function obtenerAlcanzablesBFS(nivel: any, abrirCerradas = true) {
  const tile = nivel.tile;
  const sc = Math.floor(nivel.spawnJugador.x / tile);
  const sf = Math.floor(nivel.spawnJugador.y / tile);
  const visitado = new Set<string>([`${sc},${sf}`]);
  const cola: [number, number][] = [[sc, sf]];
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  const cerradas = new Set(
    nivel.puertas.filter((p: any) => p.requiereLlave).map((p: any) => `${p.col},${p.fila}`)
  );

  while (cola.length > 0) {
    const actual = cola.shift();
    if (!actual) break;
    const [c, f] = actual;
    for (const [dc, df] of dirs) {
      const nc = c + dc;
      const nf = f + df;
      const k = `${nc},${nf}`;
      if (!visitado.has(k) && !esSolido(nivel, nc, nf)) {
        if (!abrirCerradas && cerradas.has(k)) continue;
        visitado.add(k);
        cola.push([nc, nf]);
      }
    }
  }
  return visitado;
}

function esInteractuableAlcanzable(alcanzables: Set<string>, col: number, fila: number) {
  if (alcanzables.has(`${col},${fila}`)) return true;
  for (const [dc, df] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    if (alcanzables.has(`${col + dc},${fila + df}`)) return true;
  }
  return false;
}

test('Mapas grandes 64x42 multidireccionales con baños, pieza A + panel lógico Q alcanzables, curas escaladas y sin LA PÚA', () => {
  assert.equal(PLANTILLAS_PISOS.length, 2);
  for (const p of PLANTILLAS_PISOS) {
    assert.equal(p.filas.length, 42);
    for (let f = 0; f < p.filas.length; f++) {
      assert.equal(p.filas[f].length, 64, `Piso ${p.numero} fila ${f} debe medir 64`);
      assert.equal(p.filas[f].includes('I'), false, 'No deben existir interruptores I en mapas');
      assert.equal(p.filas[f].includes('J'), false, 'No deben existir coleccionables J en mapas');
    }
  }

  const n1 = crearNivel(1, 'normal', 'es');
  const n2 = crearNivel(2, 'normal', 'es');

  assert.equal(colisionaConPared(n1, n1.spawnJugador.x, n1.spawnJugador.y, CONFIG_BASE.JUGADOR_RADIO), false);
  assert.equal(colisionaConPared(n2, n2.spawnJugador.x, n2.spawnJugador.y, CONFIG_BASE.JUGADOR_RADIO), false);
  assert.ok(CONFIG_BASE.RUTAS_SPRITES.checkpoint);
  assert.ok(CONFIG_BASE.RUTAS_SPRITES.notebook);
  assert.equal(typeof CONFIG_BASE.STEAM_LINK_DEFECTO, 'string');
  assert.equal(CONFIG_BASE.AUDIO_RUTAS.songMenu, './assets/audio/Hud/Menu.mp3');
  assert.equal(CONFIG_BASE.AUDIO_RUTAS.iniciar, './assets/audio/Hud/Iniciar.mp3');
  assert.equal(CONFIG_BASE.PANICO_BAJADA_SAFEZONE, 0);
  assert.equal(CONFIG_BASE.PANICO_BAJADA_PASILLO, 0);

  // Cero interruptores de luz
  assert.equal(n1.interruptores.length, 0);
  assert.equal(n2.interruptores.length, 0);
  assert.equal(actualizarDetallesAmbientales(n1, n1.spawnJugador, 0.1, 'es'), null);

  // Baños de niñas y niños en Piso 1 con cerámica ('b') y lavabos sólidos ('v')
  let celdasBano = 0;
  for (let f = 0; f < n1.filas; f++) {
    for (let c = 0; c < n1.columnas; c++) {
      if (n1.grillaBano[f][c]) celdasBano++;
    }
  }
  assert.ok(celdasBano >= 100, 'Piso 1 debe incluir el área cerámica de ambos baños');
  const lavabos = n1.mobiliario.filter((m: any) => m.tipo === 'lavabo');
  assert.ok(lavabos.length >= 4, 'Deben existir lavabos sólidos en los baños');
  assert.equal(esSolido(n1, lavabos[0].col, lavabos[0].fila), true);

  const etiquetasF1 = n1.etiquetasMapa.map((e: any) => e.textos.es);
  assert.ok(etiquetasF1.includes('BAÑO DE NIÑAS'));
  assert.ok(etiquetasF1.includes('BAÑO DE NIÑOS'));

  // Zona de escaleras distinta '=' y puerta de un solo sentido
  let celdasEscaleras = 0;
  for (let f = 0; f < n1.filas; f++) {
    for (let c = 0; c < n1.columnas; c++) {
      if (n1.grillaEscaleras[f][c]) celdasEscaleras++;
    }
  }
  assert.ok(celdasEscaleras > 50, 'Debe existir una zona de escaleras visualmente distinta');
  const puertaEscaleras = n1.puertas.find((p: any) => p.requiereLlave === 'llave_escaleras');
  assert.ok(puertaEscaleras && puertaEscaleras.sellaAlCruzar && puertaEscaleras.esEntradaEscaleras);

  // En ambos pisos: pieza del baño ('r') y panel lógico ('Q') son alcanzables SIN abrir la puerta 'K';
  // escaleras ('H') y salida ('E') NO son alcanzables sin abrir 'K'
  const alcSinLlave1 = obtenerAlcanzablesBFS(n1, false);
  const piezaR1 = n1.lootItems.find((i: any) => i.categoria === 'pieza_puzzle' && i.piezaId === 'pieza_puzzle_1');
  assert.ok(piezaR1, 'Piso 1 debe tener pieza_puzzle_1 en el baño');
  assert.equal(n1.grillaBano[piezaR1.fila][piezaR1.col], true, 'pieza_puzzle_1 debe estar en zona de baño');
  assert.ok(
    esInteractuableAlcanzable(alcSinLlave1, piezaR1.col, piezaR1.fila),
    'pieza_puzzle_1 debe ser alcanzable sin llave'
  );
  assert.equal(n1.puzzles.length, 1, 'Piso 1 debe tener 1 rompecabezas Q');
  assert.ok(
    esInteractuableAlcanzable(alcSinLlave1, n1.puzzles[0].col, n1.puzzles[0].fila),
    'Panel Q1 debe ser alcanzable sin llave'
  );
  assert.equal(alcSinLlave1.has(`${n1.escaleras.col},${n1.escaleras.fila}`), false);

  const ositoItem = n1.lootItems.find((i: any) => i.categoria === 'osito');
  assert.ok(ositoItem, 'Piso 1 debe incluir al Osito de peluche en el baño de niñas');
  assert.equal(n1.grillaBano[ositoItem.fila][ositoItem.col], true, 'El Osito debe estar en cerámica del baño');
  assert.ok(esInteractuableAlcanzable(alcSinLlave1, ositoItem.col, ositoItem.fila), 'Osito alcanzable sin llave');

  const alc1 = obtenerAlcanzablesBFS(n1, true);
  assert.ok(alc1.has(`${n1.escaleras.col},${n1.escaleras.fila}`));
  assert.ok(esInteractuableAlcanzable(alc1, n1.mapaItem.col, n1.mapaItem.fila));
  assert.equal(n1.grilla[n1.mapaItem.fila][n1.mapaItem.col], 6, 'El plano del Piso 1 debe estar sobre un mueble sólido');
  assert.ok(n1.mapaItem.soporte, 'El plano del Piso 1 debe tener soporte de mobiliario');
  for (const item of n1.lootItems) {
    assert.ok(esInteractuableAlcanzable(alc1, item.col, item.fila));
    assert.equal(n1.grilla[item.fila][item.col], 6, `Objeto ${item.id} debe estar encima de una mesa/mueble`);
    assert.ok(item.soporte, `Objeto ${item.id} debe indicar su mueble soporte`);
    assert.ok(['pildora', 'inhalador', 'pieza_llave', 'pieza_puzzle', 'osito'].includes(item.categoria));
  }

  const alcSinLlave2 = obtenerAlcanzablesBFS(n2, false);
  const piezaA2 = n2.lootItems.find((i: any) => i.categoria === 'pieza_llave' && i.piezaId === 'pieza_salida_a');
  const piezaR2 = n2.lootItems.find((i: any) => i.categoria === 'pieza_puzzle' && i.piezaId === 'pieza_puzzle_2');
  assert.ok(piezaA2, 'Piso 2 debe tener pieza_salida_a');
  assert.equal(piezaR2, undefined, 'Piso 2 ya no debe requerir pieza_puzzle_2');
  assert.ok(
    esInteractuableAlcanzable(alcSinLlave2, piezaA2.col, piezaA2.fila),
    'pieza_salida_a debe ser alcanzable sin llave'
  );
  assert.equal(n2.puzzles.length, 1, 'Piso 2 debe tener 1 tablero deslizante Q');
  assert.ok(Array.isArray(n2.puzzles[0].tablero) && n2.puzzles[0].tablero.length === 4);
  assert.ok(
    esInteractuableAlcanzable(alcSinLlave2, n2.puzzles[0].col, n2.puzzles[0].fila),
    'Panel Q2 debe ser alcanzable sin llave'
  );
  const notaRiddle = n2.notas.find((n: any) => n.esAcertijoEscalera);
  assert.ok(notaRiddle, 'Piso 2 debe incluir la nota acertijo R');
  assert.ok(
    esInteractuableAlcanzable(alcSinLlave2, notaRiddle.col, notaRiddle.fila),
    'Nota acertijo R debe ser alcanzable sin llave'
  );
  assert.equal(alcSinLlave2.has(`${n2.salida.col},${n2.salida.fila}`), false);

  const alc2 = obtenerAlcanzablesBFS(n2, true);
  assert.ok(alc2.has(`${n2.salida.col},${n2.salida.fila}`));
  assert.ok(esInteractuableAlcanzable(alc2, n2.mapaItem.col, n2.mapaItem.fila));
  assert.equal(n2.grilla[n2.mapaItem.fila][n2.mapaItem.col], 6);
  for (const item of n2.lootItems) {
    assert.ok(esInteractuableAlcanzable(alc2, item.col, item.fila));
    assert.equal(n2.grilla[item.fila][item.col], 6, `Objeto P2 ${item.id} debe estar encima de un mueble`);
    assert.ok(item.soporte);
  }

  // Notas únicas (4 en Piso 1 + 3 en Piso 2 incluyendo nota acertijo) y manchas alcanzables
  assert.equal(n1.notas.length, 4);
  assert.equal(n2.notas.length, 3);
  assert.ok(n1.manchas.length >= 2);
  const textosNotas = [...n1.notas, ...n2.notas].map((n: any) => traducir('es', n.claveTexto));
  assert.equal(new Set(textosNotas).size, 7, 'Las 7 notas entre Piso 1 y Piso 2 deben tener textos únicos');
  for (const nota of n1.notas) {
    assert.ok(esInteractuableAlcanzable(alc1, nota.col, nota.fila));
    assert.equal(n1.grilla[nota.fila][nota.col], 6, 'Nota P1 debe reposar sobre mueble sólido');
  }
  for (const nota of n2.notas) {
    assert.ok(esInteractuableAlcanzable(alc2, nota.col, nota.fila));
    assert.equal(n2.grilla[nota.fila][nota.col], 6, 'Nota P2 debe reposar sobre mueble sólido');
  }

  // Libretas en salas de guardado dedicadas sin enemigos
  assert.equal(n1.libretas.length, 1);
  assert.equal(n2.libretas.length, 1);
  assert.ok(esInteractuableAlcanzable(alc1, n1.libretas[0].col, n1.libretas[0].fila));
  assert.ok(esInteractuableAlcanzable(alc2, n2.libretas[0].col, n2.libretas[0].fila));
  assert.equal(n1.grilla[n1.libretas[0].fila][n1.libretas[0].col], 6);
  assert.equal(n2.grilla[n2.libretas[0].fila][n2.libretas[0].col], 6);
  assert.ok(detectarLibretaCercana(n1, n1.libretas[0].x, n1.libretas[0].y + 20));
  assert.equal(calcularFactorCalmaLibreta(n1, { x: n1.libretas[0].x, y: n1.libretas[0].y + 10 }), 0);
  assert.equal(calcularFactorCalmaLibreta(n1, n1.spawnJugador), 1);
  for (const e of n1.enemigos) {
    assert.equal(n1.zonasSave.has(e.zonaId), false, 'Piso 1 no debe tener enemigos en sala de guardado');
  }
  for (const e of n2.enemigos) {
    assert.equal(n2.zonasSave.has(e.zonaId), false, 'Piso 2 no debe tener enemigos en sala de guardado');
  }

  // Plantillas base: pildora, inhalador y osito
  assert.deepEqual(Object.keys(PLANTILLAS_OBJETOS).sort(), ['inhalador', 'osito', 'pildora']);
  const contarCuras = (difId: string) => {
    const p1 = crearNivel(1, difId, 'es');
    const p2 = crearNivel(2, difId, 'es');
    const items = [...p1.lootItems, ...p2.lootItems].filter(
      (i: any) => i.categoria === 'pildora' || i.categoria === 'inhalador'
    );
    return {
      total: items.length,
      pildoras: items.filter((i: any) => i.categoria === 'pildora').length,
      inhaladores: items.filter((i: any) => i.categoria === 'inhalador').length,
    };
  };

  const cFacil = contarCuras('facil');
  const cNormal = contarCuras('normal');
  const cPesadilla = contarCuras('pesadilla');

  assert.ok(cFacil.total > cNormal.total && cNormal.total > cPesadilla.total);
  assert.ok(cNormal.pildoras > cNormal.inhaladores && cNormal.inhaladores === 2);
  assert.equal(cPesadilla.pildoras, 3);
  assert.equal(cPesadilla.inhaladores, 1);

  // Exactamente 4 enemigos humanos anormales y sin dientes (sin tipo 5 ni LA PÚA)
  const tiposTotales = new Set([
    ...n1.enemigos.map((e: any) => e.tipo),
    ...n2.enemigos.map((e: any) => e.tipo),
  ]);
  assert.deepEqual([...tiposTotales].sort((a, b) => a - b), [1, 2, 3, 4]);
  for (const t of [1, 2, 3, 4]) {
    assert.ok(tiposTotales.has(t), `Debe existir enemigo tipo ${t}`);
    assert.ok(obtenerInfoEnemigo(t, 'es').nombre.length > 0);
  }
  assert.equal(ENEMIGOS_INFO[1].nombre, 'EL CAMINADOR');
  assert.equal(ENEMIGOS_INFO[2].nombre, 'LA SEGUIDORA');
  assert.equal(ENEMIGOS_INFO[3].nombre, 'EL MIRADOR');
  assert.equal(ENEMIGOS_INFO[4].nombre, 'EL CORREDOR');
  assert.equal(ENEMIGOS_INFO[5], undefined);
});

test('Panel lógico por dificultad/idioma, detección Q y puertas idénticas sin pistas visuales ni casilleros fuera de pasillo', () => {
  const n1 = crearNivel(1, 'normal', 'es');
  const n2 = crearNivel(2, 'normal', 'es');

  // Piso 1: rompecabezas 3x4 vertical con pieza faltante del baño; Piso 2: tablero deslizante 4 ranuras
  const panel1 = n1.puzzles[0];
  assert.ok(detectarPuzzleCercano(n1, panel1.x, panel1.y));
  for (const dif of ['facil', 'normal', 'pesadilla']) {
    for (const lang of IDIOMAS_DISPONIBLES) {
      const pz1 = generarPuzzleLogico(dif, 1, lang, false);
      assert.equal(pz1.tipo, 'jigsaw_3x4');
      assert.equal(pz1.totalPiezas, 12);
      assert.equal(pz1.indiceFaltante, 11);
      assert.equal(pz1.piezaInsertada, false);
      assert.ok(pz1.pistas.length >= 2);
      const resuelto = new Array(12).fill(0);
      assert.equal(validarRespuestaPuzzle(pz1, resuelto, false), false, 'No debe abrir sin insertar la pieza del baño');
      assert.equal(validarRespuestaPuzzle(pz1, resuelto, true), true);
      const malRotado = [...resuelto];
      malRotado[10] = 2;
      assert.equal(validarRespuestaPuzzle(pz1, malRotado, true), false);

      const pz2 = generarPuzzleLogico(dif, 2, lang);
      assert.equal(pz2.tipo, 'deslizante_4');
      assert.equal(pz2.totalRanuras, 4);
      assert.equal(validarRespuestaPuzzle(pz2, pz2.meta), true);
      assert.equal(validarRespuestaPuzzle(pz2, pz2.tableroInicial), false);
    }
  }

  const puertaNormal = n1.puertas.find((p: any) => !p.requiereLlave);
  const puertaCerrada = n1.puertas.find((p: any) => p.requiereLlave === 'llave_escaleras');
  assert.ok(puertaNormal && puertaCerrada);

  // Todas las puertas bloquean físicamente al caminar para abrirse con la tecla F
  assert.equal(esPuertaBloqueadaParaJugador(n1, puertaNormal.col, puertaNormal.fila, false), true);
  assert.equal(esPuertaBloqueadaParaJugador(n1, puertaNormal.col, puertaNormal.fila, true), true);
  assert.equal(colisionaConPared(n1, puertaNormal.x, puertaNormal.y, CONFIG_BASE.JUGADOR_RADIO, false, false), true);
  assert.ok(detectarPuertaCercana(n1, puertaNormal.x, puertaNormal.y - (n1.tile / 2 + CONFIG_BASE.JUGADOR_RADIO)));

  // Puerta cerrada con llave bloquea físicamente
  assert.equal(esPuertaBloqueadaParaJugador(n1, puertaCerrada.col, puertaCerrada.fila, false), true);
  assert.equal(colisionaConPared(n1, puertaCerrada.x, puertaCerrada.y, CONFIG_BASE.JUGADOR_RADIO, false, false), true);

  // Puerta sellada tras cruzar bloquea físicamente
  puertaNormal.sellada = true;
  assert.equal(esPuertaBloqueadaParaJugador(n1, puertaNormal.col, puertaNormal.fila, false), true);
  assert.ok(detectarPuertaCercana(n1, puertaCerrada.x, puertaCerrada.y - (n1.tile / 2 + CONFIG_BASE.JUGADOR_RADIO)));

  // Notas requieren tecla F (detectarNotaCercana), no se activan solas al caminar encima
  const nota = n1.notas[0];
  assert.equal(actualizarDetallesAmbientales(n1, { x: nota.x, y: nota.y }, 0.1, 'es'), null);
  const notaCerca = detectarNotaCercana(n1, nota.x, nota.y);
  assert.ok(notaCerca && notaCerca.claveTexto === nota.claveTexto);

  // Casilleros ('C') SOLO existen dentro de pasillos en Piso 1 y Piso 2
  assert.ok(n1.casilleros.length >= 4);
  assert.ok(n2.casilleros.length >= 4);
  const zonaPasillo1 = obtenerZonaEn(n1, 20 * n1.tile, 11.5 * n1.tile);
  const zonaPasillo2 = obtenerZonaEn(n2, 20 * n2.tile, 11.5 * n2.tile);
  assert.ok(zonaPasillo1 > 0 && zonaPasillo2 > 0);
  for (const cas of n1.casilleros) {
    assert.equal(cas.zonaId, zonaPasillo1, `Casillero P1 ${cas.id} debe estar en pasillo`);
    assert.ok(detectarCasilleroCercano(n1, cas.frente.x, cas.frente.y));
  }
  for (const cas of n2.casilleros) {
    assert.equal(cas.zonaId, zonaPasillo2, `Casillero P2 ${cas.id} debe estar en pasillo`);
    assert.ok(detectarCasilleroCercano(n2, cas.frente.x, cas.frente.y));
  }
});

test('Aparición escalonada: exactamente 2 enemigos iniciales, luego más zonas y 2 en escaleras', () => {
  for (const piso of [1, 2]) {
    const nivel = crearNivel(piso, 'normal', 'es');
    const activosIniciales = nivel.enemigos.filter((e: any) => e.activo);
    const oleada1 = nivel.enemigos.filter((e: any) => e.oleada === 1);
    const oleada2 = nivel.enemigos.filter((e: any) => e.oleada === 2);

    assert.ok(activosIniciales.length >= 2, `Piso ${piso} debe iniciar con al menos 2 enemigos patrullando en pasillos`);
    assert.ok(oleada1.length >= 2, `Piso ${piso} debe tener enemigos en oleada 1`);
    assert.equal(oleada2.length, 2, `Piso ${piso} debe tener 2 enemigos en oleada 2 (escaleras/salida)`);

    const zonasOleada2 = new Set(oleada2.map((e: any) => e.zonaId));
    const zonaJugador = obtenerZonaEn(nivel, nivel.spawnJugador.x, nivel.spawnJugador.y);
    const zonasVisitadas = new Set<number>([zonaJugador, 991, 992]);
    const jugadorLejos = crearJugador(nivel.spawnJugador);
    actualizarProgresionEnemigos(nivel, nivel.enemigos, jugadorLejos, zonasVisitadas, false, 'normal');

    const activosTras3Zonas = nivel.enemigos.filter((e: any) => e.activo);
    assert.ok(activosTras3Zonas.length > activosIniciales.length, 'Deben activarse enemigos medios al explorar más zonas');

    // Enemigos recién activados nunca aparecen en zonas ya visitadas ni en salas de guardado
    for (const e of activosTras3Zonas) {
      assert.equal(nivel.zonasSave.has(e.zonaId), false);
    }

    // Marcar una zona de oleada 2 como ya visitada impide spawn sorpresa al tener la llave,
    // mientras la otra zona de oleada 2 (sin visitar) sí se activa.
    const oleada2Visitada = oleada2.find((e: any) => !zonasVisitadas.has(e.zonaId));
    if (oleada2Visitada && zonasOleada2.size >= 1) {
      actualizarProgresionEnemigos(nivel, nivel.enemigos, jugadorLejos, zonasVisitadas, true, 'normal');
      assert.equal(oleada2Visitada.activo, true, 'Enemigos de zona final sin visitar deben activarse al tener la llave');
    }
    const nivelNoSpawn = crearNivel(piso, 'normal', 'es');
    const enOleada1 = nivelNoSpawn.enemigos.find((e: any) => !e.activo && e.oleada === 1);
    assert.ok(enOleada1);
    const visitadasBloq = new Set<number>([enOleada1.zonaId, 993, 994]);
    actualizarProgresionEnemigos(nivelNoSpawn, nivelNoSpawn.enemigos, jugadorLejos, visitadasBloq, false, 'normal');
    assert.equal(enOleada1.activo, false, 'Nunca debe aparecer un enemigo en una sala ya visitada');
  }
});

test('Bolsa 6 slots, Píldora (-20), Inhalador (0) y COMBINAR exclusivo de piezas de llave -> Llave completa', () => {
  const n1 = crearNivel(1, 'normal', 'es');
  const inv = crearEstadoInventario(8);
  const jugador = crearJugador(n1.spawnJugador);

  const pendienteMapa = detectarRecogibleCercano(n1, { x: n1.mapaItem.x - 20, y: n1.mapaItem.y });
  assert.ok(pendienteMapa && pendienteMapa.tipo === 'map');
  assert.equal(tieneMapaDePiso(inv, 1), false);

  rechazarRecogerObjeto(pendienteMapa);
  assert.equal(detectarRecogibleCercano(n1, { x: n1.mapaItem.x - 20, y: n1.mapaItem.y }), null);

  n1.mapaItem.cooldownRecoger = 0;
  n1.mapaItem.ignorarHastaAlejar = false;
  const pendienteMapa2 = detectarRecogibleCercano(n1, { x: n1.mapaItem.x - 20, y: n1.mapaItem.y });
  const resMapa = confirmarRecogerObjeto(pendienteMapa2, n1, inv, 'es');
  assert.equal(resMapa.alivioPanico, 0, 'Recoger el plano no debe curar miedo automáticamente');
  assert.equal(tieneMapaDePiso(inv, 1), true);
  assert.equal(inv.items.length, 0);

  for (let i = 0; i < CAPACIDAD_INVENTARIO; i++) {
    inv.items.push({
      id: `test_${i}`,
      categoria: i === 0 ? 'pildora' : 'inhalador',
      etiqueta: i === 0 ? 'PÍLDORA' : 'INHALADOR',
      nombre: i === 0 ? 'Píldora' : 'Inhalador',
      descripcion: 'Desc',
      llaveId: '',
      piezaId: '',
      pisoOrigen: 1,
    });
  }
  assert.equal(inv.items.length, 6);

  const piezaR1 = n1.lootItems.find((i: any) => i.piezaId === 'pieza_puzzle_1');
  assert.equal(intentarRecogerCercano(n1, { x: piezaR1.x, y: piezaR1.y }, inv), null);

  const rPildora = usarItemInventario(0, { inventario: inv, panico: 75 }, 'es');
  assert.equal(rPildora.usado, true);
  assert.equal(rPildora.panico, 55);
  assert.equal(inv.items.length, 5);

  const rInhalador = usarItemInventario(0, { inventario: inv, panico: 92 }, 'es');
  assert.equal(rInhalador.usado, true);
  assert.equal(rInhalador.panico, 0);
  assert.equal(inv.items.length, 4);

  piezaR1.cooldownRecoger = 0;
  piezaR1.ignorarHastaAlejar = false;
  const resPieza = intentarRecogerCercano(n1, { x: piezaR1.x, y: piezaR1.y }, inv, 17, 'es');
  assert.ok(resPieza && resPieza.tipo === 'pieza_puzzle');
  assert.equal(obtenerClaveSpriteItem(resPieza.item), 'puzzle_piece');

  const beforeLoot = n1.lootItems.length;
  const botado = botarItemInventario(0, n1, jugador, inv, 'es');
  assert.ok(botado);
  const recienBotado = n1.lootItems[n1.lootItems.length - 1];
  assert.equal(recienBotado.soltadoPorJugador, true, 'El objeto soltado manualmente cae al suelo');
  assert.equal(recienBotado.soporte, '');
  assert.equal(n1.lootItems.length, beforeLoot + 1);

  // Curativos y llaves completas NO se pueden combinar; solo mitades de llave compatibles
  const pildoraMock = { id: 'p1', categoria: 'pildora', llaveId: '', piezaId: '' };
  const inhaladorMock = { id: 'i1', categoria: 'inhalador', llaveId: '', piezaId: '' };
  const pieza1a = { id: 'k1a', categoria: 'pieza_llave', llaveId: '', piezaId: 'pieza_llave_a', pisoOrigen: 1 };
  const pieza1b = { id: 'k1b', categoria: 'pieza_llave', llaveId: '', piezaId: 'pieza_llave_b', pisoOrigen: 1 };
  const pieza2a = { id: 'k2a', categoria: 'pieza_llave', llaveId: '', piezaId: 'pieza_salida_a', pisoOrigen: 2 };
  const pieza2b = { id: 'k2b', categoria: 'pieza_llave', llaveId: '', piezaId: 'pieza_salida_b', pisoOrigen: 2 };

  assert.equal(esCombinableItem(pildoraMock), false);
  assert.equal(esCombinableItem(inhaladorMock), false);
  assert.equal(esCombinableItem(pieza1a), true);
  assert.equal(resolverRecetaCombinacion(pildoraMock, pildoraMock), null);
  assert.equal(resolverRecetaCombinacion(pildoraMock, inhaladorMock), null);
  assert.equal(resolverRecetaCombinacion(pieza1a, pieza2b), null);
  const rec1 = resolverRecetaCombinacion(pieza1a, pieza1b);
  assert.equal(rec1?.categoria, 'llave');
  assert.equal(rec1?.llaveId, 'llave_escaleras');
  const rec2 = resolverRecetaCombinacion(pieza2a, pieza2b);
  assert.equal(rec2?.categoria, 'llave');
  assert.equal(rec2?.llaveId, 'llave_salida');

  const invCraft = crearEstadoInventario(8);
  invCraft.items.push({ ...pildoraMock }, { ...pildoraMock }, { ...pieza1a }, { ...pieza1b });
  assert.equal(combinarItemsInventario(0, 1, invCraft, 'es').combinado, false);

  const combLlave1 = combinarItemsInventario(2, 3, invCraft, 'es');
  assert.equal(combLlave1.combinado, true);
  assert.equal(combLlave1.categoria, 'llave');
  assert.equal(combLlave1.llaveId, 'llave_escaleras');
  assert.equal(obtenerClaveSpriteItem(combLlave1.item), 'key_item');

  const puertaCerrada = n1.puertas.find((p: any) => p.requiereLlave === 'llave_escaleras');
  assert.equal(intentarAbrirPuertaConLlave(invCraft, puertaCerrada, 'es').abierta, true);
  assert.equal(puertaCerrada.requiereLlave, '');

  const invCraft2 = crearEstadoInventario(8);
  invCraft2.items.push({ ...pieza2a }, { ...pieza2b });
  const combLlave2 = combinarItemsInventario(0, 1, invCraft2, 'en');
  assert.equal(combLlave2.combinado, true);
  assert.equal(combLlave2.llaveId, 'llave_salida');
});

test('Dificultades, idiomas ES/EN/JA, puertas idénticas en traducción y reglas de casillero', () => {
  assert.ok(DIFICULTADES.facil.sensibilidadPanico < DIFICULTADES.normal.sensibilidadPanico);
  assert.ok(DIFICULTADES.normal.sensibilidadPanico < DIFICULTADES.pesadilla.sensibilidadPanico);
  assert.ok(DIFICULTADES.facil.multVelocidadEnemigos < DIFICULTADES.normal.multVelocidadEnemigos);
  assert.ok(DIFICULTADES.normal.multVelocidadEnemigos < DIFICULTADES.pesadilla.multVelocidadEnemigos);

  assert.deepEqual([...IDIOMAS_DISPONIBLES], ['es', 'en', 'ja']);
  const clavesES = Object.keys(TRADUCCIONES.es).sort();
  assert.deepEqual(Object.keys(TRADUCCIONES.en).sort(), clavesES);
  assert.deepEqual(Object.keys(TRADUCCIONES.ja).sort(), clavesES);

  // Todas las puertas usan textos idénticos sin revelar si requieren llave o están selladas
  for (const lang of IDIOMAS_DISPONIBLES) {
    assert.equal(TRADUCCIONES[lang].prompt_puerta_f, TRADUCCIONES[lang].prompt_puerta_llave_f);
    assert.equal(TRADUCCIONES[lang].prompt_puerta_f, TRADUCCIONES[lang].prompt_puerta_sellada_f);
    assert.equal(TRADUCCIONES[lang].prompt_puerta_corta, TRADUCCIONES[lang].prompt_puerta_llave_corta);
    assert.equal(TRADUCCIONES[lang].prompt_puerta_corta, TRADUCCIONES[lang].prompt_puerta_sellada_corta);
  }

  for (const claveObligatoria of [
    'adv_titulo',
    'adv_espera_seg',
    'adv_btn_continuar',
    'intro_presenta',
    'menu_beta_tag',
    'menu_steam_pendiente',
    'menu_steam_abrir',
    'msg_steam_vacio',
    'btn_jugar',
    'btn_continuar',
    'btn_cargar_partida',
    'btn_opciones',
    'btn_salir',
    'hud_estado_calma',
    'hud_osito_listo',
    'hud_osito_recarga',
    'inv_combinar',
    'inv_combinar_cancelar',
    'inv_osito_estado_listo',
    'inv_osito_estado_recarga',
    'item_osito_nom',
    'item_pieza1a_nom',
    'item_pieza1b_nom',
    'item_pieza2a_nom',
    'item_pieza2b_nom',
    'mapa_zoom_in',
    'mapa_zoom_out',
    'mapa_zoom_reset',
    'puzzle_titulo',
    'puzzle_confirmar',
    'puzzle_cerrar',
    'puzzle2_titulo',
    'puzzle2_sub',
    'puzzle2_pieza_aguila',
    'puzzle2_pieza_tigre',
    'puzzle2_pieza_gatito',
    'msg_puerta_cerrada',
    'msg_puerta_sellada',
    'msg_bolsa_llena',
    'msg_casillero_oculto',
    'msg_osito_uso',
    'msg_osito_recarga',
    'prompt_puerta_corta',
    'prompt_nota_corta',
    'prompt_puzzle_corta',
    'prompt_recoger_corta',
    'prompt_escaleras_corta',
    'prompt_salida_corta',
    'prompt_casillero_entrar_corta',
    'prompt_libreta_corta',
    'libreta_titulo',
    'libreta_sub',
    'libreta_vacia',
    'libreta_sobrescribir',
    'libreta_si',
    'libreta_no',
    'continuar_titulo',
    'continuar_ranuras',
    'continuar_auto',
    'piso_1_corto',
    'piso_2_corto',
    'proximo_titulo',
    'checkpoint_guardado',
    'derrota_reintentar_cp',
    'carga_regreso_t',
    'cine_ext_1',
    'cine_ext_2',
    'cine_ext_3',
    'cine_ext_4',
    'cine_ext_5',
    'nota_1',
    'nota_6',
    'nota_riddle_facil',
    'nota_riddle_normal',
    'nota_riddle_pesadilla',
    'insp_continuar_hint',
    'insp_osito_1',
    'insp_puzzle_2_osito',
    'insp_salida_osito',
    'enemigo_1_nombre',
    'enemigo_4_nombre',
    'opt_tab_graficos',
    'opt_tab_sonidos',
    'opt_tab_otros',
    'opt_glitch',
    'opt_resolucion',
    'opt_libreta_rosa',
    'opt_crt',
    'opt_vaho',
    'opt_ayudas_f',
    'opt_guardar',
    'puzzle_btn_insertar',
    'item_puzzle1_nom',
    'item_puzzle2_nom',
  ]) {
    assert.ok(TRADUCCIONES.es[claveObligatoria], `Falta clave ${claveObligatoria}`);
  }
  assert.equal(TRADUCCIONES.es.demo_sello, undefined);
  assert.equal(TRADUCCIONES.es.proximo_titulo, 'PRÓXIMAMENTE');
  assert.ok(TRADUCCIONES.es.adv_l3.toLowerCase().includes('gore'));
  assert.ok(TRADUCCIONES.es.adv_l7.toLowerCase().includes('riesgo'));
  assert.ok(TRADUCCIONES.en.adv_l3.toLowerCase().includes('gore'));
  assert.ok(TRADUCCIONES.en.adv_l7.toLowerCase().includes('risk'));
  assert.notEqual(traducir('en', 'recoger_titulo'), traducir('es', 'recoger_titulo'));
  assert.notEqual(traducir('ja', 'btn_salir'), traducir('en', 'btn_salir'));

  const n1 = crearNivel(1, 'normal', 'es');
  const puerta = n1.puertas[0];
  assert.equal(esSolidoParaEnemigo(n1, puerta.col, puerta.fila), true);

  const jugador = crearJugador(n1.spawnJugador);
  const zonaAula = obtenerZonaEn(n1, jugador.x, jugador.y);
  assert.ok(zonaAula > 0);

  const enemigosPasillo = n1.enemigos.filter((e: any) => e.zonaId !== zonaAula);
  const evalAislado = evaluarEstadoPanico(jugador, enemigosPasillo, n1, 1.0, 'normal');
  assert.equal(evalAislado.enemigosEnZona, 0);
  assert.equal(evalAislado.proximidadMax, 0);

  // Sin correr
  const j1 = crearJugador(n1.spawnJugador);
  const j2 = crearJugador(n1.spawnJugador);
  actualizarJugador(j1, new Set(['KeyD']), n1, [], 0.25, 1.0);
  actualizarJugador(j2, new Set(['KeyD', 'ShiftLeft']), n1, [], 0.25, 1.0);
  assert.ok(Math.abs(j1.x - j2.x) < 0.001);

  for (const piso of [1, 2]) {
    const nivel = crearNivel(piso, 'normal', 'es');
    for (const p of nivel.puertas) {
      const dest = calcularDestinoPuerta(nivel, p, { x: p.x, y: p.y - 6, radio: CONFIG_BASE.JUGADOR_RADIO });
      assert.equal(colisionaConPared(nivel, dest.x, dest.y, CONFIG_BASE.JUGADOR_RADIO), false);
      assert.equal(detectarPuertaCercana(nivel, dest.x, dest.y), null);
    }
    const fuera = encontrarSpawnSeguro(nivel, 2, 2, CONFIG_BASE.JUGADOR_RADIO, true);
    assert.equal(colisionaConPared(nivel, fuera.x, fuera.y, CONFIG_BASE.JUGADOR_RADIO), false);
  }

  const n2 = crearNivel(2, 'normal', 'es');
  assert.equal(detectarEscaleras(n1, n1.escaleras.x, n1.escaleras.y), true);
  assert.equal(alcanzoSalida(n2, n2.salida.x, n2.salida.y), true);
  assert.equal(estaEnSafezone(n1, n1.safezones[0].x, n1.safezones[0].y), true);
  assert.equal(hayLineaDeVision(n1, 36, 36, 36, 300), false);
  assert.equal(estaMirandoA({ x: 360, y: 300, anguloMirada: 0 }, { x: 405, y: 300, tipo: 3 }, n1), true);
  assert.equal(aplicarCambioPanico(92, 20, 1), 100);
  assert.ok(moverConColision(n1, n1.spawnJugador.x, n1.spawnJugador.y, 10, -40, CONFIG_BASE.JUGADOR_RADIO).x > n1.spawnJugador.x);

  const velozTest = {
    id: 98,
    tipo: 4,
    x: puerta.x,
    y: puerta.y + n1.tile * 1.5,
    dirX: 0,
    dirY: 0,
    angulo: 0,
    alerta: true,
    pausaPatrulla: 0,
    sprintTimer: 0,
    perdidaVistaTimer: 0,
    fase: 0,
    activo: true,
    zonaId: obtenerZonaEn(n1, puerta.x, puerta.y + n1.tile * 1.5),
  };
  actualizarEnemigos([velozTest], jugador, n1, 0.1, 1.0);
  assert.equal(velozTest.alerta, false);

  const perseguidor = n1.enemigos.find((e: any) => e.tipo === 2);
  assert.ok(perseguidor);
  perseguidor.activo = true;
  perseguidor.alerta = true;
  perseguidor.perdidaVistaTimer = 0;
  const jugadorLejos = crearJugador(n1.spawnJugador);
  for (let i = 0; i < 14; i++) {
    actualizarEnemigos([perseguidor], jugadorLejos, n1, 0.1, 1.0);
  }
  assert.equal(perseguidor.alerta, false);

  const cas = n1.casilleros[0];
  const enemigoCerca = {
    id: 99,
    tipo: 2,
    x: cas.frente.x + n1.tile * 2,
    y: cas.frente.y,
    dirX: 1,
    dirY: 0,
    angulo: 0,
    alerta: true,
    pausaPatrulla: 0,
    sprintTimer: 0,
    perdidaVistaTimer: 0,
    fase: 0,
    activo: true,
    zonaId: cas.zonaId,
  };

  // En Fácil, entrar al casillero SIEMPRE protege incluso con enemigo cerca y calma el pánico dentro
  const jFacil = crearJugador({ x: cas.frente.x, y: cas.frente.y });
  const resFacil = iniciarEntrarCasillero(jFacil, cas, n1, [enemigoCerca], 'facil');
  assert.equal(resFacil.visto, false);
  assert.equal(estaOcultoEnCasillero(jFacil), true);
  actualizarJugador(jFacil, new Set(), n1, [enemigoCerca], 0.5, 1.0);
  const evalFacilOculto = evaluarEstadoPanico(
    jFacil,
    [enemigoCerca],
    n1,
    DIFICULTADES.facil.sensibilidadPanico,
    'facil'
  );
  assert.equal(evalFacilOculto.enemigosEnZona, 0);
  assert.ok(evalFacilOculto.deltaPorSeg < 0, 'En Fácil el casillero calma el pánico');

  // Cero curación gratis en safezones/salas de guardado ni en pasillos vacíos
  const jSafe = crearJugador({ x: n1.safezones[0].x, y: n1.safezones[0].y });
  const evalSafe = evaluarEstadoPanico(jSafe, n1.enemigos, n1, 1.0, 'facil');
  assert.equal(evalSafe.enSafezone, true);
  assert.equal(evalSafe.deltaPorSeg, 0, 'Salas de guardado no curan gratis el pánico');

  // En Normal el casillero no cura ni drena (0); en Pesadilla el casillero drena cordura (delta > 0)
  const jNormalCas = crearJugador({ x: cas.frente.x, y: cas.frente.y });
  const enemigoLejos = { ...enemigoCerca, x: cas.frente.x + n1.tile * 10, alerta: false };
  const resNorm = iniciarEntrarCasillero(jNormalCas, cas, n1, [enemigoLejos], 'normal');
  assert.equal(resNorm.visto, false);
  actualizarJugador(jNormalCas, new Set(), n1, [enemigoLejos], 0.5, 1.0);
  assert.equal(jNormalCas.casilleroFase, 'dentro');
  const evalNormalOculto = evaluarEstadoPanico(jNormalCas, [enemigoLejos], n1, 1.0, 'normal');
  assert.equal(evalNormalOculto.deltaPorSeg, 0, 'En Normal el casillero no cura dentro');
  const evalPesadillaOculto = evaluarEstadoPanico(
    jNormalCas,
    [enemigoLejos],
    n1,
    DIFICULTADES.pesadilla.sensibilidadPanico,
    'pesadilla'
  );
  assert.ok(evalPesadillaOculto.deltaPorSeg > 0, 'En Pesadilla permanecer en casillero drena cordura');

  const jEnPasillo = crearJugador({ x: cas.frente.x, y: cas.frente.y });
  const enemigoCercaPasillo = { ...enemigoCerca, x: cas.frente.x - n1.tile * 3.2, y: cas.frente.y, alerta: false };
  const evalAmenazaCerca = evaluarEstadoPanico(
    jEnPasillo,
    [enemigoCercaPasillo],
    n1,
    1.0,
    'normal'
  );
  assert.ok(evalAmenazaCerca.enemigosEnZona >= 1);
  assert.equal(evalAmenazaCerca.deltaPorSeg, 0);

  iniciarSalirCasillero(jNormalCas);
  assert.ok(jNormalCas.postCasilleroTimer > 0);
  actualizarJugador(jNormalCas, new Set(), n1, [enemigoLejos], 0.5, 1.0);
  assert.equal(jNormalCas.enCasillero, null);

  assert.deepEqual([...RESOLUCIONES_DISPONIBLES], ['800x600', '1280x720', '1366x768', '1600x900', '1920x1080']);
  assert.equal(OPCIONES_DEFECTO.resolucion, '1280x720');
  assert.equal(OPCIONES_DEFECTO.mostrarFPS, false);

  const op = sanitizarOpciones({
    volumenMusica: 0.99,
    volumenEfectos: -1,
    sacudidaCamara: false,
    nivelGlitch: 0,
    resolucion: '1600x900',
    colorLibretaRosa: false,
    lineasCRT: false,
    mostrarFPS: true,
    mostrarVaho: false,
    mostrarAyudasF: false,
    idioma: 'ja',
  });
  assert.deepEqual(Object.keys(op).sort(), [
    'colorLibretaRosa',
    'idioma',
    'lineasCRT',
    'mostrarAyudasF',
    'mostrarFPS',
    'mostrarVaho',
    'nivelGlitch',
    'resolucion',
    'sacudidaCamara',
    'volumenEfectos',
    'volumenMusica',
  ]);
  assert.equal(op.volumenMusica, 1);
  assert.equal(op.volumenEfectos, 0);
  assert.equal(op.sacudidaCamara, false);
  assert.equal(op.nivelGlitch, 1, 'El nivel mínimo de glitch nunca debe llegar a 0');
  assert.equal(op.resolucion, '1600x900');
  assert.equal(op.colorLibretaRosa, false);
  assert.equal(op.lineasCRT, false);
  assert.equal(op.mostrarFPS, true);
  assert.equal(op.mostrarVaho, false);
  assert.equal(op.mostrarAyudasF, false);
  assert.equal(op.idioma, 'ja');
  assert.equal(sanitizarOpciones({ resolucion: '768x480' }).resolucion, '1280x720');
  assert.equal(OPCIONES_DEFECTO.idioma, 'es');
  assert.equal(OPCIONES_DEFECTO.colorLibretaRosa, true);
});

test('Sistema de guardado en Libreta (5 ranuras + autoguardado) con serialización y restauración fiel', () => {
  const storeMap = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => (storeMap.has(k) ? storeMap.get(k)! : null),
    setItem: (k: string, v: string) => storeMap.set(k, String(v)),
  };

  assert.equal(TOTAL_RANURAS_GUARDADO, 5);
  assert.equal(formatearTiempoMMSS(125), '02:05');
  assert.equal(hayPartidasGuardadas(mockStorage), false);
  assert.equal(listarRanurasGuardado(mockStorage).length, 5);

  const n1 = crearNivel(1, 'pesadilla', 'es');
  prepararEnemigos(n1.enemigos, n1);
  const j = crearJugador({ x: n1.libretas[0].x, y: n1.libretas[0].y + 8 });
  const inv = crearEstadoInventario(10);
  inv.mapasObtenidos[1] = true;
  inv.objetosRecogidos = 3;
  inv.items.push({
    id: 'save_pill',
    categoria: 'pildora',
    etiqueta: 'PÍLDORA',
    nombre: 'Píldora',
    descripcion: 'Desc',
    llaveId: '',
    piezaId: '',
    pisoOrigen: 1,
  });
  n1.puertas[0].abiertaConLlave = true;
  n1.puzzles[0].piezaInsertada = true;
  n1.puzzles[0].resuelto = true;

  const estadoMock = {
    dificultad: 'pesadilla',
    nivel: n1,
    jugador: j,
    enemigos: n1.enemigos,
    inventario: inv,
    panico: 42,
    panicoPico: 68,
    tiempoRun: 125.4,
    calmaInmuneTimer: 0,
    checkpointAlcanzado: false,
    checkpointSnapshot: null,
    zonasVisitadas: new Set([1, 2]),
  };

  const payload1 = serializarEstadoPartida(estadoMock, 'es');
  assert.equal(payload1.resumen.tiempoTexto, '02:05');
  assert.equal(payload1.resumen.dificultad, 'pesadilla');
  assert.equal(payload1.resumen.piso, 1);

  const s0 = guardarEnRanura(0, payload1, mockStorage);
  assert.ok(s0);
  assert.equal(hayPartidasGuardadas(mockStorage), true);

  // Sobrescritura en misma ranura y guardado en ranura 4
  estadoMock.tiempoRun = 200;
  const payload2 = serializarEstadoPartida(estadoMock, 'es');
  guardarEnRanura(0, payload2, mockStorage);
  guardarEnRanura(4, payload2, mockStorage);

  const cargada0 = cargarRanura(0, mockStorage);
  assert.equal(cargada0.resumen.tiempoTexto, '03:20');

  // Autoguardado al bajar al Subsuelo
  const n2 = crearNivel(2, 'pesadilla', 'es');
  estadoMock.nivel = n2;
  estadoMock.enemigos = n2.enemigos;
  estadoMock.jugador = crearJugador(n2.spawnJugador);
  const autoPayload = serializarEstadoPartida(estadoMock, 'es');
  guardarAutoguardado(autoPayload, mockStorage);
  const autoCargado = cargarAutoguardado(mockStorage);
  assert.equal(autoCargado.esAutoguardado, true);
  assert.equal(obtenerAutoguardado(mockStorage).resumen.piso, 2);

  n2.lootItems.push({
    id: 'dropped_test',
    x: estadoMock.jugador.x,
    y: estadoMock.jugador.y,
    col: Math.floor(estadoMock.jugador.x / n2.tile),
    fila: Math.floor(estadoMock.jugador.y / n2.tile),
    recogido: false,
    yaContado: true,
    cooldownRecoger: 0,
    ignorarHastaAlejar: false,
    categoria: 'pildora',
    llaveId: '',
    piezaId: '',
    soporte: '',
    soltadoPorJugador: true,
  });

  // Restaurar snapshot en Piso 1 desde ranura 0
  const restaurado = restaurarEstadoDesdeSnapshot(cargada0, 'es');
  assert.ok(restaurado);
  assert.equal(restaurado.dificultad, 'pesadilla');
  assert.equal(restaurado.nivel.numero, 1);
  assert.equal(Math.round(restaurado.panico), 42);
  assert.equal(restaurado.inventario.mapasObtenidos[1], true);
  assert.equal(restaurado.inventario.items.length, 1);
  assert.equal(restaurado.nivel.puertas[0].abiertaConLlave, true);
  assert.equal(restaurado.nivel.puzzles[0].piezaInsertada, true);
  assert.equal(restaurado.nivel.puzzles[0].resuelto, true);
  assert.equal(restaurado.zonasVisitadas.has(2), true);

  // Verificar preservación de soporte y soltadoPorJugador al serializar y restaurar
  const payloadDrop = serializarEstadoPartida(estadoMock, 'es');
  const sDrop = guardarEnRanura(1, payloadDrop, mockStorage);
  assert.equal(sDrop.resumen.tiempoTexto, '03:20');
  const restDrop = restaurarEstadoDesdeSnapshot(cargarRanura(1, mockStorage), 'es');
  const itemDrop = restDrop.nivel.lootItems.find((x: any) => x.id === 'dropped_test');
  assert.ok(itemDrop && itemDrop.soltadoPorJugador === true && itemDrop.soporte === '');
  const itemMesa = restDrop.nivel.lootItems.find((x: any) => x.id !== 'dropped_test');
  assert.ok(itemMesa && Boolean(itemMesa.soporte) && itemMesa.soltadoPorJugador === false);
});

test('Osito de peluche (-35 con recarga por dificultad), puzzle deslizante 4 ranuras, nota acertijo R, último guardado y atenuación de audio', () => {
  const n1 = crearNivel(1, 'normal', 'es');
  const n2 = crearNivel(2, 'normal', 'es');

  // Sin coleccionables residuales
  assert.equal(n1.coleccionables, undefined);
  assert.equal(n2.coleccionables, undefined);

  // Recogida y uso del Osito de peluche sin consumirse, con recarga escalada por dificultad
  assert.deepEqual({ ...OSITO_RECARGA_SEG }, { facil: 50, normal: 80, pesadilla: 120 });
  const inv = crearEstadoInventario(8);
  const ositoMapa = n1.lootItems.find((i: any) => i.categoria === 'osito');
  assert.ok(ositoMapa);
  const resRecoger = intentarRecogerCercano(n1, { x: ositoMapa.x, y: ositoMapa.y }, inv, 20, 'es');
  assert.ok(resRecoger && resRecoger.recogido && resRecoger.tipo === 'osito');
  assert.equal(inv.items.length, 1);
  assert.equal(obtenerClaveSpriteItem(inv.items[0]), 'osito');

  // Con pánico 0 no se desperdicia cooldown
  const usoCero = usarItemInventario(0, { inventario: inv, panico: 0, dificultad: 'normal' }, 'es');
  assert.equal(usoCero.usado, false);
  assert.equal(inv.ositoRecargaRestante, 0);

  // Al usar con miedo, alivia -35, permanece en inventario y activa cooldown según dificultad
  const usoNormal = usarItemInventario(0, { inventario: inv, panico: 80, dificultad: 'normal' }, 'es');
  assert.equal(usoNormal.usado, true);
  assert.equal(usoNormal.panico, 45);
  assert.equal(inv.items.length, 1);
  assert.equal(inv.ositoRecargaMax, 80);
  assert.equal(inv.ositoRecargaRestante, 80);

  // Bloqueado mientras está en recarga; al agotar tiempo con tick vuelve a estar disponible
  const usoBloq = usarItemInventario(0, { inventario: inv, panico: 60, dificultad: 'normal' }, 'es');
  assert.equal(usoBloq.usado, false);
  actualizarTemporizadoresLoot(n1, inv, 80);
  assert.equal(inv.ositoRecargaRestante, 0);
  const usoPesadilla = usarItemInventario(0, { inventario: inv, panico: 30, dificultad: 'pesadilla' }, 'es');
  assert.equal(usoPesadilla.usado, true);
  assert.equal(usoPesadilla.panico, 0);
  assert.equal(inv.ositoRecargaMax, 120);
  assert.equal(inv.ositoRecargaRestante, 120);

  // Puzzle deslizante 4 ranuras (0=TL, 1=TR, 2=BR, 3=BL) en todas las dificultades
  for (const dif of ['facil', 'normal', 'pesadilla']) {
    const cfg = generarPuzzleDeslizante(dif, 'es');
    assert.equal(cfg.tipo, 'deslizante_4');
    assert.equal(validarPuzzleDeslizante(cfg.tableroInicial, cfg.meta), false);
    // Solo el movimiento hacia la casilla vacía adyacente es válido
    const idxVacio = cfg.tableroInicial.indexOf(null);
    const opuesto = (idxVacio + 2) % 4;
    assert.equal(moverPiezaPuzzleDeslizante(cfg.tableroInicial, opuesto).movido, false);
    const adj = (idxVacio + 1) % 4;
    const paso = moverPiezaPuzzleDeslizante(cfg.tableroInicial, adj);
    assert.equal(paso.movido, true);
    assert.equal(paso.tablero[adj], null);
  }
  // Verificar ruta de solución real desde Normal: ['gatito', null, 'aguila', 'tigre'] -> 2 -> 3 -> 0 -> 1 -> 2
  const pNorm = generarPuzzleDeslizante('normal', 'es');
  let tab = pNorm.tableroInicial;
  for (const idx of [2, 3, 0, 1, 2]) {
    const paso = moverPiezaPuzzleDeslizante(tab, idx);
    assert.equal(paso.movido, true);
    tab = paso.tablero;
  }
  assert.equal(validarPuzzleDeslizante(tab, pNorm.meta), true);

  // Nota acertijo 'R' única por dificultad y traducida en ES/EN/JA
  for (const lang of IDIOMAS_DISPONIBLES) {
    const tF = obtenerTextoAcertijoEscalera('facil', lang);
    const tN = obtenerTextoAcertijoEscalera('normal', lang);
    const tP = obtenerTextoAcertijoEscalera('pesadilla', lang);
    assert.ok(tF.length > 20 && tN.length > 20 && tP.length > 20);
    assert.equal(new Set([tF, tN, tP]).size, 3);
    assert.equal(obtenerClaveNotaAcertijo('facil'), 'nota_riddle_facil');
  }

  // Persistencia de recarga del Osito y tablero deslizante + obtenerUltimoGuardado
  const storeMap = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => (storeMap.has(k) ? storeMap.get(k)! : null),
    setItem: (k: string, v: string) => storeMap.set(k, String(v)),
  };
  assert.equal(obtenerUltimoGuardado(mockStorage), null);

  n2.puzzles[0].tablero = ['aguila', 'tigre', null, 'gatito'];
  n2.puzzles[0].resuelto = true;
  const estadoConOsito = {
    dificultad: 'normal',
    nivel: n2,
    jugador: crearJugador(n2.libretas[0]),
    enemigos: n2.enemigos,
    inventario: inv,
    panico: 25,
    panicoPico: 40,
    tiempoRun: 95,
    calmaInmuneTimer: 0,
    checkpointAlcanzado: true,
    checkpointSnapshot: null,
    ultimoRespawnTipo: 'libreta',
    ultimoGuardadoLibreta: null,
    zonasVisitadas: new Set([1]),
  };
  const payloadOsito = serializarEstadoPartida(estadoConOsito, 'es');
  guardarEnRanura(2, payloadOsito, mockStorage);
  const ultimo1 = obtenerUltimoGuardado(mockStorage);
  assert.ok(ultimo1 && ultimo1.slotIndex === 2);

  // Simular un autoguardado más reciente para verificar que obtenerUltimoGuardado lo prioriza
  estadoConOsito.tiempoRun = 140;
  const payloadAuto = serializarEstadoPartida(estadoConOsito, 'es');
  const savedAuto = guardarAutoguardado(payloadAuto, mockStorage);
  // Forzar timestamp mayor en autosave para determinismo en el test
  const rawStore = JSON.parse(storeMap.get('no_exit_saves_v1')!);
  rawStore.slots[2].savedAt = 1000;
  rawStore.autosave.savedAt = 2000;
  storeMap.set('no_exit_saves_v1', JSON.stringify(rawStore));
  assert.ok(savedAuto);
  const ultimo2 = obtenerUltimoGuardado(mockStorage);
  assert.ok(ultimo2 && ultimo2.esAutoguardado === true && ultimo2.resumen.tiempoTexto === '02:20');

  const rest = restaurarEstadoDesdeSnapshot(ultimo2, 'es');
  assert.equal(rest.inventario.ositoRecargaRestante, 120);
  assert.equal(rest.inventario.ositoRecargaMax, 120);
  assert.deepEqual([...rest.nivel.puzzles[0].tablero], ['aguila', 'tigre', null, 'gatito']);
  assert.equal(rest.nivel.puzzles[0].resuelto, true);

  // Atenuación realista de sonido tras paredes: decrece sin corte brusco a 0 dentro del rango
  const aAbierto = calcularAtenuacionSonidoEnemigo(120, true, true, 340);
  const aMuro = calcularAtenuacionSonidoEnemigo(120, false, false, 340);
  const aLejos = calcularAtenuacionSonidoEnemigo(260, false, false, 340);
  const aFuera = calcularAtenuacionSonidoEnemigo(360, false, false, 340);
  assert.ok(aAbierto > aMuro && aMuro > aLejos && aLejos > 0);
  assert.equal(aFuera, 0);
});

test('Patrullaje 4 direcciones en pasillos y aislamiento de pánico por paredes sin línea de visión', () => {
  const n1 = crearNivel(1, 'normal', 'es');
  prepararEnemigos(n1.enemigos, n1);

  // Enemigo tipo 1 patrulla en direcciones cardinales sin cruzar puertas ni muros ni safezones
  const patrullero = {
    id: 501,
    tipo: 1,
    x: 20 * n1.tile + n1.tile * 0.5,
    y: 11 * n1.tile + n1.tile * 0.5,
    dirX: 1,
    dirY: 0,
    angulo: 0,
    alerta: false,
    pausaPatrulla: 0,
    sprintTimer: 0,
    perdidaVistaTimer: 0,
    pasosSegmento: 0,
    fase: 0,
    activo: true,
    zonaId: obtenerZonaEn(n1, 20.5 * n1.tile, 11.5 * n1.tile),
  };
  const jugadorLejos = crearJugador({ x: 3 * n1.tile, y: 3 * n1.tile });
  for (let i = 0; i < 40; i++) {
    actualizarEnemigos([patrullero], jugadorLejos, n1, 0.1, 1.0);
    assert.equal(colisionaConPared(n1, patrullero.x, patrullero.y, CONFIG_BASE.ENEMIGO1_RADIO, true), false);
    assert.equal(estaEnSafezone(n1, patrullero.x, patrullero.y), false);
    assert.ok(
      (Math.abs(patrullero.dirX) === 1 && patrullero.dirY === 0) ||
        (patrullero.dirX === 0 && Math.abs(patrullero.dirY) === 1),
      'Patrullero debe moverse estrictamente en 4 direcciones cardinales'
    );
  }

  // Enemigo tipo 1 bloqueado contra un callejón/muro invierte o gira en 4 direcciones
  const topado = {
    ...patrullero,
    id: 502,
    x: 1.32 * n1.tile,
    y: 9.5 * n1.tile,
    dirX: -1,
    dirY: 0,
    pausaPatrulla: 0,
  };
  actualizarEnemigos([topado], jugadorLejos, n1, 0.1, 1.0);
  assert.notEqual(topado.dirX, -1, 'Al topar con pared debe girar o dar media vuelta');

  // Enemigo detrás de un pilar sólido (#) a > 3 tiles en la misma zona no activa pánico ni glitch sin visión
  // En fila 10-11 cols 13-14 hay pilar '##' en PASILLO NORTE
  const jTrasPilar = crearJugador({ x: 10.5 * n1.tile, y: 10.5 * n1.tile });
  const eTrasPilar = {
    id: 503,
    tipo: 2,
    x: 17.5 * n1.tile,
    y: 10.5 * n1.tile,
    dirX: 1,
    dirY: 0,
    angulo: 0,
    alerta: false,
    pausaPatrulla: 0,
    sprintTimer: 0,
    perdidaVistaTimer: 0,
    fase: 0,
    activo: true,
    zonaId: obtenerZonaEn(n1, 10.5 * n1.tile, 10.5 * n1.tile),
  };
  assert.equal(hayLineaDeVision(n1, jTrasPilar.x, jTrasPilar.y, eTrasPilar.x, eTrasPilar.y, true), false);
  const evalOcultoMuro = evaluarEstadoPanico(jTrasPilar, [eTrasPilar], n1, 1.0, 'normal');
  assert.equal(evalOcultoMuro.enemigosEnZona, 0);
  assert.equal(evalOcultoMuro.proximidadMax, 0);
  assert.equal(evalOcultoMuro.deltaPorSeg, 0);
});


