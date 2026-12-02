# CLAUDE.md — InSalute (Long Life Hack)

Prototipo nato da un export HTML single-file di un prototipo grafico (`Testo.txt`, solo locale) da trasformare in un'app completa, stabile e pronta per la demo, per un hackathon in ambito sanitario e sociale.

## REGOLE INDEROGABILI DELL'HACKATHON (ZERO TOLLERANZA)

Valgono per **ogni** riga di codice, testo dell'interfaccia, dato di esempio, commento, README e commit.

1. **Non commerciali.** Nessun modello di business, pubblicità, vendita, intermediazione, abbonamento o raccolta dati a fini di marketing.
2. **Senza marchi.** Nessuna promozione di aziende, prodotti o brand (inclusi promotori e partner dell'evento). Nessun nome commerciale di farmaci o prodotti sanitari: solo nomi generici o fittizi di esempio.
3. **Open source (non commerciale).** Il codice viene pubblicato su GitHub con una licenza che esclude l'uso commerciale (es. *PolyForm Noncommercial 1.0.0* o *CC BY-NC-SA 4.0*). Repository pulito con `README.md` e `LICENSE` adeguato.
4. **Non diagnostiche.** La soluzione informa, orienta, ricorda e collega. **NON** fa diagnosi, **NON** stima il rischio clinico individuale, **NON** interpreta sintomi o parametri clinici.
5. **Accanto al medico e al farmacista, mai al loro posto.** Per qualsiasi dubbio clinico o sanitario l'interfaccia rimanda esplicitamente al medico di medicina generale, al farmacista o ai servizi del SSN. In emergenza rimanda chiaramente al **112**.
6. **Nessun intervento sui farmaci.** L'app **NON** suggerisce, confronta, dosa, modifica, sospende né verifica interazioni tra farmaci, integratori o vaccini. Può solo offrire promemoria neutri o diari riepilogativi basati su ciò che l'utente inserisce.
7. **Nessuna scorciatoia.** Nessuna funzione per aggirare valutazioni di sicurezza/efficacia, ottenere farmaci non autorizzati o senza ricetta, acquistare farmaci o confrontarne i prezzi.
8. **Fonti ufficiali, dati aperti o sintetici.** Zero dati sanitari reali di pazienti. Solo dati sintetici/simulati realistici e fonti ufficiali (ISTAT, ISS, Rapporto Osservasalute, OECD, Ministero della Salute). Eventuali verifiche di notizie, pagine web o chat usano **contenuti interamente simulati**, senza mai citare o accusare siti reali.

### Checklist rapida prima di ogni modifica
- [ ] Il testo potrebbe sembrare un consiglio clinico personale o un giudizio sulla salute? → riformula in modo neutro e rimanda a medico/farmacista/SSN.
- [ ] Compare un nome di azienda, prodotto, farmaco, sponsor o servizio commerciale? → rimuovi o sostituisci con un nome generico/fittizio.
- [ ] Un dato sembra reale (persona, evento, appuntamento ufficiale)? → marcalo come esempio/simulato.
- [ ] Si raccolgono dati personali? → solo in locale sul dispositivo, nessun invio a terzi, nessun tracciamento.

## STANDARD DI QUALITÀ E ACCESSIBILITÀ
- **Accessibilità estrema:** utilizzabile da persone anziane con poca dimestichezza digitale. Testi grandi e leggibili, alto contrasto (WCAG AA minimo), target touch ≥ 48px, navigazione semplice, nessun passaggio complesso, linguaggio chiaro e non giudicante, supporto alla lettura vocale; eventuale supporto per caregiver/familiari.
- **Demo-ready:** stabile, nessun errore a runtime, dati sintetici precaricati, avviabile senza configurazioni complesse.

## REGOLA D'ORO
**Non fare assunzioni arbitrarie.** In caso di dubbio (interpretazione delle schermate, stack, comportamento di una feature, confine con le regole) fermarsi e chiedere all'utente proponendo 2–3 opzioni.

## FLUSSO DI LAVORO
Sviluppo per Milestone approvate dall'utente, una alla volta, con stop per il test al termine di ciascuna.

## CONVENZIONI DEL PROGETTO
- Lingua dell'interfaccia e della documentazione: **italiano**.
- Nome dell'app: **InSalute** (confermato). Logo: segnaposto con cuore, generato da `scripts/genera-icone.mjs`.
- Stack: **Expo SDK 58 + React Native + TypeScript**, Expo Router (`src/app/`), salvataggio solo locale (AsyncStorage). Anteprima su telefono con Expo Go. Leggere `AGENTS.md` prima di usare API Expo.
- Dati demo: zone reali e note di **Roma** (coordinate verificate su OSM), eventi/orari/partecipanti inventati, date relative a oggi. La città reale dell'utente arriva dal GPS e viene riconosciuta **offline** con i confini ISTAT (`src/data/comuni.json`, generato da `scripts/genera-comuni.mjs`). Mai usare servizi esterni di geocoding con la posizione dell'utente.
- Mappe: tessere OpenStreetMap (componente `MeetingMap`), niente librerie di mappe commerciali.
- Utenti principali: **over 65**. Testo base 18 pt, target touch ≥ 56 pt, colori testo con contrasto ≥ 4,5:1 (il corallo `#ee795d` solo per grafica; per testo usare `#b8462a`).
- Foto: solo con licenza libera e **senza marchi o scritte visibili**.
- Node.js è installato in `~/.local/node/bin` (non nel PATH di sistema).
- Palette (dal prototipo grafico originale): `--green:#173d34`, `--green2:#285a49`, `--cream:#faf8f2`, `--coral:#ee795d`, `--muted:#53645a`, `--line:#dce5da`, `--soft:#eaf1e8`. Font: Manrope (titoli), DM Sans (testo).
- Sezioni: **Pubblici** (prima pagina, iniziative per la salute) · Vicini (soprattutto movimento) · Consigli (buone abitudini con traguardi) · Iscrizioni · Tu.
- Eventi di esempio in `src/data/events.ts`, filtrati per zona, distanza e fascia d'età. Iniziative sui vaccini **solo informative** sulle campagne pubbliche, sempre con rimando a medico/farmacista; controlli gratuiti: il valore si porta al medico, nessuna interpretazione.
- «Serve aiuto?» (`src/app/aiuto.tsx`, bottone «Aiuto» nell'intestazione): 112, 116117 (cure non urgenti e guardia medica; attivo in tutto il Lazio dal 24/08/2026, altrove da verificare sul sito della ASL), numeri del medico, della farmacia e di una persona di fiducia scritti dall'utente e salvati solo in locale. L'app non chiama mai da sola.
- Accessibilità in «Tu»: dimensione testo, grassetto, contrasto elevato, lettura automatica (`useAutoRead`, in pausa se è attivo il lettore dello schermo), velocità voce, vibrazione, riduci animazioni.
- Consigli: abitudini generali (fonti OMS/Ministero della Salute) in `src/data/habits.ts`; diario solo locale, storico iniziale di esempio dichiarato come tale.
- Ogni evento/attività mostrato è etichettato come **attività di esempio**; le scelte «Ci sono» non sono prenotazioni.
- Pubblici non mostra l'invito a scegliere la fascia d'età (si sceglie in «Tu»).
- Anteprima web: `WebPhoneFrame` mostra l'app nella sagoma di uno smartphone 390 × 844 su schermi grandi; se la finestra è bassa la sagoma si rimpicciolisce in proporzione.
- Iniziative pubbliche: campo `info` con la **pagina ufficiale sul tema** (solo enti pubblici, costanti `INFO` in `events.ts`), bottone «Scopri di più sul sito ufficiale» + nota «informazioni sul tema, non su questo evento di esempio». L'annuncio con `featured: true` (open day degli screening gratuiti) va sempre per primo.
- «Proposta per te» (`lib/proposals.ts`, prop `proposal` di `EventFeed`): è la **prima scheda** della sezione **Vicini**, con l'etichetta «PER TE» e solo attività **ricreative** (`kind: 'vicini'`, mai iniziative sanitarie), dei prossimi 3 giorni, non ancora scelte, vicine e adatte all'età; tono d'invito, mai giudicante. Toccando il promemoria si apre «Vicini». «Proposta del giorno» in «Tu»: notifiche **locali** (`lib/dailyReminder.ts`), testo generico perché le date di esempio sono relative a oggi; spenta di default.
- «Ci sono» passa sempre da `useAttend` (scelta + calendario + messaggio). Calendario (`lib/calendar.ts`, expo-calendar): solo nell'app installata, **non in Expo Go** né sul web; gli id creati sono salvati in locale e tolti con «Non ci sono», «Rimuovi iscrizione» e «Reimposta la demo».
- Annunci (`EventCard`) pensati per stare **in uno schermo senza scorrere** (390 × 844): miniatura accanto al titolo, «Ascolta» tondo, data/orario/luogo in breve, descrizione su 2 righe, «Leggi tutto» e «Sito ufficiale» sulla stessa riga (la nota «sul tema, non sull'evento» è dentro «Leggi tutto» e nel suggerimento per il lettore dello schermo), posizione «1 di 12» nella testata. Pubblici e Vicini usano `Screen compact`. Cambio scheda con `usePageFlip` (pagina di giornale che si volta, disattivata con «Riduci le animazioni») e ritorno all'inizio dell'articolo tramite `useScreenScroll` di `Screen`.
- Consigli: mazzo di carte (`HabitDeck`), una abitudine alla volta, avanzamento automatico dopo «L'ho fatto!».
- Sorgente originale: `Testo.txt` (da non modificare; serve come riferimento). È **escluso da Git** (`.gitignore`) perché contiene nomi di servizi commerciali: non va pubblicato.
- Nessun nome di marca nemmeno nell'interfaccia (es. niente nomi di sistemi operativi o lettori di schermo: «lettore dello schermo del telefono»).
