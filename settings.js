window.APP_SETTINGS = {
  // Укажите URL Google Apps Script Web App, который возвращает JSON.
  // Инструкция по настройке есть в README.md
  sourceAppsScriptUrl: "https://script.google.com/macros/s/AKfycbxtxbgVuXsKjpCSQd7jJSNpLcQZWSR9h0irHTwpjLHbDNzmid8R7mzMUvw114zAml-smA/exec",
  // Для надежной работы используем локальный прокси /api/data через server.js
  dataUrl: "/api/data",
  updateIntervalMs: 60 * 60 * 1000,
  map: {
    center: [55.751244, 37.618423],
    zoom: 5
  }
};
