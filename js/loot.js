/**
 * ============================================================================
 * INVENTARIO DE 6 CUADRITOS + CONFIRMACIÓN AL RECOGER (SÍ / NO)
 * ============================================================================
 * - Capacidad máxima: 6 espacios.
 * - Solo 2 objetos curativos: Píldora (-20 pánico) e Inhalador (calma total a 0),
 *   no combinables.
 * - Solo los objetos clave partidos (pieza_llave_a + pieza_llave_b /
 *   pieza_salida_a + pieza_salida_b) pueden combinarse para forjar la llave.
 * - Confirmación interactiva antes de recoger: detectarRecogibleCercano -> SÍ/NO.
 */

(function (globalScope) {
  const SS = (globalScope.SinSalida = globalScope.SinSalida || {});
  const traducir = (...args) => (SS.traducir ? SS.traducir(...args) : args[1]);

  const CAPACIDAD_INVENTARIO = 6;

  const OSITO_RECARGA_SEG = {
    facil: 50,
    normal: 80,
    pesadilla: 120,
  };

  const PLANTILLAS_OBJETOS = {
    pildora: {
      categoria: 'pildora',
      claveEtiqueta: 'item_pildora_etq',
      claveNombre: 'item_pildora_nom',
      claveDesc: 'item_pildora_desc',
      etiqueta: 'PÍLDORA',
      nombre: 'Píldora',
      descripcion: 'Cápsula seca de enfermería. Calma 20 de pánico al tragarla.',
      consumible: true,
    },
    inhalador: {
      categoria: 'inhalador',
      claveEtiqueta: 'item_inhalador_etq',
      claveNombre: 'item_inhalador_nom',
      claveDesc: 'item_inhalador_desc',
      etiqueta: 'INHALADOR',
      nombre: 'Inhalador',
      descripcion: 'Escaso y frío. Abre tus pulmones y calma por completo todo el pánico.',
      consumible: true,
    },
    osito: {
      categoria: 'osito',
      claveEtiqueta: 'item_osito_etq',
      claveNombre: 'item_osito_nom',
      claveDesc: 'item_osito_desc',
      etiqueta: 'OSITO',
      nombre: 'Osito de peluche',
      descripcion: 'Peluche pequeño y suave. Abrazarlo calma el miedo (-35), pero tarda mucho en reconfortarte.',
      consumible: false,
    },
  };

  function esCombinableItem(item) {
    return Boolean(item && item.categoria === 'pieza_llave');
  }

  function obtenerClaveSpriteItem(item) {
    if (!item) return 'loot';
    if (item.categoria === 'map') return 'map_item';
    if (item.categoria === 'llave') return 'key_item';
    if (item.categoria === 'osito') return 'osito';
    if (item.categoria === 'pieza_llave') {
      const pid = item.piezaId || '';
      return pid === 'pieza_llave_b' || pid === 'pieza_salida_b' ? 'key_part_b' : 'key_part_a';
    }
    if (item.categoria === 'pieza_puzzle') return 'puzzle_piece';
    if (item.categoria === 'inhalador') return 'inhalador';
    return 'pildora';
  }

  function obtenerTextosItem(item, idioma = 'es') {
    if (!item) return { etiqueta: '', nombre: '', descripcion: '' };
    if (item.categoria === 'map') {
      const esPiso2 = item.piso === 2;
      return {
        etiqueta: 'MAPA',
        nombre: traducir(idioma, esPiso2 ? 'item_mapa2_nom' : 'item_mapa1_nom'),
        descripcion: traducir(idioma, 'item_mapa_desc'),
      };
    }
    if (item.categoria === 'llave') {
      const esSalida = item.llaveId === 'llave_salida';
      return {
        etiqueta: traducir(idioma, 'item_llave_etq'),
        nombre: traducir(idioma, esSalida ? 'item_llave2_nom' : 'item_llave1_nom'),
        descripcion: traducir(idioma, esSalida ? 'item_llave2_desc' : 'item_llave1_desc'),
      };
    }
    if (item.categoria === 'pieza_llave') {
      const pid = item.piezaId || 'pieza_llave_a';
      let nomClave = 'item_pieza1a_nom';
      let descClave = 'item_pieza1a_desc';
      if (pid === 'pieza_llave_b') {
        nomClave = 'item_pieza1b_nom';
        descClave = 'item_pieza1b_desc';
      } else if (pid === 'pieza_salida_a') {
        nomClave = 'item_pieza2a_nom';
        descClave = 'item_pieza2a_desc';
      } else if (pid === 'pieza_salida_b') {
        nomClave = 'item_pieza2b_nom';
        descClave = 'item_pieza2b_desc';
      }
      return {
        etiqueta: traducir(idioma, 'item_pieza_etq'),
        nombre: traducir(idioma, nomClave),
        descripcion: traducir(idioma, descClave),
      };
    }
    if (item.categoria === 'pieza_puzzle') {
      const esP2 = item.piezaId === 'pieza_puzzle_2';
      return {
        etiqueta: traducir(idioma, 'item_pieza_etq'),
        nombre: traducir(idioma, esP2 ? 'item_puzzle2_nom' : 'item_puzzle1_nom'),
        descripcion: traducir(idioma, esP2 ? 'item_puzzle2_desc' : 'item_puzzle1_desc'),
      };
    }
    if (item.categoria === 'osito') {
      return {
        etiqueta: traducir(idioma, 'item_osito_etq'),
        nombre: traducir(idioma, 'item_osito_nom'),
        descripcion: traducir(idioma, 'item_osito_desc'),
      };
    }
    if (item.categoria === 'inhalador') {
      return {
        etiqueta: traducir(idioma, 'item_inhalador_etq'),
        nombre: traducir(idioma, 'item_inhalador_nom'),
        descripcion: traducir(idioma, 'item_inhalador_desc'),
      };
    }
    return {
      etiqueta: traducir(idioma, 'item_pildora_etq'),
      nombre: traducir(idioma, 'item_pildora_nom'),
      descripcion: traducir(idioma, 'item_pildora_desc'),
    };
  }

  function crearEstadoInventario(totalObjetos = 8) {
    return {
      capacidad: CAPACIDAD_INVENTARIO,
      items: [],
      objetosRecogidos: 0,
      totalObjetos,
      seleccionado: 0,
      mapasObtenidos: {
        1: false,
        2: false,
      },
      llavesUsadas: [],
      ositoRecargaRestante: 0,
      ositoRecargaMax: OSITO_RECARGA_SEG.normal,
      ultimoMensaje: '',
      tiempoMensaje: 0,
      avisoLlenoCooldown: 0,
    };
  }

  function actualizarTemporizadoresLoot(nivel, inventario, dt, jugador = null) {
    if (inventario.tiempoMensaje > 0) inventario.tiempoMensaje -= dt;
    if (inventario.avisoLlenoCooldown > 0) inventario.avisoLlenoCooldown -= dt;
    if ((inventario.ositoRecargaRestante || 0) > 0) {
      inventario.ositoRecargaRestante = Math.max(0, inventario.ositoRecargaRestante - dt);
    }

    if (nivel?.mapaItem && !nivel.mapaItem.recogido) {
      if (nivel.mapaItem.cooldownRecoger > 0) {
        nivel.mapaItem.cooldownRecoger = Math.max(0, nivel.mapaItem.cooldownRecoger - dt);
      }
      if (nivel.mapaItem.ignorarHastaAlejar && jugador) {
        if (Math.hypot(jugador.x - nivel.mapaItem.x, jugador.y - nivel.mapaItem.y) > 24) {
          nivel.mapaItem.ignorarHastaAlejar = false;
        }
      }
    }

    if (nivel?.lootItems) {
      for (const item of nivel.lootItems) {
        if (item.cooldownRecoger > 0) {
          item.cooldownRecoger = Math.max(0, item.cooldownRecoger - dt);
        }
        if (item.ignorarHastaAlejar && jugador) {
          if (Math.hypot(jugador.x - item.x, jugador.y - item.y) > 24) {
            item.ignorarHastaAlejar = false;
          }
        }
      }
    }
  }

  /**
   * Detecta si el jugador está sobre/cerca de un objeto o mapa para abrir el aviso SÍ / NO.
   */
  function detectarRecogibleCercano(nivel, jugador, radioRecogida = 28) {
    if (
      nivel?.mapaItem &&
      !nivel.mapaItem.recogido &&
      !(nivel.mapaItem.cooldownRecoger > 0) &&
      !nivel.mapaItem.ignorarHastaAlejar
    ) {
      const dist = Math.hypot(jugador.x - nivel.mapaItem.x, jugador.y - nivel.mapaItem.y);
      if (dist <= radioRecogida) {
        return {
          tipo: 'map',
          claveSprite: 'map_item',
          categoria: 'map',
          piso: nivel.numero,
          mapaItem: nivel.mapaItem,
        };
      }
    }

    if (nivel?.lootItems) {
      for (const item of nivel.lootItems) {
        if (item.recogido || item.cooldownRecoger > 0 || item.ignorarHastaAlejar) continue;
        const dist = Math.hypot(jugador.x - item.x, jugador.y - item.y);
        if (dist <= radioRecogida) {
          return {
            tipo: 'loot',
            claveSprite: obtenerClaveSpriteItem(item),
            categoria: item.categoria,
            llaveId: item.llaveId || '',
            piezaId: item.piezaId || '',
            item,
          };
        }
      }
    }

    return null;
  }

  function rechazarRecogerObjeto(pendiente) {
    if (!pendiente) return;
    if (pendiente.tipo === 'map' && pendiente.mapaItem) {
      pendiente.mapaItem.cooldownRecoger = 1.6;
      pendiente.mapaItem.ignorarHastaAlejar = true;
    } else if (pendiente.tipo === 'loot' && pendiente.item) {
      pendiente.item.cooldownRecoger = 1.6;
      pendiente.item.ignorarHastaAlejar = true;
    }
  }

  function confirmarRecogerObjeto(pendiente, nivel, inventario, idioma = 'es') {
    if (!pendiente) return null;

    if (pendiente.tipo === 'map' && pendiente.mapaItem) {
      pendiente.mapaItem.recogido = true;
      inventario.mapasObtenidos[nivel.numero] = true;
      const msg = traducir(idioma, nivel.numero === 1 ? 'msg_mapa1' : 'msg_mapa2');
      inventario.ultimoMensaje = msg;
      inventario.tiempoMensaje = 3.4;
      return { recogido: true, tipo: 'map', mensaje: msg, alivioPanico: 0 };
    }

    if (pendiente.tipo === 'loot' && pendiente.item) {
      const item = pendiente.item;
      if (inventario.items.length >= inventario.capacidad) {
        const msgLleno = traducir(idioma, 'msg_bolsa_llena');
        inventario.ultimoMensaje = msgLleno;
        inventario.tiempoMensaje = 3.2;
        inventario.avisoLlenoCooldown = 2.0;
        item.cooldownRecoger = 1.5;
        item.ignorarHastaAlejar = true;
        return { recogido: false, lleno: true, mensaje: msgLleno };
      }

      item.recogido = true;
      const primeraVez = !item.yaContado;
      item.yaContado = true;
      if (primeraVez && item.categoria !== 'llave' && item.categoria !== 'pieza_llave' && item.categoria !== 'pieza_puzzle') {
        inventario.objetosRecogidos += 1;
      }

      const txt = obtenerTextosItem(item, idioma);
      inventario.items.push({
        id: item.id,
        categoria: item.categoria,
        etiqueta: txt.etiqueta,
        nombre: txt.nombre,
        descripcion: txt.descripcion,
        llaveId: item.llaveId || '',
        piezaId: item.piezaId || '',
        pisoOrigen: nivel.numero,
      });
      inventario.seleccionado = Math.min(inventario.seleccionado, inventario.items.length - 1);

      const esClave = item.categoria === 'llave' || item.categoria === 'pieza_llave';
      const msg = esClave
        ? traducir(idioma, 'msg_recogiste_llave', { nombre: txt.nombre })
        : traducir(idioma, 'msg_recogiste_item', {
            nombre: txt.nombre,
            n: inventario.items.length,
            cap: inventario.capacidad,
          });
      inventario.ultimoMensaje = msg;
      inventario.tiempoMensaje = 3.0;
      return {
        recogido: true,
        tipo: item.categoria,
        item,
        mensaje: msg,
        alivioPanico: 0,
      };
    }

    return null;
  }

  /**
   * Helper directo (útil para tests automáticos o recogida inmediata).
   */
  function intentarRecogerCercano(nivel, jugador, inventario, radioRecogida = 28, idioma = 'es') {
    const pendiente = detectarRecogibleCercano(nivel, jugador, radioRecogida);
    if (!pendiente) return null;
    const res = confirmarRecogerObjeto(pendiente, nivel, inventario, idioma);
    if (res && !res.recogido) return null;
    return res;
  }

  function botarItemInventario(indice, nivel, jugador, inventario, idioma = 'es') {
    if (indice < 0 || indice >= inventario.items.length) return null;
    const [soltado] = inventario.items.splice(indice, 1);

    if (nivel?.lootItems) {
      nivel.lootItems.push({
        id: soltado.id,
        x: jugador.x,
        y: jugador.y,
        col: Math.floor(jugador.x / nivel.tile),
        fila: Math.floor(jugador.y / nivel.tile),
        recogido: false,
        yaContado: true,
        cooldownRecoger: 1.8,
        ignorarHastaAlejar: true,
        categoria: soltado.categoria,
        etiqueta: soltado.etiqueta,
        nombre: soltado.nombre,
        descripcion: soltado.descripcion,
        llaveId: soltado.llaveId || '',
        piezaId: soltado.piezaId || '',
        soltadoPorJugador: true,
        soporte: '',
      });
    }

    const txt = obtenerTextosItem(soltado, idioma);
    inventario.seleccionado = Math.max(0, Math.min(indice, inventario.items.length - 1));
    inventario.ultimoMensaje = traducir(idioma, 'msg_botaste', { nombre: txt.nombre });
    inventario.tiempoMensaje = 2.6;
    return soltado;
  }

  function usarItemInventario(indice, { inventario, panico, dificultad = 'normal' }, idioma = 'es') {
    if (indice < 0 || indice >= inventario.items.length) {
      return { usado: false, panico, calmaSeg: 0, mensaje: '' };
    }

    const item = inventario.items[indice];
    const txt = obtenerTextosItem(item, idioma);

    if (item.categoria === 'llave' || item.categoria === 'pieza_puzzle') {
      const msg = traducir(idioma, 'msg_llave_uso', { nombre: txt.nombre });
      inventario.ultimoMensaje = msg;
      inventario.tiempoMensaje = 3.0;
      return { usado: false, panico, calmaSeg: 0, mensaje: msg };
    }

    if (item.categoria === 'pieza_llave') {
      const msg = traducir(idioma, 'msg_pieza_uso');
      inventario.ultimoMensaje = msg;
      inventario.tiempoMensaje = 3.0;
      return { usado: false, panico, calmaSeg: 0, mensaje: msg };
    }

    if (item.categoria === 'osito') {
      const pendiente = Math.max(0, Number(inventario.ositoRecargaRestante) || 0);
      if (pendiente > 0) {
        const msg = traducir(idioma, 'msg_osito_recarga', { s: Math.ceil(pendiente) });
        inventario.ultimoMensaje = msg;
        inventario.tiempoMensaje = 2.8;
        return { usado: false, panico, calmaSeg: 0, mensaje: msg };
      }
      if (panico <= 0) {
        const msg = traducir(idioma, 'msg_osito_sin_miedo');
        inventario.ultimoMensaje = msg;
        inventario.tiempoMensaje = 2.6;
        return { usado: false, panico, calmaSeg: 0, mensaje: msg };
      }
      const difId = OSITO_RECARGA_SEG[dificultad] ? dificultad : 'normal';
      const maxSeg = OSITO_RECARGA_SEG[difId];
      inventario.ositoRecargaMax = maxSeg;
      inventario.ositoRecargaRestante = maxSeg;
      const nuevoPanico = Math.max(0, panico - 35);
      const msg = traducir(idioma, 'msg_osito_uso');
      inventario.ultimoMensaje = msg;
      inventario.tiempoMensaje = 3.2;
      return { usado: true, tipo: 'osito', panico: nuevoPanico, calmaSeg: 0, mensaje: msg };
    }

    if (item.categoria === 'pildora') {
      inventario.items.splice(indice, 1);
      inventario.seleccionado = Math.max(0, Math.min(indice, inventario.items.length - 1));
      const nuevoPanico = Math.max(0, panico - 20);
      const msg = traducir(idioma, 'msg_pildora_uso');
      inventario.ultimoMensaje = msg;
      inventario.tiempoMensaje = 3.0;
      return { usado: true, tipo: 'pildora', panico: nuevoPanico, calmaSeg: 0, mensaje: msg };
    }

    if (item.categoria === 'inhalador') {
      inventario.items.splice(indice, 1);
      inventario.seleccionado = Math.max(0, Math.min(indice, inventario.items.length - 1));
      const msg = traducir(idioma, 'msg_inhalador_uso');
      inventario.ultimoMensaje = msg;
      inventario.tiempoMensaje = 3.4;
      return { usado: true, tipo: 'inhalador', panico: 0, calmaSeg: 0, mensaje: msg };
    }

    return { usado: false, panico, calmaSeg: 0, mensaje: '' };
  }

  /**
   * COMBINAR exclusivo de objetos clave partidos (pieza_llave_a + pieza_llave_b
   * o pieza_salida_a + pieza_salida_b). Nunca combina píldoras ni inhaladores.
   */
  function resolverRecetaCombinacion(itemA, itemB) {
    if (!itemA || !itemB || typeof itemA !== 'object' || typeof itemB !== 'object') {
      return null;
    }
    if (itemA.categoria !== 'pieza_llave' || itemB.categoria !== 'pieza_llave') {
      return null;
    }
    const par = [itemA.piezaId || '', itemB.piezaId || ''].sort().join('+');
    if (par === 'pieza_llave_a+pieza_llave_b') {
      return { categoria: 'llave', llaveId: 'llave_escaleras' };
    }
    if (par === 'pieza_salida_a+pieza_salida_b') {
      return { categoria: 'llave', llaveId: 'llave_salida' };
    }
    return null;
  }

  function combinarItemsInventario(indiceA, indiceB, inventario, idioma = 'es') {
    if (
      !inventario ||
      indiceA === indiceB ||
      indiceA < 0 ||
      indiceB < 0 ||
      indiceA >= inventario.items.length ||
      indiceB >= inventario.items.length
    ) {
      const msg = traducir(idioma, 'msg_combinar_no');
      if (inventario) {
        inventario.ultimoMensaje = msg;
        inventario.tiempoMensaje = 2.6;
      }
      return { combinado: false, mensaje: msg };
    }

    const itemA = inventario.items[indiceA];
    const itemB = inventario.items[indiceB];
    const receta = resolverRecetaCombinacion(itemA, itemB);
    if (!receta) {
      const msg = traducir(idioma, 'msg_combinar_no');
      inventario.ultimoMensaje = msg;
      inventario.tiempoMensaje = 2.6;
      return { combinado: false, mensaje: msg };
    }

    const primero = Math.min(indiceA, indiceB);
    const segundo = Math.max(indiceA, indiceB);
    inventario.items.splice(segundo, 1);
    inventario.items.splice(primero, 1);

    const nuevoBase = {
      id: `key_crafted_${receta.llaveId}_${Date.now()}_${Math.floor(Math.random() * 999)}`,
      categoria: receta.categoria,
      llaveId: receta.llaveId,
      piezaId: '',
      pisoOrigen: itemA.pisoOrigen || itemB.pisoOrigen || 1,
    };
    const txt = obtenerTextosItem(nuevoBase, idioma);
    const nuevoItem = {
      ...nuevoBase,
      etiqueta: txt.etiqueta,
      nombre: txt.nombre,
      descripcion: txt.descripcion,
    };

    inventario.items.splice(primero, 0, nuevoItem);
    inventario.seleccionado = Math.max(0, Math.min(primero, inventario.items.length - 1));
    const msg = traducir(idioma, 'msg_combinar_ok', { nombre: txt.nombre });
    inventario.ultimoMensaje = msg;
    inventario.tiempoMensaje = 3.4;
    return {
      combinado: true,
      item: nuevoItem,
      categoria: receta.categoria,
      llaveId: receta.llaveId,
      mensaje: msg,
    };
  }

  function intentarAbrirPuertaConLlave(inventario, puerta, idioma = 'es') {
    if (!puerta.requiereLlave) return { abierta: true, consumida: null };
    const idx = inventario.items.findIndex(
      (it) => it.categoria === 'llave' && it.llaveId === puerta.requiereLlave
    );
    if (idx === -1) {
      return { abierta: false, consumida: null };
    }

    const [llave] = inventario.items.splice(idx, 1);
    inventario.seleccionado = Math.max(0, Math.min(inventario.seleccionado, inventario.items.length - 1));
    inventario.llavesUsadas.push(puerta.requiereLlave);
    puerta.requiereLlave = '';
    puerta.abiertaConLlave = true;

    const txt = obtenerTextosItem(llave, idioma);
    const msg = traducir(idioma, 'msg_puerta_llave_ok', { nombre: txt.nombre });
    inventario.ultimoMensaje = msg;
    inventario.tiempoMensaje = 3.2;
    return { abierta: true, consumida: llave, mensaje: msg };
  }

  function tieneMapaDePiso(inventario, numeroPiso) {
    return Boolean(inventario.mapasObtenidos[numeroPiso]);
  }

  Object.assign(SS, {
    CAPACIDAD_INVENTARIO,
    OSITO_RECARGA_SEG,
    PLANTILLAS_OBJETOS,
    esCombinableItem,
    obtenerClaveSpriteItem,
    obtenerTextosItem,
    crearEstadoInventario,
    actualizarTemporizadoresLoot,
    detectarRecogibleCercano,
    rechazarRecogerObjeto,
    confirmarRecogerObjeto,
    intentarRecogerCercano,
    botarItemInventario,
    usarItemInventario,
    resolverRecetaCombinacion,
    combinarItemsInventario,
    intentarAbrirPuertaConLlave,
    tieneMapaDePiso,
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
