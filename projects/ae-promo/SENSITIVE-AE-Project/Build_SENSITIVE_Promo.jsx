/*  =====================================================================
    SENSITIVE GROUP — Teal Brand Promo  ·  After Effects project builder
    ---------------------------------------------------------------------
    HOW TO RUN
      1. Install the fonts (free, Google Fonts):  "Plus Jakarta Sans"  and  "Bebas Neue"
      2. Keep this .jsx next to the "assets" folder.
      3. After Effects  >  File  >  Scripts  >  Run Script File...  > pick this file.
      4. Open comp "00 MAIN – SENSITIVE GROUP Promo".  Save the project (Ctrl/Cmd+S).
    Builds: 1 main comp (34 s), 9 scene precomps, a bonus 3D logo sting comp,
    a BRAND CONTROLS null (colour controls), scene + beat markers.
    Everything is native, editable layers: shape layers, text layers, keyframes.
    Tested logic for AE 2022+ (CC 2019+ should work; 3D extrusion needs AE 2022+).
    ===================================================================== */
(function () {

/* ------------------------------ CONFIG ------------------------------ */
var CFG = {
    FPS: 30,                                   // 25 / 30 / 50 / 60
    W: 1920, H: 1080,
    FONT_BOLD:    "PlusJakartaSans-ExtraBold",
    FONT_SEMI:    "PlusJakartaSans-SemiBold",
    FONT_MED:     "PlusJakartaSans-Medium",
    FONT_DISPLAY: "BebasNeue-Regular",
    FALLBACK:     "Arial-BoldMT",
    BPM: 124
};
var C = function (hex) { return [parseInt(hex.substr(1, 2), 16) / 255, parseInt(hex.substr(3, 2), 16) / 255, parseInt(hex.substr(5, 2), 16) / 255]; };
var TEAL = C("#00B2A9"), TEAL2 = C("#14CFC4"), NAVY = C("#0B2E94"), INK = C("#071A55"), MIST = C("#EAF8F7"), WHITE = [1, 1, 1], GREY = C("#5B6890"), SLATE = C("#4A5A86"), DEEP = C("#04103A");

var MARK_V=[[-5.56,-244.50],[7.00,-244.43],[39.59,-242.60],[50.36,-240.39],[65.50,-238.46],[85.34,-233.28],[93.61,-231.62],[105.20,-228.17],[136.93,-216.91],[152.78,-209.72],[173.98,-198.94],[180.28,-195.33],[184.40,-192.34],[185.52,-189.44],[184.53,-185.44],[163.12,-147.89],[160.81,-145.19],[158.05,-144.29],[155.77,-144.77],[150.06,-147.08],[131.71,-156.68],[115.36,-163.36],[93.54,-170.47],[83.52,-172.57],[64.99,-178.03],[54.37,-179.39],[36.58,-182.52],[4.70,-184.45],[-27.75,-182.66],[-53.49,-178.40],[-77.94,-170.94],[-93.92,-163.89],[-105.41,-157.42],[-122.43,-145.41],[-134.15,-134.12],[-140.89,-125.89],[-147.66,-116.64],[-155.38,-102.42],[-158.66,-94.69],[-162.96,-80.99],[-166.25,-63.34],[-166.59,-46.50],[-165.91,-37.08],[-162.93,-21.05],[-158.81,-7.17],[-151.58,8.59],[-140.91,24.90],[-126.48,40.47],[-117.69,47.69],[-107.66,54.65],[-94.07,62.05],[-86.19,65.18],[-74.41,69.34],[-60.64,72.65],[-52.89,73.73],[-22.00,76.22],[8.96,74.82],[23.60,72.59],[35.49,69.45],[44.40,65.46],[49.65,61.66],[52.94,57.93],[55.85,52.87],[56.59,48.50],[56.14,42.85],[54.27,38.67],[50.83,34.13],[46.25,30.68],[41.38,28.67],[34.00,26.97],[19.00,26.32],[-29.00,29.15],[-46.60,28.54],[-64.29,25.25],[-76.06,21.05],[-82.91,17.83],[-89.82,13.79],[-95.38,9.36],[-104.77,-0.20],[-107.74,-4.31],[-114.29,-15.65],[-119.07,-29.90],[-121.21,-47.64],[-121.16,-52.25],[-118.92,-69.99],[-114.72,-82.72],[-111.58,-88.58],[-104.15,-100.15],[-99.90,-104.93],[-91.38,-112.38],[-80.76,-119.72],[-66.83,-126.78],[-56.64,-130.71],[-42.72,-134.78],[-24.87,-137.86],[-6.82,-139.64],[7.00,-139.83],[20.00,-139.80],[37.41,-138.42],[46.40,-137.39],[61.71,-134.68],[78.82,-130.90],[101.74,-123.77],[118.75,-116.71],[139.39,-105.43],[150.94,-97.93],[169.40,-83.37],[181.09,-72.08],[195.76,-54.77],[203.88,-42.86],[213.26,-25.30],[220.41,-7.39],[224.48,5.63],[227.82,24.26],[228.69,40.50],[228.19,61.28],[224.55,83.52],[220.85,96.95],[216.91,108.94],[209.48,126.51],[206.10,133.11],[198.29,146.32],[185.31,164.29],[170.34,180.27],[157.31,191.31],[138.53,204.53],[124.59,212.60],[102.00,222.99],[91.07,227.07],[68.73,233.84],[48.97,238.02],[30.95,240.82],[-1.44,243.50],[-40.00,242.83],[-56.66,241.59],[-80.79,237.81],[-97.30,234.22],[-121.11,227.09],[-141.42,219.45],[-164.06,209.05],[-184.11,198.12],[-201.36,187.38],[-222.24,172.21],[-225.95,169.00],[-227.27,167.29],[-227.87,165.39],[-227.19,162.80],[-198.00,125.00],[-195.53,122.47],[-194.40,121.86],[-192.65,121.90],[-176.60,133.60],[-153.14,148.17],[-145.94,151.91],[-121.17,163.17],[-88.70,173.77],[-53.72,180.71],[-18.00,182.75],[17.88,180.83],[53.71,173.77],[77.71,165.71],[84.80,162.73],[104.24,152.29],[124.42,137.38],[137.63,123.68],[141.77,118.76],[152.70,101.67],[156.64,92.64],[161.87,77.92],[164.14,67.19],[165.53,52.50],[164.52,28.50],[163.74,23.17],[159.91,8.07],[156.03,-1.99],[149.63,-14.62],[142.00,-25.99],[137.99,-31.00],[128.46,-40.45],[119.80,-47.81],[107.87,-55.82],[101.95,-58.91],[84.00,-67.01],[74.06,-70.07],[66.61,-71.70],[59.10,-74.10],[37.60,-77.58],[30.00,-78.22],[4.00,-78.95],[-15.00,-78.17],[-20.55,-77.53],[-36.19,-74.17],[-46.68,-69.67],[-51.81,-65.85],[-55.08,-62.08],[-57.89,-56.92],[-58.68,-51.50],[-58.22,-45.79],[-56.00,-41.00],[-52.34,-36.68],[-47.23,-33.75],[-41.38,-31.71],[-35.00,-31.02],[-16.00,-31.22],[0.00,-32.91],[10.00,-33.36],[27.79,-32.63],[48.49,-30.45],[66.32,-26.27],[74.80,-22.78],[83.84,-18.77],[96.30,-10.30],[101.85,-4.88],[108.47,3.49],[112.81,11.20],[116.14,19.89],[118.66,33.39],[119.55,41.50],[119.50,47.50],[118.37,58.49],[116.55,68.54],[112.67,79.67],[106.14,91.15],[97.56,101.56],[86.68,110.68],[80.59,114.58],[72.31,119.36],[56.99,125.98],[43.83,129.91],[28.52,133.49],[-4.00,137.31],[-38.79,136.64],[-68.83,132.82],[-83.66,129.68],[-97.69,125.75],[-107.21,122.22],[-132.08,111.07],[-154.75,96.75],[-171.44,82.43],[-179.11,75.10],[-194.07,57.07],[-208.21,34.24],[-211.46,27.48],[-219.39,8.34],[-222.87,-4.05],[-226.78,-20.32],[-227.80,-34.30],[-229.10,-44.78],[-227.58,-74.50],[-226.50,-82.42],[-223.10,-99.12],[-219.31,-110.27],[-215.35,-121.35],[-212.58,-127.59],[-201.70,-147.68],[-182.90,-172.92],[-170.09,-185.07],[-160.42,-193.42],[-136.68,-209.67],[-130.91,-212.84],[-107.13,-224.13],[-96.10,-228.09],[-73.46,-235.38],[-57.75,-238.77],[-47.36,-240.33],[-38.49,-242.44]];
var MARK_I=[[-7.58,0.33],[-7.52,-0.32],[-7.23,-0.67],[-4.32,-0.69],[-5.83,-1.18],[-4.69,-1.14],[-3.31,-0.85],[-7.22,-2.45],[-7.93,-3.08],[-6.18,-2.99],[-4.58,-2.40],[-1.74,-1.10],[-0.87,-0.98],[-0.02,-1.15],[3.73,-6.93],[3.95,-6.71],[0.84,-0.60],[0.84,-0.07],[1.33,0.46],[4.01,1.99],[5.78,2.71],[6.36,2.30],[5.31,1.53],[4.76,1.26],[4.86,1.14],[4.74,0.75],[8.28,0.84],[10.72,0.02],[9.70,-1.01],[8.37,-1.95],[6.74,-2.42],[4.58,-2.25],[4.75,-3.08],[4.79,-3.88],[3.08,-3.25],[2.25,-2.91],[2.42,-3.91],[1.83,-3.66],[1.26,-3.57],[1.27,-5.22],[0.61,-5.75],[-0.06,-4.38],[-0.61,-4.24],[-1.18,-4.99],[-1.89,-4.94],[-2.98,-5.34],[-4.18,-5.31],[-3.87,-3.80],[-3.14,-2.36],[-3.94,-2.39],[-3.58,-1.76],[-3.28,-1.21],[-4.26,-1.24],[-3.59,-0.73],[-6.44,-0.60],[-10.31,-0.18],[-7.60,0.61],[-4.42,0.90],[-3.47,1.19],[-2.36,1.30],[-1.42,1.25],[-1.03,1.47],[-0.61,1.57],[-0.05,1.67],[0.39,1.64],[0.89,1.45],[1.34,1.33],[1.57,0.91],[2.04,0.62],[3.73,0.39],[10.50,-0.36],[10.93,-0.37],[5.88,0.65],[4.91,1.25],[3.10,1.24],[2.29,1.21],[2.08,1.41],[2.49,2.33],[2.06,2.28],[1.59,2.58],[1.89,4.27],[1.15,5.33],[0.35,3.72],[-0.38,3.73],[-1.07,5.08],[-1.22,3.10],[-1.76,2.91],[-1.95,2.72],[-2.13,2.04],[-3.19,2.46],[-4.09,2.40],[-4.02,1.83],[-4.02,1.33],[-5.29,1.19],[-5.98,0.81],[-5.31,0.33],[-4.47,0.03],[-5.07,-0.23],[-4.40,-0.40],[-4.05,-0.62],[-5.40,-1.08],[-6.67,-1.82],[-6.66,-2.36],[-6.27,-3.06],[-5.36,-3.13],[-5.00,-3.68],[-5.02,-4.31],[-4.39,-4.77],[-3.80,-4.87],[-2.92,-4.91],[-2.76,-5.91],[-1.87,-5.16],[-1.23,-5.27],[-0.70,-5.81],[-0.06,-6.17],[0.69,-7.17],[1.22,-5.95],[1.27,-4.24],[1.90,-4.93],[1.80,-4.03],[1.86,-3.30],[3.47,-5.20],[4.66,-5.66],[4.67,-4.50],[5.30,-4.04],[5.45,-3.55],[6.09,-3.08],[5.59,-2.41],[5.54,-1.81],[7.02,-1.82],[6.30,-1.16],[8.40,-0.91],[11.82,-0.33],[9.20,0.32],[6.80,0.84],[6.77,1.23],[6.72,1.79],[7.35,2.46],[7.16,3.01],[7.11,3.55],[6.22,3.61],[6.35,4.32],[4.10,3.06],[0.84,0.82],[0.32,0.60],[-0.01,0.75],[-4.98,6.73],[-5.28,6.72],[-0.60,0.52],[-0.48,0.10],[-2.97,-1.96],[-6.59,-4.38],[-5.11,-3.05],[-5.33,-2.50],[-9.54,-3.64],[-11.24,-2.92],[-11.78,-1.50],[-11.93,-0.02],[-11.95,1.50],[-9.97,2.52],[-5.18,1.84],[-4.42,2.24],[-6.60,4.23],[-5.56,4.77],[-2.89,3.10],[-2.51,3.67],[-2.48,4.35],[-1.53,3.96],[-1.25,4.24],[-0.61,4.24],[-0.06,6.45],[0.30,4.89],[0.77,3.41],[1.29,4.19],[1.71,3.78],[2.34,4.00],[1.94,2.73],[2.26,2.41],[3.03,2.80],[3.43,2.56],[2.98,1.85],[3.98,1.86],[4.65,1.86],[2.90,0.78],[2.49,0.67],[4.83,0.98],[4.85,0.69],[5.60,0.23],[7.50,-0.01],[4.09,-0.24],[3.53,-0.67],[4.35,-1.31],[2.60,-1.39],[1.40,-1.26],[1.01,-1.49],[0.60,-1.76],[0.06,-1.85],[-0.45,-1.75],[-0.98,-1.52],[-1.46,-1.21],[-1.83,-0.83],[-2.04,-0.45],[-4.23,-0.08],[-5.83,0.31],[-4.33,0.36],[-4.63,-0.05],[-6.42,-0.49],[-6.42,-1.06],[-4.39,-1.28],[-2.92,-1.25],[-3.58,-2.08],[-3.00,-2.32],[-2.03,-2.30],[-1.83,-2.68],[-1.28,-2.73],[-0.98,-3.70],[-0.57,-3.60],[-0.14,-2.35],[0.20,-2.83],[0.49,-3.51],[0.95,-3.53],[1.74,-3.77],[2.52,-3.65],[3.24,-3.26],[2.83,-2.17],[2.40,-1.45],[3.93,-1.90],[4.75,-1.76],[4.75,-1.25],[7.97,-1.23],[11.22,-0.52],[10.81,0.75],[7.48,1.16],[4.81,1.18],[3.92,1.24],[5.73,2.45],[7.92,4.25],[6.56,4.77],[4.06,3.61],[3.77,4.23],[4.85,6.81],[2.90,4.93],[1.86,4.32],[1.90,5.26],[1.23,4.78],[0.82,5.04],[0.39,4.08],[-0.04,6.70],[-0.43,6.27],[-0.75,4.10],[-1.20,4.64],[-1.29,3.70],[-1.12,2.89],[-2.28,4.39],[-4.95,7.56],[-5.27,6.23],[-3.75,3.42],[-5.57,4.10],[-4.92,3.24],[-4.93,2.41],[-5.80,2.54],[-5.61,1.88],[-6.39,1.78],[-4.35,0.83],[-3.21,0.61],[-6.97,0.69]];
var MARK_O=[[7.58,-0.33],[7.52,0.32],[7.23,0.67],[4.32,0.69],[5.83,1.18],[4.69,1.14],[3.31,0.85],[7.22,2.45],[7.93,3.08],[6.18,2.99],[4.58,2.40],[1.74,1.10],[0.87,0.98],[0.02,1.15],[-3.73,6.93],[-3.95,6.71],[-0.84,0.60],[-0.84,0.07],[-1.33,-0.46],[-4.01,-1.99],[-5.78,-2.71],[-6.36,-2.30],[-5.31,-1.53],[-4.76,-1.26],[-4.86,-1.14],[-4.74,-0.75],[-8.28,-0.84],[-10.72,-0.02],[-9.70,1.01],[-8.37,1.95],[-6.74,2.42],[-4.58,2.25],[-4.75,3.08],[-4.79,3.88],[-3.08,3.25],[-2.25,2.91],[-2.42,3.91],[-1.83,3.66],[-1.26,3.57],[-1.27,5.22],[-0.61,5.75],[0.06,4.38],[0.61,4.24],[1.18,4.99],[1.89,4.94],[2.98,5.34],[4.18,5.31],[3.87,3.80],[3.14,2.36],[3.94,2.39],[3.58,1.76],[3.28,1.21],[4.26,1.24],[3.59,0.73],[6.44,0.60],[10.31,0.18],[7.60,-0.61],[4.42,-0.90],[3.47,-1.19],[2.36,-1.30],[1.42,-1.25],[1.03,-1.47],[0.61,-1.57],[0.05,-1.67],[-0.39,-1.64],[-0.89,-1.45],[-1.34,-1.33],[-1.57,-0.91],[-2.04,-0.62],[-3.73,-0.39],[-10.50,0.36],[-10.93,0.37],[-5.88,-0.65],[-4.91,-1.25],[-3.10,-1.24],[-2.29,-1.21],[-2.08,-1.41],[-2.49,-2.33],[-2.06,-2.28],[-1.59,-2.58],[-1.89,-4.27],[-1.15,-5.33],[-0.35,-3.72],[0.38,-3.73],[1.07,-5.08],[1.22,-3.10],[1.76,-2.91],[1.95,-2.72],[2.13,-2.04],[3.19,-2.46],[4.09,-2.40],[4.02,-1.83],[4.02,-1.33],[5.29,-1.19],[5.98,-0.81],[5.31,-0.33],[4.47,-0.03],[5.07,0.23],[4.40,0.40],[4.05,0.62],[5.40,1.08],[6.67,1.82],[6.66,2.36],[6.27,3.06],[5.36,3.13],[5.00,3.68],[5.02,4.31],[4.39,4.77],[3.80,4.87],[2.92,4.91],[2.76,5.91],[1.87,5.16],[1.23,5.27],[0.70,5.81],[0.06,6.17],[-0.69,7.17],[-1.22,5.95],[-1.27,4.24],[-1.90,4.93],[-1.80,4.03],[-1.86,3.30],[-3.47,5.20],[-4.66,5.66],[-4.67,4.50],[-5.30,4.04],[-5.45,3.55],[-6.09,3.08],[-5.59,2.41],[-5.54,1.81],[-7.02,1.82],[-6.30,1.16],[-8.40,0.91],[-11.82,0.33],[-9.20,-0.32],[-6.80,-0.84],[-6.77,-1.23],[-6.72,-1.79],[-7.35,-2.46],[-7.16,-3.01],[-7.11,-3.55],[-6.22,-3.61],[-6.35,-4.32],[-4.10,-3.06],[-0.84,-0.82],[-0.32,-0.60],[0.01,-0.75],[4.98,-6.73],[5.28,-6.72],[0.60,-0.52],[0.48,-0.10],[2.97,1.96],[6.59,4.38],[5.11,3.05],[5.33,2.50],[9.54,3.64],[11.24,2.92],[11.78,1.50],[11.93,0.02],[11.95,-1.50],[9.97,-2.52],[5.18,-1.84],[4.42,-2.24],[6.60,-4.23],[5.56,-4.77],[2.89,-3.10],[2.51,-3.67],[2.48,-4.35],[1.53,-3.96],[1.25,-4.24],[0.61,-4.24],[0.06,-6.45],[-0.30,-4.89],[-0.77,-3.41],[-1.29,-4.19],[-1.71,-3.78],[-2.34,-4.00],[-1.94,-2.73],[-2.26,-2.41],[-3.03,-2.80],[-3.43,-2.56],[-2.98,-1.85],[-3.98,-1.86],[-4.65,-1.86],[-2.90,-0.78],[-2.49,-0.67],[-4.83,-0.98],[-4.85,-0.69],[-5.60,-0.23],[-7.50,0.01],[-4.09,0.24],[-3.53,0.67],[-4.35,1.31],[-2.60,1.39],[-1.40,1.26],[-1.01,1.49],[-0.60,1.76],[-0.06,1.85],[0.45,1.75],[0.98,1.52],[1.46,1.21],[1.83,0.83],[2.04,0.45],[4.23,0.08],[5.83,-0.31],[4.33,-0.36],[4.63,0.05],[6.42,0.49],[6.42,1.06],[4.39,1.28],[2.92,1.25],[3.58,2.08],[3.00,2.32],[2.03,2.30],[1.83,2.68],[1.28,2.73],[0.98,3.70],[0.57,3.60],[0.14,2.35],[-0.20,2.83],[-0.49,3.51],[-0.95,3.53],[-1.74,3.77],[-2.52,3.65],[-3.24,3.26],[-2.83,2.17],[-2.40,1.45],[-3.93,1.90],[-4.75,1.76],[-4.75,1.25],[-7.97,1.23],[-11.22,0.52],[-10.81,-0.75],[-7.48,-1.16],[-4.81,-1.18],[-3.92,-1.24],[-5.73,-2.45],[-7.92,-4.25],[-6.56,-4.77],[-4.06,-3.61],[-3.77,-4.23],[-4.85,-6.81],[-2.90,-4.93],[-1.86,-4.32],[-1.90,-5.26],[-1.23,-4.78],[-0.82,-5.04],[-0.39,-4.08],[0.04,-6.70],[0.43,-6.27],[0.75,-4.10],[1.20,-4.64],[1.29,-3.70],[1.12,-2.89],[2.28,-4.39],[4.95,-7.56],[5.27,-6.23],[3.75,-3.42],[5.57,-4.10],[4.92,-3.24],[4.93,-2.41],[5.80,-2.54],[5.61,-1.88],[6.39,-1.78],[4.35,-0.83],[3.21,-0.61],[6.97,-0.69]];


/* ------------------------------ SETUP ------------------------------- */
var ROOT = new File($.fileName).parent;
var ASSETS = new Folder(ROOT.fullName + "/assets");
if (!ASSETS.exists) { alert("Can't find the 'assets' folder next to this script:\n" + ASSETS.fsName); return; }
if (!app.project) app.newProject();
var proj = app.project;
app.beginUndoGroup("Build SENSITIVE GROUP Promo");
var MISSING_FONTS = [], WARN = [];

var fRoot = proj.items.addFolder("SENSITIVE GROUP Promo");
var fScenes = proj.items.addFolder("Scenes"); fScenes.parentFolder = fRoot;
var fAssets = proj.items.addFolder("Assets"); fAssets.parentFolder = fRoot;
var fPhotos = proj.items.addFolder("Photos"); fPhotos.parentFolder = fAssets;
var fLogos = proj.items.addFolder("Client Logos"); fLogos.parentFolder = fAssets;
var fSolids = proj.items.addFolder("Solids"); fSolids.parentFolder = fAssets;

/* ------------------------------ HELPERS ----------------------------- */
function fontOK(ps) {
    try { if (app.fonts && app.fonts.getFontsByPostScriptName) { var r = app.fonts.getFontsByPostScriptName(ps); return r && r.length > 0; } } catch (e) {}
    return true; // older AE: can't check, try anyway
}
var FONTS = {};
function F(ps) { if (FONTS[ps] === undefined) { FONTS[ps] = fontOK(ps) ? ps : CFG.FALLBACK; if (FONTS[ps] !== ps) MISSING_FONTS.push(ps); } return FONTS[ps]; }

var IMPORTED = {};
function imp(rel, folder) {
    if (IMPORTED[rel]) return IMPORTED[rel];
    var f = new File(ASSETS.fullName + "/" + rel);
    if (!f.exists) { throw new Error("Missing asset: " + f.fsName); }
    var it = proj.importFile(new ImportOptions(f)); it.parentFolder = folder || fAssets;
    IMPORTED[rel] = it; return it;
}
function comp(name, dur, folder) { var c = proj.items.addComp(name, CFG.W, CFG.H, 1, dur, CFG.FPS); c.parentFolder = folder || fScenes; c.bgColor = WHITE; return c; }
function solid(c, color, name) { var l = c.layers.addSolid(color, name, CFG.W, CFG.H, 1, c.duration); try { l.source.parentFolder = fSolids; } catch (e) {} return l; }
function nul(c, name, pos) { var l = c.layers.addNull(c.duration); l.name = name; l.transform.anchorPoint.setValue([50, 50]); l.transform.position.setValue(pos || [CFG.W / 2, CFG.H / 2]); return l; }

function dims(p) {
    var t = p.propertyValueType;
    if (t === PropertyValueType.TwoD_SPATIAL || t === PropertyValueType.ThreeD_SPATIAL) return 1;
    if (t === PropertyValueType.ThreeD) return 3;
    if (t === PropertyValueType.TwoD) return 2;
    return 1;
}
/* K(prop, [[t,v],...], mode)  mode: "out" (decelerate), "in" (accelerate), "inout", "linear", "hold", "smooth" */
function K(p, keys, mode) {
    var i, j;
    for (i = 0; i < keys.length; i++) p.setValueAtTime(keys[i][0], keys[i][1]);
    mode = mode || "out";
    if (mode === "linear") return p;
    if (mode === "hold") { for (i = 1; i <= p.numKeys; i++) p.setInterpolationTypeAtKey(i, KeyframeInterpolationType.HOLD); return p; }
    var infIn = 33, infOut = 33;
    if (mode === "out") { infIn = 88; infOut = 12; }
    if (mode === "in") { infIn = 15; infOut = 80; }
    if (mode === "inout") { infIn = 75; infOut = 75; }
    if (mode === "smooth") { infIn = 50; infOut = 50; }
    var d = dims(p);
    for (i = 1; i <= p.numKeys; i++) {
        try {
            p.setInterpolationTypeAtKey(i, KeyframeInterpolationType.BEZIER);
            var a = [], b = [];
            for (j = 0; j < d; j++) { a.push(new KeyframeEase(0, infIn)); b.push(new KeyframeEase(0, infOut)); }
            p.setTemporalEaseAtKey(i, a, b);
        } catch (e) {}
    }
    return p;
}
function T(l) { return l.property("ADBE Transform Group"); }
function pos(l) { return T(l).property("ADBE Position"); }
function scl(l) { return T(l).property("ADBE Scale"); }
function rot(l) { return T(l).property("ADBE Rotate Z"); }
function opa(l) { return T(l).property("ADBE Opacity"); }

/* shape helpers */
function shapeL(c, name) { var l = c.layers.addShape(); l.name = name; return l; }
function grp(l, name) { var g = l.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group"); g.name = name; return l.property("ADBE Root Vectors Group").property(name); }
function cont(g) { return g.property("ADBE Vectors Group"); }
function rect(g, w, h, r, p) { cont(g).addProperty("ADBE Vector Shape - Rect"); var rc = cont(g).property(cont(g).numProperties); rc.property("ADBE Vector Rect Size").setValue([w, h]); rc.property("ADBE Vector Rect Roundness").setValue(r || 0); if (p) rc.property("ADBE Vector Rect Position").setValue(p); return rc; }
function ellipse(g, w, h) { cont(g).addProperty("ADBE Vector Shape - Ellipse"); var e = cont(g).property(cont(g).numProperties); e.property("ADBE Vector Ellipse Size").setValue([w, h]); return e; }
function path(g, sh) { cont(g).addProperty("ADBE Vector Shape - Group"); var p = cont(g).property(cont(g).numProperties); p.property("ADBE Vector Shape").setValue(sh); return p; }
function fill(g, color, ctrl) { cont(g).addProperty("ADBE Vector Graphic - Fill"); var f = cont(g).property(cont(g).numProperties); f.property("ADBE Vector Fill Color").setValue(color); if (ctrl) linkColor(f.property("ADBE Vector Fill Color"), ctrl); return f; }
function stroke(g, color, w, ctrl) { cont(g).addProperty("ADBE Vector Graphic - Stroke"); var s = cont(g).property(cont(g).numProperties); s.property("ADBE Vector Stroke Color").setValue(color); s.property("ADBE Vector Stroke Width").setValue(w); if (ctrl) linkColor(s.property("ADBE Vector Stroke Color"), ctrl); return s; }
function trim(g) { cont(g).addProperty("ADBE Vector Filter - Trim"); return cont(g).property(cont(g).numProperties); }
function markShape() { var s = new Shape(); s.vertices = MARK_V; s.inTangents = MARK_I; s.outTangents = MARK_O; s.closed = true; return s; }
function shadow(l, opacity, dist, soft) {
    try {
        l.property("ADBE Effect Parade").addProperty("ADBE Drop Shadow");
        var e = l.property("ADBE Effect Parade").property(l.property("ADBE Effect Parade").numProperties);
        e.property("ADBE Drop Shadow-0001").setValue(INK);
        e.property("ADBE Drop Shadow-0002").setValue(opacity);
        e.property("ADBE Drop Shadow-0003").setValue(180);
        e.property("ADBE Drop Shadow-0004").setValue(dist);
        e.property("ADBE Drop Shadow-0005").setValue(soft);
    } catch (e2) { WARN.push("Drop shadow on " + l.name + ": " + e2.toString()); }
}
var MAIN_NAME = "00 MAIN – SENSITIVE GROUP Promo";
function linkColor(prop, ctrl) {
    try { prop.expression = 'try{ comp("' + MAIN_NAME + '").layer("BRAND CONTROLS").effect("' + ctrl + '")(1) }catch(e){ value }'; } catch (e) {}
}
function setMatte(layer, matte) {
    try { if (typeof layer.setTrackMatte === "function") { layer.setTrackMatte(matte, TrackMatteType.ALPHA); } else { layer.trackMatteType = TrackMatteType.ALPHA; } }
    catch (e) { layer.trackMatteType = TrackMatteType.ALPHA; }
    try { matte.enabled = false; } catch (e3) {}
}

/* text helpers */
function txt(c, str, font, size, color, p, o) {
    o = o || {};
    var l = c.layers.addText(str);
    var sp = l.property("ADBE Text Properties").property("ADBE Text Document");
    var d = sp.value;
    try { d.font = F(font); } catch (e) { try { d.font = CFG.FALLBACK; } catch (e2) {} }
    d.fontSize = size;
    d.applyFill = true; d.fillColor = color; d.applyStroke = false;
    d.tracking = o.track || 0;
    d.justification = o.center ? ParagraphJustification.CENTER_JUSTIFY : ParagraphJustification.LEFT_JUSTIFY;
    if (o.lead) { try { d.autoLeading = false; d.leading = o.lead; } catch (e4) {} }
    sp.setValue(d);
    l.name = o.name || str.replace(/\r/g, " ").substr(0, 40);
    pos(l).setValue(p);
    return l;
}
function tw(l) { return l.sourceRectAtTime(0, false).width; }
/* place two text layers side by side; returns total width */
function pair(a, b, gap, centerX, y) {
    var wa = tw(a), wb = tw(b), total = wa + gap + wb;
    var x0 = (centerX === null) ? pos(a).value[0] : centerX - total / 2;
    pos(a).setValue([x0, y]); pos(b).setValue([x0 + wa + gap, y]);
    return total;
}
/* classic smooth text reveal: Range Selector Ramp Up, Offset -100 -> 100 */
function rampReveal(l, t0, t1, dy, blur, nm) {
    nm = nm || "Reveal";
    var anims = l.property("ADBE Text Properties").property("ADBE Text Animators");
    anims.addProperty("ADBE Text Animator").name = nm;
    var an = anims.property(nm);
    an.property("ADBE Text Animator Properties").addProperty("ADBE Text Position 3D");
    an = anims.property(nm); an.property("ADBE Text Animator Properties").addProperty("ADBE Text Opacity");
    if (blur) { an = anims.property(nm); an.property("ADBE Text Animator Properties").addProperty("ADBE Text Blur"); }
    an = anims.property(nm); an.property("ADBE Text Selectors").addProperty("ADBE Text Selector");
    an = anims.property(nm);
    var pr = an.property("ADBE Text Animator Properties");
    pr.property("ADBE Text Position 3D").setValue([0, dy, 0]);
    pr.property("ADBE Text Opacity").setValue(0);
    if (blur) pr.property("ADBE Text Blur").setValue([blur, blur]);
    var sel = an.property("ADBE Text Selectors").property(1);
    try { sel.property("ADBE Text Range Advanced").property("ADBE Text Range Shape").setValue(2); } catch (e) { WARN.push("Ramp shape: " + e.toString()); }
    K(sel.property("ADBE Text Percent Offset"), [[t0, -100], [t1, 100]], "inout");
}
function trackAnim(l, t0, t1, from) {
    var anims = l.property("ADBE Text Properties").property("ADBE Text Animators");
    anims.addProperty("ADBE Text Animator").name = "Tracking";
    var an = anims.property("Tracking");
    an.property("ADBE Text Animator Properties").addProperty("ADBE Text Tracking Amount");
    an = anims.property("Tracking");
    K(an.property("ADBE Text Animator Properties").property("ADBE Text Tracking Amount"), [[t0, from], [t1, 0]], "out");
}
/* photo with rounded corners: frame (white, shadow) + image (alpha-matted) + matte. Animate the FRAME layer. */
function photo(c, rel, cx, cy, w, h, r, border, name) {
    var item = imp("photos/" + rel, fPhotos);
    var fr = shapeL(c, name + " ▢ frame"); var g = grp(fr, "Frame"); var frRect = rect(g, w, h, r); fill(g, WHITE); shadow(fr, 60, 22, 55);
    pos(fr).setValue([cx, cy]);
    var im = c.layers.add(item); im.name = name + " ▣ photo";
    var s = Math.max((w - 2 * border) / item.width, (h - 2 * border) / item.height) * 100 * 1.04;
    pos(im).setValue([cx, cy]); scl(im).setValue([s, s]);
    var mt = shapeL(c, name + " ◻ matte"); var g2 = grp(mt, "Matte"); var mRect = rect(g2, w - 2 * border, h - 2 * border, Math.max(0, r - border)); fill(g2, WHITE);
    pos(mt).setValue([cx, cy]);
    setMatte(im, mt);
    im.parent = fr; mt.parent = fr;
    return { frame: fr, img: im, matte: mt, frRect: frRect, mRect: mRect, s: s, w: w, h: h };
}
function revealLeft(rc, w, h, t0, t1) {
    K(rc.property("ADBE Vector Rect Size"), [[t0, [0, h]], [t1, [w, h]]], "out");
    K(rc.property("ADBE Vector Rect Position"), [[t0, [-w / 2, 0]], [t1, [0, 0]]], "out");
}

/* ============================ 01 INTRO (0 – 4.3 s) ============================ */
function buildIntro() {
    var c = comp("01 Intro – Logo Reveal", 4.4);
    var bg = solid(c, WHITE, "BG white");
    try {
        bg.property("ADBE Effect Parade").addProperty("ADBE Ramp");
        var r = bg.property("ADBE Effect Parade").property(1);
        r.property("ADBE Ramp-0001").setValue([960, 470]); r.property("ADBE Ramp-0002").setValue(MIST);
        r.property("ADBE Ramp-0003").setValue([960, 1350]); r.property("ADBE Ramp-0004").setValue(WHITE);
        r.property("ADBE Ramp-0005").setValue(2);
    } catch (e) { WARN.push("Ramp: " + e); }
    var ctrl = nul(c, "CTRL – push in", [960, 540]);
    // pulse ring
    var ring = shapeL(c, "Pulse ring"); var g = grp(ring, "Ring"); var el = ellipse(g, 10, 10); var st = stroke(g, TEAL, 18, "Teal");
    pos(ring).setValue([960, 440]);
    K(el.property("ADBE Vector Ellipse Size"), [[0.1, [10, 10]], [1.1, [1500, 1500]]], "out");
    K(st.property("ADBE Vector Stroke Width"), [[0.1, 18], [1.1, 2]], "out");
    K(opa(ring), [[0.1, 100], [1.1, 0]], "linear");
    // S mark: outline draw-on + fill fade
    var mk = shapeL(c, "S Mark");
    var gf = grp(mk, "Fill"); path(gf, markShape()); var f = fill(gf, TEAL, "Teal");
    K(f.property("ADBE Vector Fill Opacity"), [[0.7, 0], [1.3, 100]], "out");
    var go = grp(mk, "Outline"); path(go, markShape()); var tr = trim(go); stroke(go, TEAL, 7, "Teal");
    K(tr.property("ADBE Vector Trim End"), [[0.15, 0], [1.15, 100]], "inout");
    pos(mk).setValue([960, 430]);
    var S0 = 360 / 464 * 100;
    K(scl(mk), [[0.15, [S0 * .6, S0 * .6]], [0.95, [S0 * 1.06, S0 * 1.06]], [1.3, [S0, S0]]], "smooth");
    K(rot(mk), [[0.15, -90], [1.3, 0]], "out");
    // wordmark
    var w1 = txt(c, "SENSITIVE", CFG.FONT_BOLD, 112, NAVY, [960, 772], { center: true, track: 60, name: "SENSITIVE" });
    rampReveal(w1, 1.25, 1.95, 90, 8);
    var w2 = txt(c, "GROUP", CFG.FONT_BOLD, 64, TEAL, [975, 864], { center: true, track: 320, name: "GROUP" });
    rampReveal(w2, 1.7, 2.35, -50, 0);
    // push-in out of the scene
    ring.parent = ctrl; mk.parent = ctrl; w1.parent = ctrl; w2.parent = ctrl;
    K(scl(ctrl), [[3.45, [100, 100]], [4.1, [125, 125]]], "in");
    return c;
}

/* ============================ 02 KINETIC (4.3 s) ============================ */
function buildKinetic() {
    var c = comp("02 Kinetic – We Create Experiences", 4.4);
    solid(c, NAVY, "BG navy");
    var big = shapeL(c, "Big S watermark"); var g = grp(big, "S"); path(g, markShape()); fill(g, WHITE);
    pos(big).setValue([1690, 511]); scl(big).setValue([133.6, 133.6]); opa(big).setValue(12);
    rot(big).expression = "time * 8";
    var lab = txt(c, "SENSITIVE GROUP  ·  KIGALI", CFG.FONT_BOLD, 30, TEAL2, [156, 236], { track: 400, name: "Label" });
    K(opa(lab), [[0.3, 0], [0.8, 100]], "out"); K(pos(lab), [[0.3, [120, 236]], [0.9, [156, 236]]], "out");
    var lines = [["WE CREATE", ""], ["EXPERIENCES", ""], ["THAT ", "CONNECT."]];
    for (var i = 0; i < 3; i++) {
        var top = 280 + i * 200, a = 0.35 + i * 0.45, base = top + 178;
        var t1 = txt(c, lines[i][0], CFG.FONT_DISPLAY, 210, WHITE, [150, base], { name: "Line " + (i + 1) });
        var t2 = null, Wd = tw(t1);
        if (lines[i][1]) { t2 = txt(c, lines[i][1], CFG.FONT_DISPLAY, 210, TEAL2, [150, base], { name: "Line 3 accent" }); Wd = pair(t1, t2, 0, null, base); }
        Wd += 40;
        var bar = shapeL(c, "Bar " + (i + 1)); pos(bar).setValue([0, 0]);
        var gb = grp(bar, "Bar"); var rc = rect(gb, 0, 190, 0, [130, top + 105]); fill(gb, TEAL, "Teal");
        K(rc.property("ADBE Vector Rect Size"), [[a, [0, 190]], [a + 0.35, [Wd, 190]], [a + 0.7, [0, 190]]], "inout");
        K(rc.property("ADBE Vector Rect Position"), [[a, [130, top + 105]], [a + 0.35, [130 + Wd / 2, top + 105]], [a + 0.7, [130 + Wd, top + 105]]], "inout");
        var tl = [t1]; if (t2) tl.push(t2);
        for (var j = 0; j < tl.length; j++) {
            var L = tl[j];
            K(opa(L), [[0, 0], [a + 0.33, 100], [3.6, 100]], "hold");
            var p0 = pos(L).value;
            K(pos(L), [[3.6, p0], [4.2, [p0[0] - (300 + i * 120), p0[1]]]], "in");
            // fade out at the end (re-key opacity; hold for first keys, linear for last)
            opa(L).setValueAtTime(4.2, 0);
            try { opa(L).setInterpolationTypeAtKey(opa(L).numKeys - 1, KeyframeInterpolationType.HOLD, KeyframeInterpolationType.LINEAR); } catch (e) {}
        }
        bar.moveToBeginning();
    }
    return c;
}
function linkSolid(l, ctrl) {
    try { l.property("ADBE Effect Parade").addProperty("ADBE Fill"); var e = l.property("ADBE Effect Parade").property(l.property("ADBE Effect Parade").numProperties); linkColor(e.property("ADBE Fill-0002"), ctrl); } catch (e2) {}
}

/* ============================ 03 SERVICES (4.2 s) ============================ */
function buildServices() {
    var c = comp("03 Services – One Agency", 4.4);
    solid(c, MIST, "BG mist");
    var small = txt(c, "WHAT WE DO", CFG.FONT_BOLD, 26, TEAL, [152, 150], { track: 400, name: "Kicker" });
    var h1 = txt(c, "ONE AGENCY.", CFG.FONT_DISPLAY, 120, NAVY, [150, 262], { name: "Heading" });
    var h2 = txt(c, "FULL SERVICE.", CFG.FONT_DISPLAY, 120, TEAL, [150, 262], { name: "Heading accent" });
    pair(h1, h2, 24, null, 262);
    var hd = [small, h1, h2];
    for (var k = 0; k < 3; k++) { var p0 = pos(hd[k]).value; K(pos(hd[k]), [[0.35, [p0[0], p0[1] + 60]], [0.95, p0]], "out"); K(opa(hd[k]), [[0.35, 0], [0.8, 100], [3.75, 100], [4.2, 0]], "out"); }
    var S = [["COMMUNICATION\r& MEDIA", "Strategy, PR, media &\rcontent that exposes\ryour brand."],
             ["CONFERENCES\r& PCO", "Summits & high-level\rmeetings, managed\rend to end."],
             ["EVENT\rMANAGEMENT", "Galas, launches &\ractivations people\rremember."],
             ["SPORTS\rEVENTS", "World-class races,\rmarathons &\rtournaments."]];
    for (var i = 0; i < 4; i++) {
        var x = 150 + i * 420, cx = x + 190, cy = 640, a = 0.7 + i * 0.16;
        var card = shapeL(c, "Card " + (i + 1)); var g = grp(card, "Card"); rect(g, 380, 440, 28); fill(g, WHITE);
        var gi = grp(card, "Icon tile"); rect(gi, 96, 96, 24, [-102, -126]); fill(gi, MIST);
        var gbar = grp(card, "Bottom bar"); var br = rect(gbar, 0, 10, 5, [-162, 205]); fill(gbar, TEAL, "Teal");
        K(br.property("ADBE Vector Rect Size"), [[a + 0.7, [0, 10]], [a + 1.5, [324, 10]]], "out");
        K(br.property("ADBE Vector Rect Position"), [[a + 0.7, [-162, 205]], [a + 1.5, [0, 205]]], "out");
        shadow(card, 45, 26, 70);
        pos(card).setValue([cx, cy]);
        var num = txt(c, "0" + (i + 1), CFG.FONT_DISPLAY, 54, TEAL, [cx - 102, cy - 126 + 19], { center: true, name: "Card " + (i + 1) + " number" });
        var tt = txt(c, S[i][0], CFG.FONT_DISPLAY, 56, NAVY, [x + 40, 420 + 46 + 96 + 40 + 46], { lead: 52, name: "Card " + (i + 1) + " title" });
        var ds = txt(c, S[i][1], CFG.FONT_MED, 22, SLATE, [x + 40, 420 + 46 + 96 + 40 + 46 + 52 + 48], { lead: 32, name: "Card " + (i + 1) + " text" });
        num.parent = card; tt.parent = card; ds.parent = card;
        var rr = (i % 2) ? 6 : -6;
        K(pos(card), [[a, [cx, cy + 700]], [a + 0.5, [cx, cy - 14]], [a + 0.75, [cx, cy]], [3.8 + i * 0.05, [cx, cy]], [4.3 + i * 0.05, [cx, cy - 1000]]], "smooth");
        K(rot(card), [[a, rr], [a + 0.6, 0]], "out");
    }
    return c;
}

/* ============================ 04 PROJECTS (4 × 3 s) ============================ */
var PROJECTS = [
    { n: "01", lab: "PROJECT 01  ·  SPORTS", t: "UCI ROAD WORLD\rCHAMPIONSHIPS", acc: "2025", sub: "Kigali — first African host city.",
      big: ["uci_podium.jpg", 820, 150, 960, 535], sm: [["uci_c3.jpg", 930, 720, 330, 245], ["uci_c1.jpg", 1300, 690, 330, 245]] },
    { n: "02", lab: "PROJECT 02  ·  CONFERENCE", t: "AFRICAN CAUCUS", acc: "2025", sub: "IMF & World Bank African Governors.",
      big: ["caucus_room.jpg", 820, 170, 980, 420], sm: [["caucus_stage.jpg", 1180, 620, 560, 246]] },
    { n: "03", lab: "PROJECT 03  ·  SPORTS", t: "KIGALI INTERNATIONAL", acc: "PEACE MARATHON", sub: "Thousands of runners, one city.",
      big: null, sm: [["mara_pod.jpg", 860, 170, 470, 340], ["mara_1.jpg", 1360, 240, 440, 320], ["mara_2.jpg", 1040, 560, 470, 340]] },
    { n: "04", lab: "PROJECT 04  ·  SPORTS & GALA", t: "VISIT RWANDA GOLF", acc: "CHALLENGE", sub: "Tournament & sponsors gala night.",
      big: ["gala_stage.jpg", 820, 150, 980, 524], sm: [["golf_swing.jpg", 880, 700, 320, 235], ["golf_trophy.jpg", 1230, 720, 320, 235], ["gala_1.jpg", 1580, 690, 300, 220]] }
];
function buildProject(P, idx) {
    var c = comp("04" + "abcd".charAt(idx) + " Project " + P.n, 3.0);
    solid(c, MIST, "BG mist");
    var num = txt(c, P.n, CFG.FONT_DISPLAY, 420, TEAL, [110, 376], { name: "Big number" }); opa(num).setValue(13);
    K(pos(num), [[0, [110, 676]], [0.8, [110, 376]], [3.0, [110, 330]]], "out");
    var i, ph;
    if (P.big) {
        var B = P.big; ph = photo(c, B[0], B[1] + B[3] / 2, B[2] + B[4] / 2, B[3], B[4], 30, 0, "Hero");
        revealLeft(ph.frRect, B[3], B[4], 0.05, 0.65); revealLeft(ph.mRect, B[3], B[4], 0.05, 0.65);
        var cx = B[1] + B[3] / 2, cy = B[2] + B[4] / 2;
        K(pos(ph.frame), [[0.05, [cx + 120, cy]], [0.65, [cx, cy]], [3.0, [cx - 40, cy]]], "out");
        K(scl(ph.img), [[0.05, [ph.s * 1.12, ph.s * 1.12]], [3.0, [ph.s, ph.s]]], "out");
    }
    for (i = 0; i < P.sm.length; i++) {
        var M = P.sm[i], a = 0.35 + i * 0.12, x = M[1] + M[3] / 2, y = M[2] + M[4] / 2, rr = (i % 2) ? 2 : -2;
        ph = photo(c, M[0], x, y, M[3], M[4], 20, 8, "Photo " + (i + 1));
        K(scl(ph.frame), [[a, [0, 0]], [a + 0.4, [106, 106]], [a + 0.6, [100, 100]]], "smooth");
        K(pos(ph.frame), [[a, [x, y + 200]], [a + 0.6, [x, y]], [3.0, [x, y - 20 - i * 10]]], "out");
        K(rot(ph.frame), [[a, rr * 5], [a + 0.6, rr]], "out");
        K(scl(ph.img), [[a, [ph.s * 1.08, ph.s * 1.08]], [3.0, [ph.s, ph.s]]], "linear");
    }
    // navy title card
    var nl = P.t.split("\r").length + 1, H = 44 + 26 + 18 + nl * 92 + 26 + 6 + 22 + 34 + 44, top = 540 - H / 2;
    var card = shapeL(c, "Title card"); var g = grp(card, "Card"); rect(g, 700, H, 26); fill(g, NAVY, "Navy"); shadow(card, 50, 26, 60);
    pos(card).setValue([120 + 350, top + H / 2]);
    var lab = txt(c, P.lab, CFG.FONT_BOLD, 22, TEAL2, [170, top + 44 + 20], { track: 320, name: "Label" });
    var yT = top + 44 + 26 + 18 + 80;
    var ttl = txt(c, P.t, CFG.FONT_DISPLAY, 100, WHITE, [170, yT], { lead: 92, name: "Title" });
    var acc = txt(c, P.acc, CFG.FONT_DISPLAY, 100, TEAL2, [170, yT + (nl - 1) * 92], { name: "Title accent" });
    var lineY = yT + (nl - 1) * 92 + 26 + 18;
    var ln = shapeL(c, "Accent line"); pos(ln).setValue([0, 0]); var gl = grp(ln, "Line"); var lr = rect(gl, 0, 6, 3, [170, lineY]); fill(gl, TEAL, "Teal");
    K(lr.property("ADBE Vector Rect Size"), [[0.55, [0, 6]], [1.1, [200, 6]]], "out");
    K(lr.property("ADBE Vector Rect Position"), [[0.55, [170, lineY]], [1.1, [270, lineY]]], "out");
    var sub = txt(c, P.sub, CFG.FONT_MED, 26, [0.85, 0.88, 0.95], [170, lineY + 48], { name: "Subtitle" });
    var kids = [lab, ttl, acc, ln, sub];
    for (i = 0; i < kids.length; i++) kids[i].parent = card;
    K(opa(ttl), [[0.35, 0], [0.75, 100]], "out"); K(opa(acc), [[0.45, 0], [0.85, 100]], "out"); K(opa(sub), [[0.6, 0], [1.0, 100]], "out");
    var cp = pos(card).value; K(pos(card), [[0.15, [cp[0] - 820, cp[1]]], [0.7, cp]], "out");
    for (i = kids.length - 1; i >= 0; i--) kids[i].moveToBeginning();
    return c;
}

/* ============================ 05 CLIENTS (5 s) ============================ */
function buildClients() {
    var c = comp("05 Clients – Trusted By", 5.2);
    var bg = solid(c, WHITE, "BG white");
    try {
        bg.property("ADBE Effect Parade").addProperty("ADBE Ramp"); var r = bg.property("ADBE Effect Parade").property(1);
        r.property("ADBE Ramp-0001").setValue([960, 620]); r.property("ADBE Ramp-0002").setValue(MIST);
        r.property("ADBE Ramp-0003").setValue([960, 1500]); r.property("ADBE Ramp-0004").setValue(WHITE); r.property("ADBE Ramp-0005").setValue(2);
    } catch (e) {}
    var k1 = txt(c, "OUR CLIENTS & PARTNERS", CFG.FONT_BOLD, 24, TEAL, [970, 120], { center: true, track: 450, name: "Kicker" });
    var a = txt(c, "TRUSTED BY", CFG.FONT_DISPLAY, 110, NAVY, [0, 208], { name: "Heading" });
    var b = txt(c, "LEADING BRANDS", CFG.FONT_DISPLAY, 110, TEAL, [0, 208], { name: "Heading accent" });
    pair(a, b, 26, 960, 208);
    var hs = [k1, a, b];
    for (var q = 0; q < 3; q++) { var p0 = pos(hs[q]).value; K(pos(hs[q]), [[0.1, [p0[0], p0[1] - 60]], [0.7, p0]], "out"); K(opa(hs[q]), [[0.1, 0], [0.6, 100], [4.3, 100], [4.7, 0]], "out"); }
    var seed = 9; var rnd = function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    for (var k = 0; k < 40; k++) {
        var col = k % 8, row = Math.floor(k / 8), x = 960 + (col - 3.5) * 214, y = 330 + row * 132 + 56;
        var item = imp("logos/c" + (k < 10 ? "0" : "") + k + ".jpg", fLogos);
        var fr = shapeL(c, "Logo tile " + (k + 1)); var g = grp(fr, "Tile"); rect(g, 196, 112, 16); fill(g, WHITE); shadow(fr, 35, 12, 30);
        pos(fr).setValue([x, y]);
        var im = c.layers.add(item); im.name = "Logo " + (k + 1);
        var s = Math.min(184 / item.width, 100 / item.height) * 100; scl(im).setValue([s, s]); pos(im).setValue([x, y]);
        im.parent = fr;
        var d = 0.05 + (col + row) * 0.07 + rnd() * 0.12;
        K(scl(fr), [[d + 0.3, [0, 0]], [d + 0.62, [108, 108]], [d + 0.85, [100, 100]], [4.25 + col * 0.02, [100, 100]], [4.7 + col * 0.02, [0, 0]]], "smooth");
        pos(fr).expression = "value + [0, Math.sin(time * 2 + index) * 3]";
    }
    return c;
}

/* ============================ 06 END LOCKUP (5.7 s) ============================ */
function buildEnd() {
    var c = comp("06 End – Logo Lockup", 5.8);
    solid(c, WHITE, "BG white");
    var ctrl = nul(c, "CTRL – slow push", [960, 540]);
    var fl = shapeL(c, "Teal flood"); var g = grp(fl, "Circle"); ellipse(g, 2600, 2600); fill(g, TEAL, "Teal");
    pos(fl).setValue([960, 400]); K(scl(fl), [[0.18, [100, 100]], [0.88, [0, 0]]], "out");
    var mk = shapeL(c, "S Mark"); var gm = grp(mk, "S"); path(gm, markShape()); var f = fill(gm, WHITE);
    K(f.property("ADBE Vector Fill Color"), [[0, WHITE], [0.53, TEAL]], "hold");
    pos(mk).setValue([960, 400]); var S0 = 300 / 464 * 100;
    K(scl(mk), [[0.18, [0, 0]], [0.75, [S0 * 1.08, S0 * 1.08]], [1.0, [S0, S0]]], "smooth");
    K(rot(mk), [[0.18, -200], [1.08, 0]], "out");
    var w = txt(c, "SENSITIVE", CFG.FONT_BOLD, 104, NAVY, [960, 680], { center: true, track: 60, name: "SENSITIVE" });
    trackAnim(w, 0.78, 1.38, 300); K(opa(w), [[0.78, 0], [1.1, 100]], "out");
    var gr = txt(c, "GROUP", CFG.FONT_BOLD, 58, TEAL, [975, 762], { center: true, track: 320, name: "GROUP" });
    K(opa(gr), [[1.08, 0], [1.6, 100]], "out"); K(pos(gr), [[1.08, [975, 792]], [1.68, [975, 762]]], "out");
    var ln = shapeL(c, "Line"); pos(ln).setValue([960, 808]); var gl = grp(ln, "Line"); var lr = rect(gl, 0, 4, 2); fill(gl, TEAL, "Teal");
    K(lr.property("ADBE Vector Rect Size"), [[1.58, [0, 4]], [2.18, [220, 4]]], "out");
    var t1 = txt(c, "IMPACTFUL", CFG.FONT_BOLD, 30, INK, [0, 860], { track: 420, name: "Tagline" });
    var t2 = txt(c, "SOLUTIONS.", CFG.FONT_BOLD, 30, TEAL, [0, 860], { track: 420, name: "Tagline accent" });
    pair(t1, t2, 14, 966, 860);
    var url = txt(c, "www.sensitive.co.rw", CFG.FONT_SEMI, 28, GREY, [960, 914], { center: true, track: 120, name: "URL" });
    var tl = [[t1, 1.78], [t2, 1.78], [url, 2.08]];
    for (var i = 0; i < tl.length; i++) { var L = tl[i][0], a = tl[i][1], p0 = pos(L).value; K(opa(L), [[a, 0], [a + 0.6, 100]], "out"); K(pos(L), [[a, [p0[0], p0[1] + 20]], [a + 0.6, p0]], "out"); }
    var all = [fl, mk, w, gr, ln, t1, t2, url]; for (i = 0; i < all.length; i++) all[i].parent = ctrl;
    K(scl(ctrl), [[1.38, [100, 100]], [5.8, [103.5, 103.5]]], "linear");
    return c;
}

/* ============================ 07 BONUS: 3D LOGO STING ============================ */
function build3D() {
    var c = comp("07 BONUS – 3D Logo Sting", 6);
    var adv = false;
    try { var rs = c.renderers; for (var i = 0; i < rs.length; i++) if (rs[i] === "ADBE Advanced 3d") { c.renderer = "ADBE Advanced 3d"; adv = true; } } catch (e) {}
    if (!adv) { try { var rs2 = c.renderers; for (var j = 0; j < rs2.length; j++) if (rs2[j] === "ADBE Ernst") { c.renderer = "ADBE Ernst"; adv = true; } } catch (e2) {} }
    var bg = solid(c, DEEP, "BG deep navy");
    try {
        bg.property("ADBE Effect Parade").addProperty("ADBE Ramp"); var r = bg.property("ADBE Effect Parade").property(1);
        r.property("ADBE Ramp-0001").setValue([960, 480]); r.property("ADBE Ramp-0002").setValue(NAVY);
        r.property("ADBE Ramp-0003").setValue([960, 1400]); r.property("ADBE Ramp-0004").setValue(DEEP); r.property("ADBE Ramp-0005").setValue(2);
    } catch (e3) {}
    var ring = shapeL(c, "Shockwave"); var g = grp(ring, "Ring"); var el = ellipse(g, 300, 300); var st = stroke(g, TEAL2, 10);
    pos(ring).setValue([960, 470]);
    K(el.property("ADBE Vector Ellipse Size"), [[1.6, [300, 300]], [2.6, [1900, 1900]]], "out");
    K(st.property("ADBE Vector Stroke Width"), [[1.6, 14], [2.6, 1]], "out"); K(opa(ring), [[1.55, 0], [1.6, 100], [2.6, 0]], "linear");
    var mk = shapeL(c, "S Mark 3D"); var gm = grp(mk, "S"); path(gm, markShape()); fill(gm, TEAL, "Teal");
    mk.threeDLayer = true;
    try {
        var geo = mk.property("ADBE Extrsn Options Group");
        geo.property("ADBE Extrsn Depth").setValue(70);
        try { geo.property("ADBE Bevel Styles").setValue(2); geo.property("ADBE Bevel Depth").setValue(6); } catch (e4) {}
    } catch (e5) { WARN.push("3D extrusion not available — switch the comp renderer to 'Advanced 3D' or 'Cinema 4D' in Composition Settings > 3D Renderer, then set Geometry Options > Extrusion Depth on 'S Mark 3D'."); }
    pos(mk).setValue([960, 470, 0]); scl(mk).setValue([90, 90, 90]);
    var ry = T(mk).property("ADBE Rotate Y"), rx = T(mk).property("ADBE Rotate X");
    K(ry, [[0, 90], [1.25, -18], [1.6, 6], [2.0, 0]], "smooth");
    K(rx, [[0, -12], [1.6, 0]], "out");
    ry.expression = "value + (time > 2 ? Math.sin((time - 2) * 1.2) * 6 : 0)";
    var w = txt(c, "SENSITIVE", CFG.FONT_BOLD, 96, WHITE, [960, 830], { center: true, track: 60, name: "SENSITIVE" });
    rampReveal(w, 2.2, 2.9, 70, 10);
    var gp = txt(c, "GROUP", CFG.FONT_BOLD, 54, TEAL2, [975, 912], { center: true, track: 320, name: "GROUP" });
    rampReveal(gp, 2.6, 3.2, -40, 0);
    var tg = txt(c, "IMPACTFUL SOLUTIONS.", CFG.FONT_BOLD, 26, [0.8, 0.86, 1], [972, 990], { center: true, track: 420, name: "Tagline" });
    K(opa(tg), [[3.2, 0], [3.8, 100]], "out");
    // lights
    try {
        var amb = c.layers.addLight("Ambient", [960, 540]); amb.lightType = LightType.AMBIENT; amb.property("ADBE Light Options Group").property("ADBE Light Intensity").setValue(35);
        var key = c.layers.addLight("Key light", [960, 540]); key.lightType = LightType.POINT; key.property("ADBE Transform Group").property("ADBE Position").setValue([500, 150, -900]);
        key.property("ADBE Light Options Group").property("ADBE Light Intensity").setValue(110);
        var rim = c.layers.addLight("Rim light (teal)", [960, 540]); rim.lightType = LightType.POINT; rim.property("ADBE Transform Group").property("ADBE Position").setValue([1500, 900, 500]);
        rim.property("ADBE Light Options Group").property("ADBE Light Color").setValue(TEAL2); rim.property("ADBE Light Options Group").property("ADBE Light Intensity").setValue(140);
    } catch (e6) { WARN.push("Lights: " + e6); }
    // camera (gentle handheld wiggle)
    var cam = c.layers.addCamera("Camera", [960, 540]);
    var cp = cam.property("ADBE Transform Group").property("ADBE Position");
    K(cp, [[0, [1350, 330, -1100]], [2.0, [960, 470, -1900]], [6.0, [960, 480, -2150]]], "out");
    cp.expression = "wiggle(1.3, 5)";
    try { cam.property("ADBE Transform Group").property("ADBE Anchor Point").setValue([960, 470, 0]); } catch (e7) {}
    return c;
}

/* ============================ MAIN ============================ */
function addWipe(m, s) {
    var tl = shapeL(m, "Wipe teal @" + s); var g = grp(tl, "Band"); rect(g, 1920, 1080, 0); fill(g, TEAL, "Teal");
    var nv = shapeL(m, "Wipe navy @" + s); var g2 = grp(nv, "Band"); rect(g2, 1920, 1080, 0); fill(g2, NAVY, "Navy");
    K(pos(tl), [[s, [-960, 540]], [s + 0.3, [960, 540]], [s + 0.37, [960, 540]], [s + 0.7, [2880, 540]]], "inout");
    K(pos(nv), [[s + 0.07, [-960, 540]], [s + 0.37, [960, 540]], [s + 0.42, [960, 540]], [s + 0.75, [2880, 540]]], "inout");
    tl.inPoint = s - 0.05; tl.outPoint = s + 0.75; nv.inPoint = s; nv.outPoint = s + 0.8;
    nv.moveAfter(tl); // teal leading edge on top
}

try {
    var cIntro = buildIntro(), cKin = buildKinetic(), cSvc = buildServices();
    var cPj = []; for (var p = 0; p < 4; p++) cPj.push(buildProject(PROJECTS[p], p));
    var cCli = buildClients(), cEnd = buildEnd();
    var c3d = null; try { c3d = build3D(); } catch (e3d) { WARN.push("3D sting: " + e3d.toString()); }

    var M = comp(MAIN_NAME, 34, fRoot);
    var seq = [[cIntro, 0, 4.02], [cKin, 4.02, 8.32], [cSvc, 8.32, 12.52]];
    for (var i = 0; i < 4; i++) seq.push([cPj[i], 12.52 + i * 2.7, (i < 3 ? 12.52 + i * 2.7 + 3.0 : 23.32)]);
    seq.push([cCli, 23.32, 28.32]); seq.push([cEnd, 28.32, 34]);
    for (i = 0; i < seq.length; i++) {
        var L = M.layers.add(seq[i][0]); L.startTime = seq[i][1]; L.outPoint = seq[i][2];
        if (i >= 3 && i <= 5) { // project 1-3 slide out under the next project
            var t0 = seq[i][1] + 2.45, t1 = seq[i][1] + 2.95;
            K(pos(L), [[t0, [960, 540]], [t1, [700, 540]]], "in"); K(opa(L), [[t0, 100], [t1, 0]], "in");
        }
    }
    var W = [3.7, 8.0, 12.2, 23.0, 28.0]; for (i = 0; i < W.length; i++) addWipe(M, W[i]);
    var fade = solid(M, WHITE, "Fade white"); K(opa(fade), [[0, 100], [0.25, 0], [33.3, 0], [34, 100]], "linear");
    // brand controls
    var bc = nul(M, "BRAND CONTROLS", [80, 80]); bc.guideLayer = true;
    var cols = [["Teal", TEAL], ["Navy", NAVY]];
    for (i = 0; i < cols.length; i++) { bc.property("ADBE Effect Parade").addProperty("ADBE Color Control").name = cols[i][0]; bc.property("ADBE Effect Parade").property(cols[i][0]).property(1).setValue(cols[i][1]); }
    // markers
    var mkL = nul(M, "MARKERS – scenes & beats (" + CFG.BPM + " BPM)", [80, 160]); mkL.guideLayer = true;
    var mp = mkL.property("ADBE Marker");
    var names = [[0, "INTRO – logo reveal"], [4.02, "KINETIC – We create experiences"], [8.32, "SERVICES"], [12.52, "PROJECT 01 – UCI 2025"], [15.22, "PROJECT 02 – African Caucus"], [17.92, "PROJECT 03 – Peace Marathon"], [20.62, "PROJECT 04 – Golf Challenge"], [23.32, "CLIENTS – Trusted by"], [28.32, "END – lockup"]];
    for (i = 0; i < names.length; i++) mp.setValueAtTime(names[i][0], new MarkerValue(names[i][1]));
    var beat = 60 / CFG.BPM, nb = 0;
    for (var bt = 4.0; bt < 28.3; bt += beat) { var mv = new MarkerValue((nb % 4 === 0) ? "bar " + (nb / 4 + 1) : ""); mp.setValueAtTime(bt + 0.0001, mv); nb++; }
    var mus = nul(M, "♪ MUSIC – import your licensed track here (cut to the beat markers)", [80, 240]); mus.guideLayer = true;
    M.openInViewer();
} catch (err) {
    alert("Build stopped with an error:\n" + err.toString() + (err.line ? "\nLine " + err.line : "") + "\n\nPlease send this message back so it can be fixed.");
}
app.endUndoGroup();

var msg = "SENSITIVE GROUP promo built.\n\nOpen: " + MAIN_NAME;
if (MISSING_FONTS.length) msg += "\n\nFonts not found (used " + CFG.FALLBACK + " instead):\n  " + MISSING_FONTS.join("\n  ") + "\nInstall Plus Jakarta Sans + Bebas Neue, then re-run.";
if (WARN.length) msg += "\n\nNotes:\n- " + WARN.join("\n- ");
alert(msg);
})();
