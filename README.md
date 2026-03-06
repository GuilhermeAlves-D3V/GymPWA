# 🏋️‍♂️ Gym App - Fitness PWA

Uma Progressive Web App (PWA) de fitness focada na simplicidade, performance e na eliminação de distrações durante o treino. Construída com Vanilla JavaScript, HTML e CSS, sem dependência de frameworks pesadas.

## 🚀 Funcionalidades

* **Planos de Treino Integrados:** Divisões prontas a usar (Back + Biceps, Chest + Triceps, Core + Shoulders, Push, Pull).
* **Demonstrações Visuais (GIFs):** Pop-ups instantâneos com GIFs a demonstrar a execução correta de cada exercício, sem necessidade de ligação a APIs externas para garantir velocidade máxima.
* **Smart Rest Timer:** * Temporizador de descanso integrado com funções de Start, Pause e Reset.
  * Alertas de fim de descanso com **Som (Beep eletrónico)**, **Vibração** e **Notificações Push** no ecrã do telemóvel.
* **Totalmente Personalizável (Settings):**
  * Escolha de Tema: Dark Mode (Padrão) ou Light Mode.
  * Tempos de descanso padrão ajustáveis (de 15 em 15 segundos, até 5 minutos).
  * Ligar/Desligar alertas sonoros e de vibração.
  * Todas as definições são guardadas localmente (`localStorage`).
* **Offline First & PWA:** Pode ser instalada diretamente no ecrã principal do telemóvel (iOS e Android) e funciona perfeitamente sem internet no ginásio.

## 🛠️ Tecnologias Utilizadas

* **HTML5 & CSS3:** Variáveis de CSS para gestão de temas e Flexbox/Grid para design responsivo.
* **Vanilla JavaScript (ES6+):** Arquitetura modular (`import/export`), manipulação de DOM e Web Audio API para síntese de som.
* **PWA (Progressive Web App):** Configuração de `manifest.json` e Service Worker (`sw.js`) para caching e instalação mobile.
* **Web APIs:** Web Notifications API, Web Audio API, Vibration API e LocalStorage.

## 📱 Como instalar no Telemóvel (Deploy)

A app está desenhada para ser alojada em serviços gratuitos como o **Vercel**, **Netlify** ou **GitHub Pages**.
* **Android:** Abre o link da app no Chrome e clica no aviso "Adicionar ao Ecrã Principal".
* **iOS (iPhone):** Abre o link no Safari, clica no botão "Partilhar" e escolhe "Adicionar ao Ecrã Principal".

## 👨‍💻 Autor

Criado por **[power_will](https://github.com/o-teu-username)**.

*Shoutout [FitnessProgramer.com](https://fitnessprogramer.com). que foi de onde roubei os GIFs*
