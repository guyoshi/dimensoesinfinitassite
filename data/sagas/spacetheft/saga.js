/* Fonte única da saga: usada pelo portal e pelas páginas dos livros. */
window.DI_SAGAS = window.DI_SAGAS || {};
window.DI_SAGAS["spacetheft"] = {
  "id": "spacetheft",
  "name": "Spacetheft",
  "symbol": "compass",
  "tagline": "Piratas, vórtices e a lenda de uma aurora.",
  "books": [
    {
      "id": "a-lenda-da-aurora",
      "order": 1,
      "name": "A Lenda da Aurora",
      "status": "active",
      "stageLabel": "Livro escrito",
      "entry": "a-lenda-da-aurora.html",
      "cover": "assets/books/spacetheft/a-lenda-da-aurora/cover.webp",
      "icon": "stars"
    },
    {
      "id": "o-astrolabio-de-arcturus",
      "order": 2,
      "name": "O Astrolábio de Arcturus",
      "status": "active",
      "stageLabel": "Em desenvolvimento",
      "entry": "o-astrolabio-de-arcturus.html",
      "cover": "assets/books/spacetheft/o-astrolabio-de-arcturus/cover.webp",
      "icon": "stars"
    },
    {
      "id": "o-imperio-prateado",
      "order": 3,
      "name": "O Império Prateado",
      "status": "active",
      "stageLabel": "Em desenvolvimento",
      "entry": "o-imperio-prateado.html",
      "cover": "assets/books/spacetheft/o-imperio-prateado/cover.webp",
      "icon": "stars"
    },
    {
      "id": "livro-4",
      "order": 4,
      "name": "Livro 4",
      "status": "locked",
      "stageLabel": "Em preparação",
      "entry": "spacetheft-livro-4.html",
      "cover": null,
      "icon": "stars"
    },
    {
      "id": "livro-5",
      "order": 5,
      "name": "Livro 5",
      "status": "locked",
      "stageLabel": "Em preparação",
      "entry": "spacetheft-livro-5.html",
      "cover": null,
      "icon": "stars"
    },
    {
      "id": "livro-6",
      "order": 6,
      "name": "Livro 6",
      "status": "locked",
      "stageLabel": "Em preparação",
      "entry": "spacetheft-livro-6.html",
      "cover": null,
      "icon": "stars"
    }
  ]
};
window.DI_SAGA = window.DI_SAGAS["spacetheft"];
