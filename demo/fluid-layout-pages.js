/* Example pages for fluid-layout.html, written to look like classic PeopleSoft HTML. They are not copied from a PeopleSoft
   system, but they have the things that were found on real pages (User Profiles on a demo system, December 2026):
   fields that start a few pixels higher than their label and so come before it in the document, PAGRIDHEADER column
   headings, a box beside a column of fields, a check box without a label, and button links lower than their button. */
(function () {
  var CSS = '<style>body{margin:12px;font:13px "Segoe UI",Arial,sans-serif;color:#0C1830}table{border-collapse:separate;border-spacing:0}td{vertical-align:top}' +
    '#win0divPAGECONTAINER{background:#fff;border:1px solid #D9E2F0;border-radius:14px;padding:16px;overflow-x:auto}' +
    'html.psx input[type="text"],html.psx select{border:1px solid #C5D0E2!important;border-radius:7px!important;padding:2px 6px!important;min-height:20px;font:13px "Segoe UI",Arial,sans-serif;box-sizing:content-box!important}' +
    '.PSEDITBOXLABEL,.PSDROPDOWNLABEL,.PSCHECKBOX{font-weight:600;color:#2B3A55;white-space:nowrap}.PSGROUPBOXWBO{border:1px solid #D9E2F0;border-radius:10px}.PSGROUPBOXLABEL{font-weight:700;padding:6px}' +
    'th.PAGRIDHEADER{background:#F6F9FE;text-align:left;padding:7px 8px}td.PSLEVEL1GRIDROW{border-bottom:1px solid #E7EDF7;padding:5px 8px;white-space:nowrap}' +
    'a.PSPUSHBUTTON{display:block;float:left;height:18px}input[type="button"]{height:30px;padding:0 14px;border:1px solid #C5D0E2;border-radius:8px;background:#fff;font-weight:600}' +
    '#PSTAB td{padding:8px 14px;white-space:nowrap}h2{font-size:17px;margin:0}</style>';
  function gap(w) { return '<td width="' + w + '" height="4"></td>'; }
  function lbl(id, t, cls) { return '<td width="130"><div id="win0div' + id + 'lbl"><label for="' + id + '" class="' + (cls || 'PSEDITBOXLABEL') + '">' + t + '</label></div></td>'; }
  function box(id, v, w, prompt) {
    return '<td width="210"><div id="win0div' + id + '"><input type="text" id="' + id + '" name="' + id + '" value="' + v + '" style="width:' + w + 'px">' +
      (prompt ? '<a id="' + id + '$prompt" href="#" title="Look up" aria-label="Look up">&#128269;</a>' : '') + '</div></td>';
  }
  function list(id, a) { return '<td width="210"><div id="win0div' + id + '"><select id="' + id + '">' + a.map(function (x) { return '<option>' + x + '</option>'; }).join('') + '</select></div></td>'; }
  function tall(cell) { return cell.replace('<td', '<td rowspan="2"'); }
  /* the field cells start 4 pixels higher, in the row before the labels: fields come first in the document */
  function pairs(l1, f1, l2, f2) {
    return '<tr>' + gap(20) + '<td height="4"></td>' + tall(f1) + '<td></td>' + (f2 ? tall(f2) : '<td></td>') + '</tr><tr><td height="26"></td>' + l1 + (l2 || '<td></td>') + (f2 ? '' : '<td></td>') + '</tr>';
  }
  function shown(id, t, v) {
    return '<td width="130"><div id="win0div' + id + 'lbl"><span class="PSEDITBOXLABEL">' + t + '</span></div></td><td width="210"><div id="win0div' + id + '"><span class="PSEDITBOX_DISPONLY" id="' + id + '">' + v + '</span></div></td>';
  }
  function button(id, t) { return '<div id="win0div' + id + '"><a class="PSPUSHBUTTON Left"><span><input type="button" id="' + id + '" class="PSPUSHBUTTON" value="' + t + '"></span></a></div>'; }
  function page(body) {
    return '<!doctype html><html><head><meta charset="utf-8">' + CSS + '</head><body><form id="FORM1" onsubmit="return false"><input type="hidden" id="ICStateNum" name="ICStateNum" value="3">' +
      '<div id="win0divPSPANELTABS"><table><tbody><tr><td><div id="PSTAB"><table><tbody><tr>' + ['General', 'Budget', 'Managers', 'Workflow', 'Audit', 'Links', 'Related queries'].map(function (t, i) { return '<td><a id="ICTAB_' + i + '" href="#">' + t + '</a></td>'; }).join('') + '</tr></tbody></table></div></td></tr></tbody></table></div>' +
      '<div id="win0divPAGECONTAINER"><table class="PSPAGECONTAINER"><tbody><tr><td><table id="ACE_width" class="PSPAGECONTAINER" width="720" cellpadding="0"><tbody>' + body + '</tbody></table></td></tr>' +
      '<tr><td class="PSHEADERTOOLBARFRAME"><div id="win0divPSTOOLBAR"><table><tbody><tr><td><input type="button" id="#ICSave" value="Save"></td><td><input type="button" id="#ICList" value="Return to Search"></td><td><input type="button" id="#ICNotify" value="Notify"></td></tr></tbody></table></div></td></tr></tbody></table></div></form></body></html>';
  }
  function row(i, n, id, date, pct) {
    return '<tr id="trAPPR$0_row' + (i + 1) + '"><td class="PSLEVEL1GRIDROW"><div id="win0divNAME$' + i + '"><span id="NAME$' + i + '">' + n + '</span></div></td><td class="PSLEVEL1GRIDROW"><div id="win0divEMPLID$' + i + '"><span id="EMPLID$' + i + '">' + id + '</span></div></td>' +
      '<td class="PSLEVEL1GRIDROW"><div id="win0divBEGIN_DT$' + i + '"><input type="text" id="BEGIN_DT$' + i + '" value="' + date + '" style="width:80px"></div></td><td class="PSLEVEL1GRIDROW"><div id="win0divPCT$' + i + '"><input type="text" id="PCT$' + i + '" value="' + pct + '" style="width:40px"></div></td></tr>';
  }
  function head(t) { return '<th scope="col" class="PAGRIDHEADER">' + t + '</th>'; }
  var ONE = 'colspan="4"';
  window.DEMO_PAGES = {
    dept: page(
      '<tr>' + gap(20) + '<td ' + ONE + '><div id="win0divTITLE"><h2>Department</h2></div></td></tr><tr>' + gap(20) + '<td ' + ONE + ' height="12">&nbsp;</td></tr>' +
      '<tr>' + gap(20) + shown('SETID', 'Set ID', 'SHARE') + shown('DEPTID', 'Department', '10000') + '</tr>' +
      pairs(lbl('EFFDT', 'Effective date'), box('EFFDT', '01/01/2026', 90), lbl('EFF_STATUS', 'Status', 'PSDROPDOWNLABEL'), list('EFF_STATUS', ['Active', 'Inactive'])) +
      pairs(lbl('DESCR', 'Description'), box('DESCR', 'Human Resources', 180), lbl('LOCATION', 'Location'), box('LOCATION', 'HQ01', 80, true)) +
      '<tr>' + gap(20) + lbl('MANAGER_ID', 'Manager ID') + box('MANAGER_ID', 'EX1001', 90, true) + '<td colspan="2"><div id="win0divBUDGET"><input type="checkbox" id="BUDGET" value="Y" checked><label for="BUDGET" class="PSCHECKBOX">Budget department</label></div></td></tr>' +
      '<tr id="hiddenrow" style="display:none">' + gap(20) + lbl('SECRET', 'Hidden field') + box('SECRET', 'x', 90) + '<td colspan="2"></td></tr>' +
      '<tr>' + gap(20) + '<td height="38">' + button('TEST_PB', 'Test') + '</td><td>' + button('REFRESH_PB', 'Refresh') + '</td><td colspan="2"></td></tr>' +
      '<tr>' + gap(20) + '<td ' + ONE + '><div id="win0divAPPRGRID"><table id="APPR$scroll" class="PSLEVEL1GRIDWBO" width="690"><tbody><tr><td class="PSLEVEL1GRIDLABEL"><strong>Approvers</strong></td></tr><tr><td>' +
      '<table class="PSLEVEL1GRID" width="100%"><tbody><tr>' + head('Name') + head('Employee ID') + head('Start date') + head('Percent') + '</tr>' +
      row(0, 'Avery Example', 'EX1001', '01/01/2026', '60') + row(1, 'Jordan Sample', 'EX1002', '03/01/2026', '40') + '</tbody></table></td></tr></tbody></table></div></td></tr>'),
    above: page('<tr>' + gap(20) + lbl('FIRST', 'First name') + lbl('LAST', 'Last name') + '</tr><tr>' + gap(20) + box('FIRST', 'Avery', 160) + box('LAST', 'Example', 160) + '</tr>'),
    side: page(
      '<tr>' + gap(20) + lbl('ALT', 'Alternate user') + box('ALT', 'EX1002', 120, true) + '<td rowspan="3" width="200"><div id="win0divPREFS"><table class="PSGROUPBOXWBO"><tbody><tr><td class="PSGROUPBOXLABEL">Preferences</td></tr><tr><td>' +
      '<table class="PSGROUPBOX"><tbody><tr><td height="34"><input type="checkbox" id="WL"><label for="WL" class="PSCHECKBOX">Worklist user</label></td></tr><tr><td height="34"><input type="checkbox" id="EM"><label for="EM" class="PSCHECKBOX">Email user</label></td></tr></tbody></table></td></tr></tbody></table></div></td></tr>' +
      '<tr>' + gap(20) + lbl('FROM', 'From date') + box('FROM', '01/01/2026', 90) + '</tr><tr>' + gap(20) + lbl('TO', 'To date') + box('TO', '02/01/2026', 90) + '</tr>'),
    unsafe: page('<tr>' + gap(20) + '<td width="30"><div id="win0divASSIGN_SW"><input type="checkbox" id="ASSIGN_SW"></div></td>' + lbl('REASSIGN', 'Reassign work to') + box('REASSIGN', '', 160, true) + '</tr>')
  };
})();
