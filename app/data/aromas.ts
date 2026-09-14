/**
 * Contenido editorial de las páginas /aroma/[slug]. Vive en código (no en la
 * base) porque es contenido de marca escrito una vez, no un dato que la
 * dueña edite desde el panel — igual criterio que usa `_branding/` para las
 * decisiones de diseño.
 *
 * `familiaNombre` conecta cada página con su familia real en la base
 * (`categorias.nombre`) para traer productos reales en vivo — nunca se
 * hardcodea una lista de productos aquí.
 */
export type Aroma = {
  slug: string
  titulo: string
  /** Familia real a la que corresponde, o null si es una página temática cruzada. */
  familiaNombre: string | null
  /** Respuesta directa en 1-2 frases, primero, para motores de respuesta (GEO). */
  respuestaDirecta: string
  cuerpo: string[]
}

export const AROMAS: Aroma[] = [
  {
    slug: 'cafe',
    titulo: 'Velas de café: el olor de una finca cafetera',
    familiaNombre: 'Café',
    respuestaDirecta:
      'Una vela de café reproduce el aroma del tueste recién hecho, no el del café molido en la taza — se logra con aceite esencial de café tostado sobre una base de cera de soya, nunca con café instantáneo.',
    cuerpo: [
      'El error más común al pensar en una "vela de café" es imaginar que huele a la bebida. No es así: el café en taza pierde casi todo su aroma en el agua caliente. Lo que se captura en cera es el tueste — ese momento en que el grano verde se vuelve oscuro y suelta un aroma tostado, casi a pan, con fondo de madera húmeda. Es el olor de estar parado frente al tostador, no frente a la cafetera.',
      'En Cocora, entre el Valle del Cocora y las fincas cafeteras del Quindío, la niebla de la mañana se mezcla con ese aroma de tueste antes de que salga el sol del todo. La Vela Café de Cocora está pensada para ese momento exacto: cera de soya, aceite esencial de café tostado y mecha de madera, que al arder suma un chisporroteo suave — el mismo sonido de fondo de una finca cafetera temprano.',
      'La Vela Finca de Altura va un paso más lejos: un tueste más oscuro, con fondo de cacao y avellana, pensado para el café que se cultiva por encima de los 1.700 msnm, donde el grano madura más lento y desarrolla más azúcar. Y el Difusor Recolector no es una vela sino varillas de ratán con esencia de café verde y flor de café — la nota floral que casi nadie asocia al café porque solo aparece antes de la cosecha, cuando el cafeto todavía está en flor.',
      'Si buscas algo para una oficina o un espacio de trabajo, el café es la familia más segura: no es dulce, no es floral, no compite con nada. Funciona como aroma de fondo, no como protagonista.'
    ]
  },
  {
    slug: 'flores-de-paramo',
    titulo: 'Flores de páramo: lo que solo crece sobre los 3.000 msnm',
    familiaNombre: 'Flores de páramo',
    respuestaDirecta:
      'Las "flores de páramo" son las especies vegetales que solo sobreviven por encima de los 3.000 metros de altura en Colombia — frailejones y flores silvestres de alta montaña — y su aroma en vela combina frescor de agua fría con una nota floral muy ligera, casi verde.',
    cuerpo: [
      'El páramo es un ecosistema que casi no existe fuera de los Andes tropicales: frío, húmedo, con una luz muy directa por la altura y una vegetación que ha tenido que adaptarse a las tres cosas a la vez. El frailejón es la especie más conocida — crece unos centímetros por año — y aunque su hoja casi no tiene aroma propio, el aire que lo rodea sí tiene una firma reconocible: agua muy fría, tierra húmeda, y una nota floral que viene de las flores silvestres que crecen a su alrededor, no del frailejón mismo.',
      'La Vela Chingaza recrea ese frescor con un fondo floral suave — está pensada como la puerta de entrada a la familia, la menos intensa de las dos. La Vela Sumapaz es más verde y más silvestre, con las flores de altura como protagonistas y menos peso del agua fría.',
      'Esta familia funciona particularmente bien en dormitorios: es fresca sin ser mentolada, floral sin ser empalagosa, y no interfiere con el sueño de la forma en que sí puede hacerlo una vela más densa (madera, especias). El Bruma de Monserrate, en formato ambientador en spray, es la opción para quien quiere el aroma sin encender nada — niebla de montaña con un toque floral, pensado para un cuarto o una sala que se refresca rápido antes de recibir visita.'
    ]
  },
  {
    slug: 'madera-y-humo',
    titulo: 'Madera y humo: el aroma de una fogata sin el humo real',
    familiaNombre: 'Madera y humo',
    respuestaDirecta:
      'Una vela de "madera y humo" combina notas de cedro o guadua con un toque ahumado dosificado — el reto técnico es que huela a fogata de montaña sin volverse agresiva ni parecer literalmente a quemado.',
    cuerpo: [
      'El humo es la nota más difícil de dosificar en perfumería de velas: en exceso, huele a cenicero; en la dosis correcta, evoca calor sin agresividad. La Vela Fogata del Llano busca exactamente ese punto medio — leña y cedro con un toque ahumado que se nota pero no domina, pensada para recrear la sensación de una fogata de montaña vista desde lejos, no metida en ella.',
      'La Vela Cabaña de Salento cambia el cedro por guadua — la madera con la que literalmente se construyen las cabañas del eje cafetero — y suma resina, que da una calidez envolvente sin nota de humo. Es la opción para quien quiere "madera" sin el componente ahumado: más cercana a un interior de madera recién barnizada que a una fogata.',
      'Esta familia es la más recomendada para las noches frías de las tierras altas colombianas (Bogotá, Boyacá, el altiplano nariñense): el frío hace que las notas cálidas y densas se perciban con más intensidad, mientras que en clima cálido tienden a sentirse pesadas.'
    ]
  },
  {
    slug: 'citricos-del-caribe',
    titulo: 'Cítricos del Caribe: la brisa salada de la costa colombiana',
    familiaNombre: 'Cítricos del Caribe',
    respuestaDirecta:
      'Los "cítricos del Caribe" combinan lima y mandarina con una nota salada de fondo — lo que distingue un cítrico "caribeño" de uno genérico no es la fruta, es la brisa marina que se le suma.',
    cuerpo: [
      'Cualquier vela de lima o mandarina es "cítrica". Lo que la vuelve específicamente Caribe colombiano es la nota salada que se le añade de fondo — un acorde que en perfumería se conoce como "accord marino" y que aquí se dosifica para recordar a la brisa de la costa, no a agua de mar literal.',
      'La Vela Brisa de Taganga lleva esa combinación al extremo más fresco: lima y mandarina sobre fondo salado, sin ninguna nota dulce que la endulce. La Vela Mercado de Getsemaní, en cambio, suma un toque de coco — pensada para el aroma de un mercado del centro histórico de Cartagena, donde la fruta cítrica convive con puestos de coco fresco. El Difusor Palenque cambia el registro: cítricos combinados con flor de azahar, una nota floral-cítrica clásica de la Colombia Caribe, en formato de varillas de ratán en vez de vela.',
      'Es la familia más recomendada para espacios sociales de clima cálido — salas, terrazas, cocinas — porque es la única de las cinco familias que no aporta ninguna sensación de calidez térmica. Donde el café, la madera y las especias "calientan" el ambiente percibido, los cítricos lo refrescan.'
    ]
  },
  {
    slug: 'especias',
    titulo: 'Especias: el olor de una cocina de pueblo colombiano',
    familiaNombre: 'Especias',
    respuestaDirecta:
      'La familia de "especias" en Aura se basa en panela, canela y clavo — el trío que define el olor de una cocina de pueblo colombiano en diciembre, no una mezcla genérica de especias navideñas.',
    cuerpo: [
      'Canela y clavo aparecen en velas de todo el mundo, casi siempre asociadas a Navidad en un sentido genérico. Lo que distingue esta familia es la panela: el azúcar de caña sin refinar que es imposible de replicar con azúcar blanca en perfumería, porque su aroma tiene notas de melaza y humo de trapiche que el azúcar procesada no tiene.',
      'La Vela Panela y Canela es la más literal: panela derretida, canela y un toque de clavo, pensada para oler "a diciembre" en el sentido colombiano del término — el mismo aroma de una olla de natilla o de una hoguera de pueblo en la antesala de Navidad. La Vela Mercado de Especias sube la intensidad con cardamomo, nuez moscada y jengibre — más densa, pensada para climas fríos donde una nota ligera se pierde. La Vela Aguapanela con Limón es la única con un giro cítrico: panela y un toque de limón, reconfortante sin caer en empalagosa, la opción de esta familia menos indicada para diciembre y más para cualquier época del año.',
      'Es la familia con más peso térmico percibido de las cinco: en un espacio pequeño y cerrado puede sentirse fuerte rápido. Funciona mejor en salas o cocinas amplias que en dormitorios.'
    ]
  },
  {
    slug: 'velas-para-regalar',
    titulo: 'Qué vela de Aura regalar, según a quién',
    familiaNombre: null,
    respuestaDirecta:
      'No existe una vela "para regalar" universal — la elección correcta depende de si quien recibe el regalo prefiere aromas frescos (cítricos, páramo), cálidos (madera, especias) o neutrales de fondo (café), y de si el espacio donde la va a usar es pequeño o abierto.',
    cuerpo: [
      'El error más común al regalar una vela es elegir la que a uno mismo le gusta, no la que le sirve a quien la recibe. Hay una pregunta más útil que "¿qué aroma te gusta?": ¿el espacio donde la vas a poner es pequeño y cerrado, o abierto y ventilado? En un baño o una habitación pequeña, las familias densas (especias, madera) se sienten fuertes rápido; en una sala amplia o una casa con corrientes de aire, esas mismas familias apenas se perciben y conviene ir a lo intenso.',
      'Para alguien que trabaja desde casa, el café es el regalo más seguro: es la familia menos polarizante de las cinco, funciona como aroma de fondo sin competir con nada, y no tiene una estación del año asociada (a diferencia de especias, que se lee como "diciembre").',
      'Para un regalo de bienvenida a una casa nueva, madera y humo (Cabaña de Salento en particular) tiene una asociación inmediata con "hogar" que las otras familias no tienen. Para alguien que vive en clima cálido — costa, Llano, valles bajos — los cítricos del Caribe son casi siempre un acierto porque son la única familia que refresca en vez de aportar calidez percibida.',
      'Y si de verdad no se sabe nada de los gustos de la persona: el quiz de perfil olfativo de Aura existe justo para este caso — dos minutos de preguntas y una recomendación basada en el catálogo real, no en una tabla genérica de "cítrico = alegre, madera = serio" que no dice nada sobre la persona específica.'
    ]
  },
  {
    slug: 'guia-notas-olfativas-colombianas',
    titulo: 'Guía de notas olfativas colombianas: qué significa cada una',
    familiaNombre: null,
    respuestaDirecta:
      'Las notas olfativas colombianas más usadas en perfumería artesanal son café tostado, frailejón/páramo, guadua, panela y accord marino caribeño — cada una remite a un lugar geográfico específico del país, no a un concepto abstracto como "fresco" o "dulce".',
    cuerpo: [
      'La perfumería internacional describe aromas con palabras como "amaderado", "cítrico" o "gourmand" — categorías útiles pero genéricas, que no dicen nada sobre de dónde viene el aroma. En Aura el criterio es distinto: cada nota remite a un lugar real de Colombia, y esta guía existe para que esa referencia geográfica tenga sentido incluso si nunca has estado ahí.',
      '<strong>Café tostado</strong> — el aroma del grano en el momento del tueste, no del café en taza. Viene de las fincas cafeteras del eje cafetero (Quindío, Risaralda, Caldas) y del Huila. <strong>Frailejón / páramo</strong> — no es el frailejón el que huele, sino el ecosistema completo a más de 3.000 msnm: agua muy fría, tierra húmeda, flores silvestres de altura. Existe en los páramos de Sumapaz, Chingaza y el altiplano cundiboyacense. <strong>Guadua</strong> — la madera con la que se construyen las cabañas del eje cafetero; su aroma es más resinoso y cálido que el cedro genérico. <strong>Panela</strong> — azúcar de caña sin refinar, con notas de melaza y un leve toque ahumado de trapiche que el azúcar blanca no tiene; asociada a la cocina de pueblo y a diciembre. <strong>Accord marino caribeño</strong> — la nota salada que se añade a los cítricos para evocar la brisa de la costa norte del país, distinta del "marino" genérico de la perfumería europea (más frío, menos salado).',
      'Conocer estas notas ayuda a elegir sin depender solo de la foto del producto: si te gustó cómo huele un páramo colombiano alguna vez, la familia Flores de páramo va a acertar más que adivinar por el nombre del producto.'
    ]
  }
]

export function buscarAroma(slug: string): Aroma | undefined {
  return AROMAS.find((a) => a.slug === slug)
}
