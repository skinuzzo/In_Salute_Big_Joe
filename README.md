<p align="center">
  <img src="assets/brand/insalute-logo.png" alt="InSalute" width="420">
</p>

# InSalute

**Le cose belle succedono vicino a te.**

InSalute è un'app mobile (Android e iOS) **non commerciale**, pensata soprattutto per le persone **over 65**. Aiuta a:

- conoscere **iniziative pubbliche per la salute** in stile ASL e Comune: screening e controlli gratuiti, informazioni sulle campagne di vaccinazione, attività fisica, con il link alla **pagina ufficiale sul tema** (Ministero della Salute, Istituto Superiore di Sanità, Regione Lazio);
- trovare come prima scheda della sezione «Vicini» una **«Proposta per te»**: un'attività ricreativa vicina dei prossimi giorni (movimento, compagnia, cultura: mai controlli sanitari), con un promemoria facoltativo sul telefono;
- scoprire **attività di quartiere** vicine, soprattutto di movimento (passeggiate, ginnastica dolce, tai chi, nordic walking…);
- coltivare **piccole buone abitudini** quotidiane, una carta alla volta, con serie di giorni e traguardi da festeggiare;
- tenere a portata di mano le attività scelte, con il **punto di ritrovo** e, nell'app installata, l'aggiunta automatica al **calendario del telefono**;
- trovare subito **aiuto**: il bottone «Aiuto», in ogni pagina, porta al 112, al 116117 e ai numeri del proprio medico, della farmacia e di una persona di fiducia.

Il progetto è nato al **Long Life Hack**, hackathon in ambito sanitario e sociale.

> ⚠️ **InSalute non è un dispositivo medico e non sostituisce il medico o il farmacista.**
> Non fa diagnosi, non valuta sintomi e non dà indicazioni sui farmaci.
> Per qualsiasi dubbio sulla salute rivolgiti al tuo **medico di medicina generale**, al **farmacista** o ai servizi del **SSN**.
> In caso di emergenza chiama il **112**.

---

## Provare l'app sul telefono (anteprima)

Servono un computer con **Node.js 22 o più recente** e un telefono connesso **alla stessa rete Wi-Fi**.

1. Sul telefono installa l'app gratuita **Expo Go** dallo store di applicazioni del telefono.
2. Sul computer, nella cartella del progetto:

   ```bash
   npm install
   npm start
   ```

3. Inquadra il **codice QR** che compare nel terminale:
   - con la fotocamera del telefono, oppure
   - dall'app Expo Go, con «Scan QR code».

Se il telefono non si collega (ad esempio su reti aziendali o pubbliche), avvia con `npx expo start --tunnel`.

### Anteprima nel browser

```bash
npm run web
```

Comoda da proiettare durante una presentazione: su schermo grande l'app compare dentro la sagoma di uno smartphone (390 × 844 punti), con le stesse dimensioni che ha sul telefono (se la finestra è bassa, la sagoma si rimpicciolisce in proporzione). Alcune funzioni del telefono, come la vibrazione, il calendario e i promemoria, nel browser non sono disponibili.

### Calendario del telefono: serve l'app installata

L'aggiunta automatica al calendario usa la libreria `expo-calendar`, che **non funziona in Expo Go**. In Expo Go l'app non si blocca: in «Tu» spiega che la funzione è disponibile nell'app installata. Per provarla serve una *development build*, per esempio sul simulatore iOS (serve Xcode) o su un telefono Android collegato:

```bash
npx expo run:ios
npx expo run:android
```

I promemoria della «Proposta del giorno» sono notifiche locali e funzionano anche in Expo Go.

## Percorso demo (5 minuti)

