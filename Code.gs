function doGet() {
  const sheetName = "land_data";
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(sheetName);

  if (!sheet) {
    return ContentService.createTextOutput(
      JSON.stringify({
        ok: false,
        message: `Sheet "${sheetName}" не найден`
      })
    ).setMimeType(ContentService.MimeType.JSON);
  }

  const values = sheet.getDataRange().getValues();
  if (values.length < 2) {
    return ContentService.createTextOutput(
      JSON.stringify({
        ok: true,
        data: []
      })
    ).setMimeType(ContentService.MimeType.JSON);
  }

  const headers = values[0].map(function (header) {
    return String(header).trim();
  });
  const data = values.slice(1).map(function (row, rowIndex) {
    const item = { id: String(rowIndex + 1) };
    headers.forEach(function (header, i) {
      item[header] = row[i];
    });
    return item;
  });

  return ContentService.createTextOutput(
    JSON.stringify({
      ok: true,
      updatedAt: new Date().toISOString(),
      data: data
    })
  ).setMimeType(ContentService.MimeType.JSON);
}
