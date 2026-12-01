import { Ch } from './lib.mjs'

export function cap2() {
  const c = new Ch('cap2', 'Rastro Digital', 'c2_')
  const say = (chat, ...l) => c.say(chat, ...l)
  const I = (from, t) => c.msg('interceptado', from, t)

  /* ===== 1. Apertura según cap1 ===== */
  c.sys({ time: '05:58', battery: 44, chatId: 'mateo', text: 'Cap. 2 · 05:58 · Cobertura intermitente. Mateo escribe desde un bar 24 h junto a la estación.', delayMs: 1500 })
  c.cond("cap1=='A'",
    () => say('mateo', 'Estoy en un bar de la avenida. He pedido un café y no me lo he podido beber.', 'Gracias por no mentirme antes. No sabes lo raro que es eso en esta historia.'),
    () => say('mateo', 'Estoy en un bar de la avenida. El café, sin tocar.', 'Clara… hay algo que no encaja en tu forma de escribir. Pero voy a seguir adelante.'))
  say('mateo', 'Te paso el Archivo Cero: cuatro bloques cifrados con luciérnaga.', 'Y la primera página del contrato.')
  c.gallery('doc_contrato')
  c.ask('mateo', [
    ['¿Dónde estás exactamente ahora?', { c2a: 'where' }, ['En un bar de la avenida, de espaldas a la puerta.', 'Nadie me ha seguido. Creo.']],
    ['¿Por qué lo partiste en cuatro bloques?', { c2a: 'why' }, ['Por si me atrapaban: nadie puede leer el archivo entero sin la cadena.', 'Eso salvó a Clara una vez. No sé si lo hará otra.']],
    ['Necesito saber qué hay en ese contrato.', { c2a: 'contract' }, ['Léelo en Fotos. Aldaya firma una vigilancia sin juez.', 'Y mira la cláusula 4: «Sombra» gestiona las filtraciones.']],
  ])
  say('mateo', 'El problema mayor: no sabemos DÓNDE tienen a Clara. Sin eso, el archivo no sirve de nada.')

  /* ===== 2. Elena y el mapa de antenas ===== */
  c.cond("elena_knows=='true'",
    () => say('elena', 'Gracias por no mentirme esta mañana. He hablado con Pablo, el de la operadora.'),
    () => say('elena', 'Me mentiste esta mañana. He hablado con Pablo, el de la operadora. Dime quién eres.'))
  c.ask('elena', [
    ['¿De verdad puede ayudarnos Pablo?', { c2b: 'pablo' }, ['Dice que sacará el último ping de Clara sin que lo despidan. Casi.', 'Me ha prometido el mapa en diez minutos.']],
    ['No metas a nadie más. Es peligroso.', { c2b: 'danger' }, ['Ya está metido. Lo hizo por Clara.', 'No me pidas que me quede quieta.']],
  ])
  c.msg('elena', 'elena', 'Antenas que captaron su móvil a las 03:14. Cada celda son 80 por 60 metros.', { img: 'mapa_antenas' })
  c.gallery('mapa_antenas')
  say('elena', 'Yo no lo entiendo. Dibuja tres círculos y ya está. ¿Tú lo ves?')
  c.ask('elena', [
    ['Los círculos se cruzan en un punto. Déjame compararlo con otras cosas.', { c2c: 'cross' }, ['Eres mejor que yo en esto. Avísame en cuanto veas algo.']],
    ['Reenvíame todo lo que te llegue de Pablo.', { c2c: 'fwd' }, ['Hecho. Lo vas a tener todo en Fotos.']],
  ])

  /* ===== 3. La factura ===== */
  say('mateo', 'Yo tengo otra cosa. La saqué de contabilidad hace un mes.')
  c.msg('mateo', 'mateo', 'Factura de una empresa de logística a Vértice. Dos naves alquiladas 72 horas.', { img: 'factura_almacen' })
  c.gallery('factura_almacen')
  say('mateo', 'Naves 12 y 27. Una para servidores. La otra… no sé para qué.')
  c.ask('mateo', [
    ['¿Cómo sacaste esa factura?', { c2d: 'how' }, ['De contabilidad, hace un mes. Creí que era una más. Ahora sé que no.']],
    ['¿Para qué querrían dos naves?', { c2d: 'why' }, ['Una para servidores, seguro. La otra me da miedo pensarla. Lee los conceptos de la factura.']],
  ])

  /* ===== 4. Canal interceptado ===== */
  say('mateo', 'Voy a hacer algo que no debería: te abro el canal entre Aldaya y Sombra.')
  c.chat('interceptado', 'Canal V-OPS interceptado')
  I('directivo', 'Informe de situación, Sombra. Quiero el móvil de Vega en mi mesa antes de las siete.')
  I('sombra', 'El terminal sigue encendido. Quien lo tiene no sabe lo que hace: es lento, torpe y honesto.')
  c.ask('mateo', [
    ['Están hablando de mí.', { c2e: 'me' }, ['Sí. Y no les gusta lo que oyen.', 'Sigue leyendo.']],
    ['¿Quién es el directivo?', { c2e: 'who' }, ['Aldaya. Operaciones Especiales. El que firma.', 'Parece que ha dormido menos que nosotros.']],
    ['Esto es ilegal, Mateo.', { c2e: 'legal' }, ['Todo lo que hace Vértice lo es. De eso va el archivo.']],
  ])
  I('sombra', 'Ha hablado con Soler. ¿Muevo a Vega?')
  I('directivo', 'Soler es un problema que se arregla solo. A Vega, no hasta que filtre algo: la nave 12 está sellada, cámaras y ronda cada ocho minutos.')
  c.ask('mateo', [
    ['Han dicho «nave 12». Tú me hablaste de la 12 y la 27.', { c2f: 'nave' }, ['Lo sé. Ahora sabemos que una de las dos es la buena.', 'Hay que cruzarlo con el mapa y el plano.']],
    ['Te llaman «problema», Mateo. ¿Debo preocuparme por ti?', { c2f: 'problem' }, ['Un poco. Y yo más que tú.', 'Pero sigo aquí. Eso cuenta.']],
  ])
  c.sys({ chatId: 'interceptado', text: '— CIFRADO ROTO · adjunto interceptado —', delayMs: 900 })
  c.msg('interceptado', 'directivo', 'Plano municipal del polígono para la reubicación de emergencia. Plan B. No por correo.', { img: 'plano_sectores' })
  c.gallery('plano_sectores')
  say('mateo', 'Ya tenemos plano, mapa de antenas y factura. Cruza las tres.')
  c.puzzle('tri')
  c.ask('mateo', [
    ['Voy a abrir Herramientas: el panel de rastreo.', { c2g: 'tool' }, ['Dame el sector: una letra y un número, como en las coordenadas.']],
    ['¿Y si la nave 27 también encaja?', { c2g: 'doubt' }, ['Por eso hay que cruzar las tres cosas. El mapa dice dónde, la factura qué, y el plano cuál.']],
  ])
  c.wait('tri_ok', 'mateo', 'Herramientas → Panel de rastreo. Abre factura, mapa de antenas y plano; el sector es una letra y un número.')

  /* ===== 5. Triangulación resuelta ===== */
  c.ask('mateo', [
    ['Es el sector C4. Nave 12.', { share_tri: 'c4' }, ['Nave 12. Donde están los catres y el agua. Lo dice la factura.', 'Entonces es ahí. Joder.']],
    ['El sector C4 coincide con factura, mapa y plano. Estoy seguro.', { share_tri: 'sure' }, ['Entonces vamos a por ella. Ya.', 'Pero antes necesitamos el archivo entero.']],
    ['Puede ser una trampa. La 27 también encaja con los servidores.', { share_tri: 'trap' }, ['Puede. Pero la 12 tiene catres, agua y una cerradura reforzada. No hay servidores con catres.']],
  ])
  say('sombra', 'Has llegado más lejos de lo que pensaba.', 'Lo que has descubierto no sirve sin el Archivo. Y el Archivo no sirve sin ella.')
  c.ask('sombra', [
    ['Dime dónde está Clara y hablamos.', { c2h: 'deal' }, ['No hay trato sin el archivo.', 'Pero te adelanto: está viva.']],
    ['Os va a caer todo encima.', { c2h: 'threat' }, ['Eso lo dicen todos. Luego firman.']],
    ['…', { c2h: 'silence' }, ['El silencio también es respuesta.', 'Y yo sé escucharla.']],
  ])
  c.sys({ time: '06:12', battery: 35, delayMs: 1200 })

  /* ===== 6. Descifrado ===== */
  say('mateo', 'Yo he juntado los bloques. Están desordenados: cada uno apunta al anterior con un hash.', 'El primero lleva PREV 0000. El último, la firma de Aldaya. Ordénalos.')
  c.puzzle('decode')
  c.ask('mateo', [
    ['¿Cómo sé la clave?', { c2i: 'key' }, ['La palabra de la nota de voz. Ya la tienes.']],
    ['Voy a ello.', { c2i: 'go' }, ['Rápido. Si Aldaya mueve a Clara, perdemos el rastro.']],
  ])
  c.wait('decode_ok', 'mateo', 'Herramientas → Reconstrucción del Archivo Cero. Necesitas la palabra clave del audio y ordenar los 4 bloques (PREV → HASH).')
  c.ask('mateo', [
    ['Tengo el Archivo Cero: la firma de Aldaya y una autorización judicial nula.', { share_dec: 'sign' }, ['Entonces es verdad. Todo.', 'Cuarenta y una personas. Periodistas, jueces, hasta un candidato.']],
    ['Hay 41 nombres. Y el de Clara, con fecha de hace tres años.', { share_dec: 'names' }, ['Tres años. La han vigilado tres años.', 'Cuarenta y una personas. Y nadie lo sabía.']],
    ['Mateo… tu nombre no sale. Pero lo han tachado.', { share_dec: 'mateo' }, ['Lo sé. Es de lo poco que me da paz.', 'Aun así, me quieren fuera de juego.']],
  ])
  c.cond("cap1=='A'",
    () => say('mateo', 'Lo has conseguido sin mentirme. Es la primera vez en años que me fío.'),
    () => say('mateo', 'Lo hemos conseguido. Pero tengo que preguntarte algo cuando acabe esto.'))
  say('mateo', 'Entonces, ¿qué hacemos con esto? Tenemos dos caminos.')

  /* ===== 7. Decisión clímax ===== */
  c.ask('mateo', [
    ['Cuéntame las dos opciones despacio.', { c2j: 'slow' }, ['Uno: filtrar a la prensa. Ricardo publica en media hora y Vértice no podrá negar nada.', 'Dos: rescate silencioso a la nave 12 antes de que muevan a Clara.']],
    ['Prefiero que decidamos con calma, aunque nos quede poco.', { c2j: 'calm' }, ['Calma es lo que no tenemos.', 'Si publicamos, entran en pánico. Si callamos, quizá lleguemos antes. O no.']],
  ])
  c.ask('mateo', [
    ['Filtramos todo. A la prensa. Ya.', { cap2: 'A' }, ['Vale. Voy a mandárselo a Ricardo desde un correo anónimo.', 'Si esto sale mal, saldremos juntos.']],
    ['Nada de prensa. Rescate silencioso a la nave 12.', { cap2: 'B' }, ['De acuerdo. Esto se queda entre nosotros tres y Elena.', 'Conduce ella. Yo iré por la vía.']],
  ])
  c.cond("cap2=='A'",
    () => c.msg('redaccion', 'ricardo', '…Acabo de recibir algo. Es enorme. Abro la portada.'),
    () => c.msg('elena', 'elena', 'Cuenta conmigo. Conduzco yo. Dame la dirección cuando la sepas.'))
  c.route4({
    AA: () => say('mateo', 'La portada saldrá a las 06:50. Si Vértice no mueve a Clara en diez minutos, tendrá que dar la cara.'),
    AB: () => say('mateo', 'Cero ruido. Llego al polígono a las 06:50. No sé si es lo correcto, pero contigo me fío.'),
    BA: () => say('mateo', 'Ricardo lo ha recibido. Lo mandé como si lo enviara Clara. Es lo que querías.'),
    BB: () => say('mateo', 'Cero prensa. Pero esto no es lo que me contó Clara. Si me usas, lo sabré.'),
  })
  c.ask('mateo', [
    ['Cuéntame qué ves ahí fuera.', { c2k: 'look' }, ['Una furgoneta gris en el semáforo. Podrían ser ellos.', 'Me voy a mover.']],
    ['Voy a avisar a Elena de lo que viene.', { c2k: 'elena' }, ['Hazlo. Y dile que no sea valiente. Que sea lista.']],
  ])
  I('directivo', 'Han localizado la 12. Quiero a todos fuera del polígono en una hora, Sombra.')
  say('sombra', 'Apagaré el rastreo cuando muera la batería. Siento que no hayamos podido ser amigos. Tiene doce minutos de vida.')
  c.sys({ time: '06:38', battery: 21, alert: 'Batería 21% · Sombra programa apagado remoto', delayMs: 1200 })

  c.cond("cap2=='A'",
    () => c.end(2, ['Has filtrado el Archivo Cero a la prensa: Vértice ha entrado en pánico.', 'La nave 12 (sector C4) es el último punto de retención de Clara.', 'Sombra ha programado un apagado remoto del móvil.'], { id: 'end2_A' }),
    () => c.end(2, ['Has ocultado las pruebas y has coordinado un rescate silencioso.', 'La nave 12 (sector C4) es el último punto de retención de Clara.', 'Sombra ha programado un apagado remoto del móvil.'], { id: 'end2_B' }))
  return c.json()
}