1. **Benvenuto** — ingrandisci il testo con «A+», prova «Ascolta questa pagina», poi «Esplora gli esempi di Roma».
2. **Pubblici** (prima pagina) — il primo annuncio **in evidenza** è l'open day degli **screening gratuiti**: «Sito ufficiale» apre la pagina del Ministero della Salute. Scorri con «Successiva →», tocca «Ci sono» e guarda crescere il numero dei partecipanti (nell'app installata l'attività finisce anche nel calendario del telefono).
3. **Vicini** — la prima scheda, con l'etichetta «PER TE», è la **«Proposta per te»**: un'attività ricreativa scelta dall'app (con «Non ci sono» ne propone un'altra). Poi le attività di movimento nel quartiere (tai chi, nordic walking, ginnastica dolce…).
4. **Iscrizioni** — «Vedi punto di ritrovo» mostra la mappa del luogo.
5. **Consigli** — le buone abitudini sono carte da sfogliare: tocca «L'ho fatto!», festa con coriandoli e il mazzo passa da solo alla carta successiva. Su «Allena la mente» si sblocca il traguardo «Tutte provate».
6. **Aiuto** (in alto in ogni pagina) — 112, 116117, medico, farmacia e persona di fiducia.
7. **Tu** — contrasto elevato, testo in grassetto, lettura automatica, velocità della voce; in «Calendario e promemoria» accendi la «Proposta del giorno» e scegli l'ora.
8. Alla fine: **Tu › Reimposta la demo** riporta tutto come al primo avvio (e toglie dal calendario e dai promemoria ciò che l'app aveva creato).

## Principi del progetto

Tutte le regole di sviluppo sono in [`CLAUDE.md`](CLAUDE.md). In sintesi:

| # | Regola | Come la rispetta InSalute |
|---|---|---|
| 1 | Non commerciale | Niente pubblicità, vendite, abbonamenti, intermediazione o profilazione. |
| 2 | Senza marchi | Nessuna azienda, prodotto, farmaco o marca nell'interfaccia e nei dati. Foto senza loghi né scritte. |
| 3 | Open source non commerciale | Codice pubblico con licenza [PolyForm Noncommercial 1.0.0](LICENSE). |
| 4 | Non diagnostica | Informa, ricorda e collega: non valuta sintomi, valori o rischi. Nei controlli gratuiti il valore si porta al medico. |
| 5 | Accanto al medico e al farmacista | Ogni sezione rimanda a medico di famiglia, farmacista e SSN; il bottone «Aiuto» porta al 112 in ogni pagina. |
| 6 | Nessun intervento sui farmaci | Nessun consiglio, confronto o dose. Le iniziative sui vaccini sono solo **informative** sulle campagne pubbliche e rimandano al medico o al farmacista. |
| 7 | Nessuna scorciatoia | Nessun acquisto, prezzo o modo per ottenere farmaci. |
| 8 | Fonti ufficiali e dati sintetici | Eventi, orari e partecipanti sono **esempi inventati** (segnati «Esempio») in zone reali di Roma; confini dei comuni ISTAT; consigli generali ispirati a OMS e Ministero della Salute. I link «Sito ufficiale» portano solo a pagine di enti pubblici sul **tema** dell'iniziativa, mai a pagine dell'evento di esempio. |

**Privacy.** Impostazioni, scelte, diario delle buone abitudini e numeri utili restano **solo sul telefono**: nessun server, nessun account, nessun tracciamento. Il comune viene riconosciuto sul telefono con i confini ufficiali ISTAT, con la posizione arrotondata a circa 100 m. L'unico collegamento esterno automatico sono le tessere della mappa di OpenStreetMap, che mostrano il luogo dell'attività, non la posizione di chi usa l'app; i siti ufficiali si aprono nel browser solo se si tocca «Sito ufficiale». Il calendario del telefono riceve solo le attività scelte con «Ci sono» (InSalute non legge gli altri appuntamenti) e i promemoria sono notifiche locali, programmate sul telefono senza alcun server.

## Accessibilità

- Testo di base grande (18 pt), regolabile fino a 1,5 volte nella sezione «Tu», con anteprima.
- **Testo in grassetto** e **contrasto elevato** (testi quasi neri, bordi marcati), attivabili in «Tu».
- **Lettura automatica**: aprendo una sezione o cambiando scheda, l'app legge ad alta voce il contenuto principale, con velocità della voce regolabile. Si mette in pausa da sola se è attivo il lettore dello schermo del telefono. In ogni annuncio e consiglio c'è anche il bottone «Ascolta».
- Vibrazione al tocco e animazioni disattivabili.
- Contrasto dei colori conforme almeno a WCAG AA.
- Tutti i bottoni hanno un'area di tocco di almeno 56 pt.
- Un contenuto alla volta, con pulsanti «Precedente» e «Successiva» al posto dello scorrimento laterale: la pagina si volta come quella di un giornale e si riparte dall'inizio dell'articolo.
- Ogni annuncio sta in uno schermo di telefono, senza scorrere: miniatura, data, orario e luogo in breve, descrizione con «Leggi tutto».
- Etichette per i lettori dello schermo dei telefoni, e lettura ad alta voce con la sintesi vocale del telefono.
- Le animazioni di festa nella sezione «Consigli» si disattivano se sul telefono è attivo «Riduci movimento» (o con l'interruttore in «Tu»).
- Interruttori grandi con lo stato scritto («Attivo» / «Spento»), non affidato solo al colore.
- Pagina «Serve aiuto?»: l'app non chiama mai da sola, apre la schermata di chiamata del telefono solo quando si tocca il bottone. I numeri personali restano sul telefono.

## Tecnologie

- [Expo](https://expo.dev) SDK 58 e React Native, in TypeScript.
- Expo Router per la navigazione.
- AsyncStorage per il salvataggio locale.
- expo-speech, expo-haptics, expo-location, expo-calendar (calendario del telefono) ed expo-notifications (solo notifiche locali).

### Struttura

```
src/
  app/            schermate (Expo Router): Pubblici (prima pagina), Vicini, Consigli, Iscrizioni, Tu,
                  benvenuto e «Serve aiuto?» (aiuto.tsx)
  components/     componenti dell'interfaccia (bottoni, schede, interruttori, mappa, intestazione)
  data/           eventi di esempio (events.ts), buone abitudini (habits.ts), confini dei comuni ISTAT
  lib/            funzioni di supporto (distanze, salvataggio, voce, lettura automatica, vibrazione,
                  calendario, proposte, promemoria)
  state/          impostazioni, iscrizioni, messaggi
  theme/          colori, font e dimensioni
assets/
  brand/          logo InSalute (SVG e PNG)
  images/         foto delle attività
scripts/
  genera-icone.mjs   rigenera logo e icone (`npm run icone`)
  genera-comuni.mjs  rigenera i confini dei comuni da ISTAT (`npm run comuni`)
```

### Comandi utili

```bash
npm start            # avvia l'anteprima (Expo Go)
npm run web          # anteprima nel browser
npm run typecheck    # controllo dei tipi TypeScript
npm run lint         # controllo del codice (ESLint)
npm run icone        # rigenera logo e icone dell'app
npm run comuni       # riscarica e semplifica i confini comunali ISTAT
```

## Crediti

- **Font:** Manrope e DM Sans, con licenza SIL Open Font License, tramite `@expo-google-fonts`.
- **Icone:** [Lucide](https://lucide.dev), licenza ISC.
- **Foto** (tutte controllate perché non abbiano marchi o scritte visibili):
  - `caffe.jpg`, `passeggiata.jpg`, `orto.jpg`: [Pexels](https://www.pexels.com), licenza Pexels (uso gratuito);
  - `ballo.jpg`: [StockSnap](https://stocksnap.io), licenza CC0;
  - `pressione.jpg`, `infermiera.jpg`, `assistenza.jpg`, `famiglia.jpg`, `screening.jpg`: agilemktg1 su Flickr ([1](https://www.flickr.com/photos/68716695@N06/29609189672), [2](https://www.flickr.com/photos/68716695@N06/29095571713), [3](https://www.flickr.com/photos/68716695@N06/29609199652), [4](https://www.flickr.com/photos/68716695@N06/29609189022), [5](https://www.flickr.com/photos/68716695@N06/29720272855)), Public Domain Mark;
  - `acquagym.jpg`: [rawpixel](https://www.rawpixel.com/image/9658111/image-face-people-public-domain), CC0;
  - `nordic-walking.jpg`: [WrS.tm.pl su Flickr](https://www.flickr.com/photos/161233402@N07/40525075783), CC0;
  - `tai-chi.jpg`: [GeorgeTan#5 su Flickr](https://www.flickr.com/photos/198109102@N06/52929020559), CC0 (bordi rifilati, cartello sullo sfondo sfocato).

  Le foto CC0 e di pubblico dominio sono state trovate con [Openverse](https://openverse.org) e ridimensionate per l'app.
- **Confini dei comuni:** ISTAT, *Confini delle unità amministrative a fini statistici* 2026 (versione generalizzata) ed *Elenco dei comuni italiani*. Licenza [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.it), dati semplificati per l'app.
- **Mappe:** © contributori di [OpenStreetMap](https://www.openstreetmap.org/copyright), licenza ODbL. Anche le coordinate dei punti di ritrovo sono state verificate su OpenStreetMap.
- **Copertine illustrate:** realizzate per il progetto con le icone Lucide.
- **Link «Sito ufficiale»:** pagine pubbliche di Ministero della Salute (salute.gov.it, donailsangue.salute.gov.it), Istituto Superiore di Sanità (issalute.it), Regione Lazio e portale nazionale del Fascicolo sanitario elettronico; indirizzi verificati a dicembre 2026.
- **Prototipo grafico originale:** realizzato dal team con uno strumento di grafica online; l'export HTML è conservato solo in locale e non è pubblicato.

## Licenza

[PolyForm Noncommercial 1.0.0](LICENSE). Il codice si può usare, studiare e modificare per **scopi non commerciali**. L'uso commerciale non è consentito.
