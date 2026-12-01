import { Ch } from './lib.mjs'

export function cap3() {
  const c = new Ch('cap3', 'Última Conexión', 'c3_')
  const say = (chat, ...l) => c.say(chat, ...l)
  const L = (chat, from, t) => c.msg(chat, from, t)
  const ask = (chat, o) => c.ask(chat, o)

  /* ===== 1. Apertura según cap1+cap2 ===== */
  c.sys({ time: '06:41', battery: 18, chatId: 'mateo', text: 'Cap. 3 · 06:41 · Batería crítica. Quedan minutos de vida al móvil.', alert: 'Batería baja: 18%', delayMs: 1500 })
  c.route4({
    AA: () => { L('redaccion', 'ricardo', 'Portada abierta: «El Archivo Cero de Vértice». 1,2 millones de visitas en nueve minutos.'); say('mateo', 'Están ardiendo. Vértice dice que es «una campaña de difamación».', 'Pero ya no pueden negarlo. Y tú me dijiste la verdad desde el principio. Eso pesa.') },
    AB: () => say('mateo', 'Cero prensa. Elena aparca a trescientos metros. Yo estoy tras el muro de las vías.', 'Sombra está muy callada. Eso me da más miedo que sus mensajes.'),
    BA: () => { L('redaccion', 'ricardo', 'Portada abierta: «El Archivo Cero de Vértice». Dos millones de lecturas. ¿Quién envió esto?'); say('mateo', 'Lo han visto todos. Y yo sé quién lo envió. Y sé que no era Clara.', 'Cuando esto pase, quiero saber cuánto sabías de lo que iba a pasar con mi nombre.') },
    BB: () => say('mateo', 'Estoy en la parte trasera del polígono. Y sigo sin saber quién eres.', 'Sombra me ofreció un trato: mi libertad a cambio de ti. No he dicho que sí. Todavía.'),
  })
  ask('mateo', [
    ['¿Cómo está todo ahí fuera?', { c3a: 'out' }, ['Tenso. Cada coche que pasa parece uno de ellos.', 'Dos guardias en el muelle. No sé si hay más dentro.']],
    ['Mantén la calma, Mateo. Ahora nos toca a los dos.', { c3a: 'calm' }, ['Lo intento. No sé qué haremos si Clara no está en la 12.']],
    ['¿Confías en mí?', { c3a: 'trust' }, ['Más que antes de conocerte. Y eso ya es mucho.', 'Hoy no me queda otra, ¿no?'], "cap1=='A'"],
    ['¿Confías en mí?', { c3a: 'trust' }, ['Confiar es una palabra grande.', 'Cuando Clara aparezca, lo hablaremos tú, ella y yo.'], "cap1=='B'"],
  ])

  /* ===== 2. Sombra aprieta ===== */
  say('sombra', 'Tu batería muere en minutos y aun así sigues. Eso me gusta.')
  c.cond("cap2=='A'",
    () => say('sombra', 'Han publicado. Mi cliente va a hundirse; yo no. Dime dónde estás y esto acaba bien para alguien.'),
    () => say('sombra', 'Nadie ha publicado: miedo o plan. Sé que vais a por la 12. Os espero.'))
  ask('sombra', [
    ['Ya no tienes nada con lo que chantajearme.', { c3b: 'brave' }, ['Todavía tengo a Clara.', 'Y tengo tiempo.']],
    ['¿Y si te ofrezco un trato?', { c3b: 'deal' }, ['Los tratos se hacen entre iguales.', 'Tú estás sosteniendo un móvil con un 12 %.']],
    ['¿Por qué trabajas para ellos?', { c3b: 'why' }, ['Porque pagan. Y porque me gusta ganar.', 'Nunca he perdido una noche.']],
  ])
  c.sys({ time: '06:46', battery: 12, alert: 'Batería 12%', delayMs: 1200 })
  L('grupo_amigos', 'pablo', 'Vértice ha llamado a mi curro preguntando por Clara. He colgado. ¿Qué hago?')
  L('piso', 'marta', 'Clara, hay un coche gris abajo desde las cinco. Estoy asustada.')
  ask('mateo', [
    ['Están sacando a todos de su círculo para aislarla. Hay que acabar con esto.', { c3c: 'rush' }, ['Sí. Con el tiempo que queda, solo hay una opción: ir hasta el final.']],
    ['Díselo a Elena: que avise a su madre y a Marta.', { c3c: 'warn' }, ['Ahora mismo. Pero cada minuto cuenta.', 'Voy a pedirle que apague los móviles.']],
  ])

  /* ===== 3. Clara aparece ===== */
  c.chat('clara', 'Terminal de Emergencia')
  say('clara', '¿Hola?', 'Creo que… funciona. Alguien ha dejado un terminal de servicio encendido en la sala. Lo estoy usando con lo que me queda.')
  ask('clara', [
    ['¿Clara? ¿Eres Clara Vega?', { clara_asked: 'verify' }, ['Sí. Y reconozco el nombre de mi chat con Elena en esta pantalla.', 'Tú no eres Mateo. ¿Quién eres?']],
    ['Tranquila. Soy quien encontró tu móvil. Estoy intentando sacarte de ahí.', { clara_asked: 'honest' }, ['Entonces tienes un nombre y no me lo vas a dar. Está bien.', 'Importa lo que has hecho, no lo que eres.']],
    ['Soy Clara.', { clara_asked: 'lie' }, ['…', 'Qué raro. Porque Clara soy yo, y estoy aquí, viva, tecleando.']],
  ])
  c.cond("cap1=='A'",
    () => say('clara', 'Mateo me dijo ayer: «si me escribe un desconocido, que no me mienta». Parece que a ti no se te ha olvidado.'),
    () => say('clara', 'Voy a ser sincera: si alguien se hizo pasar por mí con Mateo, voy a tener esa conversación. Pero no ahora.'))
  say('clara', 'Estoy en la nave 12, sala interior, con la muñeca morada. Pero respiro. Y he descubierto un panel de emergencia que Vértice no sabe que existe.')
  ask('clara', [
    ['¿Cuánto tiempo te queda?', { c3d: 'time' }, ['Cinco minutos desde que corten la corriente. Sombra lo hará pronto.']],
    ['¿Hay guardias dentro?', { c3d: 'guards' }, ['Uno que hace ronda cada ocho minutos. El último pasó hace dos.']],
    ['¿Qué necesitas de mí?', { c3d: 'need' }, ['Tres cosas. Ahora te las cuento.']],
  ])
  say('clara', 'Capa uno: un código de consigna. Mi seguro. Lo conté en el grupo de la cena, en broma. Pablo se rió. Era verdad.', 'Capa dos: sintonizar el canal de la cerradura. Un pulso, más rápido cuanto más cerca.')
  c.note('ultima')
  say('clara', 'Capa tres: la salida buena. Te mando el plano. Hay cuatro puertas y solo una es de verdad.')
  c.gallery('plano_almacen')
  ask('clara', [
    ['Voy a buscar el código en el chat del grupo.', { c3e: 'chat' }, ['Mensajes → «Cena Viernes». Lo escribí yo misma, con un emoji.']],
    ['¿Y la salida? ¿Cómo sé cuál es la buena?', { c3e: 'exit' }, ['La que no tiene cámara ni vigilancia y se pueda abrir. Mira el plano con lupa.']],
    ['Lo haré. Aguanta.', { c3e: 'hold' }, ['Aguanto. Pero date prisa.']],
  ])
  c.sys({ time: '06:49', battery: 9, alert: 'APAGADO REMOTO PROGRAMADO · quedan 04:59', delayMs: 1000 })
  say('sombra', 'Lo he visto. Estás usando su panel. Ya no hay nada que hacer.')
  c.puzzle('extract')
  c.wait('extract_ok', 'clara', 'Herramientas → Extracción de emergencia: código de consigna (chat «Cena Viernes»), frecuencia por pulso y salida correcta en el plano.')

  /* ===== 4. Extracción resuelta ===== */
  ask('clara', [
    ['Las tres capas están abiertas. Sal por la puerta del tren.', { share_ext: 'go' }, ['Oigo el cerrojo. Se ha abierto.', 'Tengo noventa segundos hasta que Sombra corte la corriente.']],
    ['He abierto la 318, el canal y la S3. ¿Qué más?', { share_ext: 'all' }, ['Perfecto. Eres mejor que mis colegas.', 'Pero necesito que decidas algo, ahora.']],
    ['Corre, Clara.', { share_ext: 'run' }, ['Corro. Y tú no te apagues.']],
  ])
  c.route4({
    AA: () => say('sombra', 'No era lo que quería. Pero la prensa ya lo sabe todo.'),
    AB: () => say('sombra', 'Sabía que vendríais en silencio. Tengo veinte minutos para borraros a todos.'),
    BA: () => say('sombra', 'Hay alguien aquí que ha mentido mucho. Y no soy yo.'),
    BB: () => say('sombra', 'Quien miente, sobrevive. Quien confía, no. Vamos a ver cuál eres.'),
  })
  ask('sombra', [['No te tengo miedo, Sombra.', { c3g: 'brave' }, ['Deberías.']], ['Ya has perdido. Lo sabes.', { c3g: 'win' }, ['Eso se decide en los últimos segundos.']]])
  c.sys({ time: '06:53', battery: 5, alert: 'Batería 5% · Señal débil', delayMs: 1200 })
  say('clara', 'Tengo que pedirte algo. El terminal solo me da dos opciones.', 'Una: borrar el móvil y mandar una señal falsa a la otra punta de la ciudad.', 'Dos: mantener audio y GPS abiertos, en directo. Llegará quien tenga que llegar. Y Sombra también.')
  ask('clara', [
    ['¿Qué pasa si borro el móvil?', { c3f: 'wipe' }, ['Sombra los sigue a ellos. Yo salgo por las vías. Pero todo lo que sabes desaparece.']],
    ['¿Y si dejo la transmisión abierta?', { c3f: 'live' }, ['Mucha gente oirá lo que pase. Pero Sombra sabrá dónde estoy.']],
  ])
  ask('clara', [
    ['Borra todo. Manda la señal falsa. Sal por las vías.', { cap3: 'A' }, ['Hecho. Todo borrado. Aviso a Mateo y Elena.']],
    ['Mantén la transmisión abierta: audio y GPS en directo.', { cap3: 'B' }, ['Entendido. Dejo el micro abierto. Empieza la emisión.']],
  ])

  /* ===== 5. Los 8 finales (dos intervenciones del jugador en cada uno) ===== */
  const ENDINGS = {
    AAA: () => {
      c.sys({ time: '06:56', battery: 2, delayMs: 1200 })
      say('clara', 'Señal falsa enviada a la otra punta de la ciudad. Los están siguiendo a un camino vacío.', 'Salí por las vías. Elena me ha abrazado tan fuerte que me ha dolido y me daba igual.')
      ask('clara', [['¿Estás herida? ¿Necesitas médico?', null, ['La muñeca. Nada que no cure un buen café y mucho sueño.']], ['Me alegro tanto de oírte. De verdad.', null, ['Y yo de leerte. Cuando esto pase te invito a ese café.']]])
      say('mateo', 'Aldaya está esposado. La sede, precintada. Con el Archivo en portada, nadie puede taparlo.')
      L('redaccion', 'ricardo', 'Vega, estás despedida por no avisarme. ¿Mañana a las 9 para firmar el contrato nuevo?')
      ask('sombra', [['Se acabó, Sombra.', null, ['Contrato rescindido. No hay nadie a quien rastrear.']], ['Que tengas suerte ahí fuera.', null, ['La suerte no es mi departamento. Adiós.']]])
      say('clara', 'Te he borrado de mis chats para que no te encuentren. Pero te llevo en un sitio donde solo yo miro. Gracias por quedarte.')
      c.sys({ time: '06:58', battery: 1, chatId: 'clara', text: 'Teléfono restablecido. 0 mensajes. 0 fotos. 0 notas.', delayMs: 1500 })
    },
    AAB: () => {
      c.sys({ time: '06:56', battery: 2, delayMs: 1200 })
      say('clara', 'Emisión abierta. Audio y GPS en directo. Veinte mil personas escuchándonos respirar.', 'Se oyen pasos. Es Sombra, por el muelle. Y detrás… sirenas.')
      ask('clara', [['Escóndete detrás del cuadro de luces.', null, ['Voy. Me quedan treinta metros.']], ['Sigue hablando. Que todos te oigan.', null, ['Si Aldaya me escucha, que lo oiga. Lo digo: Vértice espía a 41 personas.']]])
      say('mateo', 'Estoy dentro. ¡CLARA! ¡Aquí!')
      c.sys({ chatId: 'clara', text: 'Transmisión: 612.440 oyentes · Policía en el perímetro.', delayMs: 1200 })
      say('sombra', 'Se acabó. Pero no voy a caer sola.')
      ask('elena', [['Dime que está bien.', null, ['La tengo. Está viva. Tiene un brazo roto y se ríe. ¡Se ríe!']], ['¿Dónde estás tú? ¿Estás a salvo?', null, ['En la puerta de las vías. Con mamá en camino. Gracias.']]])
      L('redaccion', 'ricardo', 'Toda la redacción llorando. Y toda España oyendo cómo Aldaya intenta huir por la azotea.')
      say('clara', 'Estoy en la ambulancia. Dicen que no es grave. Gracias por no apagar.')
    },
    ABA: () => {
      c.sys({ time: '06:56', battery: 2, delayMs: 1200 })
      say('clara', 'Todo borrado. Señal falsa a la otra punta de la ciudad. Sombra va persiguiendo fantasmas.', 'Salgo por las vías. Elena me espera con el coche en marcha y Mateo con una moto. Parece un atraco.')
      ask('clara', [['¿Y ahora qué hacemos con el Archivo?', null, ['Lo escondemos. Hasta que sepamos cómo usarlo sin que nos maten.']], ['¿Te has quedado una copia?', null, ['No. Esa es la gracia: ya no existe en este móvil.']]])
      say('mateo', 'Nadie sabe que estuvimos aquí. Ni la policía ni la prensa. Ni Vértice.')
      L('elena', 'elena', 'Mamá cree que anoche estuvimos juntas. Así debe seguir.')
      ask('clara', [['¿Te vas a esconder?', null, ['Un tiempo. Con otro nombre, otro móvil, la misma cabeza.']], ['Esto no puede quedar así.', null, ['No va a quedar así. Pero ahora toca respirar.']]])
      say('clara', 'Esto no ha acabado. Ha cambiado de manos. ¿Estás conmigo o te desvaneces?')
      c.sys({ time: '06:58', battery: 1, chatId: 'clara', text: 'Teléfono restablecido. Transmisión interrumpida.', delayMs: 1500 })
    },
    ABB: () => {
      c.sys({ time: '06:56', battery: 2, delayMs: 1200 })
      say('clara', 'Emisión abierta. Coordenadas en directo. Policía de camino: veintidós minutos… diez… cinco.')
      ask('clara', [['Aguanta. Ya casi llegan.', null, ['Lo intento. Oigo pasos en el muelle.']], ['Apártate de la puerta. Escóndete.', null, ['Detrás del cuadro de luces. Ahora sí.']]])
      c.sys({ chatId: 'clara', text: 'Se oyen sirenas. Se oye una carrera en el muelle. Se oye un portazo.', delayMs: 1500 })
      say('mateo', 'Estoy en la puerta de las vías. ¡Clara, aquí!')
      L('redaccion', 'ricardo', 'Aldaya detenido en su casa. Pero la agente no aparece en ningún sitio.')
      ask('sombra', [['Ya no tienes a dónde ir.', null, ['Siempre hay a dónde ir.', 'Se acabó esta noche. No la nuestra.']], ['Dime tu nombre.', null, ['Ni de broma.', 'Pero yo sí sé el tuyo.']]])
      say('sombra', 'Ya sé quién eres. Esta vez no hay terminal que apagar.')
      say('clara', 'Cuando salgas de esto, no mires hacia atrás. Y compra otro móvil.')
    },
    BAA: () => {
      c.sys({ time: '06:56', battery: 2, delayMs: 1200 })
      say('clara', 'Señal falsa enviada. Todo borrado. Salgo por las vías.')
      ask('clara', [['¿Vas bien? ¿Alguien te sigue?', null, ['Nadie. Pero la noche ha sido más larga que mi vida.']], ['Perdóname, Clara. Fui yo quien contestó como tú.', null, ['Lo sé. Hablaremos. No hoy.']]])
      say('mateo', 'Ricardo publicó con mi nombre sin querer. Me han identificado. Vértice sabe que filtré yo.', 'Me han despedido. Llevo una mochila y dos mil euros. Me largo.')
      ask('mateo', [['Mateo, lo siento. Puedo ayudarte.', null, ['No. Ya me ayudaste bastante.']], ['No era mi intención que pagaras tú.', null, ['Nunca lo es. Y siempre lo pago yo.']]])
      L('redaccion', 'ricardo', 'Hemos ganado. Pero hemos perdido gente por el camino.')
      say('mateo', 'No me llames. No me busques. Me hiciste creer que hablaba con una amiga.')
      c.sys({ time: '06:58', battery: 1, chatId: 'clara', text: 'Mateo ha abandonado el chat.', delayMs: 1500 })
    },
    BAB: () => {
      c.sys({ time: '06:56', battery: 2, delayMs: 1200 })
      say('clara', 'Emisión abierta. Dejo el micro conectado. Yo oigo todo.')
      c.sys({ chatId: 'clara', text: 'La emisión incluye el historial de chats. Todos leen: «Soy Clara. Luciérnaga. Dame el Archivo Cero».', delayMs: 1800 })
      ask('clara', [['Clara, puedo explicarlo.', null, ['Todos lo van a oír de tu propia boca. Explícalo.']], ['Corta la emisión. Por favor.', null, ['No puedo. Esto ya es del mundo.']]])
      L('redaccion', 'ricardo', 'Se ha filtrado el chat completo. Alguien se hizo pasar por Clara con su informante. ¿Quién es?')
      L('redaccion', 'lucia', 'Ya nadie habla de Vértice. Hablan del que contestó como Clara.')
      ask('mateo', [['Mateo, escúchame.', null, ['Lo han oído todo. Lo que yo creí. Lo que tú escondiste.']], ['No quería hacerte daño.', null, ['Nunca quieres. Pero lo haces.']]])
      say('sombra', 'Todos buscan al que contestó como Clara. Y ya sé dónde está.')
      say('clara', 'Salí. Aldaya cae. Pero la historia ya no es sobre ellos. Es sobre ti.')
    },
    BBA: () => {
      c.sys({ time: '06:56', battery: 2, delayMs: 1200 })
      say('clara', 'Todo borrado. Señal falsa a otra punta. Salgo.')
      ask('clara', [['¿Estás bien? ¿Necesitas algo?', null, ['Un abrazo y un baño caliente. Pero ya iré a por ello.']], ['Gracias por confiar.', null, ['No sé si confié. Sobreviví. No es lo mismo.']]])
      say('mateo', 'No hay prensa. No hay policía. Solo tú, yo y los demás en un coche.')
      L('elena', 'elena', 'Gracias por todo. De verdad. Pero no nos digas nada de lo que sabes.')
      ask('clara', [['No me he quedado nada. Te lo juro.', null, ['No te creo. El Archivo no se ha borrado de tu lado.', 'Tú te quedaste una copia.']], ['Sí, me quedé una copia. Por si acaso.', null, ['Lo sabía. Eso te hace igual que ellos.', 'Y no sé si eso me da miedo o me da pena.']]])
      say('sombra', 'Interesante. Quien tiene la copia ahora tiene un problema mayor que Vértice.')
      say('clara', 'Una última pregunta, y no es retórica: ¿quién eres, realmente?')
      c.sys({ time: '06:58', battery: 1, chatId: 'clara', text: 'Copia local del Archivo Cero detectada: 1 de 1.', delayMs: 1500 })
    },
    BBB: () => {
      c.sys({ time: '06:56', battery: 2, delayMs: 1200 })
      say('clara', 'Emisión abierta. Audio, GPS, todo. Alguien tiene que oírme.')
      ask('clara', [['Clara, esconde el móvil. Sombra viene.', null, ['No puedo. Ya está dentro.']], ['Resiste. Que nos oigan.', null, ['Hola… hola… ¿hay alguien?']]])
      c.sys({ chatId: 'clara', text: 'Se oyen pasos. Se oye una puerta. Se oye una respiración que no es la de Clara.', delayMs: 1800 })
      say('sombra', 'Gracias por la señal.')
      say('mateo', '¿Clara? ¿Clara, estás ahí? Estoy en la puerta… ¿Clara?')
      c.sys({ time: '06:57', battery: 2, chatId: 'clara', text: 'Transmisión interrumpida. Última ubicación: Nave 12. 0 oyentes.', delayMs: 1800 })
      ask('elena', [['Elena, no vayas a la nave.', null, ['¡Ya voy! ¡Ya estoy!']], ['Lo siento. Lo siento mucho.', null, ['No me pidas perdón. Dime dónde está mi hermana.']]])
      say('elena', 'Mateo, ¿dónde estás? Contesta. Os he perdido a los dos.')
      c.sys({ time: '03:14', battery: 61, chatId: 'mateo', text: 'Andén 3 · Estación Norte. Un móvil olvidado en un banco, con la pantalla encendida y sin bloqueo.', alert: 'Teléfono encontrado: «¿Eres tú?»', delayMs: 3000 })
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
