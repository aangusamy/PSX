/* psx-reflow.js : a Fluid-style design for CLASSIC pages (experimental, off unless listed in fluidLayout).
   Loads after psx-shell.js (uses __PSX_API__.onDoc).
   Phones and narrow windows: a page header (Back, the page and the record, Save or Add), page tabs as pills, one column
   of section cards with each label above its field, check boxes drawn as switches, grid rows as cards, search results
   as one list. Computers: the search page in two panes (criteria on the left, results as a list on the right); other
   pages as section cards with each label beside its field and the toolbar floating at the bottom; grids stay tables.
   A listed page that keeps its layout still gets the lighter style (rounded fields, section titles, switches).
   fluidDesktop: 'off' leaves computers out: there the listed pages keep the normal layout with the PSX skin, while phones
   and narrow windows keep the design above ('light', the default, is the computer design described here).
   fluidStyle picks the look on phones: 'cards' (above), 'list' (each label and its value on one row, as in phone settings)
   or 'outlined' (Material: the label on the border of its box, Save floating at the bottom right). Same check, same order.
     - The page stays PeopleSoft's own: no element is moved, removed or renamed. Only psx-* classes, a data attribute with
       the column name, a CSS variable with the place in the column (--psx-o), a stylesheet and a page header at the top of
       the body (#psx-ttl: Back, the page's name and tab, Save, which press PeopleSoft's own Return to Search and Save) are
       added, so PeopleSoft's scripts, PeopleCode, security and Save are the same.
     - Search pages too: the "Search by" list names the search box, operator lists ("begins with") may stand between a
       label and its field, and search results (a grid with a fixed heading) become cards that open the record when tapped.
     - The order of the column comes from where things are on the normal page, not from their order in the document:
       PeopleSoft often puts a field a few pixels higher than its label, and so before it in the document. A label and its
       field stay together, and a box beside a column of fields comes after that column.
     - Every page is checked first, in the order it will be shown: each label must come directly before its field (a check
       box or radio button may come first), and each field outside a grid must have a label. If one does not, or the page
       has content that cannot be stacked, the whole page keeps its normal layout.
     - The check runs again after each partial refresh.
     - Phones show classic pages 980 pixels wide and zoomed out. Once a page has passed, its frame gets the phone's real
       width. A page that did not pass stays zoomed out.
   In the browser console, __PSX_REFLOW__ has the result for the current page: { status: 'ready' | 'kept', reasons, ... }.
   Not changed: pages without a page container, pop-up windows, and the data the server sends. */
