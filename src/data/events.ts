// ATTIVITÀ DI ESEMPIO — dati interamente sintetici.
// I luoghi sono zone note di Roma (coordinate verificate su OpenStreetMap), ma eventi, orari
// e adesioni sono inventati per la demo. Nessun organizzatore reale, nessun marchio,
// nessun dato personale.
//
// Regole da rispettare scrivendo nuovi esempi:
// - le iniziative sui vaccini sono solo INFORMATIVE sulle campagne pubbliche: l'app non
//   consiglia mai di vaccinarsi e rimanda sempre al medico di famiglia o al farmacista;
// - nei controlli gratuiti il valore si porta al medico: nessuna interpretazione dei risultati.
import type { ImageSourcePropType } from 'react-native';

import { dayLabel } from '../lib/dates';
import type { AgeGroup } from '../state/SettingsContext';

export type EventKind = 'vicini' | 'pubblici';
export type CoverIcon =
  | 'libro' | 'passi' | 'incontro' | 'biblioteca' | 'musica' | 'movimento' | 'telefono' | 'carte' | 'alberi'
  | 'vaccino' | 'cuore' | 'goccia' | 'occhio' | 'sedia' | 'bici' | 'mente' | 'onde' | 'casa';
export type CoverTint = 'verde' | 'pesca' | 'sabbia' | 'cielo';

export type EventItem = {
  id: string;
  kind: EventKind;
  title: string;
  /** Giorni da oggi. Assente = data da verificare */
  dayOffset?: number;
  time: string;
  zone: string;
  address: string;
  description: string;
  lat: number;
  lng: number;
  /** Foto, se disponibile; altrimenti si usa la copertina illustrata */
  image?: ImageSourcePropType;
  imageAlt?: string;
  cover?: { icon: CoverIcon; tint: CoverTint };
  /** Persone (simulate) che hanno già indicato «Ci sono» */
  baseAttendance: number;
  /** Fasce d'età a cui è rivolta l'attività. Assente = per tutti */
  ages?: AgeGroup[];
  /** Annuncio in evidenza: mostrato per primo */
  featured?: boolean;
  /** Pagina ufficiale sul TEMA (non sull'evento, che è di esempio) */
  info?: OfficialInfo;
};

export type OfficialInfo = { url: string; source: string };

// Pagine ufficiali sui temi delle iniziative pubbliche (indirizzi verificati a dicembre 2026).
// Rimandano solo a enti pubblici: Ministero della Salute, Istituto Superiore di Sanità,
// Regione Lazio, portale nazionale del Fascicolo sanitario elettronico.
const MINISTERO = 'Ministero della Salute';
const ISS = 'Istituto Superiore di Sanità';
const INFO = {
  influenza: { url: 'https://www.salute.gov.it/new/it/faq/faq-influenza-e-vaccinazione-antinfluenzale/', source: MINISTERO },
  screening: { url: 'https://www.salute.gov.it/new/it/faq/faq-screening-tumori/', source: MINISTERO },
  pressione: {
    url: 'https://www.issalute.it/index.php/la-salute-dalla-a-alla-z-menu/i/ipertensione-arteriosa-o-pressione-alta',
    source: ISS,
  },
  glicemia: { url: 'https://www.issalute.it/index.php/la-salute-dalla-a-alla-z-menu/d/diabete-generalita', source: ISS },
  vista: {
    url: 'https://www.salute.gov.it/new/it/tema/prevenzione-ipovisione-e-cecita/giornata-mondiale-della-vista/',
    source: MINISTERO,
  },
  casa: {
    url: 'https://www.salute.gov.it/new/it/tema/piano-nazionale-della-prevenzione/prevenire-gli-incidenti-domestici/',
    source: MINISTERO,
  },
  caregiver: { url: 'https://www.regione.lazio.it/cittadini/sociale-famiglie/caregiver-familiare', source: 'Regione Lazio' },
  fascicolo: { url: 'https://www.fascicolosanitario.gov.it/', source: 'Fascicolo sanitario elettronico (portale nazionale)' },
  movimento: {
    url: 'https://www.salute.gov.it/new/it/tema/malattie-cardio-cerebrovascolari/la-prevenzione-primaria-nellanziano-oltre-65-anni/',
    source: MINISTERO,
  },
  memoria: { url: 'https://www.salute.gov.it/new/it/faq/faq-demenze/', source: MINISTERO },
  sangue: { url: 'https://www.donailsangue.salute.gov.it/it/sangue-pagina/domande-e-risposte-faq/', source: MINISTERO },
} satisfies Record<string, OfficialInfo>;

