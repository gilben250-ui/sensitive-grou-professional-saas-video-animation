/*  =====================================================================
    SENSITIVE GROUP - Company Profile Film (78 s)  |  After Effects project builder
    ---------------------------------------------------------------------
    HOW TO RUN
      1. Install the fonts in the "Fonts" folder (Anton + Plus Jakarta Sans), then restart AE.
      2. Keep this package folder structure as it is (Scripts / Footage / Fonts).
      3. After Effects > File > Scripts > Run Script File...  > pick this .jsx
      4. Open "00 MASTER - SENSITIVE Profile Film" and save the project (File > Save As).

    WHAT YOU GET
      - 00 MASTER comp (film size from the data, 30 fps, 78 s) with section markers, music, and the
        3D plate (logo spin, conference carousel, activations wall) at the bottom.
      - One precomp per section. Every text is a live text layer, every photo / logo /
        shape is its own layer, all animation is keyframed (position, scale, rotation,
        opacity, blur). Masked reveals use an alpha track matte named "... [matte]".
      - A disabled guide layer "REFERENCE - final render" in the master to compare against.
    Works in AE 2022+.  Mixed-colour headlines need AE 24.3+ (older versions use one colour).
    ===================================================================== */
(function () {
    var SCRIPT = new File($.fileName);
    var ROOT = SCRIPT.parent;                                // package root
    var FOOT = ROOT.fullName + "/Footage/";
    var dataFile = new File(ROOT.fullName + "/Scripts/film_data.jsxinc");
    if (!dataFile.exists) { alert("Missing Scripts/film_data.jsxinc next to this script."); return; }
    $.evalFile(dataFile);
    if (typeof FILM === "undefined") { alert("Could not read film_data.jsxinc"); return; }

    if (!app.project) app.newProject();
    var proj = app.project;
    app.beginUndoGroup("Build SENSITIVE Profile Film");
    var WARN = [], MISSING_FONTS = {}, nLayers = 0;

    function folder(name, parent) { var f = proj.items.addFolder(name); if (parent) f.parentFolder = parent; return f; }
    var fRoot = folder("SENSITIVE Profile Film");
    var fComps = folder("Section Comps", fRoot);
    var fFoot = folder("Footage", fRoot);
    var FOLDERS = { Images: folder("Images", fFoot), Graphics: folder("Graphics (shapes & backgrounds)", fFoot), Video: folder("Video", fFoot),
                    Plates: folder("3D Plates", fFoot), Audio: folder("Audio", fFoot), Reference: folder("Reference", fFoot) };

    var CACHE = {};
    function imp(rel) {
        if (CACHE[rel]) return CACHE[rel];
        var f = new File(FOOT + rel);
        if (!f.exists) { WARN.push("Missing file: " + rel); CACHE[rel] = null; return null; }
        var io = new ImportOptions(f);
        var it = proj.importFile(io);
        var top = rel.split("/")[0]; if (FOLDERS[top]) it.parentFolder = FOLDERS[top];
        CACHE[rel] = it; return it;
    }

    function fontOK(ps) {
        try { if (app.fonts && app.fonts.getFontsByPostScriptName) { var r = app.fonts.getFontsByPostScriptName(ps); return r && r.length > 0; } } catch (e) {}
        return true;
    }
    var FONTCHK = {};
    function F(ps) { if (FONTCHK[ps] === undefined) { FONTCHK[ps] = fontOK(ps); if (!FONTCHK[ps]) MISSING_FONTS[ps] = 1; } return ps; }

    /* --- channel helpers: a channel is a number or [[t,v],...] --- */
    function isK(v) { return v instanceof Array; }
    function valAt(ch, t) {
        if (!isK(ch)) return ch;
        if (t <= ch[0][0]) return ch[0][1];
        for (var i = 1; i < ch.length; i++) if (t <= ch[i][0]) { var a = ch[i - 1], b = ch[i]; return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); }
        return ch[ch.length - 1][1];
    }
    function times() { var o = {}, r = []; for (var i = 0; i < arguments.length; i++) { var c = arguments[i]; if (isK(c)) for (var j = 0; j < c.length; j++) o[c[j][0]] = 1; }
        for (var k in o) r.push(parseFloat(k)); r.sort(function (a, b) { return a - b; }); return r; }
    function set1(prop, ch, mul, add) {
        mul = mul || 1; add = add || 0;
        if (!isK(ch)) { prop.setValue(ch * mul + add); return; }
        var T = [], V = [];
        for (var i = 0; i < ch.length; i++) { T.push(ch[i][0]); V.push(ch[i][1] * mul + add); }
        prop.setValuesAtTimes(T, V);
    }
    function set2(prop, cx, cy) {
        var T = times(cx, cy);
        if (!T.length) { prop.setValue([cx, cy]); return; }
        var V = []; for (var i = 0; i < T.length; i++) V.push([valAt(cx, T[i]), valAt(cy, T[i])]);
        prop.setValuesAtTimes(T, V);
    }
    function hasMotion(ch) { return isK(ch) || ch !== 0; }

    function applyTransform(ly, L) {
        var tr = ly.property("ADBE Transform Group");
        var pos = tr.property("ADBE Position");
        pos.dimensionsSeparated = true;
        set1(tr.property("ADBE Position_0"), L.ch.x);
        set1(tr.property("ADBE Position_1"), L.ch.y);
        set2(tr.property("ADBE Scale"), L.ch.sx, L.ch.sy);
        if (hasMotion(L.ch.r)) set1(tr.property("ADBE Rotate Z"), L.ch.r);
        set1(tr.property("ADBE Opacity"), L.ch.o);
        if (hasMotion(L.ch.b)) {
            var fx = ly.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2");
            set1(fx.property("ADBE Gaussian Blur 2-0001"), L.ch.b);
            try { fx.property("ADBE Gaussian Blur 2-0003").setValue(1); } catch (e) {}
        }
    }

    function addMatte(c, target, L) {
        var M = L.matte;
        var m = c.layers.addShape(); m.name = L.name + " [matte]";
        var tr = m.property("ADBE Transform Group");
        tr.property("ADBE Anchor Point").setValue([0, 0]); tr.property("ADBE Position").setValue([0, 0]);
        var g = m.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");
        var rect = g.property("ADBE Vectors Group").addProperty("ADBE Vector Shape - Rect");
        var fill = g.property("ADBE Vectors Group").addProperty("ADBE Vector Graphic - Fill");
        fill.property("ADBE Vector Fill Color").setValue([1, 1, 1]);
        set2(rect.property("ADBE Vector Rect Size"), M.w, M.h);
        set2(rect.property("ADBE Vector Rect Position"), M.x, M.y);
        set1(rect.property("ADBE Vector Rect Roundness"), M.r);
        m.inPoint = target.inPoint; m.outPoint = target.outPoint;
        m.moveBefore(target);
        try { if (target.setTrackMatte) target.setTrackMatte(m, TrackMatteType.ALPHA); else target.trackMatteType = TrackMatteType.ALPHA; }
        catch (e) { target.trackMatteType = TrackMatteType.ALPHA; }
        m.enabled = false; nLayers++;
    }

    function addText(c, L) {
        var ly = c.layers.addText(L.text.replace(/\r/g, "\r"));
        var tp = ly.property("ADBE Text Properties").property("ADBE Text Document");
        var td = tp.value;
        try { td.resetCharStyle(); td.resetParagraphStyle(); } catch (e) {}
        td.font = F(L.font); td.fontSize = L.size; td.applyFill = true; td.fillColor = L.color; td.applyStroke = false;
        if (L.stroke) { td.applyFill = false; td.applyStroke = true; td.strokeColor = L.stroke[0]; td.strokeWidth = L.stroke[1]; try { td.strokeOverFill = true; } catch (e) {} }
        td.tracking = L.track; try { td.autoLeading = false; td.leading = L.lead; } catch (e) {}
        td.justification = L.just === "C" ? ParagraphJustification.CENTER_JUSTIFY : L.just === "R" ? ParagraphJustification.RIGHT_JUSTIFY : ParagraphJustification.LEFT_JUSTIFY;
        tp.setValue(td);
        if (L.runs.length > 1) {
            td = tp.value;
            if (td.characterRange) {
                for (var i = 0; i < L.runs.length; i++) { var r = L.runs[i]; var cr = td.characterRange(r[0], r[1]); cr.fillColor = r[2]; cr.font = F(r[3]); cr.fontSize = r[4]; }
                tp.setValue(td);
            } else WARN.push("Mixed colours need AE 24.3+: '" + L.name + "' uses one colour.");
        }
        ly.name = L.name;
        if (L.shadow) {
            var fx = ly.property("ADBE Effect Parade").addProperty("ADBE Drop Shadow");
            fx.property("ADBE Drop Shadow-0001").setValue(L.shadow[0].concat([1]));
            fx.property("ADBE Drop Shadow-0002").setValue(L.shadow[1] * 2.55);
            fx.property("ADBE Drop Shadow-0003").setValue(180);
            fx.property("ADBE Drop Shadow-0004").setValue(L.shadow[2]);
            fx.property("ADBE Drop Shadow-0005").setValue(L.shadow[3]);
        }
        return ly;
    }

    function buildGroup(G) {
        var c = proj.items.addComp(G.name, FILM.w, FILM.h, 1, G.dur, FILM.fps);
        c.parentFolder = fComps; c.bgColor = [0, 0, 0];
        for (var i = 0; i < G.layers.length; i++) {
            var L = G.layers[i], ly = null;
            if (L.kind === "text") ly = addText(c, L);
            else {
                var it = imp(L.src); if (!it) continue;
                ly = c.layers.add(it); ly.name = L.name;
                if (L.kind === "vid") { ly.startTime = L.start; ly.audioEnabled = false; }
                if (L.blend === "MULTIPLY") ly.blendingMode = BlendingMode.MULTIPLY;
            }
            if (L.kind !== "vid") ly.startTime = 0;
            ly.inPoint = L["in"]; ly.outPoint = Math.min(L.out, G.dur);
            applyTransform(ly, L);
            nLayers++;
            if (L.matte) addMatte(c, ly, L);
        }
        return c;
    }

    /* ------------------------------ MASTER ------------------------------ */
    var master = proj.items.addComp("00 MASTER - " + (FILM.title || "SENSITIVE Profile Film"), FILM.w, FILM.h, 1, FILM.dur, FILM.fps);
    master.parentFolder = fRoot; master.bgColor = [0, 0, 0];
    var bg = master.layers.addSolid([0, 0, 0], "BG black", FILM.w, FILM.h, 1, FILM.dur); bg.locked = true;
    var plate = imp(FILM.plate);
    if (plate) { var pl = master.layers.add(plate); pl.name = "3D PLATE - logo spin | conference carousel | activations wall"; pl.audioEnabled = false; }

    var prog = 0;
    for (var g = 0; g < FILM.groups.length; g++) {
        var G = FILM.groups[g];
        var c = buildGroup(G);
        var l = master.layers.add(c); l.startTime = G.start; l.name = G.name;
        if (/^\d\d |Intro|End Card/.test(G.name)) {
            var mk = new MarkerValue(G.name);
            master.markerProperty.setValueAtTime(G.start, mk);
        }
        prog++;
    }
    var mus = imp(FILM.music); if (mus) { var ml = master.layers.add(mus); ml.name = "MUSIC - Bongololo (Epidemic Sound edit, 78 s)"; }
    var ref = imp(FILM.ref);
    if (ref) { var rl = master.layers.add(ref); rl.name = "REFERENCE - final render (turn on to compare)"; rl.enabled = false; rl.audioEnabled = false; rl.guideLayer = true; rl.label = 1; }

    app.endUndoGroup();
    master.openInViewer();
    var msg = "SENSITIVE Profile Film built: " + FILM.groups.length + " section comps, " + nLayers + " layers.";
    var mf = []; for (var k in MISSING_FONTS) mf.push(k);
    if (mf.length) msg += "\n\nInstall these fonts from the Fonts folder, restart AE and run the script again:\n  " + mf.join("\n  ");
    if (WARN.length) msg += "\n\nNotes:\n  " + WARN.slice(0, 12).join("\n  ") + (WARN.length > 12 ? "\n  (+" + (WARN.length - 12) + " more)" : "");
    alert(msg);
})();
