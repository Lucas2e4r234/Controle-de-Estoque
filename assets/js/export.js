
function tableToWorkbook(tbodyId){
  const rows = Array.from(document.getElementById(tbodyId).querySelectorAll('tr'))
    .map(tr => Array.from(tr.querySelectorAll('td,th')).map(td => td.innerText));
  const ws = XLSX.utils.aoa_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Dados');
  return wb;
}
function exportTableToExcel(tbodyId, filename='dados.xlsx'){
  const wb = tableToWorkbook(tbodyId);
  XLSX.writeFile(wb, filename);
}
function exportJSONToXLSX(json, filename='dados.xlsx'){
  const ws = XLSX.utils.json_to_sheet(json);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Dados');
  XLSX.writeFile(wb, filename);
}
async function exportTableToPDF(tbodyId, filename='dados.pdf', title='Relatório'){
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  doc.text(title, 14, 14);
  const rows = Array.from(document.getElementById(tbodyId).querySelectorAll('tr'))
    .map(tr => Array.from(tr.querySelectorAll('td,th')).map(td => td.innerText));
  doc.autoTable({ head: [rows[0]], body: rows.slice(1) });
  doc.save(filename);
}
