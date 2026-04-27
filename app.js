const mapNode = document.getElementById("map");
const refreshButton = document.getElementById("refreshButton");
const totalCountNode = document.getElementById("totalCount");
const avgPhNode = document.getElementById("avgPh");
const avgHumusNode = document.getElementById("avgHumus");
const avgAreaNode = document.getElementById("avgArea");
const lastUpdateNode = document.getElementById("lastUpdate");

let map;
let objectManager;

function toNumber(value) {
  if (value === null || value === undefined) return NaN;
  return Number(String(value).replace(",", ".").trim());
}

function toYesNo(value) {
  const normalized = String(value || "").trim().toLowerCase();
  if (["да", "yes", "true", "1", "есть", "имеется"].includes(normalized)) return "Да";
  if (["нет", "no", "false", "0", "отсутствует"].includes(normalized)) return "Нет";
  return "-";
}

function parseRows(rawRows) {
  return rawRows
    .map((row) => ({
      id: row.id || crypto.randomUUID(),
      projectName: row.projectName || "Без названия",
      region: row.region || "Не указан",
      status: row.status || "В процессе",
      labDate: row.labDate || "-",
      areaHa: toNumber(row.areaHa),
      ph: toNumber(row.ph),
      humus: toNumber(row.humus),
      contaminationMgKg: toNumber(row.contaminationMgKg),
      lat: toNumber(row.lat),
      lon: toNumber(row.lon),
      antHill: toYesNo(row.antHill),
      comment: row.comment || ""
    }))
    .filter((row) => Number.isFinite(row.lat) && Number.isFinite(row.lon));
}

function buildFeature(row) {
  return {
    type: "Feature",
    id: row.id,
    geometry: {
      type: "Point",
      coordinates: [row.lat, row.lon]
    },
    properties: {
      iconCaption: row.projectName,
      balloonContentHeader: `<strong>${row.projectName}</strong>`,
      balloonContentBody: `
        <p><b>Регион:</b> ${row.region}</p>
        <p><b>Статус:</b> ${row.status}</p>
        <p><b>Дата лаборатории:</b> ${row.labDate}</p>
        <p><b>Площадь, га:</b> ${Number.isFinite(row.areaHa) ? row.areaHa : "-"}</p>
        <p><b>pH:</b> ${Number.isFinite(row.ph) ? row.ph : "-"}</p>
        <p><b>Гумус, %:</b> ${Number.isFinite(row.humus) ? row.humus : "-"}</p>
        <p><b>Загрязнение, мг/кг:</b> ${
          Number.isFinite(row.contaminationMgKg) ? row.contaminationMgKg : "-"
        }</p>
        <p><b>Наличие муравейника:</b> ${row.antHill}</p>
        <p><b>Комментарий:</b> ${row.comment || "-"}</p>
      `
    },
    options: {
      preset: "islands#greenIcon"
    }
  };
}

function updateStats(rows) {
  const phValues = rows.map((row) => row.ph).filter(Number.isFinite);
  const humusValues = rows.map((row) => row.humus).filter(Number.isFinite);
  const areaValues = rows.map((row) => row.areaHa).filter(Number.isFinite);

  const avg = (values) => {
    if (!values.length) return "-";
    const sum = values.reduce((acc, value) => acc + value, 0);
    return (sum / values.length).toFixed(2);
  };

  totalCountNode.textContent = String(rows.length);
  avgPhNode.textContent = avg(phValues);
  avgHumusNode.textContent = avg(humusValues);
  avgAreaNode.textContent = avg(areaValues);
}

async function fetchData() {
  if (!window.APP_SETTINGS?.dataUrl || window.APP_SETTINGS.dataUrl.includes("PASTE_")) {
    throw new Error("Не задан URL данных. Заполните settings.js");
  }

  const response = await fetch(window.APP_SETTINGS.dataUrl, {
    method: "GET",
    headers: {
      Accept: "application/json"
    }
  });

  if (!response.ok) {
    throw new Error(`Ошибка загрузки данных: HTTP ${response.status}`);
  }

  return response.json();
}

async function refreshMapData() {
  refreshButton.disabled = true;
  refreshButton.textContent = "Обновление...";

  try {
    const payload = await fetchData();
    const rows = parseRows(Array.isArray(payload.data) ? payload.data : []);
    const features = rows.map(buildFeature);

    objectManager.removeAll();
    objectManager.add({
      type: "FeatureCollection",
      features
    });

    updateStats(rows);
    lastUpdateNode.textContent = new Date().toLocaleString("ru-RU");
  } catch (error) {
    console.error(error);
    lastUpdateNode.textContent = `Ошибка: ${error.message}`;
  } finally {
    refreshButton.disabled = false;
    refreshButton.textContent = "Обновить сейчас";
  }
}

function initMap() {
  const { center, zoom } = window.APP_SETTINGS.map;
  map = new ymaps.Map(mapNode, {
    center,
    zoom,
    controls: ["zoomControl", "fullscreenControl", "geolocationControl"]
  });

  objectManager = new ymaps.ObjectManager({
    clusterize: true,
    gridSize: 32
  });

  map.geoObjects.add(objectManager);
}

function bootstrap() {
  initMap();
  refreshMapData();

  refreshButton.addEventListener("click", refreshMapData);
  setInterval(refreshMapData, window.APP_SETTINGS.updateIntervalMs);
}

ymaps.ready(bootstrap);
