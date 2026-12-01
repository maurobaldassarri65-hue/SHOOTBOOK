# Data Book MOA — Pacchetto Sorgente Android (APK)

Questo pacchetto contiene il progetto Android completo pronto per generare il file **`app-debug.apk`** installabile su smartphone Android.

## Metodo 1: Compilazione automatica nel cloud su GitHub (Consigliato, senza installare nulla)
1. Crea un account gratuito su [GitHub](https://github.com) e crea un nuovo repository (es. `databook-moa-android`).
2. Carica tutti i file e le cartelle presenti in questo archivio ZIP nel repository.
3. Vai nella scheda **Actions** del repository GitHub: partirà automaticamente il workflow **Build Android APK**.
4. Al termine (circa 2 minuti), clicca sul workflow completato e scarica l'artifact **`DataBook-MOA-Android-APK`** contenente il file **`app-debug.apk`**.
5. Trasferisci `app-debug.apk` sul tuo telefono Android e toccalo per installarlo.

## Metodo 2: Compilazione locale con Android Studio
1. Apri questa cartella direttamente in **Android Studio** (*File > Open*).
2. Attendi la sincronizzazione Gradle e seleziona **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
