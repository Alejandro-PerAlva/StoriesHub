import { Ch } from './lib.mjs'

export function cap3() {
  const c = new Ch('cap3', 'Última Conexión', 'c3_')
  const say = (chat, ...l) => c.say(chat, ...l)
  const L = (chat, from, t) => c.msg(chat, from, t)
  const ask = (chat, o) => c.ask(chat, o)

  /* ===== 1. Apertura según cap1+cap2 ===== */
  c.sys({ time: '06:41', battery: 18, chatId: 'mateo', text: 'Cap. 3 · 06:41 · Batería crítica. Quedan minutos de vida al móvil.', alert: 'Batería baja: 18%', delayMs: 1500 })
  c.route4({
    AA: () => { L('redaccion', 'ricardo', 'Portada abierta: «El Archivo Cero de Vértice». 1,2 millones de visitas en nueve minutos.'); say('mateo', 'Están ardiendo. Vértice dice que es «una campaña de difamación»', 'Pero ya no pueden negarlo. Y tú me dijiste la verdad desde el principio. Eso pesa') },
    AB: () => say('mateo', 'Cero prensa. Elena aparca a trescientos metros. Yo, tras el muro de las vías', 'Sombra lleva rato callada. Eso me da más miedo que sus mensajes'),
    BA: () => { L('redaccion', 'ricardo', 'Portada abierta: «El Archivo Cero de Vértice». Dos millones de lecturas. ¿Quién envió esto?'); say('mateo', 'Lo ha visto todo el mundo. Y yo sé quién lo mandó. No era Clara', 'Cuando esto acabe quiero saber cuánto sabías de lo que le iba a pasar a mi nombre') },
    BB: () => say('mateo', 'Estoy detrás del polígono. Y sigo sin saber quién eres', 'Sombra me ofreció un trato: mi libertad por ti. No he dicho que sí. Todavía'),
  })
  ask('mateo', [
    ['¿Cómo está todo ahí fuera?', { c3a: 'out' }, ['Tenso. Cada coche que pasa parece uno de ellos', 'Dos guardias en el muelle. Dentro, no sé']],
    ['Mantén la calma, Mateo. Ahora nos toca a los dos.', { c3a: 'calm' }, ['Lo intento. Pero si Clara no está en la 12 no sé qué hacemos']],
    ['¿Confías en mí?', { c3a: 'trust' }, ['Más que antes. Y eso ya es mucho', 'Hoy tampoco me queda otra, ¿no?'], "cap1=='A'"],
    ['¿Confías en mí?', { c3a: 'trust' }, ['Confiar es una palabra muy grande', 'Cuando Clara aparezca lo hablamos los tres'], "cap1=='B'"],
  ])

  /* ===== 2. Sombra aprieta ===== */
  say('sombra', 'Tu batería muere en minutos. Y sigues ahí.')
  c.cond("cap2=='A'",
    () => say('sombra', 'Han publicado. Mi cliente se hunde. Yo no. Dime dónde estás y alguien sale bien parado.'),
    () => say('sombra', 'Nadie ha publicado. Miedo o plan. Vais a la 12. Os espero.'))
  ask('sombra', [
    ['Ya no tienes nada con lo que chantajearme.', { c3b: 'brave' }, ['Todavía tengo a Clara.', 'Y tengo tiempo.']],
    ['¿Y si te ofrezco un trato?', { c3b: 'deal' }, ['Los tratos son entre iguales.', 'Tú sostienes un móvil al 12 %.']],
    ['¿Por qué trabajas para ellos?', { c3b: 'why' }, ['Pagan.', 'Y no he perdido una noche en mi vida.']],
  ])
  c.sys({ time: '06:46', battery: 12, glitch: true, delayMs: 1200 })
  c.later('mama', 'mama', 'Hija, por favor, dime algo. Una palabra. Solo una.', 12000)
  L('grupo_amigos', 'pablo', 'Me han llamado de Vértice al curro preguntando por Clara. He colgado. ¿Y ahora qué hago?')
  L('piso', 'marta', 'Clara, hay un coche gris abajo desde las cinco. Estoy cagada de miedo')
  ask('mateo', [
    ['Están sacando a todos de su círculo para aislarla. Hay que acabar con esto.', { c3c: 'rush' }, ['Sí. Con lo que queda solo hay una opción: ir hasta el final']],
    ['Díselo a Elena: que avise a su madre y a Marta.', { c3c: 'warn' }, ['Ahora mismo. Pero cada minuto cuenta', 'Le digo que apague los móviles']],
  ])

  /* ===== 3. Clara aparece ===== */
  c.chat('clara', 'Terminal de Emergencia')
  say('clara', '¿Hola?', 'Funciona. Alguien dejó un terminal de servicio encendido en la sala. Lo uso mientras dure')
  ask('clara', [
    ['¿Clara? ¿Eres Clara Vega?', { clara_asked: 'verify' }, ['Sí. Reconozco mi chat con Elena en esta pantalla', 'Tú no eres Mateo. ¿Quién eres?']],
    ['Tranquila. Soy quien encontró tu móvil. Estoy intentando sacarte de ahí.', { clara_asked: 'honest' }, ['Entonces tienes un nombre y no me lo vas a dar. Vale', 'Me importa lo que has hecho, no lo que eres']],
    ['Soy Clara.', { clara_asked: 'lie' }, ['…', 'Qué raro. Clara soy yo. Y estoy aquí, viva, tecleando']],
  ])
  c.cond("cap1=='A'",
    () => say('clara', 'Mateo dice siempre: «si me escribe un desconocido, que no me mienta». Tú no lo has hecho'),
    () => say('clara', 'Si alguien se hizo pasar por mí con Mateo, vamos a tener esa conversación. Ahora no'))
  say('clara', 'Nave 12, sala interior. Muñeca morada, pero respiro. He encontrado un panel de emergencia que Vértice ni sabe que existe')
  ask('clara', [
    ['¿Cuánto tiempo te queda?', { c3d: 'time' }, ['Cinco minutos desde que corten la corriente. Sombra lo hará ya']],
    ['¿Hay guardias dentro?', { c3d: 'guards' }, ['Uno. Ronda cada ocho minutos. Pasó hace dos']],
    ['¿Qué necesitas de mí?', { c3d: 'need' }, ['Tres cosas. Te las cuento']],
  ])
  say('clara', 'Capa uno: código de consigna. Mi seguro. Lo solté en el grupo de la cena, de coña. Pablo se rió. Iba en serio', 'Capa dos: sintonizar el canal de la cerradura. Un pulso, más rápido cuanto más cerca')
  c.note('ultima')
  say('clara', 'Capa tres: la salida buena. Te mando el plano. Cuatro puertas, una sola de verdad')
  c.gallery('plano_almacen')
  ask('clara', [
    ['Voy a buscar el código en el chat del grupo.', { c3e: 'chat' }, ['Mensajes, «Cena Viernes». Lo escribí yo, con un emoji']],
    ['¿Y la salida? ¿Cómo sé cuál es la buena?', { c3e: 'exit' }, ['La que no tenga cámara ni guardia y se pueda abrir. Mira el plano con lupa']],
    ['Lo haré. Aguanta.', { c3e: 'hold' }, ['Aguanto. Date prisa']],
  ])
  c.sys({ time: '06:49', battery: 9, alert: 'APAGADO REMOTO PROGRAMADO · quedan 04:59', glitch: true, delayMs: 1000 })
  c.later('banco', 'banco', 'MERIDIAN SEGURIDAD: Se ha cerrado la sesión en tu dispositivo por actividad sospechosa.', 15000)
  say('sombra', 'Lo he visto. Usas su panel. Ya no importa.')
  c.puzzle('extract')
  c.wait('extract_ok', 'clara', 'Herramientas → Extracción de emergencia: código de consigna (chat «Cena Viernes»), frecuencia por pulso y salida correcta en el plano.')

  /* ===== 4. Extracción resuelta ===== */
  ask('clara', [
    ['Las tres capas están abiertas. Sal por la puerta del tren.', { share_ext: 'go' }, ['Oigo el cerrojo. Se ha abierto', 'Noventa segundos hasta que Sombra corte la luz']],
    ['He abierto la 318, el canal y la S3. ¿Qué más?', { share_ext: 'all' }, ['Perfecto. Eres mejor que algunos colegas', 'Pero necesito que decidas algo. Ya']],
    ['Corre, Clara.', { share_ext: 'run' }, ['Corro. Tú no te apagues']],
  ])
  c.route4({
    AA: () => say('sombra', 'No quería esto. La prensa ya lo sabe todo.'),
    AB: () => say('sombra', 'Veníais en silencio. Veinte minutos para borraros a todos.'),
    BA: () => say('sombra', 'Aquí hay alguien que ha mentido mucho. No soy yo.'),
    BB: () => say('sombra', 'Quien miente sobrevive. Quien confía, no. Veamos cuál eres.'),
  })
  ask('sombra', [['No te tengo miedo, Sombra.', { c3g: 'brave' }, ['Deberías.']], ['Ya has perdido. Lo sabes.', { c3g: 'win' }, ['Se decide en los últimos segundos.']]])
  c.sys({ time: '06:53', battery: 5, alert: 'Batería 5% · Señal débil', delayMs: 1200 })
  say('clara', 'Tengo que pedirte algo. El terminal solo da dos opciones', 'Una: borrar el móvil y mandar una señal falsa al otro lado de la ciudad', 'Dos: audio y GPS abiertos, en directo. Llegará quien tenga que llegar. Sombra también')
  ask('clara', [
    ['¿Qué pasa si borro el móvil?', { c3f: 'wipe' }, ['Sombra los sigue a ellos. Yo salgo por las vías. Pero todo lo que sabes se pierde']],
    ['¿Y si dejo la transmisión abierta?', { c3f: 'live' }, ['Mucha gente oirá lo que pase. Pero Sombra sabrá dónde estoy']],
  ])
  ask('clara', [
    ['Borra todo. Manda la señal falsa. Sal por las vías.', { cap3: 'A' }, ['Hecho. Todo borrado. Aviso a Mateo y a Elena']],
    ['Mantén la transmisión abierta: audio y GPS en directo.', { cap3: 'B' }, ['Vale. Micro abierto. Empiezo a emitir']],
  ])

  /* ===== 5. Los 8 finales (dos intervenciones del jugador en cada uno) ===== */
  const ENDINGS = {
    // Mundo A: verdad + luz. La más esperanzada.
    AAA: () => {
      c.sys({ time: '06:56', battery: 2, delayMs: 1200 })
      say('clara', 'Señal falsa enviada. Los están siguiendo hacia una nave vacía en Getafe', 'Salí por las vías. Elena me ha abrazado tan fuerte que me ha dolido y me ha dado igual')
      ask('clara', [['¿Estás herida? ¿Necesitas un médico?', null, ['La muñeca. Nada que no arregle un café y dormir doce horas']], ['Me alegro tanto de leerte. De verdad.', null, ['Y yo de que hayas contestado, aunque no sepa a quién. Te invito a ese café']]])
      say('mateo', 'Aldaya, esposado. La sede, precintada. Con el archivo en portada ya no hay quien lo tape')
      L('redaccion', 'ricardo', 'Vega, estás despedida por no avisarme. ¿Mañana a las 9 para firmar el contrato nuevo?')
      ask('sombra', [['Se acabó, Sombra.', null, ['Contrato rescindido. No queda nadie a quien rastrear.']], ['Que tengas suerte ahí fuera.', null, ['La suerte no es mi departamento.']]])
      say('clara', 'Te he borrado de mis chats para que nadie te encuentre', 'Pero te llevo en un sitio donde solo miro yo. Gracias por quedarte')
      c.sys({ time: '06:58', battery: 1, chatId: 'clara', text: 'Teléfono restablecido. 0 mensajes. 0 fotos. 0 notas. Amanece en la estación Norte.', delayMs: 1800 })
    },
    // En directo: catarsis colectiva.
    AAB: () => {
      c.sys({ time: '06:56', battery: 2, delayMs: 1200 })
      say('clara', 'Emisión abierta. Audio y GPS en directo. Veinte mil personas oyéndome respirar', 'Pasos en el muelle. Es Sombra. Y detrás… sirenas')
      ask('clara', [['Escóndete detrás del cuadro de luces.', null, ['Voy. Treinta metros']], ['Sigue hablando. Que todos te oigan.', null, ['Vértice espía a 41 personas. Firma Aldaya. Lo digo yo, en directo, con nombre y apellidos']]])
      say('mateo', 'Estoy dentro. CLARA. ¡AQUÍ!')
      c.sys({ chatId: 'clara', text: 'Transmisión: 612.440 oyentes · Policía en el perímetro.', delayMs: 1200 })
      say('sombra', 'Se acabó. No pienso caer sola.')
      ask('elena', [['Dime que está bien.', null, ['La tengo. Brazo roto y se está riendo, joder, se ríe']], ['¿Y tú? ¿Estás a salvo?', null, ['En la puerta de las vías, con mamá de camino. No me sueltes ahora']]])
      L('redaccion', 'ricardo', 'Toda la redacción llorando. Y toda España oyendo cómo Aldaya intenta huir por la azotea')
      say('clara', 'Ambulancia. Dicen que no es grave', 'Seiscientas mil personas me han oído vivir. Gracias por no apagar')
    },
    // Rescate callado: ambigüedad moral.
    ABA: () => {
      c.sys({ time: '06:56', battery: 2, delayMs: 1200 })
      say('clara', 'Todo borrado. Señal falsa al otro lado de la ciudad. Sombra persiguiendo fantasmas', 'Salgo por las vías. Elena en el coche con el motor en marcha, Mateo en una moto. Parecemos un atraco')
      ask('clara', [['¿Y ahora qué hacemos con el Archivo?', null, ['Esconderlo. Hasta saber cómo usarlo sin que nos maten']], ['¿Te has quedado una copia?', null, ['No. Esa es la gracia: ya no existe en este móvil']]])
      say('mateo', 'Nadie sabe que estuvimos aquí. Ni la policía, ni la prensa, ni Vértice')
      L('elena', 'elena', 'Mamá cree que anoche estuvimos las dos en casa. Que siga creyéndolo')
      ask('clara', [['¿Te vas a esconder?', null, ['Un tiempo. Otro nombre, otro móvil, la misma cabeza']], ['Esto no puede quedar así.', null, ['No va a quedar así. Pero hoy toca respirar']]])
      say('clara', 'Esto no ha acabado. Solo ha cambiado de manos', '¿Estás conmigo o te desvaneces?')
      c.sys({ time: '06:58', battery: 1, chatId: 'clara', text: 'Teléfono restablecido. En la ventana de una oficina de la Torre Vértice se enciende una luz.', delayMs: 1800 })
    },
    // Policía guiada, Sombra escapa.
    ABB: () => {
      c.sys({ time: '06:56', battery: 2, delayMs: 1200 })
      say('clara', 'Emisión abierta. Coordenadas en directo. Policía a veintidós minutos… diez… cinco')
      ask('clara', [['Aguanta. Ya casi llegan.', null, ['Lo intento. Oigo pasos en el muelle']], ['Apártate de la puerta. Escóndete.', null, ['Detrás del cuadro de luces. Ahora sí']]])
      c.sys({ chatId: 'clara', text: 'Sirenas. Una carrera por el muelle. Un portazo. Silencio.', delayMs: 1500 })
      say('mateo', 'Estoy en la puerta de las vías. ¡Clara, aquí!')
      L('redaccion', 'ricardo', 'Aldaya detenido en su casa. La agente no aparece en ningún sitio')
      ask('sombra', [['Ya no tienes adónde ir.', null, ['Siempre hay adónde ir.', 'Se acabó esta noche. No la nuestra.']], ['Dime tu nombre.', null, ['Ni de broma.', 'Yo sí sé el tuyo.']]])
      say('sombra', 'Sé quién eres. Esta vez no habrá terminal que apagar.')
      say('clara', 'Cuando salgas de esto no mires atrás. Y compra otro móvil')
    },
    // Mateo paga el precio de tu mentira.
    BAA: () => {
      c.sys({ time: '06:56', battery: 2, delayMs: 1200 })
      say('clara', 'Señal falsa enviada. Todo borrado. Salgo por las vías')
      ask('clara', [['¿Vas bien? ¿Te sigue alguien?', null, ['Nadie. Pero esta noche ha durado más que mi vida']], ['Perdóname, Clara. Fui yo quien contestó como tú.', null, ['Lo sé. Hablaremos. Hoy no']]])
      say('mateo', 'Ricardo publicó con mi nombre en un documento. Vértice ya sabe que fui yo', 'Me han despedido. Mochila y dos mil euros. Me largo')
      ask('mateo', [['Mateo, lo siento. Puedo ayudarte.', null, ['No. Ya ayudaste bastante']], ['No quería que pagaras tú.', null, ['Nunca quieres. Y siempre pago yo']]])
      L('redaccion', 'ricardo', 'Hemos ganado. Y hemos perdido gente por el camino')
      say('mateo', 'No me llames. No me busques', 'Me hiciste creer que hablaba con una amiga')
      c.sys({ time: '06:58', battery: 1, chatId: 'clara', text: 'Mateo ha abandonado el chat. Última conexión: ahora.', delayMs: 1800 })
    },
    // Tu mentira es la noticia.
    BAB: () => {
      c.sys({ time: '06:56', battery: 2, delayMs: 1200 })
      say('clara', 'Emisión abierta. Dejo el micro conectado. Yo lo oigo todo')
      c.sys({ chatId: 'clara', text: 'La emisión incluye el historial de chats. Medio país lee: «Soy Clara. Luciérnaga. Dame el Archivo Cero».', delayMs: 1800 })
      ask('clara', [['Clara, puedo explicarlo.', null, ['Todos van a oírlo de tu boca. Explícalo']], ['Corta la emisión. Por favor.', null, ['No puedo. Ya no es nuestro']]])
      L('redaccion', 'ricardo', 'Se ha filtrado el chat entero. Alguien se hizo pasar por Clara con su informante. ¿Quién es?')
      L('redaccion', 'lucia', 'Ya nadie habla de Vértice. Hablan del que contestó como Clara')
      ask('mateo', [['Mateo, escúchame.', null, ['Lo han oído todo. Lo que yo creí y lo que tú escondías']], ['No quería hacerte daño.', null, ['Nunca quieres. Pero lo haces']]])
      say('sombra', 'Todos buscan al que contestó como Clara. Yo sé dónde está.')
      say('clara', 'Salí. Aldaya cae. Pero la historia ya no va de ellos', 'Va de ti')
    },
    // Ahora el Archivo lo tienes tú.
    BBA: () => {
      c.sys({ time: '06:56', battery: 2, delayMs: 1200 })
      say('clara', 'Todo borrado. Señal falsa a otra punta. Salgo')
      ask('clara', [['¿Estás bien? ¿Necesitas algo?', null, ['Un abrazo y un baño caliente. Ya iré a por ello']], ['Gracias por confiar.', null, ['No sé si confié. Sobreviví. No es lo mismo']]])
      say('mateo', 'No hay prensa. No hay policía. Solo tú, yo y los demás en un coche')
      L('elena', 'elena', 'Gracias por todo. De verdad. Pero no nos cuentes nada de lo que sabes. Nada')
      ask('clara', [['No me he quedado nada. Te lo juro.', null, ['No te creo. Tú te quedaste una copia']], ['Sí, me quedé una copia. Por si acaso.', null, ['Lo sabía. Eso te iguala a ellos. No sé si me da miedo o pena']]])
      say('sombra', 'Quien tiene la copia tiene un problema mayor que Vértice.')
      say('clara', 'Una última pregunta, y no es retórica', '¿Quién eres, de verdad?')
      c.sys({ time: '06:58', battery: 1, chatId: 'clara', text: 'Copia local del Archivo Cero detectada: 1 de 1. Nadie más la tiene.', delayMs: 1800 })
    },
    // Mundo B: el opuesto. Tragedia en bucle.
    BBB: () => {
      c.sys({ time: '06:56', battery: 2, delayMs: 1200 })
      say('clara', 'Emisión abierta. Audio, GPS, todo. Alguien tiene que oírme')
      ask('clara', [['Clara, esconde el móvil. Sombra viene.', null, ['No puedo. Ya está dentro']], ['Resiste. Que nos oigan.', null, ['Hola… hola… ¿hay alguien?']]])
      c.sys({ chatId: 'clara', text: 'Pasos. Una puerta. Una respiración que no es la de Clara.', delayMs: 1800 })
      say('sombra', 'Gracias por la señal.')
      say('mateo', '¿Clara? ¿Clara, estás ahí? Estoy en la puerta… ¿Clara?')
      c.sys({ time: '06:57', battery: 2, chatId: 'clara', text: 'Transmisión interrumpida. Última ubicación: Nave 12. 0 oyentes.', delayMs: 1800 })
      ask('elena', [['Elena, no vayas a la nave.', null, ['Ya voy. Ya estoy llegando']], ['Lo siento. Lo siento muchísimo.', null, ['No me pidas perdón. Dime dónde está mi hermana']]])
      say('elena', 'Mateo, ¿dónde estás? Contesta. Os he perdido a los dos')
      c.sys({ time: '03:14', battery: 61, chatId: 'mateo', text: 'Andén 3 · Estación Norte. Un móvil olvidado en un banco, con la pantalla encendida y sin bloqueo.', alert: 'Teléfono encontrado: «¿Eres tú?»', delayMs: 3200 })
      say('mateo', 'Clara. ¿Eres tú?')
    },
  }
  const CODES = ['AAA', 'AAB', 'ABA', 'ABB', 'BAA', 'BAB', 'BBA']
  const S3 = {
    AAA: ['Dijiste la verdad, filtraste a la prensa y borraste tu rastro.', 'Vértice cae a plena luz; Clara escapa por las vías.', 'Ya nadie podrá rastrearte.'],
    AAB: ['Verdad, prensa y transmisión abierta en directo.', 'Clara es rescatada en directo, herida pero viva.', 'Aldaya y Sombra, expuestos ante todo el país.'],
    ABA: ['Rescate silencioso y borrado total del móvil.', 'Clara y tú sois los únicos que conocéis el Archivo Cero.', 'Vértice sigue en pie. Nada ha terminado.'],
    ABB: ['Rescate con transmisión abierta: la policía llega a tiempo.', 'Aldaya cae; Sombra escapa.', 'Sombra sabe quién eres.'],
    BAA: ['Suplantaste a Clara, publicaste el Archivo y borraste el móvil.', 'Clara se salva; Mateo pierde todo y te da la espalda.', 'La verdad salió. Pero no gratis.'],
    BAB: ['Suplantación, filtración y emisión en directo.', 'El mundo oyó tu mentira, y esa es ya la noticia.', 'Sombra va a por ti.'],
    BBA: ['Suplantaste, ocultaste y borraste.', 'Clara se salva, pero tú te quedaste una copia del Archivo.', 'Y ella lo sabe.'],
    BBB: ['Suplantaste, ocultaste y dejaste la señal abierta.', 'Sombra llegó primero.', 'Otro móvil aparecerá encendido en un andén.'],
  }
  const go = i => {
    const code = i === 7 ? 'BBB' : CODES[i]
    const body = () => { ENDINGS[code](); c.end(3, S3[code], { ending: true, id: 'end_' + code }) }
    if (i === 7) { body(); return }
    c.cond(`cap1=='${code[0]}' && cap2=='${code[1]}' && cap3=='${code[2]}'`, body, () => go(i + 1))
  }
  go(0)
  return c.json()
}
