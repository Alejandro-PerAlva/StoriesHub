import { Ch } from './lib.mjs'

export function cap1() {
  const c = new Ch('cap1', 'El Terminal', 'c1_')
  const say = (chat, ...l) => c.say(chat, ...l)
  const amb = (chat, from, t) => c.msg(chat, from, t)

  /* ===== 1. Hallazgo ===== */
  c.sys({ time: '05:12', battery: 61, chatId: 'mateo', text: 'Andén 3 · Estación Norte. Un móvil olvidado en un banco, con la pantalla encendida y sin bloqueo.', alert: 'Teléfono encontrado: «Clara V.»', delayMs: 1500 })
  c.sys({ chatId: 'mateo', text: 'Última actividad registrada: 03:14. Hace casi dos horas.', delayMs: 1800 })
  say('mateo', 'Clara.', 'Clara, por lo que más quieras. Llevo dos horas llamándote.', 'Dime solo que estás bien.')
  c.ask('mateo', [
    ['No soy Clara. He encontrado este móvil en la estación.', { opening: 'honest' }, ['…', 'No. Eso es justo lo que escribiría alguien que la tiene.']],
    ['Soy yo. Estoy bien.', { opening: 'bluff' }, ['Gracias a Dios.', 'Espera. Clara no dice «estoy bien». Clara dice «resúmelo».']],
    ['¿Quién eres tú?', { opening: 'ask' }, ['Mateo. Mateo Soler. ¿De verdad no lo sabes?', 'Entonces o estás fingiendo, o no eres ella.']],
  ])
  say('mateo', 'Vértice sabe lo de anoche. Mi acceso al servidor caducó a las 02:50.', 'Alguien cerró la puerta detrás de mí.')
  c.ask('mateo', [
    ['¿Vértice? ¿Qué es Vértice?', { q1: 'what' }, ['Una empresa de seguridad. Y mucho más que eso.', 'No me hagas explicarlo por aquí.']],
    ['Cálmate. Respira y cuéntamelo despacio.', { q1: 'calm' }, ['Vale. Vale. Tienes razón. Respiro.', 'Fuimos a la reunión. Ella grabó. Y desde entonces, nada.']],
    ['¿Qué pasó exactamente a las 02:50?', { q1: 'time' }, ['Me desconectaron del servidor interno. A mí y a nadie más.', 'Eso solo pasa cuando alguien pide mi cabeza.']],
  ])
  say('mateo', 'Mira, sea quien seas: tengo que saber si puedo hablar contigo.', 'Clara guardaba todo en la nota «Caja Fuerte». Tiene PIN.')
  c.ask('mateo', [
    ['Dame un minuto, voy a revisar el teléfono.', { investigates: 'yes' }, ['Rápido. Cada minuto que ese móvil está encendido, alguien más sabe dónde está.']],
    ['No sé cómo se abre esa nota.', { investigates: 'help' }, ['Clara tenía una regla personal para las claves. Se la contó a alguien de su familia.', 'Mira lo que escribió a los suyos. Y el ticket que guardaba.']],
    ['¿Y si no consigo abrirla?', { investigates: 'doubt' }, ['Entonces me largo y borro este número.', 'Pero creo que puedes. Mira sus chats y sus fotos.']],
  ])
  c.puzzle('pin')

  /* ===== 2. Elena irrumpe ===== */
  say('elena', '¿Clara? ¿¿Clara?? Mamá me ha llamado llorando. Dice que no has dormido en casa.', 'Son las cinco y media. ¿Dónde estás?')
  c.ask('elena', [
    ['Soy otra persona. He encontrado el móvil de tu hermana en la estación. No te asustes.', { elena_knows: 'true' }, ['…¿Qué? ¿Está herida? ¡Dime algo!', 'Vale. Respiro. Pregunta lo que necesites. Tengo sus chats, sus cosas…']],
    ['Estoy bien, Elena. Es trabajo. No te preocupes.', { elena_knows: 'lied' }, ['Clara. Nunca me llamas «Elena» cuando estás bien. Siempre «pesada».', 'Algo va mal. Me callo, pero te vigilo.']],
    ['¿Te suena que Clara tuviera alguna regla para sus claves?', { elena_knows: 'true' }, ['¿Qué? ¿Por qué me preguntas eso?', 'Ayer, en el café, me lo contó. Está en el chat. Pero dime: ¿quién eres?']],
  ])
  amb('redaccion', 'ricardo', '¿Alguien ha visto a Vega? Cierro a las 8 y su pieza no está en el sistema.')
  say('mateo', '¿Sigues ahí? Abre la nota.')
  c.wait('pin_ok', 'mateo', 'Investiga el teléfono: Notas → «Caja Fuerte» (PIN). Pista: Fotos (ticket del Café Andén) y el chat «Elena». Nuevas respuestas al abrirla.')

  /* ===== 3. PIN resuelto: Clara abre el juego ===== */
  c.ask('mateo', [
    ['He abierto la Caja Fuerte. Había una nota para ti.', { share_pin: 'direct' }, ['…', 'Entonces sabes cómo piensa Clara. Eso es más de lo que sé de ti.']],
    ['Mesa y minutos. Así abrí la nota. ¿Quién te dijo esa regla?', { share_pin: 'rule' }, ['Nadie. La deduje yo hace meses.', 'Lo que no sabía es que se la había contado a alguien.']],
    ['Primero dime tú: ¿qué esperas que haya en esa nota?', { share_pin: 'probe' }, ['El Archivo Cero. Y una nota de voz.', 'Si has llegado a leerla, ya lo sabes.']],
  ])
  c.msg('mateo', 'mateo', '', { aud: 'voz_clara' })
  say('mateo', 'Está rota. Es lo último que supe de ella.')
  c.puzzle('audio')
  c.ask('mateo', [
    ['Voy a intentar limpiarla.', { audio_try: 'yes' }, ['En el móvil hay una app de Herramientas. Clara la usaba para esto.', 'Frecuencia y ganancia. Ajusta hasta que se estabilice.']],
    ['La he oído: solo estática.', { audio_try: 'static' }, ['Lo sé. Tiene que haber un punto donde se aclara.', 'Hay un limpiador en Herramientas. Pruébalo.']],
    ['¿Por qué te la mandó a ti y no a Elena?', { audio_try: 'why' }, ['Porque a Elena no la quería cerca de esto.', 'Anda, ábrela y escucha.']],
  ])

  /* ===== 4. Sombra ===== */
  c.chat('sombra', 'Número desconocido')
  say('sombra', 'Deja el teléfono donde lo encontraste.', 'Lo estás tratando mejor de lo que ella lo trató. Pero no eres Clara.')
  c.ask('sombra', [
    ['¿Dónde está Clara?', { sombra_tone: 'asks' }, ['A salvo. Mientras nadie haga ruido.', 'Ese «a salvo» depende de ti.']],
    ['Voy a llamar a la policía.', { sombra_tone: 'threat' }, ['Hazlo. Tardarán veinte minutos. Nosotros, tres.', 'No lo conviertas en una carrera. Clara ya perdió una.']],
    ['¿Quién eres?', { sombra_tone: 'who' }, ['Alguien que sabe más de ti que tú mismo.', 'Deja el móvil en la papelera del andén 3.']],
  ])
  say('sombra', 'Tienes veinte minutos. Después, iremos nosotros.')
  c.sys({ time: '05:34', battery: 52, alert: 'Rastreo activo: tu posición está siendo triangulada', delayMs: 900 })
  c.gallery('captura_sombra')
  say('mateo', 'Me acaba de llegar algo de Vértice. Te estaban rastreando. Lo sabían todo.')
  c.wait('audio_ok', 'mateo', 'Herramientas → Limpiador de audio. Ajusta frecuencia y ganancia hasta que la onda se estabilice. Luego podrás contárselo a Mateo.')

  /* ===== 5. Audio resuelto ===== */
  c.ask('mateo', [
    ['He limpiado el audio. Clara dice «Luciérnaga».', { share_audio: 'word' }, ['Luciérnaga.', 'Es la palabra con la que nos reconocimos la primera vez. Nadie más podía saberla.']],
    ['Clara pide perdón al final. ¿Por qué?', { share_audio: 'sorry' }, ['Porque me metió en esto. Y no tenía por qué.', 'Pero dijo la palabra, ¿verdad? Dímela.']],
    ['Dice que Elena no sabe nada y que no la metas.', { share_audio: 'elena' }, ['Entonces sácala de esto. Es lo que Clara quiere.', 'Dime la palabra que dice en el audio. Solo esa.']],
  ])
  say('mateo', 'Sigue sin explicarme qué haces tú con su móvil. Ni por qué conoces su regla de claves.')
  c.ask('mateo', [
    ['Lo encontré en el andén 3, a las 05:12. Encendido y sin bloqueo.', { story: 'found' }, ['Sin bloqueo. Clara jamás lo dejaba así.', 'Se lo dejó puesto a propósito. Para que alguien lo encontrara.']],
    ['Prefiero no contarte más hasta saber si puedo confiar en ti.', { story: 'guarded' }, ['Justo lo que haría Clara.', 'Es raro: me tranquiliza y me asusta a la vez.']],
  ])
  amb('redaccion', 'lucia', 'Los de gris han vuelto. Están en su mesa otra vez.')
  say('elena', 'Oye… Clara me dijo ayer que guardaba algo «en un sitio que nadie mira». ¿Te suena?')
  c.ask('elena', [
    ['No, pero lo buscaré. ¿Algo más que recuerdes?', { elena_help: 'yes' }, ['Habló de una consigna. Y del grupo de los viernes.', 'Pablo y Nuria no saben nada, ¿vale? Déjalos fuera.']],
    ['Dime todo lo que sepas de lo que investigaba.', { elena_help: 'all' }, ['Vértice. La palabra «Vértice» una y otra vez.', 'Me daba miedo. Y ahora me da más.']],
  ])

  /* ===== 6. Decisión clímax ===== */
  say('mateo', 'Escucha. Tengo el Archivo Cero. Cuatro bloques. Cifrados con esa palabra.')
  c.ask('mateo', [
    ['¿Por qué debería confiar en ti?', { m_trust: 'ask' }, ['Porque soy el único que te puede dar el archivo.', 'Y porque yo también quiero que vuelva.']],
    ['¿Qué es el Archivo Cero, exactamente?', { m_trust: 'what' }, ['Todo lo que Vértice no quiere que se sepa.', 'Cuatro bloques y una palabra. Si alguien lo abre, esto se acaba.']],
    ['¿Estás solo? ¿Alguien te sigue?', { m_trust: 'safe' }, ['No lo sé. Miro cada esquina del bar.', 'Si me ven, se acabó.']],
  ])
  say('mateo', 'Dime con quién hablo. Y no me mientas: esto mata gente.')
  c.ask('mateo', [
    ['No soy Clara. Encontré su móvil. Pero sé la palabra y quiero ayudarte a encontrarla.', { cap1: 'A' }, ['…', 'Lo sabía. Pero decírmelo es lo único que nadie de Vértice habría hecho.']],
    ['Soy Clara. Luciérnaga. Dame el Archivo Cero, Mateo. Ya.', { cap1: 'B' }, ['…', 'Vale, Clara. Hay algo en tu forma de escribir que no encaja. Pero no me queda otra.']],
  ])
  c.cond("cap1=='A'",
    () => say('mateo', 'Te creo. Si me traicionas, me matas.', 'Te mando el Archivo en cuanto tenga cobertura estable.'),
    () => say('mateo', 'Te lo mando por partes. Y cuando acabe, me explicas por qué has tardado dos horas en contestarme.', 'Cobertura estable en cinco minutos.'))
  c.sys({ time: '05:55', battery: 47, delayMs: 1500 })

  /* ===== fin cap 1 ===== */
  c.cond("cap1=='A'",
    () => c.end(1, ['Le dijiste la verdad a Mateo: eres un desconocido con el móvil de Clara.', 'La palabra clave es LUCIÉRNAGA. El Archivo Cero está en camino.', 'Sombra ya sabe que no eres Clara y te rastrea.'], { id: 'end1_A' }),
    () => c.end(1, ['Te hiciste pasar por Clara ante Mateo. Te cree… con dudas.', 'La palabra clave es LUCIÉRNAGA. El Archivo Cero está en camino.', 'Sombra ya sabe que no eres Clara y te rastrea.'], { id: 'end1_B' }))
  return c.json()
}