// Fasce d'età ricorrenti
const OVER: AgeGroup[] = ['Over 65'];
const SENIOR: AgeGroup[] = ['51–65', 'Over 65'];
const ADULT: AgeGroup[] = ['31–50', '51–65', 'Over 65'];
const UNDER_65: AgeGroup[] = ['18–30', '31–50', '51–65'];

// Foto con licenza libera (vedi README), senza marchi né scritte visibili
const photo = {
  caffe: {
    image: require('../../assets/images/caffe.jpg'),
    imageAlt: 'Tre persone anziane sedute su un divano bevono un caffè e chiacchierano',
  },
  passeggiata: {
    image: require('../../assets/images/passeggiata.jpg'),
    imageAlt: 'Due persone anziane passeggiano su un viale alberato',
  },
  orto: {
    image: require('../../assets/images/orto.jpg'),
    imageAlt: 'Due donne sorridenti curano insieme le piantine di un orto',
  },
  ballo: {
    image: require('../../assets/images/ballo.jpg'),
    imageAlt: 'Una coppia di persone anziane balla sorridendo',
  },
  pressione: {
    image: require('../../assets/images/pressione.jpg'),
    imageAlt: 'Un’operatrice sanitaria misura la pressione a una signora anziana seduta sul divano',
  },
  acquagym: {
    image: require('../../assets/images/acquagym.jpg'),
    imageAlt: 'Un gruppo di persone anziane fa ginnastica in piscina con le braccia alzate',
  },
  nordicWalking: {
    image: require('../../assets/images/nordic-walking.jpg'),
    imageAlt: 'Due persone anziane camminano con i bastoncini lungo un viale alberato',
  },
  infermiera: {
    image: require('../../assets/images/infermiera.jpg'),
    imageAlt: 'Un’infermiera sorridente parla con un signore anziano seduto',
  },
  assistenza: {
    image: require('../../assets/images/assistenza.jpg'),
    imageAlt: 'Un’infermiera abbraccia sorridendo una signora anziana',
  },
  famiglia: {
    image: require('../../assets/images/famiglia.jpg'),
    imageAlt: 'Una giovane operatrice sanitaria insieme a due persone anziane in un giardino fiorito',
  },
  screening: {
    image: require('../../assets/images/screening.jpg'),
    imageAlt: 'Una signora anziana sorridente, accompagnata dalla figlia, in un ambulatorio con il personale sanitario sullo sfondo',
  },
  taiChi: {
    image: require('../../assets/images/tai-chi.jpg'),
    imageAlt: 'Un gruppo di persone fa tai chi in un parco, al mattino',
  },
};

