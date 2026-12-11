# 🐾 SafePet Frontend — Versione SSE

## Indice
- [Panoramica](#panoramica)
- [Tools di Sostenibilità Ambientale](#tools-di-sostenibilità-ambientale)
  - [WebsiteCarbon](#websitecarbon)
  - [Ecoindex](#ecoindex)
  - [GreenIT-Analysis](#greenit-analysis)
- [FOSSA (License Compliance & Open-Source Governance)](#fossa-license-compliance--open-source-governance)
- [Tools di Analisi della Sostenibilità Sociale](#-tools-di-analisi-della-sostenibilità-sociale)
  - [GUIDO (Community Smell Detection Tool)](#guido-community-smell-detection-tool)
  - [CodeScene](#codescene)
- [Avvio frontend](#avvio-frontend)
- [Account per utilizzo](#-account-per-utilizzo)
- [Crediti](#crediti)

---

## Panoramica
Questa repository contiene il **frontend del progetto SafePet**, una piattaforma web progettata per la gestione digitale e centralizzata delle cartelle cliniche degli animali da compagnia, pensata per consentire a proprietari e veterinari di condividere rapidamente i dati sanitari, specialmente in situazioni di emergenza medica.

Il frontend è realizzato come Single Page Application (SPA) in **React** e **TypeScript** con **Vite**, integra **OpenStreetMap** (`Leaflet`) per la visualizzazione interattiva delle cliniche veterinarie e comunica con il backend tramite API REST.

Abbiamo effettuato la fork del progetto originale sviluppato nell'ambito di Ingegneria del Software presso l'Università degli Studi di Salerno ([https://github.com/Progetto-SafePet/SafePet_frontend](https://github.com/Progetto-SafePet/SafePet_frontend)), estendendolo nell'ambito del corso di **Sustainable Software Engineering (SSE)**.

L'obiettivo di questo lavoro è valutare e migliorare la sostenibilità ambientale, tecnica, economica e sociale del frontend del progetto, utilizzando le metodologie e gli strumenti introdotti durante il corso.

La repository include tre branch principali utilizzati lungo tutto il flusso sperimentale:

```text
├─ baseline/            # versione originale prima del refactoring di sostenibilità
├─ sse-improvements/    # versione con gli interventi di miglioramento energetico, prestazionale e di compliance
└─ main                 # frontend finale integrato
```

Gli screenshot delle misurazioni, i report e gli output dei tool sono archiviati in:

```text
sse-reports/
   ├─ baseline/
   └─ sse-improvements/
```

Ciascuna directory contiene:
* Screenshot dei risultati dell'analisi dei tool
* Artefatti di supporto e tracciamento delle licenze (SBOM)

---

## Tools di Sostenibilità Ambientale
Nell'ambito del corso SSE, il frontend è stato valutato utilizzando gli strumenti presentati durante le sessioni di laboratorio. 
Ogni strumento contribuisce a una diversa dimensione della sostenibilità del software.

---

### **WebsiteCarbon**
WebsiteCarbon è un servizio web progettato per stimare l'impronta ecologica associata al caricamento di una pagina web, calcolandone il consumo energetico e verificando se l'infrastruttura di hosting utilizza fonti di energia rinnovabile (Green Hosting).
Per garantire misurazioni confrontabili before/after, la build statica di produzione generata tramite Vite è stata distribuita su Cloudflare Workers (*.workers.dev), consentendo di valutare:
* La classe ambientale complessiva (da A+ a F) e il posizionamento rispetto alla media globale delle pagine web
* La stima dei grammi di CO2 emessi per singola visita e l'esito della verifica sul Green Hosting
* La proiezione annua su 10.000 visite mensili in termini di kg di CO2e ed energia elettrica consumata (kWh)
  
---

### **Ecoindex**
EcoIndex è una piattaforma online che misura l'efficienza ambientale delle interfacce web sintetizzando la complessità strutturale e il carico di rete in un punteggio normalizzato da 0 a 100.
Applicato sull'istanza distribuita su Cloudflare Workers prima e dopo gli interventi di ottimizzazione, quali conversione e ridimensionamento degli asset visivi in formato WebP, rimozione dei caroselli basati su librerie esterne a favore di componenti nativi React/CSS, code splitting con React.lazy, consente di valutare:
* Il peso complessivo della pagina trasferita in MB
* La complessità del DOM e il numero totale di richieste HTTP
* La stima dell'impronta ecologica mensile su 1.000 visite in termini di consumo di acqua blu ed emissioni di gas ad effetto serra

---

### **GreenIT-Analysis**
GreenIT-Analysis è un'estensione open-source che esegue audit automatizzati lato client all'interno della sessione attiva, consentendo di analizzare sia le viste pubbliche sia quelle protette da autenticazione della Single Page Application.
L'analisi è stata condotta localmente sulla build di produzione servita tramite vite preview (localhost:4173) collegata al backend popolato, svuotando la cache prima del caricamento di ciascuna delle quattro viste principali (Homepage, Mappa Cliniche, Dettaglio Pet e Lista Veterinari), per misurare:
* Il punteggio EcoIndex locale e la relativa classe, le stime di consumo idrico ed emissioni g CO2), il peso trasferito e la dimensione del DOM
* Il rispetto delle buone pratiche di eco-progettazione web

---

## **FOSSA (License Compliance & Open-Source Governance)**
FOSSA è uno strumento automatizzato di governance eseguito tramite fossa-cli per garantire la conformità delle licenze, ricostruire il Software Bill of Materials (SBOM) del progetto e verificare la compatibilità con la licenza MIT.
Analizza in maniera statica sia le dipendenze dirette dichiarate in package.json, sia quelle transitive risolte in package-lock.json, supportando:
* L'individuazione e la risoluzione di licenze Denied o Flagged
* La riduzione complessiva delle dipendenze transitive tramite la rimozione di librerie di terze parti non necessarie

---

## 🌍 Tools di Analisi della Sostenibilità Sociale
Per valutare la sostenibilità sociale del progetto sono state analizzate le dinamiche collaborative dei 13 sviluppatori sulla repository originale del frontend ([https://github.com/Progetto-SafePet/SafePet_frontend](https://github.com/Progetto-SafePet/SafePet_frontend)), tenendo conto anche della pratica del pair programming adottata durante lo sviluppo.

---

### **GUIDO (Community Smell Detection Tool)**
GUIDO è un chatbot accademico sviluppato presso l'Università degli Studi di Salerno per individuare i community smells, ovvero pattern socio-tecnici di collaborazione o comunicazione subottimali che possono generare social debt.
L'analisi tramite GUIDO è stata avviata fornendo l'URL della repository frontend; poiché l'interrogazione GraphQL non ha restituito risultati per questa repository, l'indagine è stata affiancata da CodeScene.

### **CodeScene**
CodeScene è uno strumento di analisi socio-tecnica che ispeziona la storia dei commit della repository per valutare la distribuzione della conoscenza e le esigenze di coordinamento del team, calcolando metriche quali:
* Code Familiarity e Knowledge Loss, per verificare la presenza di codice attivo e il rischio legato all'uscita di sviluppatori
* Knowledge Islands, per individuare i file scritti in prevalenza da un singolo autore principale
* Coordination Needs, per rilevare i punti di integrazione (come App.tsx e le viste principali) che richiedono maggiore sincronizzazione tra i membri del team

---

## Avvio frontend

Per eseguire il frontend è necessario seguire i seguenti passaggi:

1.  **Avviare WebStorm** e clonare la repository del progetto:
    * `https://github.com/Progetto-SafePet/SafePet_frontend.git`
2.  Tramite il terminale di WebStorm digitare:
    * `cd safapet`
3.  Digitare il comando per installare le dipendenze:
    * `npm install`
4.  Digitare il comando per avviare lo sviluppo:
    * `npm run dev`
5.  Selezionare l'indirizzo per visualizzare l'applicazione:
    * `http://localhost:5173/`

---

## 🔐 Account per utilizzo
| Email | Password       | Ruolo |
|:---|:---------------|:---|
| maria.rossi@example.com | `MariaR123`    | Proprietario |
| luca.bianchi@example.com | `LucaB1992`    | Proprietario |
| acmemoli@gmail.com | `ACMemoli.91`  | Veterinario |
| gamatruda2@gmail.com | `GAmatruda.93` | Veterinario |

## Crediti
Autori Originali del Frontend: https://github.com/Progetto-SafePet/SafePet_frontend

Autori dell'Analisi e del Refactoring SSE: Cimmino Simone, Memoli Chiara, Vitiello Morgan

---
