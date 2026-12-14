# Novy

Hottes Novy : vitesse, éclairage et minuterie par commande RF

Les hottes Novy se pilotent avec une télécommande 433 MHz. Gladys ne sait pas émettre en RF : cette intégration envoie chaque commande, sur votre réseau local, à un **pont RF** (par exemple un ESP32 avec un émetteur 433 MHz) qui rejoue le code Novy. Rien ne sort de votre réseau domestique.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **Novy** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur.

## Configuration

Saisissez l'**URL du pont RF** (par exemple `http://192.168.1.50`), enregistrez, puis utilisez **Tester le pont RF**. L'intégration envoie `POST <url>/command` avec le corps JSON `{"device": "novy", "command": "..."}`, la commande valant `light`, `speed_0` à `speed_4` ou `timer`. Votre pont doit les traduire en codes RF Novy.

## Utilisation

Lancez une recherche, puis ajoutez l'appareil **Novy cooker hood** : éclairage, vitesse (0 à 4) et bouton de minuterie. Le RF est à sens unique : la hotte ne remonte jamais son état, les valeurs affichées sont les dernières envoyées par Gladys. La télécommande n'a qu'un bouton d'éclairage (bascule) : si on utilise la télécommande physique, l'état affiché peut dériver.

## Scènes et tableaux de bord

- Déclencheurs : _Vitesse de la hotte modifiée_ et _Minuterie de la hotte lancée_ (émis quand la commande vient de Gladys).
- Actions : _Régler la vitesse_, _Régler l'éclairage_, _Lancer la minuterie_.
- Widget : _Hotte Novy_ affiche vitesse et éclairage, avec des boutons éclairage, turbo, minuterie et arrêt.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez un ticket sur le [dépôt GitHub](https://github.com/gboulvin/gladys-novy/issues).