export const EVENTS: EventItem[] = [
  // ——— Pubblici: iniziative per la salute in stile ASL e Comune (esempi illustrativi) ———
  {
    id: 'pub-antinfluenzale-bologna',
    kind: 'pubblici',
    title: 'Open day della vaccinazione antinfluenzale',
    dayOffset: 2,
    time: '9:00 – 13:00',
    zone: 'Piazza Bologna',
    address: 'Piazza Bologna, lato fermata della metropolitana, Roma',
    description:
      'Giornata in cui la ASL offre la vaccinazione antinfluenzale prevista dalla campagna pubblica stagionale. Porta con te la tessera sanitaria. Per sapere se la vaccinazione fa per te, parlane prima con il tuo medico di famiglia o con il farmacista.',
    lat: 41.91396,
    lng: 12.5206,
    ...photo.assistenza,
    baseAttendance: 38,
    ages: SENIOR,
    info: INFO.influenza,
  },
  {
    id: 'pub-antinfluenzale-info-montesacro',
    kind: 'pubblici',
    title: 'Campagna antinfluenzale: incontro informativo',
    dayOffset: 1,
    time: '17:00 – 18:30',
    zone: 'Montesacro',
    address: 'Piazza Sempione, Montesacro, Roma',
    description:
      'Personale sanitario spiega a chi si rivolge la campagna pubblica contro l’influenza, quando parte e a chi rivolgersi. Per decidere cosa fare nel tuo caso, parla con il tuo medico di famiglia o con il farmacista.',
    lat: 41.93578,
    lng: 12.53531,
    cover: { icon: 'vaccino', tint: 'cielo' },
    baseAttendance: 21,
    info: INFO.influenza,
  },
  {
    id: 'pub-pressione-trastevere',
    kind: 'pubblici',
    title: 'Misurazione gratuita della pressione',
    dayOffset: 0,
    time: '9:30 – 12:30',
    zone: 'Trastevere',
    address: 'Piazza di San Cosimato, Trastevere, Roma',
    description:
      'Personale sanitario misura la pressione e scrive il valore su un foglio da portare al tuo medico di famiglia, che è la persona giusta per valutarlo. Non serve prenotare.',
    lat: 41.88679,
    lng: 12.46954,
    ...photo.pressione,
    baseAttendance: 27,
    ages: ADULT,
    info: INFO.pressione,
  },
  {
    id: 'pub-glicemia-esquilino',
    kind: 'pubblici',
    title: 'Controllo gratuito della glicemia',
    dayOffset: 4,
    time: '8:30 – 11:30',
    zone: 'Esquilino',
    address: 'Piazza Vittorio Emanuele II, ingresso dei giardini, Roma',
    description:
      'Misurazione dello zucchero nel sangue con una goccia presa dal dito. Il valore viene scritto su un foglio da mostrare al tuo medico di famiglia: qui non si fanno diagnosi.',
    lat: 41.89458,
    lng: 12.50432,
    cover: { icon: 'goccia', tint: 'pesca' },
    baseAttendance: 19,
    ages: ADULT,
    info: INFO.glicemia,
  },
  {
    id: 'pub-screening-sangiovanni',
    kind: 'pubblici',
    title: 'Open day degli screening gratuiti',
    dayOffset: 1,
    time: '9:00 – 13:00',
    zone: 'San Giovanni',
    address: 'Piazza di San Giovanni in Laterano, Roma',
    description:
      'Giornata dedicata ai programmi di screening gratuiti del Servizio sanitario nazionale per la prevenzione dei tumori del seno, del collo dell’utero e del colon-retto, per le fasce d’età previste. Il personale della ASL spiega come funzionano, controlla se rientri nei programmi e ti aiuta a prenotare il tuo esame gratuito. Porta con te la tessera sanitaria. Gli esiti arrivano dalla ASL: per ogni domanda parla con il tuo medico di famiglia.',
    lat: 41.88689,
    lng: 12.50455,
    ...photo.screening,
    baseAttendance: 41,
    ages: ADULT,
    featured: true,
    info: INFO.screening,
  },
  {
    id: 'pub-vista-trieste',
    kind: 'pubblici',
    title: 'Controllo gratuito della vista',
    dayOffset: 6,
    time: '9:00 – 12:00',
    zone: 'Trieste',
    address: 'Piazza Annibaliano, Roma',
    description:
      'Un breve controllo della vista con personale sanitario. Non sostituisce la visita specialistica: per qualsiasi dubbio parla con il tuo medico di famiglia.',
    lat: 41.92435,
    lng: 12.5158,
    cover: { icon: 'occhio', tint: 'sabbia' },
    baseAttendance: 16,
    ages: SENIOR,
    info: INFO.vista,
  },
  {
    id: 'pub-casa-sicura-flaminio',
    kind: 'pubblici',
    title: 'Una casa sicura per muoversi tranquilli',
    dayOffset: 5,
    time: '16:00 – 17:30',
    zone: 'Flaminio',
    address: 'Piazza Antonio Mancini, Flaminio, Roma',
    description:
      'Incontro pratico con personale sanitario su luci, tappeti, maniglie e scale: piccoli accorgimenti per muoversi in casa con più sicurezza.',
    lat: 41.93062,
    lng: 12.46435,
    cover: { icon: 'casa', tint: 'verde' },
    baseAttendance: 14,
    ages: SENIOR,
    info: INFO.casa,
  },
  {
    id: 'pub-caregiver-eur',
    kind: 'pubblici',
    title: 'Sportello per familiari e caregiver',
    dayOffset: 7,
    time: '10:00 – 12:30',
    zone: 'EUR',
    address: 'Piazza Guglielmo Marconi, EUR, Roma',
    description:
      'Informazioni sui servizi pubblici di assistenza a domicilio e di sostegno per chi si prende cura di una persona anziana. Si può venire anche insieme.',
    lat: 41.83361,
    lng: 12.47088,
    ...photo.famiglia,
    baseAttendance: 12,
    ages: ADULT,
    info: INFO.caregiver,
  },
  {
    id: 'pub-digitale-pigneto',
    kind: 'pubblici',
    title: 'Aiuto digitale per i servizi sanitari online',
    dayOffset: 2,
    time: '15:00 – 18:00',
    zone: 'Pigneto',
    address: 'Via del Pigneto, angolo Via Macerata, Roma',
    description:
      'Volontari aiutano a usare il fascicolo sanitario elettronico, a prenotare visite sui canali ufficiali e a ritrovare online i propri documenti sanitari. Porta il tuo telefono.',
    lat: 41.88935,
    lng: 12.52643,
    cover: { icon: 'telefono', tint: 'cielo' },
    baseAttendance: 11,
    ages: SENIOR,
    info: INFO.fascicolo,
  },
  {
    id: 'pub-camminata-monteverde',
    kind: 'pubblici',
    title: 'Camminata di gruppo nel verde',
    dayOffset: 4,
    time: '9:30',
    zone: 'Monteverde, verso Villa Pamphili',
    address: 'Largo di Porta San Pancrazio, Roma',
    description:
      'Iniziativa comunale per camminare insieme nel verde, con un accompagnatore e un passo adatto a tutti. Circa un’ora, con pause.',
    lat: 41.88856,
    lng: 12.46158,
    cover: { icon: 'alberi', tint: 'verde' },
    baseAttendance: 31,
    info: INFO.movimento,
  },
  {
    id: 'pub-biblioteca-testaccio',
    kind: 'pubblici',
    title: 'Allenamento della memoria in biblioteca',
    dayOffset: 8,
    time: '10:30 – 12:00',
    zone: 'Testaccio',
    address: 'Largo Giovanni Battista Marzi, Testaccio, Roma',
    description:
      'Giochi di parole, letture e piccoli esercizi per tenere allenata la mente, in compagnia e senza voti. Gratuito.',
    lat: 41.87619,
    lng: 12.47113,
    cover: { icon: 'mente', tint: 'sabbia' },
    baseAttendance: 15,
    ages: SENIOR,
    info: INFO.memoria,
  },
  {
    id: 'pub-ginnastica-ostia',
    kind: 'pubblici',
    title: 'Ginnastica dolce gratuita sul lungomare',
    dayOffset: 9,
    time: '9:00 – 10:00',
    zone: 'Ostia',
    address: 'Piazza Anco Marzio, Lido di Ostia, Roma',
    description:
      'Iniziativa comunale di attività fisica all’aperto con istruttori qualificati: esercizi semplici, da fare in piedi o seduti.',
    lat: 41.72987,
    lng: 12.27789,
    cover: { icon: 'movimento', tint: 'cielo' },
    baseAttendance: 24,
    ages: OVER,
    info: INFO.movimento,
  },
  {
    id: 'pub-donazione-sangue',
    kind: 'pubblici',
    title: 'Donare il sangue: incontro informativo',
    dayOffset: 10,
    time: '11:00 – 13:00',
    zone: 'Città universitaria',
    address: 'Piazzale Aldo Moro, Roma',
    description:
      'Volontari e personale sanitario spiegano come si diventa donatori e dove si dona. Chi può donare lo stabilisce sempre il personale sanitario.',
    lat: 41.90243,
    lng: 12.51157,
    cover: { icon: 'cuore', tint: 'pesca' },
    baseAttendance: 33,
    ages: UNDER_65,
    info: INFO.sangue,
  },

  // ——— Vicini: il giornale del quartiere, soprattutto movimento e benessere ———
  {
    id: 'passeggiata-villa-borghese',
    kind: 'vicini',
    title: 'Passeggiata lenta a Villa Borghese',
    dayOffset: 1,
    time: '10:00',
    zone: 'Villa Borghese',
    address: 'Piazzale Flaminio, all’ingresso della villa, Roma',
    description: 'Una passeggiata tranquilla all’aria aperta, al passo di tutti, con pause sulle panchine.',
    lat: 41.91191,
    lng: 12.47623,
    ...photo.passeggiata,
    baseAttendance: 11,
  },
  {
    id: 'stretching-appio',
    kind: 'vicini',
    title: 'Ginnastica dolce e allungamento',
    dayOffset: 0,
    time: '10:30',
    zone: 'Appio Latino',
    address: 'Piazza dei Re di Roma, giardini centrali, Roma',
    description: 'Esercizi lenti per sciogliere schiena, spalle e gambe. Si può fare tutto anche da seduti.',
    lat: 41.88121,
    lng: 12.51425,
    cover: { icon: 'movimento', tint: 'sabbia' },
    baseAttendance: 13,
    ages: SENIOR,
  },
  {
    id: 'taichi-pamphili',
    kind: 'vicini',
    title: 'Tai chi nel parco',
    dayOffset: 1,
    time: '9:00',
    zone: 'Villa Pamphili',
    address: 'Villa Doria Pamphilj, ingresso di Via Vitellia, Roma',
    description: 'Movimenti lenti e respirazione, per l’equilibrio e la calma. Adatto anche a chi non l’ha mai fatto.',
    lat: 41.88279,
    lng: 12.45354,
    ...photo.taiChi,
    baseAttendance: 17,
  },
  {
    id: 'nordic-villa-ada',
    kind: 'vicini',
    title: 'Nordic walking per principianti',
    dayOffset: 2,
    time: '9:30',
    zone: 'Villa Ada',
    address: 'Villa Ada, vicino al laghetto, Roma',
    description: 'Camminare con i bastoncini aiuta a tenere il passo e coinvolge anche le braccia. I bastoncini si possono prendere in prestito sul posto.',
    lat: 41.93491,
    lng: 12.50343,
    ...photo.nordicWalking,
    baseAttendance: 10,
    ages: ADULT,
  },
  {
    id: 'acquagym-garbatella',
    kind: 'vicini',
    title: 'Acquagym dolce in piscina',
    dayOffset: 2,
    time: '11:00',
    zone: 'Garbatella',
    address: 'Piazza Augusto Albini, Garbatella, Roma (ritrovo per andare insieme in piscina)',
    description: 'Esercizi in acqua bassa, leggeri per le articolazioni. Ci si ritrova in piazza e si va insieme alla piscina di quartiere.',
    lat: 41.8645,
    lng: 12.48454,
    ...photo.acquagym,
    baseAttendance: 9,
    ages: SENIOR,
  },
  {
    id: 'cammino-caffarella',
    kind: 'vicini',
    title: 'Gruppo di cammino alla Caffarella',
    dayOffset: 3,
    time: '9:00',
    zone: 'Parco della Caffarella',
    address: 'Largo Pietro Tacchi Venturi, ingresso del parco, Roma',
    description: 'Ogni settimana lo stesso percorso nel verde, circa 45 minuti a passo tranquillo. Chi è stanco si ferma e aspetta il gruppo.',
    lat: 41.86762,
    lng: 12.52607,
    cover: { icon: 'passi', tint: 'verde' },
    baseAttendance: 15,
    ages: SENIOR,
  },
  {
    id: 'camminata-eur',
    kind: 'vicini',
    title: 'Giro del laghetto dell’EUR',
    dayOffset: 3,
    time: '9:00',
    zone: 'EUR',
    address: 'Viale America, lato laghetto, Roma',
    description: 'Un giro tutto in piano intorno al lago, con calma. Si può fare anche solo un pezzo.',
    lat: 41.83012,
    lng: 12.46669,
    cover: { icon: 'onde', tint: 'cielo' },
    baseAttendance: 7,
    ages: ADULT,
  },
  {
    id: 'orto-garbatella',
    kind: 'vicini',
    title: 'Un pomeriggio nell’orto condiviso',
    dayOffset: 3,
    time: '15:00',
    zone: 'Garbatella',
    address: 'Piazza Benedetto Brin, Garbatella, Roma',
    description: 'Coltivare insieme all’aria aperta, scambiarsi semi e consigli, conoscere i vicini.',
    lat: 41.8622,
    lng: 12.48216,
    ...photo.orto,
    baseAttendance: 4,
  },
  {
    id: 'equilibrio-centocelle',
    kind: 'vicini',
    title: 'Esercizi per l’equilibrio',
    dayOffset: 4,
    time: '10:00',
    zone: 'Centocelle',
    address: 'Piazza dei Mirti, Centocelle, Roma',
    description: 'Semplici esercizi in piedi, con una sedia vicina per appoggiarsi, per sentirsi più sicuri nei movimenti di tutti i giorni.',
    lat: 41.88118,
    lng: 12.56618,
    cover: { icon: 'movimento', tint: 'pesca' },
    baseAttendance: 8,
    ages: OVER,
  },
  {
    id: 'letture-trastevere',
    kind: 'vicini',
    title: 'Letture ad alta voce in compagnia',
    dayOffset: 4,
    time: '16:30',
    zone: 'Trastevere',
    address: 'Piazza di Santa Maria in Trastevere, Roma',
    description: 'Storie, poesie e ricordi da leggere e ascoltare insieme. Non serve portare nulla.',
    lat: 41.88956,
    lng: 12.47051,
    cover: { icon: 'libro', tint: 'sabbia' },
    baseAttendance: 8,
  },
  {
    id: 'yoga-sedia-prati',
    kind: 'vicini',
    title: 'Yoga sulla sedia',
    dayOffset: 5,
    time: '10:30',
    zone: 'Prati',
    address: 'Piazza Giuseppe Mazzini, Roma',
    description: 'Respiro e movimenti dolci restando seduti: un modo gentile per sciogliere il corpo.',
    lat: 41.91569,
    lng: 12.46293,
    cover: { icon: 'sedia', tint: 'verde' },
    baseAttendance: 12,
    ages: OVER,
  },
  {
    id: 'bici-ponte-milvio',
    kind: 'vicini',
    title: 'Pedalata tranquilla lungo il Tevere',
    dayOffset: 5,
    time: '17:00',
    zone: 'Ponte Milvio',
    address: 'Piazzale di Ponte Milvio, Roma',
    description: 'Un giro in bicicletta sulla pista ciclabile, in piano e senza fretta. Si porta la propria bici.',
    lat: 41.93731,
    lng: 12.46618,
    cover: { icon: 'bici', tint: 'cielo' },
    baseAttendance: 18,
    ages: UNDER_65,
  },
  {
    id: 'coro-san-lorenzo',
    kind: 'vicini',
    title: 'Cantiamo insieme: coro di quartiere',
    dayOffset: 5,
    time: '18:00',
    zone: 'San Lorenzo',
    address: 'Piazza dei Sanniti, San Lorenzo, Roma',
    description: 'Canzoni popolari e di una volta, da cantare tutti insieme. Non serve essere intonati!',
    lat: 41.89872,
    lng: 12.51665,
    cover: { icon: 'musica', tint: 'verde' },
    baseAttendance: 12,
  },
  {
    id: 'musica-testaccio',
    kind: 'vicini',
    title: 'Musica e ballo in piazza',
    dayOffset: 6,
    time: '17:30',
    zone: 'Testaccio',
    address: 'Piazza Testaccio, vicino alla fontana, Roma',
    description: 'Canzoni di una volta e qualche passo di ballo: si muovono le gambe e si sta in compagnia.',
    lat: 41.87956,
    lng: 12.47705,
    ...photo.ballo,
    baseAttendance: 14,
    ages: ADULT,
  },
  {
    id: 'nonni-nipoti-torlonia',
    kind: 'vicini',
    title: 'Camminata di nonni e nipoti',
    dayOffset: 6,
    time: '10:00',
    zone: 'Villa Torlonia',
    address: 'Villa Torlonia, ingresso di Via Nomentana, Roma',
    description: 'Una passeggiata nel parco per tutte le generazioni, con giochi semplici lungo il percorso.',
    lat: 41.91477,
    lng: 12.51132,
    cover: { icon: 'incontro', tint: 'pesca' },
    baseAttendance: 22,
  },
  {
    id: 'caffe-monti',
    kind: 'vicini',
    title: 'Caffè e chiacchiere di quartiere',
    dayOffset: 2,
    time: '16:00',
    zone: 'Monti',
    address: 'Piazza della Madonna dei Monti, vicino alla fontana, Roma',
    description: 'Un momento informale per conoscere nuove persone del quartiere, davanti a un caffè.',
    lat: 41.8949,
    lng: 12.49088,
    ...photo.caffe,
    baseAttendance: 6,
  },
  {
    id: 'movimento-acquedotti',
    kind: 'vicini',
    title: 'Movimento dolce al Parco degli Acquedotti',
    dayOffset: 7,
    time: '9:30',
    zone: 'Parco degli Acquedotti',
    address: 'Ingresso di Via Lemonia, Parco degli Acquedotti, Roma',
    description: 'Esercizi semplici e lenti all’aperto, da fare in piedi o seduti, ognuno con il proprio ritmo.',
    lat: 41.85263,
    lng: 12.55905,
    cover: { icon: 'alberi', tint: 'verde' },
    baseAttendance: 9,
    ages: SENIOR,
  },
  {
    id: 'carte-prati',
    kind: 'vicini',
    title: 'Carte e giochi da tavolo in compagnia',
    dayOffset: 8,
    time: '15:30',
    zone: 'Prati',
    address: 'Giardini di Piazza Cavour, Roma',
    description: 'Una partita a carte, scopa o briscola, e qualche gioco da tavolo per tenere allenata la mente.',
    lat: 41.90535,
    lng: 12.46973,
    cover: { icon: 'carte', tint: 'pesca' },
    baseAttendance: 9,
    ages: SENIOR,
  },
  {
    id: 'lungomare-ostia',
    kind: 'vicini',
    title: 'Camminata sul lungomare di Ostia',
    dayOffset: 9,
    time: '9:30',
    zone: 'Ostia',
    address: 'Piazza dei Ravennati, vicino al pontile, Lido di Ostia, Roma',
    description: 'Una camminata in piano con la vista del mare, a passo tranquillo. Al ritorno, una pausa all’ombra.',
    lat: 41.72939,
    lng: 12.27665,
    cover: { icon: 'onde', tint: 'cielo' },
    baseAttendance: 20,
  },
];

export const eventById = (id: string) => EVENTS.find((e) => e.id === id);

/** «Oggi, mercoledì 2 dicembre» oppure «Data da verificare» */
export const eventDay = (e: EventItem) => (e.dayOffset == null ? 'Data da verificare' : dayLabel(e.dayOffset));
