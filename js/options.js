/**
 * ============================================================================
 * CONFIGURACIÓN BASE, DIFICULTADES, IDIOMAS (ES / EN / JA) Y OPCIONES
 * ============================================================================
 * Compatible con ejecución directa desde file:// y servidor local (window.SinSalida).
 */

(function (globalScope) {
  const SS = (globalScope.SinSalida = globalScope.SinSalida || {});

  const CONFIG_BASE = {
    // Resolución interna PS1 / Lo-Fi
    CANVAS_ANCHO: 384,
    CANVAS_ALTO: 240,
    TAMANO_TILE: 24,

    // Enlace de Steam y creador de respaldo si se ejecuta directo desde file://
    STEAM_LINK_DEFECTO: '',
    CREATOR_CONFIG_DEFECTO: {
      creatorName: 'aln',
      creatorIcon: './assets/sprites/creator_icon.png',
    },

    // Jugador: pocos píxeles bien definidos, solo caminar
    JUGADOR_VELOCIDAD: 76,
    JUGADOR_RADIO: 6.2,
    JUGADOR_TAMANO_DIBUJO: 20,

    // 4 Enemigos anormales (Caminador, Seguidora, Mirador, Corredor — sin dientes)
    ENEMIGO1_VELOCIDAD: 34,
    ENEMIGO1_RADIO: 8.5,
    ENEMIGO1_TAMANO: 24,
    ENEMIGO1_RANGO: 64,

    ENEMIGO2_VELOCIDAD: 34,
    ENEMIGO2_RADIO: 7.5,
    ENEMIGO2_TAMANO: 24,
    ENEMIGO2_DETECCION: 108,
    ENEMIGO2_ABANDONO: 168,
    ENEMIGO2_RANGO: 68,

    // Enemigo 3: EL MIRADOR (silueta anormal que te mira fijo)
    ENEMIGO3_RADIO: 8,
    ENEMIGO3_TAMANO: 25,
    ENEMIGO3_RANGO_MIRADA: 148,
    ENEMIGO3_ANGULO_MIRADA: 0.78,
    ENEMIGO3_RANGO_ROCE: 44,

    // Enemigo 4: EL CORREDOR (espasmódico y muy veloz)
    ENEMIGO4_VELOCIDAD: 118,
    ENEMIGO4_RADIO: 7.5,
    ENEMIGO4_TAMANO: 24,
    ENEMIGO4_DETECCION: 114,
    ENEMIGO4_RANGO: 66,

    // Pánico / Susto (0..100)
    PANICO_MAXIMO: 100,
    PANICO_SUBIDA_S1: 27,
    PANICO_SUBIDA_S2: 32,
    PANICO_SUBIDA_MIRADA_S3: 45,
    PANICO_SUBIDA_VISTA_S3: 22,
    PANICO_SUBIDA_ROCE_S3: 30,
    PANICO_SUBIDA_S4: 44,
    PANICO_BAJADA_SAFEZONE: 0,
    PANICO_BAJADA_PASILLO: 0,

    // Iluminación y colapso
    RADIO_LUZ_JUGADOR: 100,
    RADIO_LUZ_SALIDA: 62,
    DURACION_COLAPSO_SEG: 1.55,

    // Rutas automáticas de sprites (/assets/sprites/)
    RUTAS_SPRITES: {
      player: './assets/sprites/player.png',
      sprite1: './assets/sprites/sprite1.png',
      sprite2: './assets/sprites/sprite2.png',
      sprite3: './assets/sprites/sprite3.png',
      sprite4: './assets/sprites/sprite4.png',
      exit: './assets/sprites/exit.png',
      safezone: './assets/sprites/safezone.png',
      notebook: './assets/sprites/notebook.png',
      map_item: './assets/sprites/map_item.png',
      loot: './assets/sprites/loot.png',
      stairs: './assets/sprites/stairs.png',
      checkpoint: './assets/sprites/checkpoint.png',
      osito: './assets/sprites/osito.png',
      creator_icon: './assets/sprites/creator_icon.png',
      menu_half_face: './assets/sprites/menu_half_face.png',
    },

    // Rutas de audio MP3 (/assets/audio/) con nombres exactos en mayúscula inicial
    AUDIO_RUTAS: {
      songMenu: './assets/audio/Hud/Menu.mp3',
      iniciar: './assets/audio/Hud/Iniciar.mp3',
      persecusion: './assets/audio/Enemigos/Persecusion.mp3',
      screamer: './assets/audio/Enemigos/Screamer.mp3',
      screamer2: './assets/audio/Enemigos/Screamer2.mp3',
      screamer3: './assets/audio/Enemigos/Screamer3.mp3',
      enemigos: {
        1: './assets/audio/Enemigos/Caminador.mp3',
        2: './assets/audio/Enemigos/Seguidora.mp3',
        3: './assets/audio/Enemigos/Mirador.mp3',
        4: './assets/audio/Enemigos/Corredor.mp3',
      },
      enemigosAlt: {
        1: './assets/audio/Enemigos/Caminador/Caminador.mp3',
        2: './assets/audio/Enemigos/Seguidora/Seguidora.mp3',
        3: './assets/audio/Enemigos/Mirador/Mirador.mp3',
        4: './assets/audio/Enemigos/Corredor/Corredor.mp3',
      },
      fondo: [
        './assets/audio/Fondo/Fondo1.mp3',
        './assets/audio/Fondo/Fondo2.mp3',
        './assets/audio/Fondo/Fondo3.mp3',
      ],
      hud: {
        hover: './assets/audio/Hud/Cursor1.mp3',
        ok: './assets/audio/Hud/Cursor2.mp3',
        back: './assets/audio/Hud/Cursor3.mp3',
      },
      gritos: [
        './assets/audio/Jugador/Grito1.mp3',
        './assets/audio/Jugador/Grito2.mp3',
        './assets/audio/Jugador/Grito3.mp3',
        './assets/audio/Jugador/Grito4.mp3',
      ],
      pasos: './assets/audio/Jugador/Pasos.mp3',
      respiracion: './assets/audio/Jugador/Respiracion.mp3',
      otros: {
        abrirPuerta: './assets/audio/Otros/Abrir puertas.mp3',
        cerrarNota: './assets/audio/Otros/Cerrar nota.mp3',
        cogerNota: './assets/audio/Otros/Coger nota.mp3',
        dejarLlave: './assets/audio/Otros/Dejar llave.mp3',
        dejar: './assets/audio/Otros/Dejar.mp3',
        inhalador: './assets/audio/Otros/Innalador.mp3',
        pildoras: './assets/audio/Otros/Pildoras.mp3',
      },
    },
  };

  const DIFICULTADES = {
    facil: {
      id: 'facil',
      sensibilidadPanico: 0.56,
      multVelocidadEnemigos: 0.72,
      umbralOleada1: 4,
      umbralOleada2: 6,
      distribucionLoot: ['pildora', 'inhalador', 'pildora', 'inhalador', 'pildora'],
    },
    normal: {
      id: 'normal',
      sensibilidadPanico: 1.0,
      multVelocidadEnemigos: 1.08,
      umbralOleada1: 3,
      umbralOleada2: 5,
      distribucionLoot: ['pildora', 'pildora', 'pildora', 'pildora', 'inhalador', 'pildora'],
    },
    pesadilla: {
      id: 'pesadilla',
      sensibilidadPanico: 1.68,
      multVelocidadEnemigos: 1.28,
      umbralOleada1: 2,
      umbralOleada2: 3,
      distribucionLoot: ['pildora', 'pildora', 'inhalador'],
    },
  };

  const IDIOMAS_DISPONIBLES = ['es', 'en', 'ja'];

  const TRADUCCIONES = {
    es: {
      adv_sello: 'AVISO DE CONTENIDO Y DISCRECIÓN DEL JUGADOR',
      adv_titulo: 'LEE ANTES DE CONTINUAR · ADVERTENCIA',
      adv_intro:
        'Esta obra aborda temas psicológicos crudos y situaciones incómodas. Se recomienda discreción antes de iniciar:',
      adv_l1:
        'Contenido sensible e incómodo: aislamiento extremo, rechazo, fobia social severa y vulnerabilidad emocional.',
      adv_l2:
        'Decisiones difíciles y contextos simbólicos: situaciones opresivas sin salida clara donde cada elección pesa.',
      adv_l3:
        'Gore y material perturbador: presencia de sangre, heridas, violencia implícita y escenas visualmente crudas.',
      adv_l4:
        'Sonidos fuertes e imprevistos: gritos, golpes secos, saturación repentina y cambios bruscos de volumen.',
      adv_l5:
        'Estímulos visuales intensos: destellos de luz, parpadeos rápidos, distorsión de imagen y alto contraste (riesgo fotosensible).',
      adv_l6:
        'Si presentas malestar físico, fatiga, mareos o incomodidad severa, detén la partida de inmediato y descansa.',
      adv_l7:
        'Este software se ofrece tal cual. Juega bajo tu propio riesgo y responsabilidad.',
      adv_espera: 'LEE CON CALMA ANTES DE CONTINUAR',
      adv_espera_seg: 'CONTINUAR DISPONIBLE EN {s}s',
      adv_btn_continuar: 'CONTINUAR',
      intro_presenta: 'UNA EXPERIENCIA DE',

      menu_beta_tag: 'BETA',
      menu_slogan: 'TE ESTÁN MIRANDO DESDE LA OSCURIDAD.',
      menu_beta: 'VERSIÓN BETA DE PRUEBA · BETA TESTING BUILD',
      menu_steam_pendiente: 'STEAM',
      menu_steam_abrir: 'STEAM PAGE',
      msg_steam_vacio: 'Enlace de Steam pendiente en STEAM_LINK.txt.',
      btn_jugar: 'JUGAR',
      btn_continuar: 'CONTINUAR',
      btn_cargar_partida: 'CARGAR PARTIDA',
      btn_opciones: 'OPCIONES',
      btn_salir: 'SALIR',

      salir_titulo: 'HAS SALIDO DEL AULA',
      salir_desc: 'Las luces del colegio siguen apagadas detrás de la pantalla. Puedes cerrar esta pestaña cuando quieras.',
      salir_volver: 'VOLVER AL MENÚ',

      dif_titulo: 'ELIGE DIFICULTAD',
      dif_subtitulo: 'Cada modo cambia la presión del pánico, las medicinas y el comportamiento de los casilleros.',
      dif_facil_nombre: 'FÁCIL',
      dif_facil_desc: 'Enemigos lentos, muchas curas y esconderte dentro de los casilleros también calma tu miedo.',
      dif_normal_nombre: 'NORMAL',
      dif_normal_desc: 'Enemigos rápidos y curas medidas. Los casilleros te ocultan sin curarte: solo píldoras e inhaladores alivian.',
      dif_pesadilla_nombre: 'PESADILLA',
      dif_pesadilla_desc: 'Curas mínimas, persecución feroz y claustrofobia extrema: permanecer en casilleros drena tu cordura.',
      btn_volver: 'VOLVER',

      opt_titulo: 'OPCIONES',
      opt_nota: 'Cambia de pestaña, ajusta cada ajuste y pulsa GUARDAR para confirmar.',
      opt_tab_graficos: 'GRÁFICOS',
      opt_tab_sonidos: 'SONIDOS',
      opt_tab_otros: 'OTROS',
      opt_musica: 'Música',
      opt_efectos: 'Efectos',
      opt_shake: 'Shake / Sacudida de cámara',
      opt_glitch: 'Glitch',
      opt_resolucion: 'Resoluciones',
      opt_idioma: 'Idioma',
      opt_libreta_rosa: 'Color rosa en libreta',
      opt_crt: 'Líneas CRT',
      opt_vaho: 'Vaho de respiración',
      opt_ayudas_f: 'Ayudas [F]',
      opt_fps: 'Mostrar FPS',
      opt_si: 'SÍ',
      opt_no: 'NO',
      opt_guardar: 'GUARDAR',
      opt_guardado_ok: 'CAMBIOS GUARDADOS',
      opt_restaurar: 'RESTAURAR',
      opt_volver_menu: 'VOLVER AL MENÚ',

      tut_titulo: 'ANTES DE SALIR DEL AULA',
      tut_l1: 'WASD / Flechas: Caminar por el colegio.',
      tut_l2: 'F: Recoger objetos, abrir puertas, usar paneles lógicos, bajar escaleras, leer notas y esconderte en casilleros.',
      tut_l3: 'TAB: Bolsa de 6 espacios (Píldoras, Inhaladores y solo los objetos clave se combinan). M: Plano del piso con zoom (sin marcadores).',
      tut_l4: 'Los casilleros te ocultan en los pasillos; solo en Fácil curan el susto dentro. El subsuelo guarda checkpoint.',
      tut_btn: 'ENTENDIDO · EMPEZAR',

      hud_inv: 'INV [TAB]',
      hud_mapa: 'MAPA [M]',
      hud_ayuda: 'WASD Caminar · F Interactuar · TAB Bolsa · M Mapa · N Audio · P Pausa',
      hud_bolsa: 'BOLSA {n}/{cap} · OBJETOS {obj}/{tot}',
      hud_estado_pasillo: 'PASILLO',
      hud_estado_tension: 'TENSIÓN',
      hud_estado_panico: 'PÁNICO',
      hud_estado_respiro: 'RESPIRO',
      hud_estado_calma: 'PROTEGIDA',
      hud_estado_oculto: 'CASILLERO',
      hud_estado_colapso: 'COLAPSO',
      hud_respiro_canvas: 'RESPIRO...',
      hud_oculto_canvas: 'ESCONDIDA...',
      hud_osito_listo: 'OSITO LISTO',
      hud_osito_recarga: 'OSITO {s}s',

      prompt_puerta_f: '[F] ABRIR PUERTA',
      prompt_puerta_llave_f: '[F] ABRIR PUERTA',
      prompt_puerta_sellada_f: '[F] ABRIR PUERTA',
      prompt_nota_f: '[F] LEER NOTA',
      prompt_casillero_entrar_f: '[F] ESCONDERSE EN CASILLERO',
      prompt_casillero_salir_f: '[F] SALIR DEL CASILLERO',

      prompt_puerta_corta: '[F] ABRIR',
      prompt_puerta_llave_corta: '[F] ABRIR',
      prompt_puerta_sellada_corta: '[F] ABRIR',
      prompt_nota_corta: '[F] NOTA',
      prompt_recoger_corta: '[F] RECOGER',
      prompt_escaleras_corta: '[F] BAJAR',
      prompt_salida_corta: '[F] SALIR',
      prompt_puzzle_corta: '[F] PANEL',
      prompt_casillero_entrar_corta: '[F] ESCONDER',
      prompt_casillero_salir_corta: '[F] SALIR',
      prompt_libreta_corta: '[F] LIBRETA',

      libreta_titulo: 'LIBRETA DE GATITOS Y UNICORNIOS',
      libreta_sub: 'Elige una hoja para anotar tu progreso.',
      libreta_ranura: 'HOJA {n}',
      libreta_vacia: '[ VACÍA ]',
      libreta_sobrescribir: '¿Borrar la anotación de la Hoja {n} y escribir encima?',
      libreta_si: 'SÍ',
      libreta_no: 'NO',
      libreta_guardado: 'PARTIDA GUARDADA',
      libreta_cerrar: 'CERRAR [F / ESC]',

      continuar_titulo: 'CONTINUAR',
      continuar_sub: 'Elige desde dónde retomar la noche.',
      continuar_ranuras: 'CARGAR RANURAS',
      continuar_auto: 'AUTOGUARDADO',
      continuar_sin_auto: 'SIN AUTOGUARDADO',
      continuar_sin_datos: 'HOJA VACÍA',
      continuar_volver: 'VOLVER',
      piso_1_corto: 'PISO 1',
      piso_2_corto: 'SUBSUELO',

      nota_titulo: 'NOTA ARRANCADA',
      nota_cerrar: 'CERRAR [F / ESC]',

      puzzle_titulo: 'CAJA DE ROMPECABEZAS',
      puzzle_sub_pieza1: 'RECUADRO DE DIRECCIÓN · PIEZA FALTANTE',
      puzzle_sub_pieza2: 'PANEL DE CALDERAS · PIEZA FALTANTE',
      puzzle_pista_rotar: 'Gira las piezas hasta encajar la escena verticalmente. La esquina inferior derecha necesita la pieza del baño.',
      puzzle_pista_hueco: 'Haz clic en una pieza o usa WASD / Espacio para girarla.',
      puzzle_btn_insertar: 'INSERTAR PIEZA DEL BAÑO',
      puzzle_pieza_colocada: 'Pieza colocada en el tablero.',
      puzzle_falta_pieza: 'Aún falta encontrar la pieza en el baño.',
      puzzle_error_incompleto: 'Falta colocar o alinear correctamente todas las piezas.',
      puzzle_confirmar: 'ENCAJAR',
      puzzle_cerrar: 'CERRAR [ESC]',
      puzzle_pista_facil: 'MEMORIA',
      puzzle_pista_normal: 'REGISTRO',
      puzzle_error_panico: 'Aún no encaja.',
      puzzle_ok_msg: 'La caja se abre: {nombre}.',
      puzzle_resuelto_ya: 'La caja ya está abierta.',
      puzzle_err_titulo: 'INCORRECTO',
      puzzle2_titulo: 'TABLERO DE LAS ESCALERAS',
      puzzle2_sub: 'CUATRO RANURAS · DESLIZA LAS FICHAS',
      puzzle2_pista_1: 'Haz clic o mueve una ficha junto al hueco vacío para deslizarla.',
      puzzle2_pista_2: 'Busca el cuento en otra sala de este piso para saber dónde va cada animal.',
      puzzle2_pieza_aguila: 'ÁGUILA',
      puzzle2_pieza_tigre: 'TIGRE',
      puzzle2_pieza_gatito: 'GATITO',

      piso1_nombre: 'Piso 1 · Aulas y Baños',
      piso2_nombre: 'Subsuelo · Calderas y Salida',

      recoger_titulo: 'AGARRAR OBJETO',
      recoger_si: 'SÍ',
      recoger_no: 'NO',

      inv_titulo: 'BOLSA',
      inv_sin_sel: 'SIN OBJETO SELECCIONADO',
      inv_sin_sel_desc: 'Espacio libre en tu mochila.',
      inv_vacio_hint: 'Nada seleccionado.',
      inv_usar: 'USAR',
      inv_combinar: 'COMBINAR',
      inv_combinar_cancelar: 'CANCELAR',
      inv_combinar_sel: 'ELIGE CON QUÉ COMBINAR "{nombre}"',
      inv_botar: 'BOTAR',
      inv_cerrar: 'CERRAR [TAB]',
      inv_osito_estado_listo: 'LISTO PARA ABRAZAR (-35)',
      inv_osito_estado_recarga: 'RECARGANDO: {s}s',

      item_pildora_etq: 'PÍLDORA',
      item_pildora_nom: 'Píldora',
      item_pildora_desc: 'Cápsula seca de enfermería guardada en blíster.',
      item_inhalador_etq: 'INHALADOR',
      item_inhalador_nom: 'Inhalador',
      item_inhalador_desc: 'Frasco frío de boquilla estrecha.',
      item_osito_etq: 'OSITO',
      item_osito_nom: 'Osito de peluche',
      item_osito_desc: 'Un osito suave del baño. Abrazarlo calma mucho el susto (-35), pero tarda bastante en recargarse.',
      item_pieza_etq: 'PIEZA',
      item_pieza1a_nom: 'Mitad de Llave (Diente)',
      item_pieza1a_desc: 'Hoja metálica partida por la mitad.',
      item_pieza1b_nom: 'Mitad de Llave (Anillo)',
      item_pieza1b_desc: 'Anillo marcado "ESCALERA SUR".',
      item_pieza2a_nom: 'Mitad de Salida (A)',
      item_pieza2a_desc: 'Parte dentada de una llave pesada.',
      item_pieza2b_nom: 'Cabeza de Salida (B)',
      item_pieza2b_desc: 'Pieza superior grabada con "SALIDA".',
      item_puzzle1_nom: 'Pieza de Cuadro (Baño)',
      item_puzzle1_desc: 'Esquina de madera pintada hallada sobre el lavabo. Falta en la caja de Dirección.',
      item_puzzle2_nom: 'Pieza Mecánica (Baño)',
      item_puzzle2_desc: 'Fragmento tallado hallado en el baño subterráneo.',
      item_llave_etq: 'LLAVE',
      item_llave1_nom: 'Llave de Escaleras',
      item_llave1_desc: 'Llave completa con etiqueta "ESCALERA SUR".',
      item_llave2_nom: 'Llave de la Salida',
      item_llave2_desc: 'Llave pesada grabada con "SALIDA".',
      item_mapa1_nom: 'Plano del Primer Piso',
      item_mapa2_nom: 'Plano del Subsuelo',
      item_mapa_desc: 'Hoja arrugada con el trazado de paredes y salas.',

      msg_mapa1: 'Recogiste el Plano del Primer Piso.',
      msg_mapa2: 'Recogiste el Plano del Subsuelo.',
      msg_bolsa_llena: 'Mochila llena.',
      msg_recogiste_llave: 'Recogiste: {nombre}.',
      msg_recogiste_item: 'Recogiste: {nombre}.',
      msg_botaste: 'Dejaste en el suelo: {nombre}.',
      msg_llave_uso: 'No encaja aquí.',
      msg_pieza_uso: 'Le falta la otra parte.',
      msg_pildora_uso: 'Tragas la píldora. El pulso cede un poco.',
      msg_inhalador_uso: 'Aspiras hondo. El pecho se despeja por completo.',
      msg_osito_uso: 'Aprietas al osito contra tu suéter. El miedo afloja un poco.',
      msg_osito_recarga: 'Aún tiemblas demasiado ({s}s para volver a abrazarlo).',
      msg_osito_sin_miedo: 'No hace falta abrazarlo ahora.',
      msg_combinar_ok: 'Uniste las piezas: {nombre}.',
      msg_combinar_no: 'No encajan entre sí.',
      msg_puerta_llave_ok: 'Usaste {nombre}. La cerradura cedió.',
      msg_puerta_cerrada: 'Cerrada con llave ({nombre}).',
      msg_puerta_sellada: 'Está trabada del otro lado.',
      msg_casillero_oculto: 'Cierras la puerta metálica por dentro.',
      msg_casillero_descubierto: '¡Te vio entrar al casillero!',

      nota_1: 'GARABATO EN EL PUPITRE DEL RINCÓN: "Me escondí bajo la mesa para no hablar con nadie: conté 2 sillas caídas, taché el 5 en la pizarra y me quedé a 8 pasos de los demás."',
      nota_2: 'HOJA DE ORIENTACIÓN ESCOLAR: "Sigue evitando mirar a la gente. Su caja marca 4 dibujos en la pared, 7 miradas tras el vidrio y 2 mitades partidas."',
      nota_3: 'AVISO EN EL AZULEJO DEL BAÑO: "Aquí adentro nadie te habla: 7 casilleros vacíos, 4 baldosas sueltas, 2 puertas cerradas y 9 golpes por fuera."',
      nota_4: 'PAPEL JUNTO A LA SIESTA: "Si callas todo el día nadie nota que te cuesta respirar entre la gente. Quien baja al subsuelo no vuelve a cruzar arriba."',
      nota_5: 'CUADERNO EN EL DEPÓSITO: "Prefiero contar hierro frío antes que voces: 5 escalones húmedos, 2 válvulas oxidadas y un 9 grabado. En el borde anotaron 8 marcas, 3 sombras y 5 puertas."',
      nota_6: 'HOJA ARRANCADA EN EL TALLER: "Solo en el silencio puedo pensar: 6 cajas apiladas, 1 foco vivo, 8 pasos al sur y 3 rasguños en la madera."',
      nota_riddle_facil: 'CUENTO EN EL PAPEL DOBLADO:\n"El Águila vigila arriba a la izquierda y el Tigre duerme arriba a la derecha. El Gatito se despertó abajo a la izquierda, dejando el hueco vacío abajo a la derecha."',
      nota_riddle_normal: 'HOJA DEL CUENTO ANIMAL:\n"En lo más alto del cielo izquierdo abre sus alas el Águila sin dormir. A su lado, en lo alto de la derecha, ronca pesado el Tigre después de rondar.\nDebajo del Águila tiembla el Gatito, pues el Tigre lo despertó con un gruñido; la esquina opuesta a quien vigila quedó vacía."',
      nota_riddle_pesadilla: 'CUENTO ARRANCADO SIN FIRMA:\n"Uno nunca cierra los ojos y eligió el rincón que abre la lectura, mirando desde arriba y a la izquierda.\nQuien rugió demasiado cayó rendido a su derecha, ocupando el otro extremo alto mientras sueña con pasos.\nEl más pequeño no pudo dormir tras oír al que descansa arriba a la derecha, y se acurrucó justo bajo el ave.\nEl cuarto rincón, diagonal a quien no parpadea, quedó vacío para deslizar las fichas.\nSolo cuando cada aliento ocupe su esquina exacta cederá el hierro de la salida."',

      insp_continuar_hint: 'PULSA [F] / CLIC ▶',
      insp_puerta_llave_1: 'La perilla está helada y no gira por más que la empujo...',
      insp_puerta_llave_2: 'Tiene una cerradura rara. Creo que falta encontrar su llave antes de poder pasar.',
      insp_puerta_llave_osito: 'El señor oso dice que no hay nada bueno detrás de esa cerradura... mejor busco otra forma o le hago caso por ahora.',
      insp_puerta_sellada_1: 'Está trabada del otro lado con algo pesado. Aunque haga fuerza con las dos manos no se mueve nada.',
      insp_puerta_abierta_1: 'La madera cruje un poquito... si abro despacio, igual alguien me oye al otro lado.',
      insp_pildora_1: 'Son unas pastillas chiquitas de la enfermería. Saben feo, pero a veces me quitan este nudo del estómago.',
      insp_inhalador_1: 'Un inhalador frío. Cuando me falta el aire delante de todos, esto me ayuda a respirar mejor.',
      insp_osito_1: '¡Un osito! Está algo húmedo encima del lavabo... pero tiene la carita suave.',
      insp_osito_2: 'Si me da mucho miedo en la oscuridad, tal vez abrazarlo un ratito me dé algo de valor.',
      insp_mapa_1: 'Un dibujo del colegio con rayas y cuartos. No dice dónde estoy parada, así que tendré que fijarme bien en las puertas.',
      insp_llave_1: 'Una llave entera y fría. Pesa un poco en la mano... ojalá abra alguna de esas puertas cerradas.',
      insp_pieza_llave_1: 'Parece un pedacito roto de metal. Si encuentro la otra mitad, creo que podría juntarlas en mi mochila.',
      insp_pieza_puzzle_1: 'Un trocito pintado que se salió de algún cuadro. Debe encajar en la caja de madera de Dirección.',
      insp_puzzle_1: 'Hay una caja vieja con piezas revueltas y un huequito en la esquina... algo parece que falta o está al revés.',
      insp_puzzle_2: 'Cuatro huecos redondos en la pared con dibujitos de animales... y un espacio vacío para ir moviéndolos.',
      insp_puzzle_2_osito: '¿Un águila, un tigre y un gatito? El señor oso no sale aquí, pero seguro algún papel del piso cuenta qué pasó entre ellos.',
      insp_nota_1: 'Alguien arrancó esta hoja de un cuaderno viejo. Tiene letras torcidas... mejor la leo de cerca.',
      insp_escaleras_1: 'Las escaleras bajan hacia un lugar muy oscuro y húmedo. Si bajo ahora, ya no podré volver a subir al primer piso...',
      insp_salida_1: '¡La puerta de salida! Se siente aire frío pasando por debajo... por fin voy a poder salir de aquí.',
      insp_salida_osito: 'Aprieto un poco al osito contra mí. Al otro lado ya es la calle... vámonos de aquí.',

      checkpoint_guardado: 'CHECKPOINT GUARDADO · SUBSUELO',

      mapa_titulo: 'PLANO DEL PISO',
      mapa_cerrar: 'CERRAR PLANO [M]',
      mapa_zoom_in: '+',
      mapa_zoom_out: '-',
      mapa_zoom_reset: '100%',
      mapa_no_sirve_t: 'EL PLANO DEL PRIMER PISO NO SIRVE AQUÍ.',
      mapa_no_sirve_s: 'Estas paredes no coinciden. Busca el plano del Subsuelo.',
      mapa_sin_t: 'NO TIENES EL PLANO DE ESTE PISO.',
      mapa_sin_s: 'Busca un mapa sobre alguna mesa para poder orientarte.',
      mapa_pie1: 'PLANO PISO 1 · SIN REFERENCIA DE POSICIÓN',
      mapa_pie2: 'PLANO SUBSUELO · ORIENTATE SOLO',
      mapa_sin_marcadores: 'NO HAY MARCADORES',

      carga_puerta_t: 'CRUZANDO LA PUERTA...',
      carga_puerta_s: 'La madera cruje. Algo escuchó el sonido al otro lado.',
      carga_escaleras_ala_t: 'ZONA DE ESCALERAS · SIN RETORNO',
      carga_escaleras_ala_s: 'La cerradura cede y la puerta se traba detrás de ti. Busca la bajada.',
      carga_bajar_t: 'CAPÍTULO II · EL SUBSUELO',
      carga_bajar_s: 'Bajas peldaño a peldaño hacia la oscuridad húmeda. No podrás regresar arriba.',
      carga_inicio_t: 'AULA 101 · PRIMER PISO',
      carga_inicio_s: 'El silencio pesa demasiado. Camina hacia la puerta y pulsa F.',
      carga_regreso_t: 'VOLVIENDO AL AULA...',
      carga_regreso_s: 'El reloj de la pared vuelve a quedar inmóvil.',

      pausa_titulo: 'PASILLO DETENIDO',
      pausa_desc: 'El zumbido sigue ahí fuera esperando que vuelvas a caminar.',
      pausa_continuar: 'CONTINUAR',
      pausa_reiniciar: 'REINICIAR',
      pausa_menu: 'VOLVER AL MENÚ',

      derrota_titulo: 'HAS PERDIDO',
      derrota_desc: 'La respiración se te cortó contra el suelo frío del colegio.',
      derrota_tiempo: 'Tiempo',
      derrota_objetos: 'Objetos',
      derrota_zona: 'Zona',
      derrota_reintentar: 'REINTENTAR',
      derrota_reintentar_cp: 'REINTENTAR (CHECKPOINT)',
      derrota_reintentar_libreta: 'REINTENTAR (LIBRETA)',
      derrota_menu: 'MENÚ',

      cine_ext_1: 'Sales al callejón trasero de noche. Una neblina espesa cubre el pavimento húmedo.',
      cine_ext_2: 'A lo lejos brillan apenas los carteles de la Comisaría y una Cafetería vacía.',
      cine_ext_3: 'Tiemblas mirando a un lado y al otro. No ves a nadie en toda la calle...',
      cine_ext_4: 'Un roce seco suena justo detrás de la puerta del colegio. Te das vuelta despacio.',
      cine_ext_5: 'Miras alrededor entre la bruma fría de la ciudad... algo te sigue mirando desde atrás.',
      cine_saltar: 'SALTAR',

      proximo_titulo: 'PRÓXIMAMENTE',

      enemigo_1_nombre: 'EL CAMINADOR',
      enemigo_2_nombre: 'LA SEGUIDORA',
      enemigo_3_nombre: 'EL MIRADOR',
      enemigo_4_nombre: 'EL CORREDOR',
    },

    en: {
      adv_sello: 'CONTENT WARNING & PLAYER DISCRETION',
      adv_titulo: 'READ BEFORE PLAYING · WARNING',
      adv_intro:
        'This title depicts raw psychological themes and distressing situations. Player discretion is strongly advised:',
      adv_l1:
        'Sensitive and uncomfortable content: extreme isolation, social withdrawal, severe anxiety, and emotional distress.',
      adv_l2:
        'Difficult choices and symbolic contexts: oppressive scenarios with no clear way out where every action weighs heavily.',
      adv_l3:
        'Gore and disturbing imagery: depictions of blood, wounds, implied violence, and stark visual scenes.',
      adv_l4:
        'Loud and sudden audio: sharp screams, heavy impacts, harsh distortion, and abrupt volume spikes.',
      adv_l5:
        'Intense visual stimuli: light flashes, rapid flickering, screen tearing, and high-contrast monochrome (photosensitivity risk).',
      adv_l6:
        'If you experience physical discomfort, dizziness, eyestrain, or distress, stop playing immediately and rest.',
      adv_l7:
        'This experience is provided as-is. Play at your own risk and discretion.',
      adv_espera: 'READ CAREFULLY BEFORE CONTINUING',
      adv_espera_seg: 'CONTINUE AVAILABLE IN {s}s',
      adv_btn_continuar: 'CONTINUE',
      intro_presenta: 'AN EXPERIENCE BY',

      menu_beta_tag: 'BETA',
      menu_slogan: 'THEY ARE WATCHING YOU FROM THE DARK.',
      menu_beta: 'BETA TESTING BUILD · EARLY TEST VERSION',
      menu_steam_pendiente: 'STEAM',
      menu_steam_abrir: 'STEAM PAGE',
      msg_steam_vacio: 'Steam link pending in STEAM_LINK.txt.',
      btn_jugar: 'PLAY',
      btn_continuar: 'CONTINUE',
      btn_cargar_partida: 'LOAD GAME',
      btn_opciones: 'OPTIONS',
      btn_salir: 'EXIT',

      salir_titulo: 'YOU LEFT THE CLASSROOM',
      salir_desc: 'The school lights remain off behind the screen. You may close this tab whenever you wish.',
      salir_volver: 'BACK TO MENU',

      dif_titulo: 'SELECT DIFFICULTY',
      dif_subtitulo: 'Each mode alters panic pressure, supplies, and how lockers behave.',
      dif_facil_nombre: 'EASY',
      dif_facil_desc: 'Slow enemies, plenty of supplies, and hiding inside lockers also calms your panic.',
      dif_normal_nombre: 'NORMAL',
      dif_normal_desc: 'Fast enemies and measured supplies. Lockers hide you without healing: only pills and inhalers cure panic.',
      dif_pesadilla_nombre: 'NIGHTMARE',
      dif_pesadilla_desc: 'Minimal cures, relentless pursuit, and extreme claustrophobia: staying inside lockers drains your sanity.',
      btn_volver: 'BACK',

      opt_titulo: 'OPTIONS',
      opt_nota: 'Switch category tabs, tune your settings, and press SAVE to apply.',
      opt_tab_graficos: 'GRAPHICS',
      opt_tab_sonidos: 'AUDIO',
      opt_tab_otros: 'OTHER',
      opt_musica: 'Music',
      opt_efectos: 'SFX',
      opt_shake: 'Camera Shake',
      opt_glitch: 'Glitch',
      opt_resolucion: 'Resolutions',
      opt_idioma: 'Language',
      opt_libreta_rosa: 'Pink notebook color',
      opt_crt: 'CRT scanlines',
      opt_vaho: 'Breath vapor',
      opt_ayudas_f: '[F] Prompts',
      opt_fps: 'Show FPS',
      opt_si: 'YES',
      opt_no: 'NO',
      opt_guardar: 'SAVE',
      opt_guardado_ok: 'SETTINGS SAVED',
      opt_restaurar: 'RESET',
      opt_volver_menu: 'BACK TO MENU',

      tut_titulo: 'BEFORE LEAVING THE CLASSROOM',
      tut_l1: 'WASD / Arrows: Walk through the school.',
      tut_l2: 'F: Pick up items, open doors, operate logic panels, descend stairs, read notes, and hide in lockers.',
      tut_l3: 'TAB: 6-slot bag (Pills, Inhalers, and only Key Fragments combine). M: Zoomable floor plan (no markers).',
      tut_l4: 'Lockers hide you in hallways; only Easy calms panic inside. The basement saves a checkpoint.',
      tut_btn: 'GOT IT · START',

      hud_inv: 'BAG [TAB]',
      hud_mapa: 'MAP [M]',
      hud_ayuda: 'WASD Walk · F Interact · TAB Bag · M Map · N Mute · P Pause',
      hud_bolsa: 'BAG {n}/{cap} · ITEMS {obj}/{tot}',
      hud_estado_pasillo: 'HALLWAY',
      hud_estado_tension: 'TENSE',
      hud_estado_panico: 'PANIC',
      hud_estado_respiro: 'SAFE',
      hud_estado_calma: 'SHIELDED',
      hud_estado_oculto: 'LOCKER',
      hud_estado_colapso: 'COLLAPSE',
      hud_respiro_canvas: 'BREATHE...',
      hud_oculto_canvas: 'HIDDEN...',
      hud_osito_listo: 'TEDDY READY',
      hud_osito_recarga: 'TEDDY {s}s',

      prompt_puerta_f: '[F] OPEN DOOR',
      prompt_puerta_llave_f: '[F] OPEN DOOR',
      prompt_puerta_sellada_f: '[F] OPEN DOOR',
      prompt_nota_f: '[F] READ NOTE',
      prompt_casillero_entrar_f: '[F] HIDE IN LOCKER',
      prompt_casillero_salir_f: '[F] EXIT LOCKER',

      prompt_puerta_corta: '[F] OPEN',
      prompt_puerta_llave_corta: '[F] OPEN',
      prompt_puerta_sellada_corta: '[F] OPEN',
      prompt_nota_corta: '[F] NOTE',
      prompt_recoger_corta: '[F] PICK UP',
      prompt_escaleras_corta: '[F] STAIRS',
      prompt_salida_corta: '[F] EXIT',
      prompt_puzzle_corta: '[F] PANEL',
      prompt_casillero_entrar_corta: '[F] HIDE',
      prompt_casillero_salir_corta: '[F] EXIT',
      prompt_libreta_corta: '[F] NOTEBOOK',

      libreta_titulo: 'KITTENS & UNICORNS NOTEBOOK',
      libreta_sub: 'Choose a page to write down your progress.',
      libreta_ranura: 'SLOT {n}',
      libreta_vacia: '[ EMPTY ]',
      libreta_sobrescribir: 'Erase the old note in Slot {n} and overwrite it?',
      libreta_si: 'YES',
      libreta_no: 'NO',
      libreta_guardado: 'GAME SAVED',
      libreta_cerrar: 'CLOSE [F / ESC]',

      continuar_titulo: 'CONTINUE',
      continuar_sub: 'Choose how to resume the night.',
      continuar_ranuras: 'LOAD SLOTS',
      continuar_auto: 'AUTOSAVE',
      continuar_sin_auto: 'NO AUTOSAVE',
      continuar_sin_datos: 'EMPTY SLOT',
      continuar_volver: 'BACK',
      piso_1_corto: 'FLOOR 1',
      piso_2_corto: 'BASEMENT',

      nota_titulo: 'TORN NOTE',
      nota_cerrar: 'CLOSE [F / ESC]',

      puzzle_titulo: 'JIGSAW LOCKBOX',
      puzzle_sub_pieza1: 'OFFICE LOCKBOX · MISSING PIECE',
      puzzle_sub_pieza2: 'BOILER PANEL · MISSING PIECE',
      puzzle_pista_rotar: 'Rotate every tile upright. The bottom-right corner needs the missing piece from the restroom.',
      puzzle_pista_hueco: 'Click a tile or use WASD / Space to rotate.',
      puzzle_btn_insertar: 'INSERT RESTROOM PIECE',
      puzzle_pieza_colocada: 'Piece fitted into the board.',
      puzzle_falta_pieza: 'You still need the missing piece from the restroom.',
      puzzle_error_incompleto: 'Missing corner piece or misaligned tiles remain.',
      puzzle_confirmar: 'FIT LOCK',
      puzzle_cerrar: 'CLOSE [ESC]',
      puzzle_pista_facil: 'MEMORY',
      puzzle_pista_normal: 'RECORD',
      puzzle_error_panico: 'Does not fit yet.',
      puzzle_ok_msg: 'The lockbox opens: {nombre}.',
      puzzle_resuelto_ya: 'This lockbox is already open.',
      puzzle_err_titulo: 'INCORRECT',
      puzzle2_titulo: 'STAIRWELL SLIDING BOARD',
      puzzle2_sub: 'FOUR SLOTS · SLIDE THE TOKENS',
      puzzle2_pista_1: 'Click or select a token beside the empty slot to slide it.',
      puzzle2_pista_2: 'Find the story note on this floor to learn where each animal belongs.',
      puzzle2_pieza_aguila: 'EAGLE',
      puzzle2_pieza_tigre: 'TIGER',
      puzzle2_pieza_gatito: 'KITTEN',

      piso1_nombre: 'Floor 1 · Classrooms & Restrooms',
      piso2_nombre: 'Basement · Boilers & Exit',

      recoger_titulo: 'PICK UP ITEM',
      recoger_si: 'YES',
      recoger_no: 'NO',

      inv_titulo: 'BAG',
      inv_sin_sel: 'NO ITEM SELECTED',
      inv_sin_sel_desc: 'Free space inside your bag.',
      inv_vacio_hint: 'Nothing selected.',
      inv_usar: 'USE',
      inv_combinar: 'COMBINE',
      inv_combinar_cancelar: 'CANCEL',
      inv_combinar_sel: 'PICK WHAT TO COMBINE WITH "{nombre}"',
      inv_botar: 'DROP',
      inv_cerrar: 'CLOSE [TAB]',
      inv_osito_estado_listo: 'READY TO HUG (-35)',
      inv_osito_estado_recarga: 'RECHARGING: {s}s',

      item_pildora_etq: 'PILL',
      item_pildora_nom: 'Pill',
      item_pildora_desc: 'Dry clinic capsule inside a foil strip.',
      item_inhalador_etq: 'INHALER',
      item_inhalador_nom: 'Inhaler',
      item_inhalador_desc: 'Cold plastic inhaler with a narrow nozzle.',
      item_osito_etq: 'TEDDY',
      item_osito_nom: 'Teddy Bear',
      item_osito_desc: 'A soft teddy from the restroom. Hugging it eases panic (-35), though it takes a long time to calm you again.',
      item_pieza_etq: 'PART',
      item_pieza1a_nom: 'Key Half (Blade)',
      item_pieza1a_desc: 'Metal key blade snapped cleanly in half.',
      item_pieza1b_nom: 'Key Half (Ring)',
      item_pieza1b_desc: 'Key bow tagged "SOUTH STAIRS".',
      item_pieza2a_nom: 'Exit Key Half (A)',
      item_pieza2a_desc: 'Rusted toothed half of a heavy iron key.',
      item_pieza2b_nom: 'Exit Key Head (B)',
      item_pieza2b_desc: 'Upper key bow stamped "EXIT".',
      item_puzzle1_nom: 'Painting Piece (Restroom)',
      item_puzzle1_desc: 'Painted wooden corner found by the sink. Missing from the Office lockbox.',
      item_puzzle2_nom: 'Plate Piece (Restroom)',
      item_puzzle2_desc: 'Carved fragment found in the basement restroom.',
      item_llave_etq: 'KEY',
      item_llave1_nom: 'Stairwell Key',
      item_llave1_desc: 'Cold complete key tagged "SOUTH STAIRS".',
      item_llave2_nom: 'Exit Key',
      item_llave2_desc: 'Heavy iron key stamped "EXIT".',
      item_mapa1_nom: 'First Floor Map',
      item_mapa2_nom: 'Basement Map',
      item_mapa_desc: 'Crumpled floor sheet showing walls and rooms.',

      msg_mapa1: 'Picked up First Floor Map.',
      msg_mapa2: 'Picked up Basement Map.',
      msg_bolsa_llena: 'Bag is full.',
      msg_recogiste_llave: 'Picked up: {nombre}.',
      msg_recogiste_item: 'Picked up: {nombre}.',
      msg_botaste: 'Dropped: {nombre}.',
      msg_llave_uso: 'Does not fit here.',
      msg_pieza_uso: 'Missing the other piece.',
      msg_pildora_uso: 'You swallow the pill. Your pulse eases slightly.',
      msg_inhalador_uso: 'You breathe in deeply. Your chest clears.',
      msg_osito_uso: 'You hug the teddy bear tight against your sweater. Your fear eases.',
      msg_osito_recarga: 'Still shaking too much ({s}s until it calms you again).',
      msg_osito_sin_miedo: 'No need to hug it right now.',
      msg_combinar_ok: 'Fitted together: {nombre}.',
      msg_combinar_no: 'They do not fit together.',
      msg_puerta_llave_ok: 'Used {nombre}. The lock clicked open.',
      msg_puerta_cerrada: 'Locked ({nombre}).',
      msg_puerta_sellada: 'Jammed from the other side.',
      msg_casillero_oculto: 'You shut the metal locker from inside.',
      msg_casillero_descubierto: 'It saw you enter the locker!',

      nota_1: 'CORNER DESK SCRIBBLE: "I hid beneath the table so I would not have to speak: counted 2 fallen chairs, crossed out 5 on the board, and stayed 8 paces from everyone."',
      nota_2: 'COUNSELOR SLIP: "Still avoids eye contact. Her lockbox shows 4 wall drawings, 7 stares behind the glass, and 2 broken halves."',
      nota_3: 'RESTROOM TILE SCRATCH: "Inside here nobody talks to you: 7 empty lockers, 4 loose tiles, 2 shut doors, and 9 knocks outside."',
      nota_4: 'NAP ROOM SCRAP: "Stay quiet all day and nobody notices how hard it is to breathe around people. Anyone going down to the basement cannot return up."',
      nota_5: 'STORAGE LEDGER: "I prefer cold iron over voices: 5 wet steps, 2 rusted valves, and a 9 etched in steel. Along the margin: 8 marks, 3 shadows, and 5 doors."',
      nota_6: 'TORN SHEET IN CRAFT ROOM: "Only in silence can I think straight: 6 stacked crates, 1 live bulb, 8 steps south, and 3 scratches in the wood."',
      nota_riddle_facil: 'FOLDED STORY NOTE:\n"The Eagle keeps watch at top-left, and the Tiger sleeps at top-right. The Kitten woke up at bottom-left, leaving the empty slot at bottom-right."',
      nota_riddle_normal: 'ANIMAL TALE SHEET:\n"At the highest left corner the sleepless Eagle spreads its wings. Beside it on the upper right, the Tiger snores deeply after pacing.\nRight beneath the Eagle sits the startled Kitten the Tiger woke; the corner opposite the watcher was left empty."',
      nota_riddle_pesadilla: 'UNSIGNED TORN FABLE:\n"The one that never shuts its eyes claimed the corner where reading begins, perched high on the left.\nThe loud beast that startled the little one collapsed beside it on the upper crest, sleeping away from the lower dark.\nToo nervous to sleep again after the Tiger\'s roar, the smallest creature curled directly under the watching wings.\nThe fourth hollow, across the diagonal from the sleepless bird, stayed bare so the wooden discs can slide.\nOnly when each breath rests in its exact corner will the exit lock release."',

      insp_continuar_hint: 'PRESS [F] / CLICK ▶',
      insp_puerta_llave_1: 'The doorknob is freezing cold and refuses to turn...',
      insp_puerta_llave_2: 'It has a heavy keyhole. I think I need to find its key before I can go through.',
      insp_puerta_llave_osito: 'Mr. Bear says nothing friendly is waiting behind that lock... maybe I should listen to him for now.',
      insp_puerta_sellada_1: 'Something heavy is blocking it from the other side. Pushing with both hands doesn\'t budge it at all.',
      insp_puerta_abierta_1: 'Old hinges creak so loudly... if I push slowly, maybe nothing hears me on the other side.',
      insp_pildora_1: 'Tiny white pills from the clinic. They taste chalky, though they help quiet the knot in my stomach.',
      insp_inhalador_1: 'A cold inhaler. Whenever it gets hard to breathe around people, this helps me catch my breath.',
      insp_osito_1: 'A little teddy bear! It feels a bit damp by the sink... still, its fur is really soft.',
      insp_osito_2: 'If the dark gets too scary, hugging it tightly might give me a little courage.',
      insp_mapa_1: 'A messy floor plan of the school. It doesn\'t mark where I\'m standing, so I\'ll have to pay attention to the doorways.',
      insp_llave_1: 'A whole iron key. It feels heavy in my palm... maybe this unlocks one of those shut doors.',
      insp_pieza_llave_1: 'A snapped piece of metal. If I find its other half, maybe I can fit them together inside my bag.',
      insp_pieza_puzzle_1: 'A painted wooden corner from a picture. It must belong to that wooden lockbox in the Office.',
      insp_puzzle_1: 'An old lockbox with crooked picture tiles and an empty corner... it looks incomplete.',
      insp_puzzle_2: 'Four round slots set into the wall with carved animals... and one empty space to slide them around.',
      insp_puzzle_2_osito: 'An eagle, a tiger, and a kitten? Mr. Bear isn\'t on here, though another note on this floor probably tells their story.',
      insp_nota_1: 'Someone tore this sheet from a battered notebook. The handwriting shakes... let me look closer.',
      insp_escaleras_1: 'The stairs go down into damp blackness. Once I walk down there, I won\'t be able to climb back up...',
      insp_salida_1: 'The exit door! Cold outside air is slipping under the frame... I can finally leave this place.',
      insp_salida_osito: 'I press the teddy closer against my sweater. The street is right outside... let\'s go.',

      checkpoint_guardado: 'CHECKPOINT SAVED · BASEMENT',

      mapa_titulo: 'FLOOR PLAN',
      mapa_cerrar: 'CLOSE MAP [M]',
      mapa_zoom_in: '+',
      mapa_zoom_out: '-',
      mapa_zoom_reset: '100%',
      mapa_no_sirve_t: 'THE FIRST FLOOR MAP DOES NOT MATCH HERE.',
      mapa_no_sirve_s: 'These walls are different. Find the Basement map.',
      mapa_sin_t: 'YOU DO NOT HAVE THIS FLOOR MAP.',
      mapa_sin_s: 'Look for a paper map on a desk to orient yourself.',
      mapa_pie1: 'FLOOR 1 PLAN · NO POSITION MARKER',
      mapa_pie2: 'BASEMENT PLAN · NAVIGATE ALONE',
      mapa_sin_marcadores: 'NO MARKERS',

      carga_puerta_t: 'CROSSING THE DOOR...',
      carga_puerta_s: 'Old hinges groan. Something heard you on the other side.',
      carga_escaleras_ala_t: 'STAIRWELL WING · NO RETURN',
      carga_escaleras_ala_s: 'The lock snaps open and seals behind you. Find the stairs down.',
      carga_bajar_t: 'CHAPTER II · THE BASEMENT',
      carga_bajar_s: 'You descend step by step into wet darkness. There is no way back up.',
      carga_inicio_t: 'ROOM 101 · FIRST FLOOR',
      carga_inicio_s: 'The silence is crushing. Walk to the door and press F.',
      carga_regreso_t: 'RETURNING TO CLASS...',
      carga_regreso_s: 'The wall clock stops once again.',

      pausa_titulo: 'CORRIDOR PAUSED',
      pausa_desc: 'The hum outside is still waiting for you to move.',
      pausa_continuar: 'RESUME',
      pausa_reiniciar: 'RESTART',
      pausa_menu: 'MAIN MENU',

      derrota_titulo: 'YOU LOST',
      derrota_desc: 'Your breath gave out against the cold school tiles.',
      derrota_tiempo: 'Time',
      derrota_objetos: 'Items',
      derrota_zona: 'Zone',
      derrota_reintentar: 'RETRY',
      derrota_reintentar_cp: 'RETRY (CHECKPOINT)',
      derrota_reintentar_libreta: 'RETRY (NOTEBOOK)',
      derrota_menu: 'MENU',

      cine_ext_1: 'You step out into the back alley at night. Heavy city fog hangs low over the wet asphalt.',
      cine_ext_2: 'Farther down the street, dim signs flicker outside the Police Station and an empty Café.',
      cine_ext_3: 'Shivering, you glance left and right along the curb. Nobody else is in sight...',
      cine_ext_4: 'A dry scrape echoes right behind the school exit door. You slowly turn around.',
      cine_ext_5: 'Scanning the mist down the silent alley... something is still watching from behind.',
      cine_saltar: 'SKIP',

      proximo_titulo: 'COMING SOON',

      enemigo_1_nombre: 'THE WALKER',
      enemigo_2_nombre: 'THE FOLLOWER',
      enemigo_3_nombre: 'THE STARER',
      enemigo_4_nombre: 'THE RUNNER',
    },

    ja: {
      adv_sello: 'コンテンツ警告・自己責任について',
      adv_titulo: 'プレイ前の重要な注意 · 警告',
      adv_intro:
        '本作は重く不快な心理描写や刺激の強い表現を含みます。十分ご理解の上でお進みください:',
      adv_l1:
        'センシティブ・不快な内容: 極度の孤立、重度の対人恐怖・不安、精神的苦痛を扱います。',
      adv_l2:
        '重い選択と象徴的表現: 明確な逃げ場のない閉塞状況や、象徴的な心理描写が含まれます。',
      adv_l3:
        'ゴア・生々しい表現: 出血、傷跡、暴力を暗示する不穏で残酷なビジュアルを含みます。',
      adv_l4:
        '大音量・突発的な音響: 叫び声、激しい衝撃音、歪み、急激な音量変化があります。',
      adv_l5:
        '視覚的刺激: 光の点滅、画面の乱れ、強い白黒コントラスト（光過敏性発作のリスク）があります。',
      adv_l6:
        'めまい、頭痛、吐き気や強い不快感を覚えた場合は、直ちにプレイを中止して休憩してください。',
      adv_l7:
        '本作品は現状のまま提供されます。すべてご自身の責任と判断のもとでプレイしてください。',
      adv_espera: 'お読みになってからお進みください',
      adv_espera_seg: 'あと {s} 秒で進めます',
      adv_btn_continuar: '続ける',
      intro_presenta: 'A GAME BY',

      menu_beta_tag: 'BETA',
      menu_slogan: '暗闇の中から、誰かがあなたを見つめている。',
      menu_beta: 'ベータテスト版 · BETA TESTING BUILD',
      menu_steam_pendiente: 'STEAM',
      menu_steam_abrir: 'STEAM ページ',
      msg_steam_vacio: 'STEAM_LINK.txt に Steam URL を設定できます。',
      btn_jugar: 'プレイ',
      btn_continuar: 'つづける',
      btn_cargar_partida: 'ロード',
      btn_opciones: 'オプション',
      btn_salir: '終了',

      salir_titulo: '教室を後にした',
      salir_desc: '画面の向こうで校舎の灯りは消えたままです。このままタブを閉じても構いません。',
      salir_volver: 'メニューへ戻る',

      dif_titulo: '難易度を選択',
      dif_subtitulo: '難易度によって恐怖の上昇、回復数、ロッカーの挙動が変わります。',
      dif_facil_nombre: 'イージー',
      dif_facil_desc: '敵は遅く、回復が多く、ロッカーの中に隠れている間も恐怖が鎮まります。',
      dif_normal_nombre: 'ノーマル',
      dif_normal_desc: '敵は速く、回復は有限。ロッカーは身を隠すのみで、錠剤と吸入器だけで回復します。',
      dif_pesadilla_nombre: 'ナイトメア',
      dif_pesadilla_desc: '回復ごく少数、激しい追跡、極限の閉所恐怖：ロッカー内に居ると正気を削られます。',
      btn_volver: '戻る',

      opt_titulo: 'オプション',
      opt_nota: 'カテゴリを選び、調整後に「保存」を押して確定してください。',
      opt_tab_graficos: 'グラフィック',
      opt_tab_sonidos: 'サウンド',
      opt_tab_otros: 'その他',
      opt_musica: '音楽',
      opt_efectos: '効果音',
      opt_shake: 'カメラ振動',
      opt_glitch: 'グリッチ',
      opt_resolucion: '解像度',
      opt_idioma: '言語',
      opt_libreta_rosa: 'ピンク色のノート',
      opt_crt: 'CRT走査線',
      opt_vaho: '白い吐息',
      opt_ayudas_f: '[F] 操作ガイド',
      opt_fps: 'FPS表示',
      opt_si: 'ON',
      opt_no: 'OFF',
      opt_guardar: '保存',
      opt_guardado_ok: '設定を保存しました',
      opt_restaurar: '初期化',
      opt_volver_menu: 'メニューへ戻る',

      tut_titulo: '教室を出る前に',
      tut_l1: 'WASD / 矢印キー: 校内を歩く。',
      tut_l2: 'F: 物資を拾う・扉を開ける・暗号パネルを解く・階段を降りる・メモを読む・ロッカーに隠れる。',
      tut_l3: 'TAB: 6枠バッグ（錠剤・吸入器。鍵の欠片のみ組み合わせ可能）。M: 拡大縮小できる見取り図。',
      tut_l4: 'ロッカーで身を隠せます（恐怖が回復するのはイージーのみ）。地下でチェックポイント保存。',
      tut_btn: '了解 · 開始',

      hud_inv: 'バッグ [TAB]',
      hud_mapa: '地図 [M]',
      hud_ayuda: 'WASD 移動 · F 調べる · TAB バッグ · M 地図 · N 消音 · P 一時停止',
      hud_bolsa: 'バッグ {n}/{cap} · 収集 {obj}/{tot}',
      hud_estado_pasillo: '廊下',
      hud_estado_tension: '緊張',
      hud_estado_panico: '恐怖',
      hud_estado_respiro: '安全',
      hud_estado_calma: '保護中',
      hud_estado_oculto: 'ロッカー',
      hud_estado_colapso: '崩壊',
      hud_respiro_canvas: '深呼吸...',
      hud_oculto_canvas: '潜伏中...',
      hud_osito_listo: 'くま準備完了',
      hud_osito_recarga: 'くま {s}秒',

      prompt_puerta_f: '[F] 扉を開ける',
      prompt_puerta_llave_f: '[F] 扉を開ける',
      prompt_puerta_sellada_f: '[F] 扉を開ける',
      prompt_nota_f: '[F] メモを読む',
      prompt_casillero_entrar_f: '[F] ロッカーに隠れる',
      prompt_casillero_salir_f: '[F] ロッカーから出る',

      prompt_puerta_corta: '[F] 開ける',
      prompt_puerta_llave_corta: '[F] 開ける',
      prompt_puerta_sellada_corta: '[F] 開ける',
      prompt_nota_corta: '[F] メモ',
      prompt_recoger_corta: '[F] 拾う',
      prompt_escaleras_corta: '[F] 降りる',
      prompt_salida_corta: '[F] 外へ',
      prompt_puzzle_corta: '[F] パネル',
      prompt_casillero_entrar_corta: '[F] 隠れる',
      prompt_casillero_salir_corta: '[F] 出る',
      prompt_libreta_corta: '[F] ノート',

      libreta_titulo: '子ネコとユニコーンのノート',
      libreta_sub: '記録するページを選んでください。',
      libreta_ranura: 'ページ {n}',
      libreta_vacia: '[ 空き ]',
      libreta_sobrescribir: 'ページ {n} の古い記録を消して上書きしますか？',
      libreta_si: 'はい',
      libreta_no: 'いいえ',
      libreta_guardado: 'セーブ完了',
      libreta_cerrar: '閉じる [F / ESC]',

      continuar_titulo: 'つづける',
      continuar_sub: '再開する方法を選んでください。',
      continuar_ranuras: 'セーブ枠から再開',
      continuar_auto: 'オートセーブ',
      continuar_sin_auto: 'オートセーブなし',
      continuar_sin_datos: '空き枠',
      continuar_volver: '戻る',
      piso_1_corto: '1階',
      piso_2_corto: '地下',

      nota_titulo: '破られたメモ',
      nota_cerrar: '閉じる [F / ESC]',

      puzzle_titulo: 'パズル式の箱',
      puzzle_sub_pieza1: '職員室の箱 · 欠けた絵の角',
      puzzle_sub_pieza2: 'ボイラー室の盤面 · 欠けた部品',
      puzzle_pista_rotar: 'すべての板を正しい向きに回してください。右下にはトイレの欠片が必要です。',
      puzzle_pista_hueco: '板をクリック、または WASD / Space で回転できます。',
      puzzle_btn_insertar: 'トイレの欠片をはめる',
      puzzle_pieza_colocada: '欠片を盤面にはめ込んだ。',
      puzzle_falta_pieza: 'トイレにある欠片がまだ必要だ。',
      puzzle_error_incompleto: '欠片が未装着か、向きが揃っていない板がある。',
      puzzle_confirmar: 'はめ込む',
      puzzle_cerrar: '閉じる [ESC]',
      puzzle_pista_facil: '記憶',
      puzzle_pista_normal: '記録',
      puzzle_error_panico: 'まだ噛み合わない。',
      puzzle_ok_msg: '箱が開いた：{nombre}',
      puzzle_resuelto_ya: 'この箱はすでに開いている。',
      puzzle_err_titulo: '不正解',
      puzzle2_titulo: '階段のスライド盤面',
      puzzle2_sub: '4つの丸枠 · 駒をスライド',
      puzzle2_pista_1: '空き枠の隣の駒をクリック、または選択して滑らせてください。',
      puzzle2_pista_2: 'この階にあるお話を書いたメモから、正しい場所を見つけよう。',
      puzzle2_pieza_aguila: 'ワシ',
      puzzle2_pieza_tigre: 'トラ',
      puzzle2_pieza_gatito: 'コネコ',

      piso1_nombre: '1階 · 教室とトイレ',
      piso2_nombre: '地下 · ボイラー室と出口',

      recoger_titulo: 'アイテムを拾う',
      recoger_si: 'はい',
      recoger_no: 'いいえ',

      inv_titulo: 'バッグ',
      inv_sin_sel: '未選択',
      inv_sin_sel_desc: 'バッグの空き枠。',
      inv_vacio_hint: '何も選ばれていない。',
      inv_usar: '使う',
      inv_combinar: '組み合わせ',
      inv_combinar_cancelar: '取消',
      inv_combinar_sel: '「{nombre}」と合わせる対象を選択',
      inv_botar: '捨てる',
      inv_cerrar: '閉じる [TAB]',
      inv_osito_estado_listo: '今すぐ抱きしめられる（恐怖-35）',
      inv_osito_estado_recarga: '回復待ち: {s}秒',

      item_pildora_etq: '錠剤',
      item_pildora_nom: '錠剤',
      item_pildora_desc: '保健室にあった乾いた白い錠剤。',
      item_inhalador_etq: '吸入器',
      item_inhalador_nom: '吸入器',
      item_inhalador_desc: '冷たいプラスチック製の細い吸入器。',
      item_osito_etq: 'ぬいぐるみ',
      item_osito_nom: 'くまのぬいぐるみ',
      item_osito_desc: 'トイレに置かれていた柔らかいぬいぐるみ。抱くと恐怖が大きく和らぐ（-35）が、次に落ち着くまで長い時間がかかる。',
      item_pieza_etq: '欠片',
      item_pieza1a_nom: '鍵の片割れ（歯）',
      item_pieza1a_desc: '真ん中で折れた金属の歯。',
      item_pieza1b_nom: '鍵の片割れ（輪）',
      item_pieza1b_desc: '「南階段」と記された金属の輪。',
      item_pieza2a_nom: '出口の鍵片 (A)',
      item_pieza2a_desc: '錆びた重い鉄鍵の先端部分。',
      item_pieza2b_nom: '出口の鍵頭 (B)',
      item_pieza2b_desc: '「EXIT」と刻まれた上部の持ち手。',
      item_puzzle1_nom: '絵の欠片（トイレ）',
      item_puzzle1_desc: '洗面台で見つけた木製の角。職員室の箱に欠けている。',
      item_puzzle2_nom: '部品の欠片（トイレ）',
      item_puzzle2_desc: '地下トイレで見つけた刻み入りの欠片。',
      item_llave_etq: '鍵',
      item_llave1_nom: '階段の鍵',
      item_llave1_desc: '「南階段」の札がついた冷たい鍵。',
      item_llave2_nom: '出口の鍵',
      item_llave2_desc: '「EXIT」と刻まれた重い鉄の鍵。',
      item_mapa1_nom: '1階の見取り図',
      item_mapa2_nom: '地下の見取り図',
      item_mapa_desc: '壁と部屋の配置が描かれたしわくちゃの図面。',

      msg_mapa1: '1階の見取り図を拾った。',
      msg_mapa2: '地下の見取り図を拾った。',
      msg_bolsa_llena: 'バッグがいっぱいだ。',
      msg_recogiste_llave: '拾った: {nombre}',
      msg_recogiste_item: '拾った: {nombre}',
      msg_botaste: '床に置いた: {nombre}',
      msg_llave_uso: 'ここでは合わない。',
      msg_pieza_uso: 'もう片方が足りない。',
      msg_pildora_uso: '錠剤を飲んだ。鼓動が少し落ち着く。',
      msg_inhalador_uso: '深く吸い込んだ。胸の苦しさが消える。',
      msg_osito_uso: 'セーター越しにくまをぎゅっと抱きしめる。少し怖さが和らぐ。',
      msg_osito_recarga: 'まだ震えが止まらない（あと {s}秒）。',
      msg_osito_sin_miedo: '今は抱きしめなくても大丈夫。',
      msg_combinar_ok: '組み合わせた: {nombre}',
      msg_combinar_no: '噛み合わない。',
      msg_puerta_llave_ok: '{nombre}を使い、錠前が開いた。',
      msg_puerta_cerrada: '施錠されている ({nombre})。',
      msg_puerta_sellada: '反対側から封鎖されている。',
      msg_casillero_oculto: '内側から金属扉を閉める。',
      msg_casillero_descubierto: '入るところを見られた！',

      nota_1: '隅の机の落書き:「誰とも話したくなくて机の下に隠れた。倒れた椅子を2脚数え、黒板の5を消し、みんなから8歩離れて座った。」',
      nota_2: '相談室のメモ:「まだ人と目を合わせられない。箱の印は壁の絵4枚、ガラス越しの視線7つ、割れた鉄2つ。」',
      nota_3: 'トイレのタイル傷:「ここなら誰も話しかけてこない。空のロッカー7、浮いたタイル4、閉じた扉2、外のノック9回。」',
      nota_4: 'お昼寝室の切れ端:「一日中黙っていれば人前で息が詰まることも気づかれない。地下へ降りたら二度と上へは戻れない。」',
      nota_5: '保管庫の記録:「人の声より冷たい鉄を数える方が楽だ。濡れた階段5、錆びたバルブ2、彫られた9。余白には傷8、影3、扉5。」',
      nota_6: '工作室の破れた紙:「静寂の中でだけ呼吸できる。積まれた箱6、点いた電球1、南へ8歩、木の爪痕3本。」',
      nota_riddle_facil: '折りたたまれたお話のメモ：\n「ワシは左上で見張り、トラは右上で眠っている。コネコは左下で目を覚まし、右下の枠だけが空いている。」',
      nota_riddle_normal: '動物のおとぎ話：\n「左の空の一番高い場所では、眠らぬワシが翼を広げている。その隣の右上では、トラが深い寝息を立てて眠りについた。\nワシの真下には、トラの唸り声で目を覚ましたコネコが座り、見張り役の対角の隅は何も置かれず空いている。」',
      nota_riddle_pesadilla: '署名のない破れた寓話：\n「決して目を閉じない鳥は、文字を読み始める最初の高い場所を選び、左上から見下ろしている。\n小さな者を起こしてしまった獣はその隣の右上に崩れ落ち、重い眠りについている。\n眠れる獣の声に怯えた一番小さな生き物は、翼の真下の隅に丸くなって震えている。\n眠らぬ見張りの斜め向かいにある四つ目の丸枠だけは、駒を動かすために冷たく空けられた。\nすべての息遣いが正しい四隅に収まったときだけ、出口の重い鉄錠が外れる。」',

      insp_continuar_hint: '[F] / クリック ▶',
      insp_puerta_llave_1: 'ドアノブが氷みたいに冷たくて、押しても全然回らない...',
      insp_puerta_llave_2: '変な鍵穴がついてる。どこかで合う鍵を見つけないと通れなさそう。',
      insp_puerta_llave_osito: 'くまさんが「この奥には良いものなんて何もないよ」って言ってる気がする... 今は言われた通りにしておこう。',
      insp_puerta_sellada_1: '向こう側から重い何かでふさがれてるみたい。両手で押してもびくともしない。',
      insp_puerta_abierta_1: '古い蝶番がギィって鳴りそう... そっと開けたら、向こうにいる何かには気づかれないかな。',
      insp_pildora_1: '保健室のちいさな白いお薬。苦いけど、お腹のぎゅっとする感じが少し楽になるんだ。',
      insp_inhalador_1: 'ひんやりした吸入器。人前で息が苦しくなったとき、これで呼吸ができるようになる。',
      insp_osito_1: 'あ、ちっちゃいくまさん！洗面台のそばで少し湿ってるけど... ふわふわでやさしいお顔してる。',
      insp_osito_2: '真っ暗で怖くなったら、ぎゅって抱きしめると少しだけ勇気が出るかも。',
      insp_mapa_1: '校舎の見取り図だ。自分が今どこにいるかは描いてないから、扉の場所をよく見て歩かなきゃ。',
      insp_llave_1: 'ずっしり冷たい鍵。手のひらにちょっと重い... あの閉まった扉のどれかが開くといいな。',
      insp_pieza_llave_1: '途中で折れた金属のかけらみたい。もう半分が見つかったら、バッグの中でつなげられるかも。',
      insp_pieza_puzzle_1: '絵が描いてある木の角っこ。職員室にあった木の箱から取れちゃったのかな。',
      insp_puzzle_1: 'バラバラの絵がついた古い箱と、右下ぽっかり空いた穴... 何か足りないみたい。',
      insp_puzzle_2: '壁に丸いくぼみが四つと動物の模様... ひとつだけ空いてて、指で滑らせて動かせそう。',
      insp_puzzle_2_osito: 'ワシとトラとコネコ...？くまさんは描いてないけど、この階のどこかに物語のメモがあるはず。',
      insp_nota_1: 'ボロボロのノートから破られた紙だ。震えた字で何か書いてある... 近くで読んでみよう。',
      insp_escaleras_1: '湿った真っ暗な地下へ続く階段。ここを降りちゃったら、もう一階へは戻ってこられない気がする...',
      insp_salida_1: '出口の扉だ！隙間から冷たい外の風が入ってくる... やっとここから出られる。',
      insp_salida_osito: 'くまさんをぎゅっと抱きしめる。扉の向こうはもう外だ... 早く帰ろう。',

      checkpoint_guardado: 'チェックポイント保存 · 地下層',

      mapa_titulo: 'フロア見取り図',
      mapa_cerrar: '閉じる [M]',
      mapa_zoom_in: '+',
      mapa_zoom_out: '-',
      mapa_zoom_reset: '100%',
      mapa_no_sirve_t: '1階の地図はここでは使えない。',
      mapa_no_sirve_s: '壁の構造が違う。地下の地図を探してください。',
      mapa_sin_t: 'この階の地図を持っていない。',
      mapa_sin_s: '机の上から見取り図を探してください。',
      mapa_pie1: '1階見取り図 · 現在地表示なし',
      mapa_pie2: '地下見取り図 · 自分の感覚で進め',
      mapa_sin_marcadores: 'マーカーなし',

      carga_puerta_t: '扉をくぐっている...',
      carga_puerta_s: '古い蝶番が軋む。向こう側で何かが音を聞いた。',
      carga_escaleras_ala_t: '階段区画 · 帰還不能',
      carga_escaleras_ala_s: '錠前が外れ、背後で扉が封鎖された。下り階段を探せ。',
      carga_bajar_t: '第二章 · 地下層',
      carga_bajar_s: '湿った闇へ一段ずつ降りていく。もう上へは戻れない。',
      carga_inicio_t: '101教室 · 1階',
      carga_inicio_s: '重苦しい静寂。扉へ向かってFキーを押してください。',
      carga_regreso_t: '教室へ戻る...',
      carga_regreso_s: '壁の時計が再び止まったままになる。',

      pausa_titulo: '一時停止',
      pausa_desc: '外ではまだ低い唸りがあなたを待っている。',
      pausa_continuar: '続ける',
      pausa_reiniciar: 'やり直す',
      pausa_menu: 'メニューへ戻る',

      derrota_titulo: '意識が途絶えた',
      derrota_desc: '冷たい校舎の床で、呼吸が止まってしまった。',
      derrota_tiempo: '時間',
      derrota_objetos: '収集数',
      derrota_zona: '区画',
      derrota_reintentar: 'リトライ',
      derrota_reintentar_cp: 'チェックポイントから再開',
      derrota_reintentar_libreta: 'ノートから再開',
      derrota_menu: 'メニュー',

      cine_ext_1: '夜の裏路地へ足を踏み出す。濡れたアスファルトに冷たい街の霧が立ちこめている。',
      cine_ext_2: '通りのずっと先で、交番と人気のない喫茶店の看板がぼんやり光っている。',
      cine_ext_3: '震えながら左右を見回す。通りには他に誰もいないはずなのに...',
      cine_ext_4: '背後の校舎の扉の方から乾いた物音が響く。あなたはゆっくりと振り返る。',
      cine_ext_5: '霧の深い夜道を見回しながらもう一度後ろを向いた瞬間――闇の中から何かが迫っていた。',
      cine_saltar: 'スキップ',

      proximo_titulo: '近日公開',

      enemigo_1_nombre: '徘徊する者',
      enemigo_2_nombre: '尾行する者',
      enemigo_3_nombre: '凝視する者',
      enemigo_4_nombre: '疾走する者',
    },
  };

  function traducir(idioma, clave, vars = {}) {
    const dic = TRADUCCIONES[idioma] || TRADUCCIONES.es;
    let texto = dic[clave] ?? TRADUCCIONES.es[clave] ?? clave;
    for (const [k, v] of Object.entries(vars)) {
      texto = texto.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
    }
    return texto;
  }

  const RESOLUCIONES_DISPONIBLES = ['800x600', '1280x720', '1366x768', '1600x900', '1920x1080'];
  const MAPA_RESOLUCIONES_INTERNAS = {
    '800x600': { ancho: 768, alto: 480 },
    '1280x720': { ancho: 1152, alto: 720 },
    '1366x768': { ancho: 1232, alto: 770 },
    '1600x900': { ancho: 1440, alto: 900 },
    '1920x1080': { ancho: 1728, alto: 1080 },
  };

  function obtenerDimensionesResolucion(res = '1280x720') {
    const val = RESOLUCIONES_DISPONIBLES.includes(res) ? res : '1280x720';
    return MAPA_RESOLUCIONES_INTERNAS[val] || { ancho: 1152, alto: 720 };
  }

  const OPCIONES_DEFECTO = {
    volumenMusica: 6 / 8,
    volumenEfectos: 7 / 8,
    sacudidaCamara: true,
    nivelGlitch: 4, // 1..6 (mínimo estricto 1, nunca 0)
    resolucion: '1280x720',
    colorLibretaRosa: true,
    lineasCRT: true,
    mostrarVaho: true,
    mostrarAyudasF: true,
    mostrarFPS: false,
    idioma: 'es',
  };

  const CLAVE_STORAGE = 'sin_salida_opciones_v8';

  function cargarOpciones() {
    try {
      if (typeof localStorage === 'undefined') {
        return { ...OPCIONES_DEFECTO };
      }
      const raw = localStorage.getItem(CLAVE_STORAGE);
      if (!raw) return { ...OPCIONES_DEFECTO };
      const parsed = JSON.parse(raw);
      return sanitizarOpciones({ ...OPCIONES_DEFECTO, ...parsed });
    } catch {
      return { ...OPCIONES_DEFECTO };
    }
  }

  function sanitizarOpciones(op = {}) {
    const snap8 = (v, fallback) => {
      const num = Number(v);
      if (!Number.isFinite(num)) return fallback;
      const clamped = Math.max(0, Math.min(1, num));
      return Math.round(clamped * 8) / 8;
    };
    const glitchNum = Number(op.nivelGlitch);
    const nivelGlitch = Number.isFinite(glitchNum)
      ? Math.max(1, Math.min(6, Math.round(glitchNum)))
      : OPCIONES_DEFECTO.nivelGlitch;
    const resolucion = RESOLUCIONES_DISPONIBLES.includes(op.resolucion)
      ? op.resolucion
      : OPCIONES_DEFECTO.resolucion;
    const idioma = IDIOMAS_DISPONIBLES.includes(op.idioma) ? op.idioma : OPCIONES_DEFECTO.idioma;
    const boolOpt = (v, fb) => (v === undefined ? fb : Boolean(v));
    return {
      volumenMusica: snap8(op.volumenMusica, OPCIONES_DEFECTO.volumenMusica),
      volumenEfectos: snap8(op.volumenEfectos, OPCIONES_DEFECTO.volumenEfectos),
      sacudidaCamara: boolOpt(op.sacudidaCamara, OPCIONES_DEFECTO.sacudidaCamara),
      nivelGlitch,
      resolucion,
      colorLibretaRosa: boolOpt(op.colorLibretaRosa, OPCIONES_DEFECTO.colorLibretaRosa),
      lineasCRT: boolOpt(op.lineasCRT, OPCIONES_DEFECTO.lineasCRT),
      mostrarVaho: boolOpt(op.mostrarVaho, OPCIONES_DEFECTO.mostrarVaho),
      mostrarAyudasF: boolOpt(op.mostrarAyudasF, OPCIONES_DEFECTO.mostrarAyudasF),
      mostrarFPS: boolOpt(op.mostrarFPS, OPCIONES_DEFECTO.mostrarFPS),
      idioma,
    };
  }

  function guardarOpciones(opciones) {
    const limpias = sanitizarOpciones(opciones);
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(CLAVE_STORAGE, JSON.stringify(limpias));
      }
    } catch {
      // Ignorar si file:// o navegador bloquean storage
    }
    return limpias;
  }

  function restaurarOpciones() {
    const limpias = { ...OPCIONES_DEFECTO };
    guardarOpciones(limpias);
    return limpias;
  }

  function inicializarUIOpciones(opcionesActuales, alCambiar, alVolver, callbacksSonido = {}) {
    const tabBtns = document.querySelectorAll('.opt-tab-btn');
    const panelGraficos = document.getElementById('opt-panel-graficos');
    const panelSonidos = document.getElementById('opt-panel-sonidos');
    const panelOtros = document.getElementById('opt-panel-otros');

    const contGlitch = document.getElementById('barras-glitch');
    const lblGlitch = document.getElementById('val-nivel-glitch');
    const chkShake = document.getElementById('opt-shake');
    const btnsResolucion = document.querySelectorAll('.btn-resolucion');

    const contMusica = document.getElementById('barras-musica');
    const contEfectos = document.getElementById('barras-efectos');
    const lblMusica = document.getElementById('val-vol-musica');
    const lblEfectos = document.getElementById('val-vol-efectos');

    const btnsIdioma = document.querySelectorAll('.btn-idioma');
    const chkLibretaRosa = document.getElementById('opt-libreta-rosa');
    const chkCrt = document.getElementById('opt-crt');
    const chkVaho = document.getElementById('opt-vaho');
    const chkAyudasF = document.getElementById('opt-ayudas-f');
    const chkFps = document.getElementById('opt-fps');

    const btnDefecto = document.getElementById('btn-opciones-defecto');
    const btnGuardar = document.getElementById('btn-opciones-guardar');
    const btnVolver = document.getElementById('btn-opciones-volver');
    const msgGuardadoEl = document.getElementById('opt-guardado-msg');

    const TABS = ['graficos', 'sonidos', 'otros'];
    let tabActiva = 'graficos';
    let snapshotGuardado = sanitizarOpciones(opcionesActuales);
    let guardadoTimer = null;

    function mostrarAvisoGuardado() {
      if (!msgGuardadoEl) return;
      msgGuardadoEl.textContent = traducir(opcionesActuales.idioma, 'opt_guardado_ok');
      msgGuardadoEl.classList.remove('oculto');
      if (guardadoTimer) clearTimeout(guardadoTimer);
      guardadoTimer = setTimeout(() => {
        msgGuardadoEl.classList.add('oculto');
        guardadoTimer = null;
      }, 2100);
    }

    function cambiarTab(tabId) {
      if (!TABS.includes(tabId)) return;
      tabActiva = tabId;
      tabBtns.forEach((btn) => {
        const activa = btn.dataset.tab === tabId;
        btn.classList.toggle('opt-tab-activa', activa);
        btn.setAttribute('aria-selected', String(activa));
      });
      panelGraficos?.classList.toggle('oculto', tabId !== 'graficos');
      panelSonidos?.classList.toggle('oculto', tabId !== 'sonidos');
      panelOtros?.classList.toggle('oculto', tabId !== 'otros');
    }

    function crearBarrasPaginas(contenedor, clave, labelEl, total = 8, minimo = 0) {
      if (!contenedor) return;
      contenedor.innerHTML = '';

      for (let i = 1; i <= total; i++) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `pagina-barra pagina-var-${((i * 3) % 4) + 1}`;
        btn.dataset.nivel = String(i);
        btn.setAttribute('aria-label', `${clave} ${i}/${total}`);

        btn.addEventListener('mouseenter', () => {
          callbacksSonido.onHover?.();
        });
        btn.addEventListener('click', () => {
          if (clave === 'nivelGlitch') {
            const actual = Math.max(minimo, Math.min(total, Math.round(opcionesActuales.nivelGlitch || minimo)));
            const siguiente = actual === i && i > minimo ? i - 1 : Math.max(minimo, i);
            opcionesActuales.nivelGlitch = siguiente;
          } else {
            const nivelActual = Math.round((opcionesActuales[clave] || 0) * total);
            const nuevoNivel = nivelActual === i ? i - 1 : i;
            opcionesActuales[clave] = Math.max(minimo, Math.min(total, nuevoNivel)) / total;
          }
          sincronizarUI(opcionesActuales);
          alCambiar(opcionesActuales);
          callbacksSonido.onHover?.();
        });

        contenedor.appendChild(btn);
      }
    }

    function sincronizarBarras(contenedor, valor, labelEl, total = 8, esEntero = false) {
      const nivel = esEntero
        ? Math.max(1, Math.min(total, Math.round(valor || 1)))
        : Math.max(0, Math.min(total, Math.round((valor || 0) * total)));
      if (labelEl) labelEl.textContent = `${nivel}/${total}`;
      if (!contenedor) return;
      contenedor.querySelectorAll('.pagina-barra').forEach((btn) => {
        const n = Number(btn.dataset.nivel);
        const activa = n <= nivel;
        btn.classList.toggle('pagina-activa', activa);
        btn.classList.toggle('pagina-vacia', !activa);
        btn.setAttribute('aria-pressed', String(activa));
      });
    }

    crearBarrasPaginas(contGlitch, 'nivelGlitch', lblGlitch, 6, 1);
    crearBarrasPaginas(contMusica, 'volumenMusica', lblMusica, 8, 0);
    crearBarrasPaginas(contEfectos, 'volumenEfectos', lblEfectos, 8, 0);

    function sincronizarUI(op) {
      sincronizarBarras(contGlitch, op.nivelGlitch, lblGlitch, 6, true);
      sincronizarBarras(contMusica, op.volumenMusica, lblMusica, 8, false);
      sincronizarBarras(contEfectos, op.volumenEfectos, lblEfectos, 8, false);
      if (chkShake) chkShake.checked = op.sacudidaCamara !== false;
      if (chkLibretaRosa) chkLibretaRosa.checked = op.colorLibretaRosa !== false;
      if (chkCrt) chkCrt.checked = op.lineasCRT !== false;
      if (chkVaho) chkVaho.checked = op.mostrarVaho !== false;
      if (chkAyudasF) chkAyudasF.checked = op.mostrarAyudasF !== false;
      if (chkFps) chkFps.checked = Boolean(op.mostrarFPS);

      btnsResolucion.forEach((btn) => {
        const activa = btn.dataset.res === op.resolucion;
        btn.classList.toggle('idioma-activo', activa);
        btn.setAttribute('aria-pressed', String(activa));
      });

      btnsIdioma.forEach((btn) => {
        const activo = btn.dataset.lang === op.idioma;
        btn.classList.toggle('idioma-activo', activo);
        btn.setAttribute('aria-pressed', String(activo));
      });
    }

    function alAbrirPantalla() {
      snapshotGuardado = sanitizarOpciones(opcionesActuales);
      cambiarTab('graficos');
      msgGuardadoEl?.classList.add('oculto');
      sincronizarUI(opcionesActuales);
    }

    function descartarYVolver() {
      Object.assign(opcionesActuales, snapshotGuardado);
      msgGuardadoEl?.classList.add('oculto');
      sincronizarUI(opcionesActuales);
      alCambiar(opcionesActuales);
      alVolver();
    }

    function manejarTecla(code) {
      if (code === 'ArrowLeft' || code === 'KeyQ') {
        const idx = (TABS.indexOf(tabActiva) - 1 + TABS.length) % TABS.length;
        cambiarTab(TABS[idx]);
        callbacksSonido.onHover?.();
        return true;
      }
      if (code === 'ArrowRight' || code === 'KeyE') {
        const idx = (TABS.indexOf(tabActiva) + 1) % TABS.length;
        cambiarTab(TABS[idx]);
        callbacksSonido.onHover?.();
        return true;
      }
      return false;
    }

    tabBtns.forEach((btn) => {
      btn.addEventListener('mouseenter', () => callbacksSonido.onHover?.());
      btn.addEventListener('click', () => {
        const tabId = btn.dataset.tab;
        if (!TABS.includes(tabId)) return;
        cambiarTab(tabId);
        callbacksSonido.onHover?.();
      });
    });

    chkShake?.addEventListener('change', () => {
      opcionesActuales.sacudidaCamara = Boolean(chkShake.checked);
      alCambiar(opcionesActuales);
      callbacksSonido.onHover?.();
    });

    btnsResolucion.forEach((btn) => {
      btn.addEventListener('mouseenter', () => callbacksSonido.onHover?.());
      btn.addEventListener('click', () => {
        const res = btn.dataset.res;
        if (!RESOLUCIONES_DISPONIBLES.includes(res)) return;
        opcionesActuales.resolucion = res;
        sincronizarUI(opcionesActuales);
        alCambiar(opcionesActuales);
        callbacksSonido.onHover?.();
      });
    });

    btnsIdioma.forEach((btn) => {
      btn.addEventListener('mouseenter', () => callbacksSonido.onHover?.());
      btn.addEventListener('click', () => {
        const lang = btn.dataset.lang;
        if (!IDIOMAS_DISPONIBLES.includes(lang)) return;
        opcionesActuales.idioma = lang;
        sincronizarUI(opcionesActuales);
        alCambiar(opcionesActuales);
        callbacksSonido.onHover?.();
      });
    });

    chkLibretaRosa?.addEventListener('change', () => {
      opcionesActuales.colorLibretaRosa = Boolean(chkLibretaRosa.checked);
      alCambiar(opcionesActuales);
      callbacksSonido.onHover?.();
    });

    chkCrt?.addEventListener('change', () => {
      opcionesActuales.lineasCRT = Boolean(chkCrt.checked);
      alCambiar(opcionesActuales);
      callbacksSonido.onHover?.();
    });

    chkVaho?.addEventListener('change', () => {
      opcionesActuales.mostrarVaho = Boolean(chkVaho.checked);
      alCambiar(opcionesActuales);
      callbacksSonido.onHover?.();
    });

    chkAyudasF?.addEventListener('change', () => {
      opcionesActuales.mostrarAyudasF = Boolean(chkAyudasF.checked);
      alCambiar(opcionesActuales);
      callbacksSonido.onHover?.();
    });

    chkFps?.addEventListener('change', () => {
      opcionesActuales.mostrarFPS = Boolean(chkFps.checked);
      alCambiar(opcionesActuales);
      callbacksSonido.onHover?.();
    });

    btnDefecto?.addEventListener('mouseenter', () => callbacksSonido.onHover?.());
    btnDefecto?.addEventListener('click', () => {
      const def = { ...OPCIONES_DEFECTO };
      Object.assign(opcionesActuales, def);
      sincronizarUI(opcionesActuales);
      alCambiar(opcionesActuales);
      callbacksSonido.onHover?.();
    });

    btnGuardar?.addEventListener('mouseenter', () => callbacksSonido.onHover?.());
    btnGuardar?.addEventListener('click', () => {
      const guardadas = guardarOpciones(opcionesActuales);
      Object.assign(opcionesActuales, guardadas);
      snapshotGuardado = { ...guardadas };
      sincronizarUI(opcionesActuales);
      alCambiar(opcionesActuales);
      mostrarAvisoGuardado();
      callbacksSonido.onClick?.(true);
    });

    btnVolver?.addEventListener('mouseenter', () => callbacksSonido.onHover?.());
    btnVolver?.addEventListener('click', () => {
      callbacksSonido.onClick?.(false);
      descartarYVolver();
    });

    cambiarTab('graficos');
    sincronizarUI(opcionesActuales);
    return {
      sincronizarUI,
      manejarTecla,
      reiniciarFoco: alAbrirPantalla,
      alAbrirPantalla,
      descartarYVolver,
    };
  }

  Object.assign(SS, {
    CONFIG_BASE,
    DIFICULTADES,
    IDIOMAS_DISPONIBLES,
    RESOLUCIONES_DISPONIBLES,
    obtenerDimensionesResolucion,
    TRADUCCIONES,
    traducir,
    OPCIONES_DEFECTO,
    cargarOpciones,
    sanitizarOpciones,
    guardarOpciones,
    restaurarOpciones,
    inicializarUIOpciones,
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
