import { Ch } from './lib.mjs'

export function cap2() {
  const c = new Ch('cap2', 'Rastro Digital', 'c2_')
  const say = (chat, ...l) => c.say(chat, ...l)
  const I = (from, t) => c.msg('interceptado', from, t)

  /* ===== 1. Apertura según cap1 ===== */
  c.sys({ time: '05:58', battery: 44, chatId: 'mateo', text: 'Cap. 2 · 05:58 · Cobertura intermitente. Mateo escribe desde un bar 24 h junto a la estación.', delayMs: 1500 })
  c.cond("cap1=='A'",
    () => say('mateo', 'Estoy en un bar de la avenida. Pedí un café y no he podido ni olerlo', 'Gracias por no mentirme antes. Es raro que alguien no lo haga'),
    () => say('mateo', 'Estoy en un bar de la avenida. El café, sin tocar', 'Clara… hay algo en cómo escribes que no me cuadra. Pero sigo'))
  say('mateo', 'Te paso el Archivo Cero. Cuatro bloques cifrados con luciérnaga', 'Y la primera página del contrato')
  c.gallery('doc_contrato')
  c.ask('mateo', [
    ['¿Dónde estás exactamente ahora?', { c2a: 'where' }, ['En un bar de la avenida. De espaldas a la puerta, sí, ya sé', 'Nadie me ha seguido. Creo']],
    ['¿Por qué lo partiste en cuatro bloques?', { c2a: 'why' }, ['Por si me pillaban. Sin la cadena entera no se lee nada', 'A Clara ya le salvó el cuello una vez. No sé si dos']],
    ['Necesito saber qué hay en ese contrato.', { c2a: 'contract' }, ['Léelo en Fotos. Aldaya firma una vigilancia sin juez', 'Y la cláusula 4: «Sombra» gestiona las filtraciones']],
  ])
  say('mateo', 'Pero el problema es otro: no sabemos DÓNDE la tienen. Sin eso el archivo no sirve de nada')

  /* ===== 2. Elena y el mapa de antenas ===== */
  c.cond("elena_knows=='true'",
    () => say('elena', 'Gracias por no mentirme antes. He hablado con Pablo, el de la operadora'),
    () => say('elena', 'Me mentiste antes y lo sé. He hablado con Pablo, el de la operadora. Dime quién eres de una vez'))
  c.ask('elena', [
    ['¿De verdad puede ayudarnos Pablo?', { c2b: 'pablo' }, ['Dice que sacará el último ping de Clara sin que lo despidan. Casi', 'Me ha prometido el mapa en diez minutos']],
    ['No metas a nadie más. Es peligroso.', { c2b: 'danger' }, ['Ya está metido, tía. Lo hace por Clara', 'No me pidas que me quede quieta']],
  ])
  c.msg('elena', 'elena', 'Antenas que captaron su móvil a las 03:14. Cada celda son 80 x 60 metros', { img: 'mapa_antenas' })
  c.gallery('mapa_antenas')
  say('elena', 'Yo ahí solo veo tres círculos. ¿Tú ves algo?')
  c.ask('elena', [
    ['Los círculos se cruzan en un punto. Déjame compararlo con otras cosas.', { c2c: 'cross' }, ['Tú eres mejor en esto que yo. Avísame en cuanto veas algo']],
    ['Reenvíame todo lo que te llegue de Pablo.', { c2c: 'fwd' }, ['Hecho. Lo tendrás todo en Fotos']],
  ])

  /* ===== 3. La factura ===== */
  say('mateo', 'Yo tengo otra cosa. La saqué de contabilidad hace un mes')
  c.msg('mateo', 'mateo', 'Factura de una logística a Vértice. Dos naves alquiladas 72 horas', { img: 'factura_almacen' })
  c.gallery('factura_almacen')
  say('mateo', 'Naves 12 y 27. Una es de servidores, la otra… no sé para qué')
  c.ask('mateo', [
    ['¿Cómo sacaste esa factura?', { c2d: 'how' }, ['De contabilidad, hace un mes. Creí que era una más. Qué idiota']],
    ['¿Para qué querrían dos naves?', { c2d: 'why' }, ['Una de servidores, seguro. La otra me da miedo pensarla. Mira los conceptos de la factura']],
  ])

  /* ===== 4. Canal interceptado ===== */
  say('mateo', 'Voy a hacer algo que no debería. Te abro el canal de Aldaya con Sombra')
  c.chat('interceptado', 'Canal V-OPS interceptado')
  I('directivo', 'Informe, Sombra. Quiero el móvil de Vega en mi mesa antes de las siete.')
  I('sombra', 'Terminal activo. Quien lo tiene es lento, torpe y honesto.')
  c.ask('mateo', [
    ['Están hablando de mí.', { c2e: 'me' }, ['Sí. Y no les gusta lo que oyen', 'Sigue leyendo']],
    ['¿Quién es el directivo?', { c2e: 'who' }, ['Aldaya. Operaciones Especiales. El que firma', 'Parece que ha dormido menos que nosotros']],
    ['Esto es ilegal, Mateo.', { c2e: 'legal' }, ['Todo lo que hace Vértice lo es. De eso va el archivo']],
  ])
  I('sombra', 'Habla con Soler. ¿Muevo a Vega?')
  I('directivo', 'Soler es un problema que se arregla solo. A Vega, no hasta que filtre algo: la nave 12 está sellada, cámaras y ronda cada ocho minutos.')
  c.ask('mateo', [
    ['Han dicho «nave 12». Tú me hablaste de la 12 y la 27.', { c2f: 'nave' }, ['Ya. Una de las dos es la buena', 'Hay que cruzarlo con el mapa y el plano']],
    ['Te llaman «problema», Mateo. ¿Debo preocuparme por ti?', { c2f: 'problem' }, ['Un poco. Yo más que tú', 'Pero sigo aquí. Eso cuenta']],
  ])
  c.sys({ chatId: 'interceptado', text: '— CIFRADO ROTO · adjunto interceptado —', delayMs: 900 })
  c.msg('interceptado', 'directivo', 'Plano del polígono. Plan B de reubicación. Nada por correo.', { img: 'plano_sectores' })
  c.gallery('plano_sectores')
  say('mateo', 'Plano, antenas, factura. Ya tenemos las tres. Cruza las tres')
  c.puzzle('tri')
  c.ask('mateo', [
    ['Voy a abrir Herramientas: el panel de rastreo.', { c2g: 'tool' }, ['Dame el sector. Una letra y un número, como en las coordenadas']],
    ['¿Y si la nave 27 también encaja?', { c2g: 'doubt' }, ['Por eso hay que cruzar las tres. El mapa dice dónde, la factura qué, el plano cuál']],
  ])
  c.wait('tri_ok', 'mateo', 'Herramientas → Panel de rastreo. Abre factura, mapa de antenas y plano; el sector es una letra y un número.')

  /* ===== 5. Triangulación resuelta ===== */
  c.ask('mateo', [
    ['Es el sector C4. Nave 12.', { share_tri: 'c4' }, ['Nave 12. Catres y agua. Lo dice la factura', 'Entonces es ahí. Joder']],
    ['El sector C4 coincide con factura, mapa y plano. Estoy seguro.', { share_tri: 'sure' }, ['Entonces vamos a por ella. Ya', 'Pero antes necesitamos el archivo entero']],
    ['Puede ser una trampa. La 27 también encaja con los servidores.', { share_tri: 'trap' }, ['Puede. Pero la 12 tiene catres, agua y cerradura reforzada. Los servidores no duermen']],
  ])
  say('sombra', 'Has llegado más lejos de lo previsto.', 'Sin el archivo no tienes nada. Y el archivo, sin ella, tampoco.')
  c.ask('sombra', [
    ['Dime dónde está Clara y hablamos.', { c2h: 'deal' }, ['Sin archivo no hay trato.', 'Pero te adelanto algo: está viva.']],
    ['Os va a caer todo encima.', { c2h: 'threat' }, ['Lo dicen todos. Luego firman.']],
    ['…', { c2h: 'silence' }, ['El silencio también contesta.', 'Y yo sé leerlo.']],
  ])
  c.sys({ time: '06:12', battery: 35, glitch: true, delayMs: 1200 })
  c.later('casero', 'casero', 'Señorita Vega, vino el fontanero y nadie abría. Le dejé nota. ¿Seguro que está bien?', 20000)
  c.later('mama', 'mama', 'Elena me dice que estáis juntas. Menos mal. Dadme un toque cuando podáis, cariño.', 35000)

  /* ===== 6. Descifrado ===== */
  say('mateo', 'Ya tengo los bloques. Desordenados: cada uno apunta al anterior con un hash', 'El primero lleva PREV 0000. El último, la firma de Aldaya. Ordénalos')
  c.puzzle('decode')
  c.ask('mateo', [
    ['¿Cómo sé la clave?', { c2i: 'key' }, ['La palabra del audio. Ya la tienes']],
    ['Voy a ello.', { c2i: 'go' }, ['Rápido. Si Aldaya la mueve, perdemos el rastro']],
  ])
  c.wait('decode_ok', 'mateo', 'Herramientas → Reconstrucción del Archivo Cero. Necesitas la palabra clave del audio y ordenar los 4 bloques (PREV → HASH).')
  c.ask('mateo', [
    ['Tengo el Archivo Cero: la firma de Aldaya y una autorización judicial nula.', { share_dec: 'sign' }, ['Entonces es verdad. Todo', 'Cuarenta y una personas. Periodistas, jueces, hasta un candidato']],
    ['Hay 41 nombres. Y el de Clara, con fecha de hace tres años.', { share_dec: 'names' }, ['Tres años. Tres años vigilándola', 'Cuarenta y una personas. Y nadie lo sabía']],
    ['Mateo… tu nombre no sale. Pero lo han tachado.', { share_dec: 'mateo' }, ['Ya. Es de lo poco que me da paz', 'Aun así me quieren fuera de juego']],
  ])
  c.cond("cap1=='A'",
    () => say('mateo', 'Lo has hecho sin mentirme. Hacía años que no me fiaba de nadie'),
    () => say('mateo', 'Lo hemos sacado. Pero luego tengo que preguntarte algo y no va a ser bonito'))
  say('mateo', 'Vale. ¿Y ahora qué hacemos con esto? Hay dos caminos')

  /* ===== 7. Decisión clímax ===== */
  c.ask('mateo', [
    ['Cuéntame las dos opciones despacio.', { c2j: 'slow' }, ['Uno: prensa. Ricardo publica en media hora y no podrán negarlo', 'Dos: rescate callado a la nave 12 antes de que la muevan']],
    ['Prefiero que decidamos con calma, aunque nos quede poco.', { c2j: 'calm' }, ['Calma es lo que no tenemos', 'Si publicamos, entran en pánico. Si callamos, quizá lleguemos antes. O no']],
  ])
  c.ask('mateo', [
    ['Filtramos todo. A la prensa. Ya.', { cap2: 'A' }, ['Vale. Se lo mando a Ricardo desde un correo anónimo', 'Si sale mal, salimos juntos']],
    ['Nada de prensa. Rescate silencioso a la nave 12.', { cap2: 'B' }, ['Vale. Entre nosotros tres y Elena', 'Conduce ella. Yo voy por la vía']],
  ])
  c.cond("cap2=='A'",
    () => c.msg('redaccion', 'ricardo', 'Me acaba de llegar algo. Es ENORME. Abro portada.'),
    () => c.msg('elena', 'elena', 'Cuenta conmigo, conduzco yo. Dime la dirección y salgo'))
  c.route4({
    AA: () => say('mateo', 'Portada a las 06:50. Si no la mueven en diez minutos, tendrán que dar la cara'),
    AB: () => say('mateo', 'Cero ruido. Estoy en el polígono a las 06:50. No sé si es lo correcto, pero contigo voy'),
    BA: () => say('mateo', 'Ricardo lo tiene. Lo mandé como si fuera Clara. Era lo que querías, ¿no?'),
    BB: () => say('mateo', 'Cero prensa. Pero no es lo que me dijo Clara que haríamos. Si me estás usando, lo voy a saber'),
  })
  c.ask('mateo', [
    ['Cuéntame qué ves ahí fuera.', { c2k: 'look' }, ['Una furgoneta gris en el semáforo. Podrían ser ellos', 'Me muevo']],
    ['Voy a avisar a Elena de lo que viene.', { c2k: 'elena' }, ['Hazlo. Y dile que no sea valiente, que sea lista']],
  ])
  I('directivo', 'Han localizado la 12. Fuera del polígono en una hora, Sombra.')
  say('sombra', 'Apagado remoto cuando muera la batería. Doce minutos. No habrá nada que rastrear.')
  c.sys({ time: '06:38', battery: 21, alert: 'Batería 21% · Sombra programa apagado remoto', delayMs: 1200 })

  c.cond("cap2=='A'",
    () => c.end(2, ['Has filtrado el Archivo Cero a la prensa: Vértice ha entrado en pánico.', 'La nave 12 (sector C4) es el último punto de retención de Clara.', 'Sombra ha programado un apagado remoto del móvil.'], { id: 'end2_A' }),
    () => c.end(2, ['Has ocultado las pruebas y has coordinado un rescate silencioso.', 'La nave 12 (sector C4) es el último punto de retención de Clara.', 'Sombra ha programado un apagado remoto del móvil.'], { id: 'end2_B' }))
  return c.json()
}
