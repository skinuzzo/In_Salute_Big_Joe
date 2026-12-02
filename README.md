<p align="center">
  <img src="assets/brand/insalute-logo.png" alt="InSalute" width="420">
</p>

# InSalute

**Le cose belle succedono vicino a te.**

InSalute è un'app mobile (Android e iOS) **non commerciale**, pensata soprattutto per le persone **over 65**. Aiuta a:

- conoscere **iniziative pubbliche per la salute** in stile ASL e Comune: controlli gratuiti, informazioni sulle campagne di vaccinazione, attività fisica;
- scoprire **attività di quartiere** vicine, soprattutto di movimento (passeggiate, ginnastica dolce, tai chi, nordic walking…);
- coltivare **piccole buone abitudini** quotidiane, con serie di giorni e traguardi da festeggiare;
- tenere a portata di mano le attività scelte, con il **punto di ritrovo**.

Il progetto è nato al **Long Life Hack**, hackathon in ambito sanitario e sociale.

> ⚠️ **InSalute non è un dispositivo medico e non sostituisce il medico o il farmacista.**
> Non fa diagnosi, non valuta sintomi e non dà indicazioni sui farmaci.
> Per qualsiasi dubbio sulla salute rivolgiti al tuo **medico di medicina generale**, al **farmacista** o ai servizi del **SSN**.
> In caso di emergenza chiama il **112**.

---

## Provare l'app sul telefono (anteprima)

Servono un computer con **Node.js 22 o più recente** e un telefono connesso **alla stessa rete Wi-Fi**.

1. Sul telefono installa l'app gratuita **Expo Go** (App Store o Google Play).
2. Sul computer, nella cartella del progetto:

   ```bash
   npm install
   npm start
   ```

3. Inquadra il **codice QR** che compare nel terminale:
   - **iPhone**: con la fotocamera;
   - **Android**: dall'app Expo Go, «Scan QR code».

Se il telefono non si collega (ad esempio su reti aziendali o pubbliche), avvia con `npx expo start --tunnel`.

### Anteprima nel browser

```bash
npm run web
```

Comoda da proiettare durante una presentazione. Alcune funzioni del telefono, come la vibrazione, nel browser non sono disponibili.

## Principi del progetto

Tutte le regole di sviluppo sono in [`CLAUDE.md`](CLAUDE.md). In sintesi:

| Principio | Cosa significa in InSalute |
|---|---|
| Non commerciale | Niente pubblicità, vendite, abbonamenti o profilazione. |
| Senza marchi | Nessuna azienda, prodotto o farmaco citato. |
| Non diagnostica | Informa e collega, non valuta la salute di nessuno. |
| Accanto al medico | Rimanda sempre a medico, farmacista, SSN e, in emergenza, al 112. |
| Dati sintetici | Gli eventi sono **esempi inventati**, ambientati in zone reali di Roma. |
| Privacy | Le scelte, le impostazioni e il diario delle buone abitudini restano **solo sul telefono**: nessun server e nessun account. |
| Vaccini e controlli | Le iniziative sui vaccini sono solo **informative** sulle campagne pubbliche e rimandano sempre al medico o al farmacista; nei controlli gratuiti il valore si porta al medico, l'app non lo interpreta. |
| Posizione | Il comune viene riconosciuto **sul telefono** con i confini ufficiali ISTAT: la posizione non viene inviata a nessuno ed è arrotondata a circa 100 m. |

## Accessibilità

- Testo di base grande (18 pt), regolabile fino a 1,5 volte nella sezione «Tu».
- Contrasto dei colori conforme almeno a WCAG AA.
- Tutti i bottoni hanno un'area di tocco di almeno 56 pt.
- Un contenuto alla volta, con pulsanti «Precedente» e «Successiva» al posto dello scorrimento laterale.
- Etichette per VoiceOver e TalkBack, e lettura ad alta voce con la sintesi vocale del telefono.
- Le animazioni di festa nella sezione «Consigli» si disattivano se sul telefono è attivo «Riduci movimento».

## Tecnologie

- [Expo](https://expo.dev) SDK 58 e React Native, in TypeScript.
- Expo Router per la navigazione.
- AsyncStorage per il salvataggio locale.
- expo-speech, expo-haptics ed expo-location.

### Struttura

```
src/
  app/            schermate (Expo Router): Pubblici (prima pagina), Vicini, Consigli, Iscrizioni, Tu
  components/     componenti dell'interfaccia (bottoni, schede, intestazione, barra in basso)
  data/           dati sintetici di esempio e confini dei comuni (ISTAT)
  lib/            funzioni di supporto (distanze, salvataggio, voce)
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
npm run icone        # rigenera logo e icone dell'app
npm run comuni       # riscarica e semplifica i confini comunali ISTAT
```

## Crediti

- **Font:** Manrope e DM Sans, con licenza SIL Open Font License, tramite `@expo-google-fonts`.
- **Icone:** [Lucide](https://lucide.dev), licenza ISC.
- **Foto** (tutte controllate perché non abbiano marchi o scritte visibili):
  - `caffe.jpg`, `passeggiata.jpg`, `orto.jpg`: [Pexels](https://www.pexels.com), licenza Pexels (uso gratuito);
  - `ballo.jpg`: [StockSnap](https://stocksnap.io), licenza CC0;
  - `pressione.jpg`, `infermiera.jpg`, `assistenza.jpg`, `famiglia.jpg`: agilemktg1 su Flickr ([1](https://www.flickr.com/photos/68716695@N06/29609189672), [2](https://www.flickr.com/photos/68716695@N06/29095571713), [3](https://www.flickr.com/photos/68716695@N06/29609199652), [4](https://www.flickr.com/photos/68716695@N06/29609189022)), Public Domain Mark;
  - `acquagym.jpg`: [rawpixel](https://www.rawpixel.com/image/9658111/image-face-people-public-domain), CC0;
  - `nordic-walking.jpg`: [WrS.tm.pl su Flickr](https://www.flickr.com/photos/161233402@N07/40525075783), CC0;
  - `tai-chi.jpg`: [GeorgeTan#5 su Flickr](https://www.flickr.com/photos/198109102@N06/52929020559), CC0 (bordi rifilati, cartello sullo sfondo sfocato).

  Le foto CC0 e di pubblico dominio sono state trovate con [Openverse](https://openverse.org) e ridimensionate per l'app.
- **Confini dei comuni:** ISTAT, *Confini delle unità amministrative a fini statistici* 2026 (versione generalizzata) ed *Elenco dei comuni italiani*. Licenza [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.it), dati semplificati per l'app.
- **Mappe:** © contributori di [OpenStreetMap](https://www.openstreetmap.org/copyright), licenza ODbL. Anche le coordinate dei punti di ritrovo sono state verificate su OpenStreetMap.
- **Copertine illustrate:** realizzate per il progetto con le icone Lucide.
- **Prototipo grafico originale:** realizzato con Canva. L'export HTML è conservato in `Testo.txt` come riferimento.

## Licenza

[PolyForm Noncommercial 1.0.0](LICENSE). Il codice si può usare, studiare e modificare per **scopi non commerciali**. L'uso commerciale non è consentito.
