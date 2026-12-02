/* PSX settings: the content of the HTML object PSX_CONFIG_JS.
   Branding System Options > Additional JavaScript Objects lists PSX_CONFIG_JS first, then PSX_LIVE_JS.
   Only this object holds the site's own settings: a new PSX release replaces PSX_LIVE_JS and leaves this one alone.
   Leave out any setting to use its default. After a change: save, clear the cache. Classic pages use the new settings on
   the next page; the homepage within about 10 minutes. */
window.PSX_CONFIG = {
  enabled: true,           /* false = switch PSX off for everyone (every page as delivered) */

  weblib: 'WEBLIB_AI_ISCRI.AI_ISCRIPT.FieldDefault', /* record.field.event holding IScript_NavStamp / IScript_NavTree */

  brand: 'PSX',            /* text at the top left */
  product: null,           /* badge next to the brand, e.g. 'HCM' (null = from the node name, '' = none) */
  productName: '',         /* long name under the greeting */

  theme: '',               /* royal | classic | aurora | ocean | sunrise | forest | midnight ('' = the user picks, Royal until then) */
  mode: '',                /* hover | menubar | tree | columns | crumbs ('' = the user picks) */
  phoneNav: 'grid',        /* phone Navigator: list | grid | search | tree (the style users start with) */
  showSwitchers: true,     /* true: users can change the design, navigation style and phone Navigator (theme, mode and
                              phoneNav are where they start). false: those three are fixed for everyone, switches hidden */

  navEverywhere: true,     /* false = only the homepage changes */
  classicShell: true,      /* classic pages get the new top bar, sidebar, banner and restyle */
  shellExclude: [],        /* classic pages that keep the delivered look: parts of the address, e.g. ['PROCESSMONITOR'] */
  fluidLayout: [],         /* experimental: classic pages with a responsive layout on narrow screens, e.g. ['DEPARTMENT_TBL']; [] = off */
  fluidStyle: 'cards',     /* the look of those pages on phones: 'cards' | 'list' | 'outlined' */
  fluidDesktop: 'light',   /* those pages on computers: 'light' (two-pane search, section cards) | 'off' (normal layout) */
  fluidShell: true,        /* Fluid pages (not the homepage) get the top bar, a title strip and a restyle; needs docs/deploy/FLUID.md */

  tips: true,              /* Tips button in the top bar listing what PSX can do */
  processCounts: true,     /* homepage Processes card shows its counts by itself; false = only after opening it */
  analytics: 'local',      /* usage counts: 'local' (browser only, nothing sent), 'server' (after installing PSX_USAGE + iScripts), false */
  analyticsAnonymous: false, /* true: the server keeps "-" instead of the user ID */
  themeBuilder: true,      /* Ctrl+K Theme builder: makes the whole text of this object */
  customTheme: null,       /* your own design, made by the Theme builder; theme: 'custom' makes it the default */
  tourBuilder: true,       /* Ctrl+K Tour builder: makes the text for tours below */
  /* page tours: paste what the Tour builder copies between the braces */
  tours: {
  },
  myWorkspaces: true,      /* homepage: personal workspaces; Ctrl+K Pin this page / record */
  rightPanel: true,        /* classic pages: Panel button with record keys, related records, notes */
  rightPanelOpen: false,   /* true: open the panel for users who have not chosen yet */
  timeline: true,          /* classic pages: Timeline button for effective-dated records */
  errorExplainer: true,    /* classic pages: plain-language line and fix buttons in PeopleSoft message boxes */
  smartSearch: true,       /* Ctrl+K: "job KU0005", "dept 10000", "role <name>" open that record */
  hoverCards: true,        /* classic pages: person card when pointing at an employee ID (needs IScript_PersonCard) */
  fillFromText: true,      /* classic pages: Fill from text (paste, review, Save yourself) */
  fillEndpoint: '',        /* optional service for free text; the pasted text and field labels are sent there. '' = off */

  maxAgeHours: 8,          /* re-read the menu at least this often */
  stampSessionMinutes: 15, /* per browser tab: skip the menu check for this long after it was confirmed */
  updateToast: false,      /* true = "The menu has been updated" message */
  phone: true,             /* phones get the PSX phone design (bottom tabs, full-screen Navigator); false = phones keep the delivered pages */
  minWidth: 760,           /* a window narrower than this is shown as a phone */
  installable: false,      /* true after placing web/app/ in PORTAL.war (docs/deploy/APP.md): PSX offers "Add to home screen" */
  appOffline: false,       /* true: the app shows a PSX page instead of the browser's error without a connection (needs psx-sw.js) */
  fallbackCrawl: true      /* without the iScripts: read the whole delivered menu once per session */
};