(function () {
  function boot() {
    var A = window.__PSX_API__;
    if (!A || !window.__PSX_READY__) return setTimeout(boot, 80);
    if (!A.shell) return;
    var CFG = window.__PSX_CFG__ || {}, LIST = (CFG.config || {}).fluidLayout;
    if (LIST !== true && !(LIST && LIST.length)) return;
    if (!A.onDoc || !A.shellNative) return setTimeout(boot, 80);
    if (window.__PSX_REFLOW_ON__) return; window.__PSX_REFLOW_ON__ = true;

    var SHOWN = ':not([hidden]):not([style*="display:none"]):not([style*="display: none"])';
    var R = 'html.psx-reflow ', D = 'html.psx-reflow.psx-srch ', F = 'html.psx-fl';
    var TEXT = ['input[type="text"]', 'input[type="password"]', 'input:not([type])', 'select', 'textarea'];
    function each(prefix, list) { return list.map(function (x) { return prefix + x; }).join(','); }
    var SIZE = 'width:auto!important;min-width:0!important;height:auto!important;box-sizing:border-box!important}', BLOCK = '{display:block!important;' + SIZE;
    var CARD = 'background:#fff!important;border:0!important;border-radius:16px!important;box-shadow:0 0 0 1px #DCE3EE,0 6px 18px -10px rgba(16,28,40,.30)!important';
    var TICK = 'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%23000%27 stroke-width=%273%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Cpath d=%27M5 12.5l4.5 4.5L19 7.5%27/%3E%3C/svg%3E") center/contain no-repeat';
    var CHEV = 'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%235D6C86%27 stroke-width=%272.4%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Cpath d=%27m6 9 6 6 6-6%27/%3E%3C/svg%3E")';
    var PTS = '#win0divPTS_CFG_CL_WRK_PTS_';
    /* One column, Fluid style: on phones for every page that passed, and on computers for the search page. p is the prefix. */
    function stack(p) {
      var LAY = p + 'table.psx-lay' + SHOWN, CARDS = p + 'table.psx-cards' + SHOWN, SPLIT = p + 'table.psx-split' + SHOWN, IN = p + '#win0divPAGECONTAINER ';
      var SROW = SPLIT + ' table.psx-cards' + SHOWN + '>tbody>tr.psx-card';
      return [
        p + 'body{min-width:0!important}',
        /* the table is a flex column, its rows make no boxes, each cell takes its place from --psx-o */
        LAY + '{display:flex!important;flex-direction:column;align-items:stretch;' + SIZE,
        LAY + '>tbody,' + LAY + '>tbody>tr' + SHOWN + '{display:contents!important}',
        LAY + '>tbody>tr>td' + SHOWN + BLOCK,
        LAY + '>tbody>tr>td' + SHOWN + '{order:var(--psx-o,0);max-width:100%!important;white-space:normal!important;text-align:left!important;padding:3px 0!important}',
        LAY + '>tbody>tr>td.psx-l' + SHOWN + '{padding:12px 0 6px!important}', /* a label: room above it, close to its field */
        LAY + '>tbody>tr>td.psx-gap' + SHOWN + '{display:none!important}', /* with SHOWN, or the rule above would win */
        /* search pages: the operator list (begins with, =) on the left of its field, on the same line */
        LAY + '>tbody>tr>td.psx-op' + SHOWN + '{width:44%!important;margin-bottom:-54px!important;position:relative;z-index:1}',
        LAY + '>tbody>tr>td.psx-of' + SHOWN + '{padding-left:calc(44% + 8px)!important}',
        IN + 'td.psx-op select{padding-left:12px!important;padding-right:30px!important;background-position:right 9px center!important}', /* "begins with" fits */
        IN + '[class*="LABEL"]{white-space:normal!important}',
        IN + '.PSEDITBOXLABEL,' + IN + '.PSDROPDOWNLABEL,' + IN + '.PSLONGEDITLABEL,' + IN + '.PSSRCHDROPDOWNLABEL,' + IN + '.PSSRCHSUBTITLE{font-size:14px!important;font-weight:680!important;color:var(--ink,#0C1830)!important;letter-spacing:.005em}',
        IN + 'span.PSEDITBOX_DISPONLY,' + IN + 'span.PSDROPDOWNLIST_DISPONLY{font-size:16px!important;font-weight:620!important;color:var(--ink,#0C1830)!important}',
        /* sections: each group box is a white card with its title inside */
        IN + 'table.PSGROUPBOXWBO' + SHOWN + ',' + IN + 'table.PSGROUPBOXNBO' + SHOWN + ',' + IN + 'table.PSSRCHPAGENBO' + SHOWN + '{' + CARD + ';margin:6px 0 14px!important;overflow:hidden!important}',
        p + 'table.psx-lay.PSGROUPBOX' + SHOWN + ',' + p + 'table.psx-lay[class*="SCROLLAREABODY"]:not([class*="BODYWBO"]):not([class*="BODYNBO"])' + SHOWN + '{padding:2px 16px 14px!important}',
        LAY + '>tbody>tr>td.PAGROUPDIVIDER' + SHOWN + ',' + LAY + '>tbody>tr>td.PSGROUPBOXLABEL' + SHOWN + '{padding:16px 16px 4px!important;background:transparent!important;border:0!important;box-shadow:inset 4px 0 0 var(--a,#1557D6)!important;color:var(--ink,#0C1830)!important;font-size:17.5px!important;font-weight:760!important;letter-spacing:-.005em}',
        IN + 'td.PSGROUPBOXLABEL *{font-size:inherit!important;font-weight:inherit!important}',
        /* the link around a delivered button is lower than the button, so buttons in one column would overlap */
        LAY + ' a.PSPUSHBUTTON,' + LAY + ' a.PSPUSHBUTTONDISABLED,' + LAY + ' a.PSPUSHBUTTON>span,' + LAY + ' a.PSPUSHBUTTONDISABLED>span{display:inline-block!important;float:none!important;height:auto!important}',
        IN + 'input[type="button"],' + IN + 'input[type="submit"]{height:auto!important;min-height:46px!important;padding:0 20px!important;border-radius:12px!important;font-size:15px!important;line-height:normal!important}',
        LAY + '>tbody>tr>td>div>a.PSHYPERLINK{display:inline-block;padding:8px 0;font-size:15px!important;font-weight:600}',
        /* fields: full width, large enough to touch; 16px text stops the phone zooming in when a field is touched */
        each(IN, TEXT) + '{width:100%!important;max-width:100%!important;min-width:0!important;min-height:48px!important;box-sizing:border-box!important;font-size:16px!important;padding:10px 14px!important;border:1px solid #A9B5C8!important;border-radius:12px!important;background-color:#fff!important;color:var(--ink,#0C1830)!important;font-weight:520!important;box-shadow:inset 0 1px 2px rgba(16,28,40,.07)!important}',
        IN + 'textarea{min-height:96px!important}',
        IN + 'select{-webkit-appearance:none!important;appearance:none!important;padding-right:42px!important;background:#fff ' + CHEV + ' no-repeat right 14px center/16px!important}',
        IN + 'input:focus,' + IN + 'select:focus,' + IN + 'textarea:focus{border-color:var(--a,#1557D6)!important;box-shadow:0 0 0 4px var(--as,#E2ECFD)!important}',
        IN + 'input[disabled],' + IN + 'select[disabled],' + IN + 'input[readonly]{background-color:var(--soft,#F6F9FE)!important}',
        /* check boxes are drawn as switches, with their label on the left (the same input: it still sends Y or N) */
        IN + 'input[type="checkbox"]{-webkit-appearance:none!important;appearance:none!important;position:relative;flex:none;width:50px!important;min-width:50px;height:30px!important;margin:6px 0!important;padding:0!important;border:0!important;border-radius:999px!important;background:#A9B4C7!important;cursor:pointer;vertical-align:middle;transition:background-color .18s}',
        IN + 'input[type="checkbox"]:before{content:"";position:absolute;left:3px;top:3px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(16,28,40,.32);transition:transform .18s}',
        IN + 'input[type="checkbox"]:checked{background:var(--a,#1557D6)!important}',
        IN + 'input[type="checkbox"]:checked:before{transform:translateX(20px)}',
        IN + 'input[type="checkbox"]:disabled{opacity:.45;cursor:default}',
        IN + 'input[type="checkbox"]:focus-visible{outline:0;box-shadow:0 0 0 4px var(--as,#E2ECFD)!important}',
        IN + 'div:has(>input[type="checkbox"]):has(>label){display:flex!important;flex-direction:row-reverse;align-items:center;justify-content:space-between;gap:12px;min-height:48px;width:auto!important;height:auto!important}',
        IN + 'div:has(>input[type="checkbox"])>label{flex:1;min-width:0;font-size:15px!important;font-weight:560!important;color:var(--ink,#0C1830)!important}',
        IN + 'input[type="radio"]{width:22px!important;height:22px!important;margin:8px 8px 8px 0!important}',
        p + '.psx-fld' + SHOWN + '{display:flex!important;align-items:center;gap:8px;width:auto!important}',
        p + '.psx-fld>input,' + p + '.psx-fld>select{flex:1 1 auto}',
        p + '.psx-fld>a{flex:none;display:inline-grid!important;place-items:center;width:48px;min-width:48px;height:48px;border:1px solid #A9B5C8;border-radius:12px;background:#fff;box-sizing:border-box}',
        /* grids: each row is a card and each value has its column name; a grid that cannot be cards scrolls sideways */
        CARDS + ',' + CARDS + '>tbody,' + CARDS + '>tbody>tr' + SHOWN + ',' + CARDS + '>tbody>tr>td' + SHOWN + BLOCK,
        CARDS + '>tbody>tr.psx-head' + SHOWN + ',' + CARDS + '>thead>tr.psx-head' + SHOWN + '{display:none!important}',
        CARDS + '{background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important;overflow:visible!important}',
        CARDS + '>tbody>tr.psx-card' + SHOWN + '{' + CARD + ';margin:10px 0!important;padding:10px 16px!important}',
        CARDS + '>tbody>tr.psx-card>td' + SHOWN + '{border:0!important;padding:6px 0!important;background:transparent!important;text-align:left!important;white-space:normal!important}',
        LAY + '>tbody>tr>td[data-psx-label]:before{content:attr(data-psx-label);display:block;margin-bottom:6px;color:var(--ink,#0C1830);font-size:14px;font-weight:680}', /* a field in a later row of a scroll area */
        CARDS + '>tbody>tr.psx-card>td[data-psx-label]:before{content:attr(data-psx-label);display:block;margin-bottom:3px;color:var(--mu,#5D6C86);font-size:12.5px;font-weight:650}',
        /* a value that is only a switch: its column name on the left, the switch on the right */
        CARDS + '>tbody>tr.psx-card>td[data-psx-label]:has(input[type="checkbox"]):not(:has(label,input[type="text"],select))' + SHOWN + '{display:flex!important;align-items:center;justify-content:space-between}',
        CARDS + '>tbody>tr.psx-card>td[data-psx-label]:has(input[type="checkbox"]):not(:has(label,input[type="text"],select)):before{margin:0;font-size:15px;font-weight:560;color:var(--ink,#0C1830)}',
        /* add and delete row buttons side by side at the bottom of the card */
        CARDS + '>tbody>tr.psx-card>td:has(a[id*="$new$"],a[id*="$delete$"])' + SHOWN + '{display:inline-block!important;margin:4px 12px 0 0;padding:0!important}',
        CARDS + '>tbody>tr.psx-card>td:has(a[id*="$new$"],a[id*="$delete$"]) a{display:inline-grid!important;place-items:center;width:44px;height:44px;border:1px solid #A9B5C8;border-radius:12px;background:#fff}',
        p + 'table.psx-wide' + SHOWN + '{display:block!important;width:auto!important;max-width:100%!important;overflow-x:auto!important}',
        /* add and delete row buttons of a scroll area (not a grid): squares large enough to touch */
        IN + 'a[id*="$new$"],' + IN + 'a[id*="$delete$"]{display:inline-grid!important;place-items:center;width:44px;height:44px;margin:4px 0;border:1px solid #A9B5C8;border-radius:12px;background:#fff;box-sizing:border-box}',
        /* the bar above a grid: its title, the row counter and First / Last; Personalize, Find and the download icon are not
           needed for cards */
        IN + 'table[class*="GRIDLABEL"]{width:100%!important}',
        IN + 'td[class*="GRIDLABEL"]{background:transparent!important;border:0!important;padding:10px 2px 4px!important}',
        IN + 'table[class*="GRIDLABEL"] td:first-child{color:var(--ink,#0C1830)!important;font-size:16.5px!important;font-weight:720!important}',
        IN + 'table[class*="GRIDLABEL"] td+td,' + IN + 'td[class*="GRIDLABEL"] div[id*="GP$"]{font-size:0!important;text-align:right!important;white-space:normal!important}',
        IN + 'table[class*="GRIDLABEL"] td+td *,' + IN + 'td[class*="GRIDLABEL"] div[id*="GP$"] *{font-size:13px!important;margin:0 3px}',
        IN + 'a[id*="$hpers$"],' + IN + 'a[id*="$hfind$"],' + IN + 'a[id*="$hexcel$"],' + IN + 'a[id*="$hmodal$"]{display:none!important}', /* $hmodal$: the grid in a pop-up; it also stood out of its box */
        /* a grid with a fixed heading (search results): a list in one card, the first value in bold, a > on the right */
        SPLIT + ',' + each(SPLIT + ' ', ['table', 'tbody', 'tr', 'td', 'div']).split(',').join(SHOWN + ',') + SHOWN + '{display:block!important;width:auto!important;max-width:100%!important;min-width:0!important;height:auto!important;max-height:none!important;overflow:visible!important;box-sizing:border-box!important}',
        SPLIT + '{background:transparent!important;border:0!important;box-shadow:none!important;overflow:visible!important}',
        SPLIT + ' div.psx-head' + SHOWN + '{display:none!important}',
        SPLIT + ' table.psx-cards' + SHOWN + '{' + CARD + ';overflow:hidden!important;margin:6px 0 4px!important}',
        SROW + '' + SHOWN + '{display:block!important;position:relative!important;margin:0!important;padding:14px 46px 14px 16px!important;border:0!important;border-bottom:1px solid var(--ln2,#E7EDF7)!important;border-radius:0!important;background:#fff!important;box-shadow:none!important;cursor:pointer;-webkit-tap-highlight-color:transparent}',
        SROW + ':last-child{border-bottom:0!important}',
        SROW + ':hover,' + SROW + ':active{background:var(--as,#E2ECFD)!important}',
        SROW + '>td' + SHOWN + '{padding:0!important;border:0!important;background:transparent!important;color:var(--mu,#5D6C86)!important;font-size:14px!important}',
        SROW + '>td *{color:var(--mu,#5D6C86)!important;font-size:14px!important;font-weight:450!important}',
        SROW + '>td:first-child,' + SROW + '>td:first-child *{margin-bottom:2px;color:var(--ink,#0C1830)!important;font-size:16px!important;font-weight:700!important}',
        SROW + '>td[data-psx-label]:before{display:none!important}',
        SROW + '>td:last-child:not([data-psx-label])' + SHOWN + '{display:none!important}', /* the drill-in column: the whole row opens */
        SROW + ':after{content:"";position:absolute;right:20px;top:50%;width:8px;height:8px;margin-top:-5px;border-right:2px solid #8C99B0;border-bottom:2px solid #8C99B0;transform:rotate(-45deg)}',
        /* the search page (PeopleTools configurable search) */
        p + PTS + 'RCNTSRCH_IMG,' + p + PTS + 'SAVESRCH_IMG{display:none!important}',
        each(IN + 'table.', ['PTS_CRITERIA_GBWBO', 'PTS_CRITERIA_GB', 'PTS_RSSSICON_GBWBO', 'PTS_RSSSICON_GB', 'PSSRCHPAGE', 'PSSRCHPAGEWBO', 'PTS_CL_STDSRCH_GPB', 'PTS_NOBORDER']) + ',' + IN + PTS + 'CFG_SRCHINFO table,' + IN + PTS + 'CFGSRCH_RSLTGB>table{background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important}',
        IN + 'a.PTCOLLAPSE_ARROW:focus,' + IN + 'a.PTCOLLAPSE_ARROW:focus-visible{outline:0!important;box-shadow:none!important}', /* PeopleSoft puts the focus here after a search */
        /* Recent and Saved searches: each list with its edit button beside it */
        p + 'table.PTS_RSSSICON_GB.psx-lay' + SHOWN + '{flex-direction:row!important;flex-wrap:wrap!important;align-items:center!important;column-gap:8px}',
        p + 'table.PTS_RSSSICON_GB.psx-lay>tbody>tr>td' + SHOWN + '{flex:0 0 100%}',
        p + 'table.PTS_RSSSICON_GB.psx-lay>tbody>tr>td:has(select)' + SHOWN + '{flex:1 1 0!important;min-width:0!important}',
        p + 'table.PTS_RSSSICON_GB.psx-lay>tbody>tr>td:has(a.pts_cfgsrch_rcntedit,a.pts_cfgsrch_saveedit)' + SHOWN + '{flex:0 0 48px!important;display:grid!important;place-items:center;height:48px!important;border:1px solid #A9B5C8;border-radius:12px;background:#fff}',
        p + PTS + 'CFGSRCH_RSLTGB>table>tbody>tr>td.PSGROUPBOXLABEL{padding:16px 4px 2px!important}',
        p + '#PTS_CRITTEXT_DISP{color:var(--mu,#5D6C86)!important;font-size:13.5px!important;font-weight:600!important}',
        p + 'span#PSSEARCHDROPDOWN_OP{display:inline-block;padding:2px 0!important;border:0!important;background:none!important;color:var(--mu,#5D6C86)!important;font-size:13px!important}',
        p + 'hr.PSHORIZONTALRULE{margin:8px 0!important}',
        p + '#PTS_MORE_LESS_OPT{display:inline-flex!important;align-items:center;gap:6px;padding:10px 0;font-size:15px!important;font-weight:600}',
        p + PTS + 'SRCH_BTN,' + p + PTS + 'SRCH_BTN a.PSPUSHBUTTON,' + p + PTS + 'SRCH_BTN a.PSPUSHBUTTON>span{display:block!important;width:100%!important}',
        p + 'input#PTS_CFG_CL_WRK_PTS_SRCH_BTN{width:100%!important;min-height:50px!important;font-size:16px!important}',
        /* Search on its own line; Clear and Save Search side by side under it */
        p + 'table.psx-lay:has(>tbody>tr>td>' + PTS + 'SRCH_BTN)' + SHOWN + '{flex-direction:row!important;flex-wrap:wrap!important;gap:10px}',
        p + 'table.psx-lay:has(>tbody>tr>td>' + PTS + 'SRCH_BTN)>tbody>tr>td' + SHOWN + '{flex:1 1 0;min-width:0!important}',
        p + 'table.psx-lay:has(>tbody>tr>td>' + PTS + 'SRCH_BTN)>tbody>tr>td:has(>' + PTS + 'SRCH_BTN)' + SHOWN + '{flex:0 0 100%}',
        p + PTS + 'SRCH_CLEAR,' + p + PTS + 'SRCH_CLEAR a.PSPUSHBUTTON,' + p + PTS + 'SRCH_CLEAR a.PSPUSHBUTTON>span,' + p + PTS + 'SAVESRCH_BTN{display:block!important;width:100%!important}',
        p + 'input#PTS_CFG_CL_WRK_PTS_SRCH_CLEAR{width:100%!important}',
        p + 'a#PTS_CFG_CL_WRK_PTS_SAVESRCH_BTN{display:flex!important;align-items:center;justify-content:center;gap:6px;width:100%!important;height:46px!important;margin:0!important;border-radius:12px!important;font-size:15px!important;box-sizing:border-box!important}',
        IN + 'table.PSSRCHPAGENBO>tbody>tr>td:not(.PSGROUPBOXLABEL){padding:0 16px 16px!important}', /* room inside the criteria card */
        IN + 'table.psx-lay.PSGROUPBOX:has(>tbody>tr>td>' + PTS + 'SRCH_BTN){padding:6px 0 0!important}',
        IN + PTS + 'GROUPBOX11 td{text-align:center!important}',
        p + 'img#PTS_CFG_CL_WRK_PTS_NOTHING{width:132px!important;height:132px!important}',
        p + PTS + 'GROUPBOX11 span.PSTEXT{display:block;color:var(--mu,#5D6C86)!important;font-size:14px!important;text-align:center}'
      ];
    }
    /* ----- other looks for phones (fluidStyle). They only add rules on top of the one column above; the check, the order
       and the marks are the same. ----- */
    var STYLES = ['cards', 'list', 'outlined'], STYLE = STYLES.indexOf((CFG.config || {}).fluidStyle) > 0 ? CFG.config.fluidStyle : 'cards';
    /* fluidDesktop: on computers, 'light' (two-pane search, section cards, the lighter style) or 'off' (the normal layout) */
    var DESKTOP = (CFG.config || {}).fluidDesktop === 'off' ? 'off' : 'light';
    /* List: rows as in phone settings. Each label on the left of its value, thin lines between rows, section titles in small
       capitals, a grey page, tabs as a segmented control. Shorter than cards: about one row per field. */
    function listStyle() {
      var p = 'html.psx-reflow.psx-v-list ', LAY = p + 'table.psx-lay' + SHOWN, C = LAY + '>tbody>tr' + SHOWN + '>td', IN = p + '#win0divPAGECONTAINER ';
      var CARDS = p + 'table.psx-cards' + SHOWN, HAIR = 'inset 0 1px 0 #E3E7EE', FILL = 'rgba(116,124,142,.12)'; /* seen on white and on grey */
      var ED = each(IN + 'td.psx-f ', TEXT);
      return [
        p + 'body{background:#F2F3F7!important}',
        p + '#win0divPAGECONTAINER{padding:10px 16px 24px!important}',
        LAY + '{flex-direction:row!important;flex-wrap:wrap!important;align-items:stretch!important}',
        p + 'table.PTS_RSSSICON_GB.psx-lay' + SHOWN + '{align-items:center!important}', /* Recent and Saved searches: the edit button stays square */
        C + SHOWN + '{flex:0 0 100%;min-width:0!important;box-sizing:border-box!important}',
        /* a label and its value are as high as each other, so the line above them is one line; the content in the middle */
        C + '.psx-l:not(.psx-lo)' + SHOWN + ',' + C + '.psx-f:not(.psx-of):not(:has(textarea))' + SHOWN + '{display:flex!important;align-items:center}',
        C + '.psx-f:not(.psx-of):not(:has(textarea))' + SHOWN + '{justify-content:flex-end}',
        C + '.psx-f:not(.psx-of):not(:has(textarea))' + SHOWN + '>*{flex:1 1 auto;min-width:0}',
        C + ':not(.psx-w):not(.psx-gap):not(.psx-op):not(.psx-of):not(.psx-fk):not(.psx-fo)' + SHOWN + '{box-shadow:' + HAIR + '!important}',
        /* a label and its value on one line */
        C + '.psx-l' + SHOWN + '{flex:0 0 40%!important;padding:14px 12px 14px 0!important}',
        C + '.psx-f' + SHOWN + '{flex:1 1 60%!important;padding:6px 0!important;text-align:right!important}', /* 40% + 60%: the next label starts a new line */
        C + '.psx-f:has(textarea)' + SHOWN + '{flex:0 0 100%!important;padding:0 0 12px!important;box-shadow:none!important;text-align:left!important}',
        C + '.psx-fo' + SHOWN + '{padding:0 0 8px!important;text-align:right!important}',
        IN + '.PSEDITBOXLABEL,' + IN + '.PSDROPDOWNLABEL,' + IN + '.PSLONGEDITLABEL,' + IN + '.PSSRCHDROPDOWNLABEL{font-size:15.5px!important;font-weight:520!important;letter-spacing:0}',
        IN + 'td.psx-f span.PSEDITBOX_DISPONLY,' + IN + 'td.psx-f span.PSDROPDOWNLIST_DISPONLY{font-size:15.5px!important;font-weight:500!important;color:#3B4A64!important}',
        ED + '{min-height:40px!important;padding:8px 12px!important;border:0!important;border-radius:10px!important;background-color:' + FILL + '!important;box-shadow:none!important;text-align:right!important;font-weight:500!important}',
        IN + 'td.psx-f textarea,' + IN + 'td.psx-of input,' + IN + 'td.psx-of select{text-align:left!important}',
        IN + 'td.psx-f select{padding-right:36px!important;background-position:right 10px center!important}',
        IN + 'td.psx-f .psx-fld>a{width:40px!important;min-width:40px!important;height:40px!important;border:0!important;border-radius:10px!important;background:' + FILL + '!important}',
        IN + 'div:has(>input[type="checkbox"])>label{font-size:15.5px!important;font-weight:520!important}',
        /* search pages: the label on its own line, the operator and the box under it */
        C + '.psx-l.psx-lo' + SHOWN + '{flex:0 0 100%!important;padding:14px 0 6px!important}',
        C + '.psx-op' + SHOWN + '{flex:0 0 38%!important;width:auto!important;margin:0!important;padding:0 8px 12px 0!important}',
        C + '.psx-of' + SHOWN + '{flex:1 1 62%!important;padding:0 0 12px!important}',
        /* a label with its switch on the right; a switch before a label, then the field under them */
        C + '.psx-l.psx-lk.psx-lk' + SHOWN + '{flex:1 1 calc(100% - 72px)!important;padding:14px 0!important}',
        C + '.psx-lk.psx-lk:not(.psx-l)' + SHOWN + '{flex:1 1 calc(100% - 72px)!important;padding:14px 0!important}',
        C + '.psx-tr.psx-tr' + SHOWN + '{flex:0 0 auto!important;margin:0!important;padding:6px 0!important}',
        C + '.psx-tk.psx-tk' + SHOWN + '{flex:0 0 62px!important;position:static!important;height:auto!important;padding:6px 0!important}',
        IN + 'td.psx-tk input[type="checkbox"]{position:static!important}',
        C + '.psx-fk' + SHOWN + '{flex:0 0 100%!important;padding:0 0 12px!important;text-align:left!important}',
        /* the record at the top: rows like the others */
        p + '#ACE_width>tbody>tr>td.psx-lay-k:not(.psx-gap){margin:0!important;padding:6px 0!important;background:transparent!important}',
        p + '#ACE_width>tbody>tr>td.psx-lay-k.psx-l:not(.psx-lk):not(.psx-lo){padding:14px 12px 14px 0!important}',
        p + '#ACE_width>tbody>tr>td.psx-lay-k.psx-kl{margin-bottom:14px!important;border-bottom:0!important}',
        /* sections: white groups without a shadow; the title in small capitals */
        IN + 'table.PSGROUPBOXWBO' + SHOWN + ',' + IN + 'table.PSGROUPBOXNBO' + SHOWN + ',' + IN + 'table.PSSRCHPAGENBO' + SHOWN + '{box-shadow:none!important;border-radius:14px!important;margin:4px 0 20px!important}',
        p + 'table.psx-lay.PSGROUPBOX' + SHOWN + ',' + p + 'table.psx-lay[class*="SCROLLAREABODY"]:not([class*="BODYWBO"]):not([class*="BODYNBO"])' + SHOWN + '{padding:0 16px 2px!important}',
        C + '.PAGROUPDIVIDER' + SHOWN + ',' + C + '.PSGROUPBOXLABEL' + SHOWN + '{padding:16px 16px 8px!important;box-shadow:none!important;color:#6B778C!important;font-size:12.5px!important;font-weight:680!important;letter-spacing:.07em!important;text-transform:uppercase}',
        /* grid rows: white groups; a value without a box on the right of its column name */
        CARDS + '>tbody>tr.psx-card' + SHOWN + '{box-shadow:none!important;border-radius:14px!important;padding:2px 16px!important}',
        CARDS + '>tbody>tr.psx-card>td' + SHOWN + '+td' + SHOWN + '{box-shadow:' + HAIR + '!important}',
        CARDS + '>tbody>tr.psx-card>td[data-psx-label]:not(:has(input:not([type="hidden"]),select,textarea))' + SHOWN + '{display:flex!important;align-items:center;justify-content:space-between;gap:12px;padding:12px 0!important;text-align:right!important}',
        CARDS + '>tbody>tr.psx-card>td[data-psx-label]:not(:has(input:not([type="hidden"]),select,textarea)):before{flex:0 0 auto;max-width:45%;margin:0!important;text-align:left;font-size:14.5px!important;font-weight:500!important}',
        p + 'table.psx-split' + SHOWN + ' table.psx-cards' + SHOWN + '{box-shadow:none!important;border-radius:14px!important}',
        /* the header and tabs: grey glass; tabs as a segmented control */
        p + '#psx-ttl{background:rgba(242,243,247,.92)!important;border-bottom-color:#DDE1E8!important}',
        p + '#psx-ttl button.psx-ts{height:44px!important;background:none!important;color:var(--a,#1557D6)!important;font-weight:720!important;box-shadow:none!important;padding:0 8px!important}',
        p + '#psx-ttl button.psx-tg{border:0!important;background:none!important}',
        p + '#psx-ttl button.psx-ts[data-st="clean"]{font-weight:560!important}',
        p + '#psx-ttl button.psx-ts[data-st="saved"]{color:#1F8A5B!important}',
        p + '#win0divPSPANELTABS{background:rgba(242,243,247,.92)!important;border-bottom:0!important;padding:8px 16px!important}',
        p + '#PSTAB{background:#E3E6EC!important;border-radius:11px!important;padding:2px!important;border-spacing:0!important}',
        p + '#PSTAB td{padding:0!important}',
        p + '#PSTAB td a,' + p + '#PSTAB a{padding:7px 14px!important;border:0!important;border-radius:9px!important;text-decoration:none!important;background:transparent!important;color:#2B3A55!important;font-size:13.5px!important;font-weight:620!important}',
        p + '#PSTAB td.selectedtab a,' + p + '#PSTAB a[aria-selected="true"]{background:#fff!important;color:var(--ink,#0C1830)!important;box-shadow:0 1px 3px rgba(16,28,40,.2)!important}'
      ];
    }
    /* Outlined: Material style. Each box has its label on its top border, sections are flat with a coloured title, tabs are
       underlined, the page name is on the left of the header and Save floats at the bottom right. */
    function outlinedStyle() {
      var p = 'html.psx-reflow.psx-v-outlined ', LAY = p + 'table.psx-lay' + SHOWN, C = LAY + '>tbody>tr' + SHOWN + '>td', IN = p + '#win0divPAGECONTAINER ';
      var CARDS = p + 'table.psx-cards' + SHOWN, LINE = '#74777F', SOFT = '#C4C6CF', MUTE = '#44474F';
      var FAB = 'position:fixed!important;right:16px;bottom:20px;z-index:40;height:56px!important;padding:0 22px 0 18px!important;border-radius:16px!important;font-size:15.5px!important;font-weight:650!important;box-shadow:0 6px 14px -4px rgba(16,28,40,.35),0 2px 4px rgba(16,28,40,.12)!important';
      return [
        p + 'body{background:#fff!important;padding-bottom:96px!important}',
        p + '#win0divPAGECONTAINER{padding:4px 16px 24px!important}',
        /* sections: flat, a line and a coloured title between them */
        IN + 'table.PSGROUPBOXWBO' + SHOWN + ',' + IN + 'table.PSGROUPBOXNBO' + SHOWN + ',' + IN + 'table.PSSRCHPAGENBO' + SHOWN + '{background:transparent!important;box-shadow:none!important;border-radius:0!important;margin:0 0 8px!important;overflow:visible!important}',
        p + 'table.psx-lay.PSGROUPBOX' + SHOWN + ',' + p + 'table.psx-lay[class*="SCROLLAREABODY"]:not([class*="BODYWBO"]):not([class*="BODYNBO"])' + SHOWN + '{padding:0 0 8px!important}',
        C + '.PAGROUPDIVIDER' + SHOWN + ',' + C + '.PSGROUPBOXLABEL' + SHOWN + '{padding:20px 0 2px!important;box-shadow:inset 0 1px 0 #E3E5EC!important;color:var(--a,#1557D6)!important;font-size:15px!important;font-weight:650!important}',
        /* labels: small, above a value; on the top border of a box */
        C + '.psx-l' + SHOWN + '{padding:14px 0 3px!important}',
        IN + '.PSEDITBOXLABEL,' + IN + '.PSDROPDOWNLABEL,' + IN + '.PSLONGEDITLABEL,' + IN + '.PSSRCHDROPDOWNLABEL{font-size:12.5px!important;font-weight:560!important;color:' + MUTE + '!important;letter-spacing:.01em}',
        IN + 'span.PSEDITBOX_DISPONLY,' + IN + 'span.PSDROPDOWNLIST_DISPONLY{font-size:16px!important;font-weight:450!important}',
        C + '.psx-le:not(.psx-lo):not(.psx-lk)' + SHOWN + '{align-self:flex-start!important;width:auto!important;max-width:calc(100% - 28px)!important;margin:16px 0 -9px 12px!important;padding:0 4px!important;background:#fff!important;position:relative;z-index:2;line-height:16px!important;overflow:hidden!important;white-space:nowrap!important;text-overflow:ellipsis}',
        IN + 'td.psx-le:not(.psx-lo):not(.psx-lk) [class*="LABEL"],' + IN + 'td.psx-le:not(.psx-lo):not(.psx-lk) label{white-space:nowrap!important;font-size:12px!important;line-height:16px!important}',
        /* boxes: 56 pixels, a 1 pixel outline, 4 pixel corners; 2 pixels in the accent colour while typing */
        each(IN, TEXT) + '{min-height:56px!important;padding:16px!important;border:1px solid ' + LINE + '!important;border-radius:4px!important;background-color:#fff!important;box-shadow:none!important;font-weight:400!important}',
        IN + 'textarea{min-height:112px!important}',
        IN + 'input:focus,' + IN + 'select:focus,' + IN + 'textarea:focus{border-color:var(--a,#1557D6)!important;box-shadow:inset 0 0 0 1px var(--a,#1557D6)!important}',
        IN + 'input[disabled],' + IN + 'select[disabled],' + IN + 'input[readonly]{background-color:#fff!important;border-color:' + SOFT + '!important;color:#5D6C86!important}',
        IN + 'select{padding-right:44px!important;background-color:#fff!important}',
        /* a box with a look-up: the button inside the outline */
        p + '.psx-fld' + SHOWN + '{gap:0!important;border:1px solid ' + LINE + ';border-radius:4px;padding-right:4px;background:#fff;box-sizing:border-box}',
        p + '.psx-fld' + SHOWN + ':focus-within{border-color:var(--a,#1557D6);box-shadow:inset 0 0 0 1px var(--a,#1557D6)}',
        IN + '.psx-fld>input,' + IN + '.psx-fld>select{border:0!important;box-shadow:none!important;min-height:54px!important}',
        p + '.psx-fld>a{width:44px!important;min-width:44px!important;height:44px!important;border:0!important;border-radius:50%!important;background:transparent!important}',
        /* Recent and Saved searches: the label above its list, as delivered (the list and its edit button share a line) */
        p + 'table.PTS_RSSSICON_GB.psx-lay' + SHOWN + '>tbody>tr' + SHOWN + '>td.psx-le.psx-le.psx-le' + SHOWN + '{align-self:auto!important;max-width:none!important;margin:0!important;padding:14px 0 3px!important;background:transparent!important;flex:0 0 100%!important}',
        /* search pages: the operator list and its box are 56 pixels high */
        C + '.psx-op' + SHOWN + '{margin-bottom:-62px!important}',
        /* switches, as in Material: an outlined track with a small knob that grows when on */
        IN + 'input[type="checkbox"]{width:52px!important;min-width:52px!important;height:32px!important;background:#E1E2EC!important;box-shadow:inset 0 0 0 2px ' + LINE + '!important}',
        IN + 'input[type="checkbox"]:before{left:8px!important;top:8px!important;width:16px!important;height:16px!important;background:' + LINE + '!important;box-shadow:none!important;transition:all .18s!important}',
        IN + 'input[type="checkbox"]:checked{background:var(--a,#1557D6)!important;box-shadow:none!important}',
        IN + 'input[type="checkbox"]:checked:before{left:24px!important;top:4px!important;width:24px!important;height:24px!important;background:#fff!important;transform:none!important}',
        IN + 'input[type="button"],' + IN + 'input[type="submit"]{border-radius:999px!important;min-height:44px!important}',
        p + 'table.psx-bar' + SHOWN + ' input[type="button"],' + p + 'table.psx-bar' + SHOWN + ' input[type="submit"]{border-radius:999px!important}',
        /* grid rows and search results: outlined cards */
        CARDS + '>tbody>tr.psx-card' + SHOWN + '{box-shadow:none!important;border:1px solid ' + SOFT + '!important;border-radius:12px!important}',
        CARDS + '>tbody>tr.psx-card>td[data-psx-label]:before{font-size:12px!important;color:' + MUTE + '!important;font-weight:560!important}',
        p + 'table.psx-split' + SHOWN + ' table.psx-cards' + SHOWN + '{box-shadow:none!important;border:1px solid ' + SOFT + '!important;border-radius:12px!important}',
        p + '#ACE_width>tbody>tr>td.psx-lay-k:not(.psx-gap){margin:0!important;padding:3px 0!important;background:transparent!important}',
        p + '#ACE_width>tbody>tr>td.psx-lay-k.psx-l:not(.psx-le){padding:14px 0 3px!important}',
        p + '#ACE_width>tbody>tr>td.psx-lay-k.psx-le:not(.psx-lo):not(.psx-lk){margin:16px 0 -9px 12px!important;padding:0 4px!important;background:#fff!important}',
        p + '#ACE_width>tbody>tr>td.psx-lay-k.psx-kl{border-bottom:0!important}',
        /* the header: Back as an arrow, the page name on the left; Save and Add float at the bottom right */
        p + '#psx-ttl{height:60px!important;background:#fff!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;border-bottom:0!important;padding:0 8px 0 4px!important}',
        p + '#psx-ttl .psx-hl,' + p + '#psx-ttl .psx-hr{flex:0 0 auto!important}',
        p + '#psx-ttl .psx-hl span{display:none}',
        p + '#psx-ttl .psx-hl button{width:48px;justify-content:center;padding:0!important;color:' + MUTE + '!important}',
        p + '#psx-ttl .psx-tt{text-align:left!important;padding-left:2px}',
        p + '#psx-ttl .psx-tt b{font-size:19px!important;font-weight:600!important}',
        p + '#psx-ttl button.psx-ts{' + FAB + ';background:var(--a,#1557D6)!important;color:#fff!important}',
        p + '#psx-ttl button.psx-ts:before{content:"";width:20px;height:20px;margin-right:8px;background:currentColor;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27%3E%3Cpath d=%27M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z%27/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27%3E%3Cpath d=%27M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z%27/%3E%3C/svg%3E") center/contain no-repeat}',
        p + '#psx-ttl button.psx-tg{' + FAB + ';border:0!important;background:#DCE6FB!important;color:#0B3C9C!important}',
        p + '#psx-ttl button.psx-ts[data-st="saving"]:before{display:none}',
        p + '#psx-ttl button.psx-ts[data-st="saving"] .psx-si{margin-right:8px}',
        p + '#psx-ttl button.psx-ts[data-st="saved"] .psx-si{display:none}',
        p + '#psx-ttl button.psx-ts[data-st="saved"]{background:#1F8A5B!important}',
        /* tabs: text with a line under the open one */
        p + '#win0divPSPANELTABS{top:60px!important;background:#fff!important;padding:0 8px!important;border-bottom:1px solid #E3E5EC!important}',
        p + '#PSTAB td{padding:0!important}',
        p + '#PSTAB td a,' + p + '#PSTAB a{padding:14px 16px 12px!important;border:0!important;border-radius:0!important;text-decoration:none!important;background:transparent!important;color:' + MUTE + '!important;font-size:14px!important;font-weight:620!important}',
        p + '#PSTAB td.selectedtab a,' + p + '#PSTAB a[aria-selected="true"]{background:transparent!important;color:var(--a,#1557D6)!important;box-shadow:inset 0 -3px 0 var(--a,#1557D6)!important}'
      ];
    }
    var LOOKS = listStyle().concat(outlinedStyle()).join('\n');
    var X = 'html.psx-reflow:not(.psx-srch) ', XL = X + 'table.psx-lay' + SHOWN;
    /* On a phone, classic pages are laid out 980 pixels wide and shown zoomed out. Z is how much PSX enlarges them. With
       Z > 1 (a phone), a page that passed is laid out at the phone's width with CSS zoom inside the page, so the phone draws
       its text at full sharpness (an enlarged frame would be drawn small and then stretched, and look blurred). The page
       then always has the phone design, so these rules are not inside a media query. */
    var Z = CFG.phoneZoom > 1 ? CFG.phoneZoom : 1, ZOOM = Z > 1;
    /* iPhone and iPad (WebKit): when a page sets text-size-adjust (PeopleSoft sets 100% on html.ios), CSS zoom no longer
       enlarges font sizes, only boxes, so the text came out about 2.5 times too small and looked thin. There, a text size
       adjustment equal to the zoom gives the text the same enlargement as everything else. Other browsers ignore it. */
    var IOS = /iP(hone|od|ad)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var TSA = Math.round(Z * 1000) / 10 + '%';
    var BAR = R + 'table.psx-bar' + SHOWN, ROWS = D + 'table.psx-split' + SHOWN + ' table.psx-cards' + SHOWN + '>tbody>tr.psx-card' + SHOWN;
    /* psx-measure is only on while positions are read: the normal layout, wide enough that nothing wraps */
    var CSS = 'html.psx-measure #win0divPAGECONTAINER{width:1100px!important;max-width:none!important}\n#psx-ttl{display:none}\n' +
      '@keyframes psx-spin{to{transform:rotate(360deg)}}\n#psx-done{display:none}\n' +
      '@keyframes psx-done{0%{opacity:0;transform:scale(.85)}14%{opacity:1;transform:none}80%{opacity:1;transform:none}100%{opacity:0;transform:scale(.96)}}\n' +
      '@keyframes psx-done-pop{from{transform:scale(.3)}to{transform:none}}\n' +
      '@keyframes psx-done-ring{from{box-shadow:0 0 0 0 rgba(31,138,91,.45)}to{box-shadow:0 0 0 18px rgba(31,138,91,0)}}\n' +
      '@keyframes psx-done-tick{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0)}}\n' +
      '@media (prefers-reduced-motion:reduce){#psx-done i,#psx-done i:after{animation:none!important}}\n' +
      /* ----- phones and narrow windows ----- */
      (ZOOM ? '' : '@media (max-width:700px){') + stack(R).concat([
        R + 'body{padding:0 0 32px!important}',
        /* the page header, as on a Fluid page: Back, the name of the page and the record, Save (or Add on a search page) */
        R + '#psx-ttl{display:flex!important;position:sticky;top:0;z-index:30;align-items:center;gap:4px;height:56px;padding:0 10px 0 2px;background:rgba(255,255,255,.96);-webkit-backdrop-filter:saturate(1.5) blur(14px);backdrop-filter:saturate(1.5) blur(14px);border-bottom:1px solid var(--ln2,#E7EDF7);box-sizing:border-box}',
        R + '#psx-ttl .psx-hl,' + R + '#psx-ttl .psx-hr{flex:0 0 100px;display:flex;align-items:center}',
        R + '#psx-ttl .psx-hr{justify-content:flex-end}',
        R + '#psx-ttl button{display:inline-flex;align-items:center;gap:2px;height:44px;min-width:44px;padding:0 10px 0 4px;border:0;border-radius:999px;background:none;color:var(--a,#1557D6);font-family:inherit;font-size:15.5px;font-weight:600;cursor:pointer;white-space:nowrap;-webkit-tap-highlight-color:transparent}',
        R + '#psx-ttl button svg{width:24px;height:24px;flex:none}',
        R + '#psx-ttl .psx-tt{flex:1;min-width:0;text-align:center;line-height:1.25}',
        R + '#psx-ttl .psx-tt b{display:block;font-size:16.5px;font-weight:720;color:var(--ink,#0C1830);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        R + '#psx-ttl .psx-tt i{display:block;font-style:normal;font-size:12.5px;color:var(--mu,#5D6C86);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        /* Save follows PeopleSoft's save (data-st, set in saveState()): light while nothing has changed, filled when there are
           changes to save, a spinner while PeopleSoft saves, green with a check when it says Saved */
        R + '#psx-ttl button.psx-ts{justify-content:center;gap:6px;height:36px;min-width:76px;padding:0 15px;background:var(--as,#E2ECFD);color:var(--a,#1557D6);font-weight:650;box-shadow:none;transition:background-color .2s,color .2s,box-shadow .2s,transform .1s}',
        R + '#psx-ttl button.psx-ts[data-st="changed"],' + R + '#psx-ttl button.psx-ts[data-st="saving"]{background:var(--a,#1557D6);color:#fff;box-shadow:0 6px 14px -8px var(--a,#1557D6)}',
        R + '#psx-ttl button.psx-ts[data-st="saving"]{pointer-events:none}',
        R + '#psx-ttl button.psx-ts[data-st="saved"]{background:#1F8A5B;color:#fff;box-shadow:0 6px 14px -8px #1F8A5B}',
        R + '#psx-ttl button.psx-ts:active{transform:scale(.96)}',
        R + '#psx-ttl .psx-si{display:none;flex:none;width:15px;height:15px;box-sizing:border-box}',
        R + '#psx-ttl button.psx-ts[data-st="saving"] .psx-si{display:block;border:2.2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:psx-spin .75s linear infinite}',
        R + '#psx-ttl button.psx-ts[data-st="saved"] .psx-si{display:block;width:17px;height:17px;background:currentColor;-webkit-mask:' + TICK + ';mask:' + TICK + '}',
        /* PeopleSoft's own Saved box is not drawn (screen readers still read it out): Save shows it, and a green check
           (#psx-done, with PeopleSoft's text) pops up in the middle of the page for a moment */
        R + '#psx-done.on{display:flex;flex-direction:column;align-items:center;gap:12px;position:fixed;top:50%;left:50%;z-index:99992;width:150px;margin:-72px 0 0 -75px;padding:22px 12px 18px;box-sizing:border-box;border-radius:28px;background:rgba(255,255,255,.97);box-shadow:0 18px 44px -14px rgba(8,22,66,.38),0 0 0 1px rgba(8,22,66,.06);pointer-events:none;animation:psx-done 1.7s ease both}',
        R + '#psx-done i{position:relative;width:64px;height:64px;border-radius:50%;background:#1F8A5B;animation:psx-done-pop .5s cubic-bezier(.3,1.6,.5,1) both,psx-done-ring 1s .25s ease-out both}',
        R + '#psx-done i:after{content:"";position:absolute;inset:0;background:#fff;-webkit-mask:' + TICK.replace('center/contain', 'center/34px') + ';mask:' + TICK.replace('center/contain', 'center/34px') + ';animation:psx-done-tick .35s .22s ease-out both}',
        R + '#psx-done b{max-width:100%;font-size:16px;font-weight:700;color:#146C43;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        'html.psx-reflow:not(.psx-modal) #SAVED_win0{top:0!important;left:0!important;right:auto!important;width:1px!important;height:1px!important;overflow:hidden!important;clip-path:inset(50%)!important;opacity:0!important}',
        R + '#psx-ttl button.psx-tg{height:38px;padding:0 14px 0 10px;border:1px solid var(--ln,#D9E2F0);background:#fff}',
        R + '#psx-ttl button.psx-tg svg{width:18px;height:18px}',
        R + '#win0divPAGEBAR{display:none!important}',
        R + '#win0divPAGECONTAINER{padding:10px 12px 20px!important;margin:0!important;width:auto!important;min-width:0!important;background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important;overflow:visible!important}',
        /* page tabs: a row of pills under the header that scrolls sideways and stays in view */
        R + '#win0divPSPANELTABS{position:sticky!important;top:56px;z-index:25;max-width:100%!important;margin:0!important;padding:9px 12px!important;background:rgba(255,255,255,.96)!important;border-bottom:1px solid var(--ln2,#E7EDF7);overflow-x:auto!important;overflow-y:hidden!important;white-space:nowrap;scrollbar-width:none;box-sizing:border-box}',
        R + '#win0divPSPANELTABS::-webkit-scrollbar{display:none}',
        R + '#PSTAB abbr,' + R + '#PSTAB u,' + R + '#PSTAB a span{text-decoration:none!important;border:0!important}', /* the underlined access-key letter (abbr.PTUNDERLINE), not used on a phone */
        /* PeopleSoft puts the focus on the first link or button of a page: a soft ring instead of the browser's black one */
        R + '#win0divPAGECONTAINER a:focus{outline:0!important;box-shadow:0 0 0 3px var(--as,#E2ECFD)!important;border-radius:6px}',
        R + '#win0divPAGECONTAINER input[type="button"]:focus,' + R + '#win0divPAGECONTAINER input[type="submit"]:focus{outline:0!important;box-shadow:0 0 0 4px var(--as,#E2ECFD)!important}',
        R + '#ACE_width>tbody>tr>td.psx-lay-k:not(.psx-gap){margin:0 -12px!important;padding:2px 16px!important;max-width:none!important;background:#fff!important}',
        R + '#ACE_width>tbody>tr>td.psx-lay-k.psx-l{padding-top:12px!important}',
        R + '#ACE_width>tbody>tr>td.psx-lay-k.psx-kl{padding-bottom:14px!important;margin-bottom:10px!important;border-bottom:1px solid #DCE3EE!important}',
        R + 'table.psx-lay' + SHOWN + '>tbody>tr' + SHOWN + '>td.psx-tk.psx-tk' + SHOWN + '{position:relative!important;height:0!important;padding:0!important;overflow:visible!important;z-index:1}',
        R + 'td.psx-tk input[type="checkbox"]{position:absolute!important;right:0;top:9px;margin:0!important}',
        R + 'table.psx-lay' + SHOWN + '>tbody>tr' + SHOWN + '>td.psx-l.psx-lk' + SHOWN + '{padding:16px 64px 12px 0!important}',
        R + 'table.psx-lay' + SHOWN + '>tbody>tr' + SHOWN + '>td.psx-lk:not(.psx-l)' + SHOWN + '{padding:16px 64px 12px 0!important}', /* the text of a check box, its switch at the right */
        R + 'td.psx-lk:not(.psx-l) span.PSCHECKBOX,' + R + 'td.psx-lk:not(.psx-l) span.PSTEXT{font-size:15px!important;font-weight:560!important;color:var(--ink,#0C1830)!important}',
        R + 'table.psx-lay' + SHOWN + '>tbody>tr' + SHOWN + '>td.psx-tr.psx-tr' + SHOWN + '{margin-top:-46px!important;padding:0 0 8px!important;text-align:right!important;position:relative;z-index:1}',
        R + '#win0divPSPANELTABS:not(:has(#PSTAB)){position:static!important;padding:0!important;border:0!important;background:none!important}',
        R + '#PSTAB td{padding:0 6px 0 0!important}',
        R + '#PSTAB td a,' + R + '#PSTAB a{padding:7px 15px!important;border:1px solid #B9C4D6!important;border-radius:999px!important;background:#fff!important;color:var(--ink2,#2B3A55)!important;font-size:14px!important;font-weight:620!important;box-shadow:none!important}',
        R + '#PSTAB td.selectedtab a,' + R + '#PSTAB a[aria-selected="true"]{background:var(--a,#1557D6)!important;border-color:var(--a,#1557D6)!important;color:#fff!important}',
        /* the search page: its title and Add a New Value are in the header */
        R + 'td:has(>' + PTS + 'PAGE_LABELlbl),' + R + 'td:has(>' + PTS + 'PAGE_TOGGLE){display:none!important}',
        /* the toolbar: Save and Return to Search are in the header; the other buttons two by two */
        R + '.PSHEADERTOOLBARFRAME{border-top:0!important;padding-top:4px!important}',
        BAR + ',' + BAR + '>tbody{display:block!important;width:auto!important}',
        BAR + '>tbody>tr' + SHOWN + '{display:grid!important;grid-template-columns:1fr 1fr;gap:8px}',
        BAR + '>tbody>tr>td' + SHOWN + '{display:block!important;width:auto!important;height:auto!important;padding:0!important}',
        BAR + '>tbody>tr>td:not(:has(input:not([type="hidden"]),button))' + SHOWN + '{display:none!important}',
        'html.psx-reflow:not(.psx-modal) #win0divPSTOOLBAR td:has(input[id="#ICSave"]),html.psx-reflow:not(.psx-modal) #win0divPSTOOLBAR td:has(input[id="#ICList"]){display:none!important}',
        'html.psx-reflow.psx-modal,html.psx-reflow.psx-modal body{background:#F1F5FC!important;min-height:100%}', /* a PeopleSoft pop-up window on a phone */
        BAR + ' a,' + BAR + ' a>span{display:block!important;float:none!important;width:auto!important;height:auto!important}',
        BAR + ' input[type="button"],' + BAR + ' input[type="submit"]{width:100%!important;height:auto!important;min-height:46px!important;margin:0!important;border-radius:12px!important;font-size:15px!important}'
      ]).join('\n') + (ZOOM ? '\nhtml.psx-reflow.psx-z{zoom:' + Z + '}\nhtml.psx-reflow.psx-z.psx-ios{-webkit-text-size-adjust:' + TSA + '!important;text-size-adjust:' + TSA + '!important}\n' : '}\n') +
      /* the other looks (fluidStyle), after the rules they change */
      (ZOOM ? LOOKS + '\n' : '@media (max-width:700px){\n' + LOOKS + '\n}\n');
    /* ----- computers (fluidDesktop 'light'): in a style sheet of its own, left out with fluidDesktop 'off' (the normal
       layout with the PSX skin). A phone always has the phone design, so it never gets these rules. ----- */
    /* the search page in two panes, criteria on the left and the results as a list on the right */
    var DESK = ZOOM ? '' : '@media (min-width:701px){' + stack(D).concat([
        D + '#win0divPAGECONTAINER{max-width:1240px;padding:6px 0 0!important;background:transparent!important;border:0!important;box-shadow:none!important;overflow:visible!important}',
        D + 'table.psx-core' + SHOWN + '{display:grid!important;grid-template-columns:360px minmax(0,1fr);column-gap:24px;align-items:start}',
        D + 'table.psx-core>tbody>tr>td' + SHOWN + '{grid-column:1/-1}',
        D + 'table.psx-core>tbody>tr>td.psx-pa' + SHOWN + '{grid-column:1;position:sticky;top:12px}',
        D + 'table.psx-core>tbody>tr>td.psx-pb' + SHOWN + '{grid-column:2;min-width:0!important}',
        D + 'table.psx-core>tbody>tr>td:has(>' + PTS + 'PAGE_LABELlbl){grid-column:1;grid-row:1;align-self:center}',
        D + 'table.psx-core>tbody>tr>td:has(>' + PTS + 'PAGE_TOGGLE){grid-column:2;grid-row:1;justify-self:end;align-self:center}',
        D + 'table.psx-core>tbody>tr>td:has(>' + PTS + 'PAGE_LABEL){grid-column:1/-1;grid-row:2}',
        D + '.PSSRCHTITLE{font-size:22px!important;letter-spacing:-.015em}',
        D + 'td.psx-pb ' + PTS + 'GROUPBOX11>table{' + CARD + ';width:100%!important;padding:40px 0!important}',
        D + 'td.psx-pb ' + PTS + 'GROUPBOX11 table{margin:0 auto!important}',
        ROWS + '{display:flex!important;align-items:center;gap:16px;padding:15px 48px 15px 20px!important}',
        ROWS + '>td' + SHOWN + '{flex:1 1 0;min-width:0;margin:0!important}',
        ROWS + '>td:first-child' + SHOWN + '{flex:0 0 34%}'
      ]).concat([
        /* ----- computers: other pages keep their layout, in the Fluid style ----- */
        F + ' #win0divPAGECONTAINER{border-radius:18px!important;border-color:var(--ln2,#E7EDF7)!important;box-shadow:0 1px 2px rgba(16,28,40,.04),0 8px 24px -16px rgba(16,28,40,.18)!important}',
        F + ' table.PSGROUPBOXWBO{border-color:var(--ln2,#E7EDF7)!important;border-radius:14px!important;box-shadow:0 1px 2px rgba(16,28,40,.04)}',
        F + ' td.PSGROUPBOXLABEL{background:#fff!important;padding:12px 16px 10px!important;border-bottom:1px solid var(--ln2,#E7EDF7)!important;font-size:15px!important}',
        F + ' #win0divPAGECONTAINER input[type="text"],' + F + ' #win0divPAGECONTAINER input:not([type]),' + F + ' #win0divPAGECONTAINER input[type="password"],' + F + ' #win0divPAGECONTAINER select{border-radius:8px!important;border-color:#C9D3E3!important}',
        F + ' #win0divPAGECONTAINER select{-webkit-appearance:none!important;appearance:none!important;padding-right:26px!important;background:#fff ' + CHEV + ' no-repeat right 7px center/13px!important}',
        F + ' #win0divPAGECONTAINER div:not([id*="$"])>input[type="checkbox"]{-webkit-appearance:none!important;appearance:none!important;position:relative;width:34px!important;height:20px!important;margin:0 6px 0 0!important;border-radius:999px!important;background:#A9B4C7!important;cursor:pointer;vertical-align:middle;transition:background-color .18s}',
        F + ' #win0divPAGECONTAINER div:not([id*="$"])>input[type="checkbox"]:before{content:"";position:absolute;left:2px;top:2px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(16,28,40,.3);transition:transform .18s}',
        F + ' #win0divPAGECONTAINER div:not([id*="$"])>input[type="checkbox"]:checked{background:var(--a,#1557D6)!important}',
        F + ' #win0divPAGECONTAINER div:not([id*="$"])>input[type="checkbox"]:checked:before{transform:translateX(14px)}',
        F + ' #win0divPAGECONTAINER div:not([id*="$"])>input[type="checkbox"]:disabled{opacity:.45;cursor:default}',
        F + ' th[class*="GRIDCOLUMNHDR"],' + F + ' td[class*="GRIDCOLUMNHDR"]{background:#fff!important;color:var(--mu,#5D6C86)!important;padding-top:9px!important;padding-bottom:9px!important}',
        F + ' td[class*="GRIDROW"]{padding-top:7px!important;padding-bottom:7px!important}',
        F + ' #win0divPSPANELTABS{max-width:100%!important;overflow-x:auto!important;overflow-y:hidden!important}', /* many page tabs scroll on their own, not the page */
        /* ----- computers: a page that passed the check becomes a form: one column of section cards, each label on the left of
           its field, the toolbar floating at the bottom. Grids stay tables. ----- */
        X + '#win0divPAGECONTAINER{max-width:1000px;padding:16px 0 0!important;background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important;overflow:visible!important}',
        XL + '{display:grid!important;grid-template-columns:minmax(110px,max-content) minmax(0,1fr);column-gap:18px;row-gap:12px;align-items:center;width:100%!important;height:auto!important;min-width:0!important;box-sizing:border-box!important}',
        XL + '>tbody,' + XL + '>tbody>tr' + SHOWN + '{display:contents!important}',
        XL + '>tbody>tr>td' + SHOWN + '{display:block!important;order:var(--psx-o,0);grid-column:2;width:auto!important;height:auto!important;min-width:0!important;padding:0!important;text-align:left!important;white-space:normal!important}',
        XL + '>tbody>tr>td.psx-l' + SHOWN + '{grid-column:1;text-align:right!important}',
        XL + '>tbody>tr>td.psx-w' + SHOWN + '{grid-column:1/-1}',
        XL + '>tbody>tr>td.psx-gap' + SHOWN + '{display:none!important}',
        X + '#win0divPAGECONTAINER [class*="LABEL"]{white-space:normal!important}',
        X + '#win0divPAGECONTAINER .PSEDITBOXLABEL,' + X + '#win0divPAGECONTAINER .PSDROPDOWNLABEL,' + X + '#win0divPAGECONTAINER .PSLONGEDITLABEL{font-size:13.5px!important;font-weight:600!important;color:var(--ink2,#2B3A55)!important}',
        X + '#win0divPAGECONTAINER span.PSEDITBOX_DISPONLY,' + X + '#win0divPAGECONTAINER span.PSDROPDOWNLIST_DISPONLY{font-size:14px!important;font-weight:560!important}',
        /* sections */
        X + '#win0divPAGECONTAINER table.PSGROUPBOXWBO' + SHOWN + ',' + X + '#win0divPAGECONTAINER table.PSGROUPBOXNBO' + SHOWN + ',' + X + '#win0divPAGECONTAINER table[class*="GRIDWBO"]' + SHOWN + '{' + CARD + ';overflow:hidden!important;margin:8px 0!important}',
        X + 'table.psx-lay.PSGROUPBOXWBO' + SHOWN + ',' + X + 'table.psx-lay.PSGROUPBOXNBO' + SHOWN + '{row-gap:0!important}',
        XL + '>tbody>tr>td.PSGROUPBOXLABEL' + SHOWN + ',' + XL + '>tbody>tr>td.PAGROUPDIVIDER' + SHOWN + '{padding:16px 22px 13px!important;background:#fff!important;border:0!important;border-bottom:1px solid var(--ln2,#E7EDF7)!important;color:var(--ink,#0C1830)!important;font-size:16px!important;font-weight:720!important}',
        X + 'table.psx-lay.PSGROUPBOX' + SHOWN + ',' + X + 'table.psx-lay[class*="SCROLLAREABODY"]:not([class*="BODYWBO"]):not([class*="BODYNBO"])' + SHOWN + '{padding:18px 24px 20px!important}',
        /* fields and buttons */
        X + '#win0divPAGECONTAINER input[type="text"],' + X + '#win0divPAGECONTAINER input:not([type]),' + X + '#win0divPAGECONTAINER input[type="password"]{min-height:22px!important;padding:6px 10px!important;border-radius:9px!important;font-size:14px!important;max-width:100%!important}',
        X + '#win0divPAGECONTAINER select{min-height:36px!important;padding:0 30px 0 10px!important;border-radius:9px!important;font-size:14px!important;max-width:100%!important}',
        X + '#win0divPAGECONTAINER input:focus,' + X + '#win0divPAGECONTAINER select:focus{border-color:var(--a,#1557D6)!important;box-shadow:0 0 0 4px var(--as,#E2ECFD)!important}',
        X + '.psx-fld' + SHOWN + '{display:flex!important;align-items:center;gap:6px;width:auto!important}',
        X + '.psx-fld>a{flex:none;display:inline-grid!important;place-items:center;width:36px;height:36px;border:1px solid #C9D3E3;border-radius:9px;background:#fff;box-sizing:border-box}',
        XL + ' a.PSPUSHBUTTON,' + XL + ' a.PSPUSHBUTTONDISABLED,' + XL + ' a.PSPUSHBUTTON>span,' + XL + ' a.PSPUSHBUTTONDISABLED>span{display:inline-block!important;float:none!important;height:auto!important}',
        X + '#win0divPAGECONTAINER input[type="button"]{height:36px!important;padding:0 16px!important;border-radius:9px!important;line-height:34px!important}',
        X + 'td[class*="GRIDLABEL"]{background:#fff!important;padding:10px 14px!important}',
        X + 'td[class*="GRIDLABEL"] table{width:100%!important}',
        X + 'table[class*="GRIDLABEL"] td{text-align:left!important;font-size:15px!important;font-weight:720!important}',
        X + 'table[class*="GRIDLABEL"] td+td{text-align:right!important;font-size:13px!important;font-weight:400!important}',
        /* the toolbar floats at the bottom of the window while the page scrolls */
        X + 'td.psx-tb' + SHOWN + '{position:sticky!important;bottom:12px;z-index:6;margin-top:10px!important;padding:10px 14px!important;background:rgba(255,255,255,.93)!important;-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border:1px solid var(--ln2,#E7EDF7)!important;border-radius:16px!important;box-shadow:0 14px 34px -16px rgba(16,28,40,.38)!important}',
        X + 'td.psx-tb #win0divPSTOOLBAR,' + X + 'td.psx-tb #win0divPSTOOLBAR table{width:auto!important}',
        X + 'td.psx-tb #win0divPSTOOLBAR td{vertical-align:middle!important;height:auto!important}',
        X + 'td.psx-tb #win0divPSTOOLBAR input{vertical-align:middle!important;margin-top:0!important;margin-bottom:0!important}',
        X + 'td.psx-tb #win0divPSTOOLBAR a,' + X + 'td.psx-tb #win0divPSTOOLBAR a>span{display:inline-block!important;float:none!important;height:auto!important;vertical-align:middle}'
      ]).join('\n') + '}';

    function all(e, sel) { return [].slice.call(e.querySelectorAll(sel)); }
    function txt(e) { return (e.textContent || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim(); }
    function seen(e) { return e.getClientRects().length > 0 && e.ownerDocument.defaultView.getComputedStyle(e).visibility !== 'hidden'; }
    function tick(e) { return e.tagName === 'INPUT' && /^(checkbox|radio)$/.test(e.type); }
    function flat(a) { return [].concat.apply([], a); }
    function rowsOf(t) { return [].filter.call(t.rows, function (r) { return r.closest('table') === t; }); }
    function inBar(e) { return !!e.closest('#win0divPSTOOLBAR'); }
    function op(e) { return e.tagName === 'SELECT' && /\$op$/.test(e.id || ''); } /* search operator: begins with, =, ... */

    /* ---------- grids: the table that holds the data rows (heading classes differ: PAGRIDHEADER, ...GRIDCOLUMNHDR) ---------- */
    var ROWCELL = /GRID(ROW|ODDROW|EVENROW)|SRCHRESULTS(ODD|EVEN)ROW/, HEADCELL = /GRIDCOLUMNHDR|SRCHRESULTSHDR/;
    /* a grid with a fixed heading (search results, for example) is several tables: the heading in div#divghr..., the rows in
       div#divgbr..., in boxes of a fixed size. The grid is the box round all of them. */
    function gridBox(t) {
      var s = t.closest('div.psprintgrid,div[id^="divgbr"],div[id^="divghr"]');
      return s && (s.closest('table[id*="$scroll"]') || s.closest('table[class*="GRIDWBO"]')) || t;
    }
    function grids(page) {
      var out = [];
      all(page, 'td[class*="GRIDROW"],td[class*="GRIDODDROW"],td[class*="GRIDEVENROW"],td[class*="SRCHRESULTSODDROW"],td[class*="SRCHRESULTSEVENROW"],th[class*="GRIDHEADER"],th[class*="GRIDCOLUMNHDR"],td[class*="GRIDCOLUMNHDR"],th[class*="SRCHRESULTSHDR"],td[class*="SRCHRESULTSHDR"]').forEach(function (c) {
        var t = gridBox(c.closest('table'));
        if (page.contains(t) && !out.some(function (g) { return g.t === t; })) out.push({ t: t });
      });
      out = out.filter(function (g) { return !out.some(function (o) { return o !== g && o.t.contains(g.t); }); });
      out.forEach(function (g) {
        var hr = g.t.querySelector('div[id^="divghr"]'), body = g.t.querySelector('div[id^="divgbr"] table');
        if (hr && body) { /* fixed heading: names from the heading table, rows from the other one */
          var ths = all(hr, 'th'), n2 = ths.length;
          g.split = true; g.body = body; g.headBox = g.t.querySelector('div[id^="divgh"]') || hr;
          g.names = ths.map(txt);
          g.data = rowsOf(body).filter(function (r) { return [].some.call(r.cells, function (c) { return ROWCELL.test(c.className); }); });
          /* frozen columns on the left put half of each row in another table: such a grid scrolls */
          var frozen = all(g.t, 'td.psprintLeftTd td,td.psprintLeftTd th,div[id^="divgbl"] td').some(seen);
          g.cards = !frozen && n2 > 0 && g.data.every(function (r) {
            return r.cells.length === n2 && [].every.call(r.cells, function (c) { return c.colSpan === 1 && c.rowSpan === 1; });
          });
          return;
        }
        var rows = rowsOf(g.t);
        g.head = rows.filter(function (r) { return r.cells.length && [].every.call(r.cells, function (c) { return c.tagName === 'TH' || HEADCELL.test(c.className); }); });
        g.data = rows.filter(function (r) { return g.head.indexOf(r) < 0 && [].some.call(r.cells, function (c) { return ROWCELL.test(c.className); }); });
        var n = g.head.length === 1 ? g.head[0].cells.length : -1;
        g.cards = n > 0 && g.head.concat(g.data).every(function (r) {
          return r.cells.length === n && [].every.call(r.cells, function (c) { return c.colSpan === 1 && c.rowSpan === 1; });
        });
      });
      return out;
    }

    /* ---------- the order of one column ---------- */
    /* where the content of a cell is (the cell itself can span several rows and columns) */
    function boxOf(c) {
      var b = null, d = c.ownerDocument, w = d.defaultView;
      function add(r) { if (r.width && r.height) b = join(b, { l: r.left, t: r.top, r: r.right, b: r.bottom }); }
      (function walk(e) {
        [].forEach.call(e.childNodes, function (n) {
          if (n.nodeType === 3) {
            if (!n.nodeValue.replace(/ /g, ' ').trim()) return;
            var g = d.createRange(); g.selectNodeContents(n); add(g.getBoundingClientRect());
          } else if (n.nodeType === 1 && !/^(SCRIPT|STYLE)$/.test(n.tagName) && w.getComputedStyle(n).visibility !== 'hidden') {
            if (/^(DIV|SPAN|NOBR|P|FONT|B|STRONG)$/.test(n.tagName)) walk(n); else add(n.getBoundingClientRect());
          }
        });
      })(c);
      return b;
    }
    function join(a, b) { return !a ? b : !b ? a : { l: Math.min(a.l, b.l), t: Math.min(a.t, b.t), r: Math.max(a.r, b.r), b: Math.max(a.b, b.b) }; }
    /* groups with a clear line between them; a few pixels of overlap are allowed, because rows are packed closely */
    function split(u, from, to, slack) {
      var out = [], end = 0;
      u.slice().sort(function (a, b) { return a[from] - b[from]; }).forEach(function (x) {
        if (out.length && x[from] < end - slack) { out[out.length - 1].push(x); end = Math.max(end, x[to]); }
        else { out.push([x]); end = out.length > 1 ? Math.max(end, x[to]) : x[to]; }
      });
      return out;
    }
    /* reading order: by rows; where there is no clear row (a tall box beside several fields), by columns */
    function reading(u) {
      if (u.length < 2) return u;
      var g = split(u, 't', 'b', 6);
      if (g.length < 2) g = split(u, 'l', 'r', 2);
      if (g.length < 2) return u.slice().sort(function (a, b) { return a.t - b.t || a.l - b.l; });
      return flat(g.map(reading));
    }
    function cellIn(t, e) { /* the cell of table t that holds e */
      var c = e.closest('td,th');
      while (c && c.closest('table') !== t) c = c.parentElement.closest('td,th');
      return c;
    }
    function place(t, pairs, ev) {
      var lead = [], taken = [], units = [], rest = [];
      pairs.forEach(function (p) { /* a label alone in its cell goes with the cell of its field */
        if (!t.contains(p.l) || !t.contains(p.f)) return;
        var a = cellIn(t, p.l), b = cellIn(t, p.f);
        if (!a || !b || a === b || taken.indexOf(a) >= 0 || ev.some(function (e) { return e !== p.l && a.contains(e); })) return;
        if (tick(p.f) && p.l.getBoundingClientRect().left > p.f.getBoundingClientRect().left) return; /* its label is on the right */
        /* search pages: the operator list of the field (id <field>$op) in a cell of its own goes between them */
        var o = p.f.id && t.ownerDocument.getElementById(p.f.id + '$op'), m = o && op(o) && seen(o) ? cellIn(t, o) : null;
        if (m && (m === a || m === b || taken.indexOf(m) >= 0)) m = null;
        taken.push(a); if (m) taken.push(m);
        lead.push({ a: a, m: m, b: b, e: !tick(p.f) && /^(INPUT|SELECT|TEXTAREA)$/.test(p.f.tagName) });
      });
      flat(rowsOf(t).map(function (r) { return [].slice.call(r.cells); })).forEach(function (c) {
        if (taken.indexOf(c) >= 0) return;
        var cells = flat(lead.filter(function (x) { return x.b === c; }).map(function (x) { return x.m ? [x.a, x.m] : [x.a]; })).concat(c);
        var u = cells.map(boxOf).reduce(join, null);
        if (u) { u.cells = cells; units.push(u); } else rest = rest.concat(cells);
      });
      return { t: t, cells: flat(reading(units).map(function (u) { return u.cells; })).concat(rest), labels: lead.map(function (x) { return x.a; }), ops: lead.filter(function (x) { return x.m; }),
        fields: lead.map(function (x) { return x.b; }), edits: lead.filter(function (x) { return x.e; }).map(function (x) { return x.a; }) };
    }

    /* ---------- can this page be stacked? ---------- */
    function fieldOf(d, l) {
      var f = l.getAttribute('for'), e = f && d.getElementById(f);
      if (e) return e;
      /* a read-only field (a check box drawn as an image, ...) has no element with that id, but its box win0div<id> */
      e = f && d.getElementById('win0div' + f);
      if (e && !e.contains(l)) return e;
      /* display-only fields: the label is in win0div<FIELD>lbl$n and the value in win0div<FIELD>$n */
      var b = l.closest('[id^="win0div"]'), m = b && /^(win0div.+)lbl(\$\d+)?$/.exec(b.id);
      return m ? d.getElementById(m[1] + (m[2] || '')) : null;
    }
    function analyse(d) { /* reads positions: call it with psx-measure on */
      var page = d.getElementById('win0divPAGECONTAINER');
      if (!page) return { page: null, grids: [], labels: 0, order: [], reasons: ['This page has no page container.'] };
      var G = grids(page), reasons = [], pairs = [], named = [];
      function inGrid(e) { return G.some(function (g) { return g.t.contains(e); }); }
      function line(a, b) { var o = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); return o > Math.min(a.height, b.height) / 2; }
      var EDIT = 'input:not([type="hidden"]):not([type="button"]):not([type="submit"]):not([type="image"]),select,textarea';
      function rightOf(l) {
        var q = l.getBoundingClientRect(), best = null, gap = 340;
        all(page, EDIT).forEach(function (x) { var r = x.getBoundingClientRect(), g = r.left - q.right; if (g >= -2 && g < gap && line(q, r) && seen(x) && !inGrid(x)) { best = x; gap = g; } });
        /* no field to type in: a value shown as text (Status [Active], where PeopleSoft shows a translate value in an
           element of another name) */
        if (!best) all(page, 'span[class*="DISPONLY"]').forEach(function (x) { var r = x.getBoundingClientRect(), g = r.left - q.right; if (txt(x) && g >= -2 && g < gap && line(q, r) && seen(x) && !inGrid(x)) { best = x; gap = g; } });
        return best;
      }
      if (all(page, 'iframe,object,embed,canvas,svg,img[usemap],[contenteditable="true"],[class*="PSTREE"],[class*="PTTREE"]').some(seen)) {
        reasons.push('The page has a chart, tree, rich text editor or embedded content.');
      }
      all(page, 'label,span[class*="LABEL"]').forEach(function (l) {
        if (!txt(l) || txt(l) === '*' || inGrid(l) || !seen(l)) return; /* * marks a required field, beside its label */
        if (l.tagName === 'SPAN' && (l.closest('label,a') || !/^PS(EDITBOX|DROPDOWN|LONGEDIT)LABEL/.test(l.className))) return;
        if (l.getAttribute('for') === '#ICKeySelect' && !d.getElementById('#ICKeySelect')) return; /* "Search by:" on a search page with one key */
        var f = fieldOf(d, l);
        if (f && f.tagName === 'INPUT' && f.type === 'hidden') f = null;
        if (f && !f.contains(l) && !seen(f)) return; /* an empty display-only value, or a field PeopleSoft has hidden */
        if (!f) f = rightOf(l); /* a label not linked to its field: the field just right of it on the same line */
        if (!f || !page.contains(f)) { reasons.push('No field was found for the label "' + txt(l) + '".'); return; }
        named.push(f);
        if (!f.contains(l) && !l.contains(f)) pairs.push({ l: l, f: f });
      });
      var ev = all(page, 'input:not([type="hidden"]):not([type="button"]):not([type="submit"]):not([type="image"]),select,textarea').filter(function (e) { return !inGrid(e) && !inBar(e) && seen(e); });
      /* search pages: the "Search by" list names the box in its row, and an operator list ("begins with", id ...$op) stands
         between a label and its field */
      var key = d.getElementById('#ICKeySelect'), keyRow = key && key.closest('tr'), group = d.getElementById('win0divPT_SEARCHGROUP');
      var bare = ev.filter(function (e) { return !e.closest('label') && !op(e) && !(keyRow && keyRow.contains(e)) && !(group && group.contains(e)) && !named.some(function (f) { return f.contains(e); }); });
      /* rows of a scroll area where only the first row has labels (FIELD$0 labelled, FIELD$1, FIELD$2 not): the label of the
         first row names them, and is shown with them on a phone */
      var colOf = [];
      bare = bare.filter(function (e) {
        var m = /^(.+)\$([1-9]\d*)$/.exec(e.id || ''), z = m && d.getElementById(m[1] + '$0');
        var p = z && pairs.filter(function (p) { return p.f === z || p.f.contains(z); })[0];
        if (!p) return true;
        colOf.push({ e: e, name: txt(p.l).replace(/:$/, '') }); return false;
      });
      /* the only field in a section with a title (Long Description): the title names it */
      bare = bare.filter(function (e) {
        var box = e.closest('table.PSGROUPBOXWBO,table.PSGROUPBOXNBO'), title = box && box.querySelector('td.PSGROUPBOXLABEL,td.PAGROUPDIVIDER');
        if (!title || !txt(title)) return true;
        return ev.filter(function (x) { return box.contains(x); }).length !== 1;
      });
      /* a field without a label just right of a labelled field on the same line (Parameter List [None] [....]; Type [ ]
         [All] [1] [Days]) belongs to it, and must come directly after it */
      var fol = [], anchors = named.slice(), more = true;
      while (more) {
        more = false;
        bare = bare.filter(function (e) {
          if (tick(e)) return true;
          var r = e.getBoundingClientRect(), best = null, gap = 80;
          anchors.forEach(function (f) { var q = f.getBoundingClientRect(), g = r.left - q.right; if (g >= -2 && g < gap && line(q, r) && seen(f)) { best = f; gap = g; } });
          if (!best) return true;
          fol.push({ e: e, a: best }); anchors.push(e); more = true; return false;
        });
      }
      /* a check box with no label of its own, just left of a field's label on the same line (Reassign Work [ ] Reassign Work
         To ...): it belongs to that field, and must stay directly before its label */
      var comp = [];
      bare = bare.filter(function (e) {
        if (!tick(e)) return true;
        var r = e.getBoundingClientRect(), p = pairs.filter(function (p) {
          var q = p.l.getBoundingClientRect();
          return q.left >= r.right - 2 && q.left - r.right < 48 && q.top < r.bottom && r.top < q.bottom;
        })[0];
        if (!p) return true;
        comp.push({ t: e, l: p.l }); return false;
      });
      /* a check box whose text is not linked to it, just right of it on the same line ([ ] Allow User ID/Password to be
         Emailed?): that text names it */
      var ttx = [];
      bare = bare.filter(function (e) {
        if (!tick(e)) return true;
        var r = e.getBoundingClientRect();
        var t = all(page, 'span.PSCHECKBOX,span.PSTEXT,span[class*="LABEL"],label').filter(function (t) { var q = t.getBoundingClientRect(), g = q.left - r.right; return txt(t) && g >= -2 && g < 40 && line(q, r) && seen(t) && !inGrid(t); })[0];
        if (!t) return true;
        ttx.push({ t: e, l: t }); return false; /* on a phone the switch goes at the right of its text, as for a label */
      });
      /* a field inside a sentence (Limit overload notification to [5] minutes), or after a value shown as text (Search By
         [Query Name] begins with [...]): the text just before it names it */
      bare = bare.filter(function (e) {
        var r = e.getBoundingClientRect();
        return !all(page, 'span.PSTEXT,span[class*="LABEL"],span[class*="DISPONLY"],label').some(function (t) { var q = t.getBoundingClientRect(), g = r.left - q.right; return txt(t) && g >= -2 && g < 40 && line(q, r) && seen(t) && !inGrid(t); });
      });
      if (bare.length) reasons.push('Without a label: ' + bare.slice(0, 5).map(function (e) { return e.id || e.tagName.toLowerCase(); }).join(', ') + (bare.length > 5 ? ' and ' + (bare.length - 5) + ' more' : '') + '.');
      /* for the page header: the values at the top of the page, before the first field (the keys of the record: User ID,
         name), and which delivered buttons can be pressed now (read here, while PSX's layout is off) */
      var keys = [], first = ev[0];
      all(page, 'span.PSEDITBOX_DISPONLY,span.PSDROPDOWNLIST_DISPONLY').forEach(function (s) {
        var v = txt(s);
        if (keys.length < 2 && v && v.length <= 40 && !inGrid(s) && seen(s) && (!first || s.compareDocumentPosition(first) & 4)) keys.push(v);
      });
      var tg = d.getElementById('PTS_CFG_CL_WRK_PTS_PAGE_TOGGLE'), st = all(d, '.PSSRCHTITLE').filter(function (e) { return txt(e) && seen(e); })[0];
      var head = {
        keys: keys, save: usable(d.getElementById('#ICSave')), list: usable(d.getElementById('#ICList')),
        toggle: tg && seen(tg) ? txt(tg) : '', search: st ? txt(st) : ''
      };
      /* the search page in two panes on a computer: the cell with the criteria and the cell with the results */
      var core = d.getElementById('ACE_PTS_CFG_CL_WRK_PTS_COREAREA_GB'), panes = null;
      if (core) {
        var pa = d.getElementById('win0divPTS_CFG_CL_WRK_PTS_CFGASRCHSB_GB'), pb = ['win0divPTS_CFG_CL_WRK_PTS_CFGRSLT_SB_GB', 'win0divPTS_CFG_CL_WRK_PTS_GROUPBOX11'].map(function (id) { return d.getElementById(id); }).filter(function (e) { return e && seen(e); });
        if (pa && seen(pa) && pb.length) panes = { core: core, a: cellIn(core, pa), b: pb.map(function (e) { return cellIn(core, e); }) };
      }
      pairs.forEach(function (p) { if (ev.indexOf(p.l) < 0) ev.push(p.l); if (ev.indexOf(p.f) < 0) ev.push(p.f); });

      var order = all(page, 'table').filter(function (t) { return !inGrid(t) && !inBar(t); }).map(function (t) { return place(t, pairs, ev); });
      /* labels and fields in the order in which they will be shown */
      var shown = [];
      (function walk(e) {
        if (ev.indexOf(e) >= 0) shown.push(e);
        var o = e.tagName === 'TABLE' && order.filter(function (x) { return x.t === e; })[0];
        (o ? o.cells : [].slice.call(e.children)).forEach(walk);
      })(page);
      pairs.forEach(function (p) {
        var i = shown.indexOf(p.l), j = i + 1;
        while (shown[j] && shown[j] !== p.f && op(shown[j])) j++;
        if (i < 0 || (shown[j] !== p.f && !(tick(p.f) && shown[i - 1] === p.f))) reasons.push('The label "' + txt(p.l) + '" would not be directly before its field.');
      });
      fol.forEach(function (c) {
        var i = shown.indexOf(c.a), j = i + 1;
        while (shown[j] && shown[j] !== c.e && op(shown[j])) j++;
        if (i < 0 || shown[j] !== c.e) reasons.push('The field after "' + (c.a.id || c.a.tagName) + '" would not stay next to it.');
      });
      comp.forEach(function (c) { var i = shown.indexOf(c.l); if (i < 1 || shown[i - 1] !== c.t) reasons.push('The check box before "' + txt(c.l) + '" would not be next to it.'); });
      if (!pairs.length && !G.length) reasons.push('No labelled fields or grids were found.');
      return { page: page, grids: G, labels: pairs.length, order: order, reasons: reasons, head: head, panes: panes, comp: comp, cols: colOf, pairs: pairs, fol: fol, ttx: ttx };
    }

    /* ---------- add or remove the marks (nothing is measured here, so nothing is drawn in between) ---------- */
    var MARKS = ['psx-lay', 'psx-gap', 'psx-fld', 'psx-cards', 'psx-wide', 'psx-head', 'psx-card', 'psx-bar', 'psx-split', 'psx-l', 'psx-core', 'psx-pa', 'psx-pb', 'psx-w', 'psx-tb', 'psx-tk', 'psx-lk', 'psx-lay-k', 'psx-kl', 'psx-op', 'psx-of', 'psx-tr', 'psx-f', 'psx-le', 'psx-lo', 'psx-fk', 'psx-fo'];
    function clear(d) {
      d.documentElement.classList.remove('psx-reflow', 'psx-srch');
      all(d, MARKS.map(function (m) { return '.' + m; }).join(',')).forEach(function (e) {
        MARKS.forEach(function (m) { e.classList.remove(m); });
        if (!e.className) e.removeAttribute('class');
      });
      all(d, '[data-psx-label]').forEach(function (e) { e.removeAttribute('data-psx-label'); });
      all(d, '[style*="--psx-o"]').forEach(function (e) { e.style.removeProperty('--psx-o'); if (!e.getAttribute('style')) e.removeAttribute('style'); });
    }
    function mark(d, a) {
      a.order.forEach(function (o) {
        o.t.classList.add('psx-lay');
        o.cells.forEach(function (c, i) {
          c.style.setProperty('--psx-o', String(i + 1));
          if (!txt(c) && !c.querySelector('[id],input,select,textarea,button,a')) c.classList.add('psx-gap');
        });
        o.labels.forEach(function (c) { c.classList.add('psx-l'); });
        o.fields.forEach(function (c) { c.classList.add('psx-f'); }); /* the cell of a labelled field (List style: on the label's line) */
        o.edits.forEach(function (c) { c.classList.add('psx-le'); }); /* the label of a box or list (Outlined style: on the box's border) */
        o.ops.forEach(function (x) { x.m.classList.add('psx-op'); x.b.classList.add('psx-of'); x.a.classList.add('psx-lo'); }); /* an operator list and its field: one line */
        /* the main page table: the cells before its first section hold the record (User ID, name) */
        if (o.t.id === 'ACE_width') {
          var k = [];
          var sec = o.cells.some(function (c) { if (c.querySelector('table')) return true; if (!c.classList.contains('psx-gap')) k.push(c); });
          if (k.length && sec) { k.forEach(function (c) { c.classList.add('psx-lay-k'); }); k[k.length - 1].classList.add('psx-kl'); }
        }
        /* on a computer, a cell with a table in it (a section, a grid) or a section title takes the whole width */
        o.cells.forEach(function (c) { if (c.querySelector('table') || /GROUPBOXLABEL|PAGROUPDIVIDER/.test(c.className)) c.classList.add('psx-w'); });
      });
      /* a label with its check box in the next cell: the switch goes at the right of the label line */
      (a.pairs || []).forEach(function (p) {
        if (!tick(p.f)) return;
        var lc = p.l.closest('td'), tc = p.f.closest('td');
        if (!lc || !tc || lc === tc || lc.parentElement.closest('table') !== tc.parentElement.closest('table')) return;
        if (+lc.style.getPropertyValue('--psx-o') + 1 !== +tc.style.getPropertyValue('--psx-o')) return;
        lc.classList.add('psx-lk'); tc.classList.add('psx-tr');
      });
      (a.cols || []).forEach(function (c) { var t = c.e.closest('td'); if (t && c.name) t.setAttribute('data-psx-label', c.name); });
      (a.comp || []).forEach(function (c) {
        var t = c.t.closest('td'), l = c.l.closest('td');
        if (t && t !== l) t.classList.add('psx-tk'); if (l && t !== l) l.classList.add('psx-lk');
        var p = (a.pairs || []).filter(function (p) { return p.l === c.l; })[0], f = p && p.f.closest('td');
        if (f && f !== l) f.classList.add('psx-fk'); /* its field: under the line with the switch and the label */
      });
      (a.ttx || []).forEach(function (c) { /* a check box with its text in the next cell: the switch at the right of the text */
        var t = c.t.closest('td'), l = c.l.closest('td');
        if (!t || !l || t === l || t.parentElement.closest('table') !== l.parentElement.closest('table')) return;
        if (+t.style.getPropertyValue('--psx-o') + 1 !== +l.style.getPropertyValue('--psx-o')) return;
        t.classList.add('psx-tk'); l.classList.add('psx-lk');
      });
      (a.fol || []).forEach(function (c) { var e = c.e.closest('td'); if (e && e !== c.a.closest('td')) e.classList.add('psx-fo'); }); /* a field that follows another */
      if (a.panes && a.panes.core.classList.contains('psx-lay')) {
        a.panes.core.classList.add('psx-core'); a.panes.a.classList.add('psx-pa');
        a.panes.b.forEach(function (c) { c.classList.add('psx-pb'); });
        d.documentElement.classList.add('psx-srch');
      }
      all(a.page, 'input[type="text"],input:not([type]),select').forEach(function (e) {
        var p = e.parentElement;
        if (p.tagName === 'DIV' && [].some.call(p.children, function (x) { return x.tagName === 'A'; })) p.classList.add('psx-fld');
      });
      a.grids.forEach(function (g) {
        if (g.split) {
          if (!g.cards) return g.t.classList.add('psx-wide');
          g.t.classList.add('psx-split'); g.body.classList.add('psx-cards'); g.headBox.classList.add('psx-head');
          return g.data.forEach(function (r) {
            r.classList.add('psx-card');
            [].forEach.call(r.cells, function (c, i) { if (g.names[i] && g.names[i] !== txt(c)) c.setAttribute('data-psx-label', g.names[i]); });
          });
        }
        g.t.classList.add(g.cards ? 'psx-cards' : 'psx-wide');
        if (!g.cards) return;
        var names = [].map.call(g.head[0].cells, txt);
        g.head[0].classList.add('psx-head');
        g.data.forEach(function (r) {
          r.classList.add('psx-card');
          [].forEach.call(r.cells, function (c, i) { if (names[i] && names[i] !== txt(c)) c.setAttribute('data-psx-label', names[i]); });
        });
      });
      all(d, '#win0divPSTOOLBAR table').forEach(function (t) { t.classList.add('psx-bar'); });
      var tb = d.getElementById('win0divPSTOOLBAR'), tc = tb && tb.parentElement.closest('td'); /* the cell of the toolbar: it floats on a computer */
      if (tc && tc.parentElement.closest('table.psx-lay') && tc.closest('table').classList.contains('psx-lay')) tc.classList.add('psx-tb');
      d.documentElement.classList.add('psx-reflow');
    }

    /* ---------- phone: the frame fills the screen under the PSX bar; the page in it is zoomed by Z (class psx-z) ---------- */
    var fitStyle = null, native = false, ready = false, pageDoc = null;
    function px(n) { return Math.round(n * Z * 10) / 10 + 'px'; }
    /* PeopleSoft pop-up windows (secondary pages, look-ups) whose page passed: a full-screen sheet with a large title and
       close button; the page inside gets the phone design. PeopleSoft still opens, sizes and closes them. */
    var SHEET = !ZOOM ? '' : [
      '#pt_modals .PSMODALTABLE.psx-sheet{position:fixed!important;left:0!important;top:0!important;right:0!important;bottom:0!important;width:auto!important;height:auto!important;max-width:none!important;max-height:none!important;border:0!important;border-radius:0!important;display:flex!important;flex-direction:column!important;box-shadow:none!important;background:#fff!important}',
      '#pt_modals .psx-sheet .PSMODALHEADER{flex:none!important;display:flex!important;align-items:center!important;height:' + px(56) + '!important;padding:0 ' + px(8) + ' 0 ' + px(16) + '!important;background:#fff!important;border:0!important;border-bottom:' + px(1) + ' solid #DCE3EE!important;box-sizing:border-box!important}',
      '#pt_modals .psx-sheet .PSMODALHEADER>div{float:none!important;height:auto!important;flex:1 1 auto;display:flex!important;align-items:center;min-width:0}',
      '#pt_modals .psx-sheet #popupTitleBarLeftImage,#pt_modals .psx-sheet #popupTitleBarRightImage{display:none!important}',
      '#pt_modals .psx-sheet .PSMODALTITLE{float:none!important;width:auto!important;height:auto!important;flex:1 1 auto;min-width:0;cursor:default!important}',
      '#pt_modals .psx-sheet .PTPOPUP_TITLE{display:block!important;font-size:' + px(17) + '!important;font-weight:720!important;color:#0C1830!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '#pt_modals .psx-sheet .PSMODALCLOSE{float:none!important;position:relative!important;flex:none;display:block!important;width:' + px(44) + '!important;height:' + px(44) + '!important;border-radius:50%;background:#EEF2F8!important}',
      '#pt_modals .psx-sheet .PSMODALCLOSE:before{content:"\\00d7";position:absolute;inset:0;display:grid;place-items:center;font:400 ' + px(28) + '/1 system-ui,sans-serif;color:#2B3A55;pointer-events:none}',
      '#pt_modals .psx-sheet .PSMODALCLOSEANCHOR{position:absolute!important;inset:0!important;width:auto!important;height:auto!important;display:block!important;z-index:1;background:none!important}',
      '#pt_modals .psx-sheet .PSMODALCLOSEANCHOR *,#pt_modals .psx-sheet .PSMODALHEADER img{opacity:0}',
      '#pt_modals .psx-sheet .PSMODALCONTENT{flex:1 1 auto!important;min-height:0!important;width:auto!important;height:auto!important;padding:0!important;border:0!important}',
      '#pt_modals .psx-sheet .PSMODALCONTENT iframe{display:block!important;width:100%!important;height:100%!important}',
      '#pt_modals .psx-sheet .PSMODALBOTTOM{display:none!important}'
    ].join('\n');
    function fit() {
      if (!ZOOM) return;
      if (!fitStyle) { fitStyle = document.createElement('style'); fitStyle.id = 'psx-reflow-frame'; document.head.appendChild(fitStyle); }
      var on = ready && !native;
      if (pageDoc && pageDoc.documentElement) pageDoc.documentElement.classList.toggle('psx-z', on);
      var css = SHEET + (on ? '\nhtml body #ptifrmtgtframe{width:100vw!important;height:calc(100vh - ' + 56 * Z + 'px)!important;transform:none!important}' : '');
      if (fitStyle.textContent !== css) fitStyle.textContent = css;
    }
    var shellNative = A.shellNative;
    A.shellNative = function (on) { shellNative(on); native = !!on; fit(); };

    /* ---------- page header, as on a Fluid page: Back, the page's name and the record, Save ---------- */
    /* Back presses PeopleSoft's Return to Search when the page has it, and goes to the homepage otherwise; Save presses
       PeopleSoft's Save; on a search page, Add presses Add a New Value. All are the delivered buttons, so PeopleSoft's own
       checks and questions still come first. On a phone, the delivered Save, Return to Search and Add a New Value are then
       not shown a second time. */
    var BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>';
    var PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function usable(e) { return !!e && seen(e) && !e.disabled; }
    function press(e) { if (e && !e.disabled) { e.click(); return true; } return false; }
    function header(d, s) { /* s: what analyse() read while PSX's layout was off */
      var h = d.getElementById('psx-ttl'), f = d.querySelector('form[aria-label]'), u = /[?&]PortalCRefLabel=([^&#]*)/.exec(d.URL);
      var name = (f && f.getAttribute('aria-label')) || (u && decodeURIComponent(u[1].replace(/\+/g, ' '))) || document.title || '';
      var tab = d.querySelector('#PSTAB a[aria-selected="true"]');
      var sub = s.toggle ? s.search : s.keys.join(' · ') || (tab ? txt(tab) : '');
      var back = s.list ? 'Search' : 'Home', right = s.save ? 'save' : s.toggle ? 'add' : '';
      var add = /add/i.test(s.toggle) ? 'Add' : 'Search';
      var sig = [name, sub, back, right, add].join('\n');
      if (!h) {
        h = d.createElement('div'); h.id = 'psx-ttl';
        h.addEventListener('click', function (e) {
          var b = e.target.closest('button'), k = b && b.getAttribute('data-psx'); if (!b) return;
          if (k === 'save') {
            /* PeopleSoft's Save writes its "Saving..." text into the Saved box straight away: remember it, so that its next
               text (Saved, in the user's language) can be told apart */
            if (press(d.getElementById('#ICSave'))) { d._psxSaveAt = Date.now(); d._psxSavingText = statusText(d); saveState(d); setTimeout(function () { saveState(d); }, 900); }
          }
          else if (k === 'add') press(d.getElementById('PTS_CFG_CL_WRK_PTS_PAGE_TOGGLE'));
          else if (b.getAttribute('data-go') === 'list' && press(d.getElementById('#ICList'))) return;
          else if (k === 'back') { if (A.homepage) window.location.href = A.homepage; else window.history.back(); }
        });
        d.body.insertBefore(h, d.body.firstChild);
      }
      watchSave(d);
      if (h._psxSig === sig) return saveState(d); h._psxSig = sig;
      h.innerHTML = '<div class="psx-hl"><button type="button" data-psx="back" data-go="' + (s.list ? 'list' : 'home') + '" aria-label="Back to ' + back + '">' + BACK + '<span>' + back + '</span></button></div>' +
        '<div class="psx-tt"><b>' + esc(name) + '</b>' + (sub && sub !== name ? '<i>' + esc(sub) + '</i>' : '') + '</div><div class="psx-hr">' +
        (right === 'save' ? '<button type="button" data-psx="save" class="psx-ts"><i class="psx-si" aria-hidden="true"></i><span>Save</span></button>' : right === 'add' ? '<button type="button" data-psx="add" class="psx-tg" aria-label="' + esc(s.toggle) + '">' + (add === 'Add' ? PLUS : '') + '<span>' + add + '</span></button>' : '') + '</div>';
      saveState(d);
    }

    /* ---------- Save follows PeopleSoft's own save ---------- */
    /* Read only from PeopleSoft: its processing indicator (WAIT_win0), its Saved box (SAVED_win0, whose text it sets to
       "Saving..." and then "Saved") and its own check for unsaved changes (checkFormChanged, the one behind its "save
       your changes?" question). PSX decides nothing: the button is always the delivered Save. When a reading is not
       available, the button stays filled, as before. */
    function shownEl(e) { if (!e) return false; var c = e.ownerDocument.defaultView.getComputedStyle(e); return c.display !== 'none' && c.visibility !== 'hidden'; }
    function statusText(d) { var t = d.getElementById('ptStatusText_win0'); return t ? t.textContent.replace(/ /g, ' ').trim() : ''; }
    function busy(d) {
      var w = d.defaultView;
      try { if (typeof w.isLoaderInProcess === 'function' && w.isLoaderInProcess()) return true; } catch (e) { }
      return shownEl(d.getElementById('WAIT_win0'));
    }
    function unsaved(d) { /* true, false, or null when PeopleSoft cannot say */
      var w = d.defaultView, f = d.forms.win0 || d.forms[0], c = f && f.elements.ICChanged;
      if (c && c.value === '1') return true;
      try { if (f && typeof w.checkFormChanged === 'function') return w.checkFormChanged(f, null) === true; } catch (e) { }
      return null;
    }
    function saveState(d) {
      var b = d.querySelector('#psx-ttl button.psx-ts'); if (!b) return;
      var sv = shownEl(d.getElementById('SAVED_win0')), t = statusText(d), on = busy(d), st, label = 'Save';
      var pressed = d._psxSaveAt && Date.now() - d._psxSaveAt < 800, first = d._psxSavingText;
      if ((on && (pressed || d._psxSaving)) || (sv && (on || (first != null && t === first)))) { st = 'saving'; label = (sv && t) || 'Saving...'; d._psxSaving = true; }
      else if (sv && t) { st = 'saved'; label = t; d._psxSaving = false; }
      else { st = unsaved(d) === false ? 'clean' : 'changed'; if (!on && !pressed) d._psxSaving = false; }
      label = label.replace(/(\.\.\.|…)$/, '');
      if (b.getAttribute('data-st') !== st) b.setAttribute('data-st', st);
      var s = b.querySelector('span'); if (s && s.textContent !== label) s.textContent = label;
      if (st === 'saved' && d._psxLastSt !== 'saved') done(d, label);
      d._psxLastSt = st;
    }
    function done(d, label) { /* the green check in the middle of the page, for 1.7 s (drawn on a phone only) */
      var e = d.getElementById('psx-done');
      if (!e) { e = d.createElement('div'); e.id = 'psx-done'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = '<i></i><b></b>'; d.body.appendChild(e); }
      e.querySelector('b').textContent = label;
      e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); /* start the animation again */
      clearTimeout(e._psxT); e._psxT = setTimeout(function () { e.classList.remove('on'); }, 1750);
    }
    function watchSave(d) { /* look again when PeopleSoft shows or hides its indicators, and when a field is changed */
      if (!window.MutationObserver) return;
      var t = null, again = function () { if (!t) t = setTimeout(function () { t = null; saveState(d); }, 60); };
      ['WAIT_win0', 'SAVED_win0'].forEach(function (id) {
        var e = d.getElementById(id); if (!e || e._psxSave) return; e._psxSave = true;
        new MutationObserver(again).observe(e, { attributes: true, attributeFilter: ['style', 'class'], childList: true, subtree: true, characterData: true });
      });
      if (d._psxSaveWatch) return; d._psxSaveWatch = true;
      d.addEventListener('input', again, true); d.addEventListener('change', again, true);
    }

    function listed(d) {
      if (LIST === true) return true;
      var u = /\/ps[pc]\//.test(d.URL) ? d.URL : location.href;
      return [].concat(LIST).some(function (x) { return x && u.indexOf(x) >= 0; });
    }
    function result(d, r, modal) { d._psxReflow = r; if (!modal) window.__PSX_REFLOW__ = r; }
    function sheet(d, on) { /* the pop-up window round a pop-up page */
      var f = d.defaultView && d.defaultView.frameElement, m = f && f.closest('.PSMODALTABLE');
      if (m) m.classList.toggle('psx-sheet', on);
      d.documentElement.classList.toggle('psx-z', on);
    }
    /* the look (fluidStyle): a class on the page. __PSX_REFLOW_STYLE__('list') in the console changes it on the open pages
       until they are loaded again, to compare the looks; fluidStyle in PSX_CONFIG_JS sets it for everyone. */
    var docs = [];
    function live() { return (docs = docs.filter(function (d) { return d.defaultView && d.documentElement; })); }
    function look(d) {
      STYLES.forEach(function (s) { d.documentElement.classList.toggle('psx-v-' + s, s === STYLE); });
      /* computers: fluidDesktop 'light' adds the computer style sheet, 'off' leaves (or takes) it out */
      var k = d.getElementById('psx-reflow-desk');
      if (DESKTOP === 'light' && DESK && !k) { k = d.createElement('style'); k.id = 'psx-reflow-desk'; k.textContent = DESK; d.head.appendChild(k); }
      else if (DESKTOP === 'off' && k) k.parentNode.removeChild(k);
    }
    window.__PSX_REFLOW_STYLE__ = function (s) {
      if (STYLES.indexOf(s) < 0) return 'Use one of: ' + STYLES.join(', ');
      STYLE = s; live().forEach(look); return s;
    };
    /* __PSX_REFLOW_DESKTOP__('off') in the console: the open pages with the normal layout on a computer, until they are
       loaded again; fluidDesktop in PSX_CONFIG_JS sets it for everyone */
    window.__PSX_REFLOW_DESKTOP__ = function (s) {
      if (s !== 'light' && s !== 'off') return "Use 'light' or 'off'";
      DESKTOP = s; live().forEach(look); return s;
    };
    function apply(d, kind) {
      if (!d.defaultView || !d.body || d.readyState === 'loading') return;
      var w = d.defaultView, h = d.documentElement, x = w.scrollX, y = w.scrollY, a, modal = kind === 'modal';
      if (!d.getElementById('psx-reflow-css')) { var s = d.createElement('style'); s.id = 'psx-reflow-css'; s.textContent = CSS; d.head.appendChild(s); }
      /* the normal layout is on only while the positions are read; it is never drawn */
      h.classList.remove('psx-reflow'); h.classList.add('psx-measure');
      try { a = analyse(d); } finally { h.classList.remove('psx-measure'); }
      var ok = !a.reasons.length;
      clear(d);
      h.classList.add('psx-fl'); /* the Fluid style on a computer: for every listed page, also one that keeps its layout */
      if (IOS) h.classList.add('psx-ios');
      look(d); if (docs.indexOf(d) < 0) docs.push(d);
      if (ok) { mark(d, a); if (!modal) header(d, a.head); }
      if (modal) sheet(d, ok); else { ready = ok; pageDoc = d; fit(); }
      if (w.scrollX !== x || w.scrollY !== y) w.scrollTo(x, y);
      result(d, {
        status: ok ? 'ready' : 'kept', reasons: a.reasons, labels: a.labels,
        cardGrids: a.grids.filter(function (g) { return g.cards; }).length, scrollGrids: a.grids.filter(function (g) { return !g.cards; }).length
      }, modal);
    }
    /* pages in the content frame; on a phone also PeopleSoft pop-up windows of a listed component */
    A.onDoc(function (d, kind) {
      if (!(kind === 'page' || (kind === 'modal' && ZOOM)) || d._psxReflowOn) return; d._psxReflowOn = true;
      if (!listed(d)) { if (kind === 'page') { ready = false; fit(); } return; }
      var t = null;
      function later() {
        if (t) return;
        t = setTimeout(function () {
          t = null;
          try { apply(d, kind); } catch (e) {
            clear(d);
            if (kind === 'page') { ready = false; fit(); } else sheet(d, false);
            result(d, { status: 'kept', reasons: ['Error: ' + (e && e.message)] }, kind !== 'page');
          }
        }, 30);
      }
      if (window.MutationObserver) new MutationObserver(later).observe(d.documentElement, { childList: true, subtree: true });
      d.addEventListener('DOMContentLoaded', later);
      later();
    });
  }
  boot();
})();
