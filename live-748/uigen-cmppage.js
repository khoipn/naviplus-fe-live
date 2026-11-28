/**
 * NAVI01334 g28b (P2/P3/P4) — VẼ tool Campaign ở ĐIỂM ĐẶT TRANG (không cần menu). Module NẠP LƯỜI:
 * bundle riêng uigen-cmppage.min.js (dev uigen-cmppage.js.php), chỉ tải khi info.json có key `cmp` VÀ có tool đang chạy
 * (cổng ở menus/CampaignPageGate.js, bundle chính). Shop không dùng: 0 request, 0 byte.
 *
 *   page:top     thanh ngang Countdown/Banner ở ĐỈNH trang (đầu <body>), TRONG dòng chảy → đẩy nội dung xuống, không dính
 *                khi cuộn, cao CỐ ĐỊNH (không nhảy lần 2). Tool có hẹn giờ hiện/ẩn → NỔI ĐÈ (position:fixed, không đẩy
 *                nội dung ⇒ CLS 0) — luật T0 (Khôi 28/10).
 *   page:header  thanh như trên, chèn NGAY SAU header theme (selector `hdr` server dò từ Publish/kho theme → danh sách dự
 *                phòng theme phổ biến → thẻ <header>); chờ tối đa 10 s, không thấy → rơi về page:top. Có hẹn giờ → nổi đè
 *                ngay dưới header (khung cao 0, thanh absolute).
 *   page:left/right  Side tab: tab dọc dính lề (writing-mode), chữ + link + màu; mobile thu nhỏ; né nút mở Mobile Menu dạng
 *                tab dọc cùng phía; ẩn khi lớp phủ Navi+ mở.
 * Mọi khối: luôn có nút ✕ (nhớ cả phiên — sessionStorage navi_cmp_x:<cid>:<tid>, dùng chung T0), hẹn giờ/hiệu ứng qua
 * Menu.Campaign.applyTiming (T0, bundle chính). Đo: view (khối thật sự hiện) → Log.saveCampaignView("page", …); click →
 * Log.saveLog(…, embed "page") kèm navi_cmp/navi_tool — cùng đường đo tool trong menu.
 * Dữ liệu KHÔNG tin cậy: chữ qua Menu.Campaign._text (escape), url qua safeUrl, màu chỉ #hex (Menu.Campaign._color),
 * selector bọc try/catch. CSS tự chứa (thẻ <style> riêng, tiền tố navi-cmp-p*, không !important).
 */
(function (B) {
    if (!B || !B.C || B.done) return;
    B.done = true;
    var C = B.C, AP = B.AP, D = document;

    var CSS = [
        ".navi-cmp-pbar{box-sizing:border-box;position:relative;display:block;width:100%;height:40px;margin:0;padding:0;overflow:hidden;",
        "background:var(--navi-cmp-pbg,#111827);background-size:cover;background-position:center;color:var(--navi-cmp-pfg,#fff);",
        "font:600 14px/40px -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;text-align:center;letter-spacing:.2px;transition:none}",
        ".navi-cmp-pbar>.navi-cmp-pbar__in{display:flex;align-items:center;justify-content:center;gap:10px;box-sizing:border-box;height:100%;",
        "padding:0 38px;color:inherit;text-decoration:none;white-space:nowrap;overflow:hidden}",
        ".navi-cmp-pbar__txt,.navi-cmp-pbar__lbl{overflow:hidden;text-overflow:ellipsis;min-width:0}",
        ".navi-cmp-pbar__cd{font-variant-numeric:tabular-nums;font-weight:700;flex:none}",
        ".navi-cmp-pbar--img .navi-cmp-pbar__txt{text-shadow:0 1px 3px rgba(0,0,0,.55)}",
        /* g34 (Image banner): thanh chỉ-ảnh — ảnh full chiều rộng, cao tự theo tỉ lệ (không cắt/không méo) */
        ".navi-cmp-pbar.navi-cmp-pbar--pic{height:auto;line-height:0;background:none}",
        ".navi-cmp-pbar--pic>.navi-cmp-pbar__in{display:block;height:auto;padding:0;overflow:hidden}",
        ".navi-cmp-pbar--pic img{display:block;width:100%;height:auto}",
        /* g35: trần cao khách đặt — ảnh cao tối đa N px, vừa khung cover/contain căn giữa; không đặt thì rule này không áp */
        ".navi-cmp-pbar--maxh img{max-height:var(--navi-cmp-maxh,none);object-fit:var(--navi-cmp-fit,cover);object-position:center}",
        ".navi-cmp-page.navi-cmp-pbar.navi-cmp-pbar--float{position:fixed;top:0;left:0;right:0;z-index:990;box-shadow:0 2px 8px rgba(0,0,0,.18)}",
        ".navi-cmp-phold{position:relative;height:0;z-index:990}",
        ".navi-cmp-page.navi-cmp-pbar.navi-cmp-pbar--abs{position:absolute;top:0;left:0;right:0;box-shadow:0 2px 8px rgba(0,0,0,.18)}",
        /* ✕ của thanh trang ở mép PHẢI (quy ước announcement bar); common.css (T0) để mép trái cho hàng Mobile Menu */
        ".navi-cmp-pbar>.navi-cmp-xbtn{left:auto;right:8px}",
        ".navi-cmp-sidewrap{position:fixed;top:50%;z-index:990;transform:translateY(-50%);pointer-events:none}",
        ".navi-cmp-sidewrap--left{left:0}.navi-cmp-sidewrap--right{right:0}",
        ".navi-cmp-sidewrap--up{top:30%}",
        ".navi-cmp-page.navi-cmp-side{position:relative;pointer-events:auto;background:var(--navi-cmp-pbg,#111827);color:var(--navi-cmp-pfg,#fff);",
        "box-shadow:0 2px 10px rgba(0,0,0,.2)}",
        ".navi-cmp-sidewrap--left .navi-cmp-side{border-radius:0 8px 8px 0}.navi-cmp-sidewrap--right .navi-cmp-side{border-radius:8px 0 0 8px}",
        ".navi-cmp-side>.navi-cmp-side__in{display:block;writing-mode:vertical-rl;padding:16px 10px;color:inherit;text-decoration:none;",
        "font:700 14px/1.1 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;letter-spacing:.6px;white-space:nowrap;max-height:70vh;overflow:hidden}",
        ".navi-cmp-sidewrap--left .navi-cmp-side__in{transform:rotate(180deg)}",
        /* g68: nền ✕ Side tab theo màu khách chọn (--navi-cmp-x-bg, g65); style "No background" (--nb) trong suốt */
        ".navi-cmp-page.navi-cmp-side>.navi-cmp-xbtn{top:-9px;margin:0;width:20px;height:20px;font-size:13px;line-height:20px;background:var(--navi-cmp-x-bg,rgba(0,0,0,.55))}",
        ".navi-cmp-page.navi-cmp-side>.navi-cmp-xbtn.navi-cmp-xbtn--nb{background:transparent}",
        ".navi-cmp-sidewrap--left .navi-cmp-side>.navi-cmp-xbtn{right:-9px;left:auto}.navi-cmp-sidewrap--right .navi-cmp-side>.navi-cmp-xbtn{left:-9px;right:auto}",
        "body:has(.naviman_app_overlay_global.is-open) .navi-cmp-sidewrap{visibility:hidden}",
        "@media (max-width:749px){.navi-cmp-pbar{height:36px;font-size:13px;line-height:36px}.navi-cmp-pbar>.navi-cmp-pbar__in{padding:0 34px;gap:8px}",
        ".navi-cmp-pbar.navi-cmp-pbar--pic{height:auto;line-height:0}.navi-cmp-pbar--pic>.navi-cmp-pbar__in{padding:0}",
        ".navi-cmp-side>.navi-cmp-side__in{font-size:12px;padding:12px 7px}}",
        "@media print{.navi-cmp-page,.navi-cmp-sidewrap{display:none}}"
    ].join("");

    /* Chèn <style> 1 lần (tự chứa: shop khác không tải 1 byte CSS này). */
    function ensureCss() {
        if (D.getElementById("navi-cmp-page-css")) return;
        var st = D.createElement("style");
        st.id = "navi-cmp-page-css";
        st.textContent = CSS;
        (D.head || D.documentElement).appendChild(st);
    }

    function cfgOf(w) { return (w.t["cfg"] && typeof w.t["cfg"] === "object") ? w.t["cfg"] : {}; }

    /* Link cho thẻ <a> thật: safeUrl (chặn javascript:/data:) + đường dẫn tương đối của merchant ("collections/sale") đổi
       thành tuyệt đối từ gốc site (Menu.Campaign._url bỏ "/" đầu theo quy ước item — ở đây là href trình duyệt). */
    function hrefOf(v) {
        var u = AP.safeUrl(v, false);
        if (u === "" || u === "#") return "";
        if (!/^(https?:)?\/\//i.test(u) && u.charAt(0) !== "/" && u.charAt(0) !== "#" && u.charAt(0) !== "?") u = "/" + u;
        /* Gắn root market Shopify (/de-at/…) qua cầu B.mk (= Helper.Market.prefix của bundle chính; bundle này nằm
           ngoài IIFE engine nên không thấy Helper). Bundle chính cũ chưa có B.mk → nguyên như cũ. */
        return B.mk ? B.mk(u) : u;


    }

    /* Tool có hẹn giờ hiện/ẩn → thanh phải NỔI (không đẩy nội dung) — luật T0. */
    function isTimed(cfg) {
        return C._sec(cfg["showAfter"]) > 0 || C._sec(cfg["hideAfter"]) > 0;
    }

    /* Mốc giây còn lại → "2d 03:04:05" | "03:04:05". */
    function fmtLeft(ms) {
        var s = Math.max(0, Math.floor(ms / 1000));
        var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
        var p = function (n) { return (n < 10 ? "0" : "") + n; };
        return (d > 0 ? d + "d " : "") + p(h) + ":" + p(m) + ":" + p(x);
    }

    /* Gốc chung mọi khối: class đánh dấu campaign (idsOf/Log) + màu qua biến CSS (chỉ #hex). */
    function baseEl(w, cls, defBg, defFg) {
        var cid = C._id(w.c["id"]), tid = C._id(w.t["id"]);
        var cfg = cfgOf(w);
        var el = D.createElement("div");
        el.className = "navi-cmp-page " + cls + " " + C._markClass(cid, tid);
        el.setAttribute("data-navi-cmp", cid);
        el.setAttribute("data-navi-tool", tid);
        el.style.setProperty("--navi-cmp-pbg", C._color(cfg["bg"], defBg));
        el.style.setProperty("--navi-cmp-pfg", C._color(cfg["fg"], defFg));
        return el;
    }

    /* Phần trong (link nếu có url): click → ghi log giống click item menu. */
    function innerEl(w, cls, href, nameForLog) {
        var a = D.createElement(href ? "a" : "div");
        a.className = cls;
        if (href) {
            a.href = href;
            a.addEventListener("click", function () {
                try { B.click(B.shop, C._id(w.c["id"]), C._id(w.t["id"]), href, nameForLog); } catch (e) {}
            });
        }
        return a;
    }

    /* Đếm ngược: tick 1 s bằng textContent. g28f (review g28r 🟡1b): hết giờ → DỪNG ở 00:00:00 và GIỮ thanh (đúng luật Khôi 28/10
       của countdown trong menu, DynamicItems naviCampaignCountdown_finish) — trước đây mờ rồi GỠ thanh đang nằm trong dòng chảy
       → trang nhảy lên (CLS). Class navi-cmp-done giữ làm mốc (không còn CSS mờ). */
    var ticks = [];
    function tickAll() {
        var now = Date.now();
        ticks = ticks.filter(function (k) {
            if (!k.el.isConnected) return false;
            var left = k.end - now;
            k.out.textContent = fmtLeft(left);
            if (left > 0) return true;
            k.el.classList.add("navi-cmp-done");
            return false;
        });
        if (!ticks.length) { clearInterval(tickAll.t); tickAll.t = 0; }
    }

    /* Thanh ngang (Countdown / Banner) cho page:top / page:header. Không có nội dung → null. */
    function buildBar(w, spotCls) {
        var cfg = cfgOf(w), type = w.t["type"];
        var el, inn;
        if (type === "countdown") {
            var end = C.endOf(w.c, w.t);   /* g46: End riêng của tool ?? End campaign (sớm hơn) */

            if (end === null || end <= Date.now()) return null;
            el = baseEl(w, "navi-cmp-pbar navi-cmp-pbar--cd " + spotCls, "#111827", "#ffffff");
            inn = innerEl(w, "navi-cmp-pbar__in", "", "");
            var lbl = C._text(cfg["label"], 40, true, true);
            if (lbl !== "") {
                var l = D.createElement("span");
                l.className = "navi-cmp-pbar__lbl";
                l.innerHTML = lbl;   /* đã escape (< > " → entity) */
                inn.appendChild(l);
            }
            var out = D.createElement("span");
            out.className = "navi-cmp-pbar__cd";
            out.textContent = fmtLeft(end - Date.now());
            inn.appendChild(out);
            el.appendChild(inn);
            ticks.push({ el: el, out: out, end: end });
            if (!tickAll.t) tickAll.t = setInterval(tickAll, 1000);
            return el;
        }
        var text = C._text(cfg["text"], 60, true, true);
        var img = AP.safeUrl(cfg["image"], true);
        if (text === "" && img === "") return null;
        var picOnly = (text === "" && img !== "");   /* g34: Image banner = chỉ ảnh (banner cũ có chữ giữ nguyên bên dưới) */
        el = baseEl(w, "navi-cmp-pbar navi-cmp-pbar--banner " + spotCls + (img !== "" ? " navi-cmp-pbar--img" : "") + (picOnly ? " navi-cmp-pbar--pic" : ""), "#111827", "#ffffff");
        if (img !== "" && !picOnly) el.style.backgroundImage = "url(\"" + img.replace(/["\\]/g, "") + "\")";
        var href = hrefOf(cfg["url"]);
        inn = innerEl(w, "navi-cmp-pbar__in", href, text.replace(/&lt;|&gt;|&quot;/g, "") || "campaign banner");
        if (text !== "") {
            var t = D.createElement("span");
            t.className = "navi-cmp-pbar__txt";
            t.innerHTML = text;
            inn.appendChild(t);
        } else inn.setAttribute("aria-label", "Campaign banner");
        if (picOnly) {
            var pic = D.createElement("img");
            pic.alt = C._text(cfg["alt"], 100, true, true).replace(/&lt;|&gt;|&quot;/g, "");
            pic.decoding = "async";
            pic.onerror = function () { el.style.display = "none"; };   /* ảnh lỗi → ẩn khối, không để khung trống */
            /* g35: trần cao khách đặt (cfg.maxh/fit) → biến CSS trên thanh; ảnh nhỏ hơn trần giữ nguyên */
            var mf = C._maxFit(cfg);
            if (mf) {
                el.style.setProperty("--navi-cmp-maxh", mf.h + "px");
                el.style.setProperty("--navi-cmp-fit", mf.fit);
                el.className += " navi-cmp-pbar--maxh";
            }

            pic.src = img;
            inn.appendChild(pic);
        }
        el.appendChild(inn);
        return el;
    }

    /* Side tab (page:left / page:right): wrapper fixed lo vị trí; khối bên trong nhận hiệu ứng (transform của animate.css
       không đè translateY của wrapper). Không có chữ → null. */
    function buildSide(w, side) {
        var cfg = cfgOf(w);
        var text = C._text(cfg["text"], 20, true, true);
        if (text === "") return null;
        var wrap = D.createElement("div");
        wrap.className = "navi-cmp-sidewrap navi-cmp-sidewrap--" + side;
        var el = baseEl(w, "navi-cmp-side", "#111827", "#ffffff");
        var href = hrefOf(cfg["url"]);
        var inn = innerEl(w, "navi-cmp-side__in", href, text.replace(/&lt;|&gt;|&quot;/g, ""));
        inn.innerHTML = text;
        el.appendChild(inn);
        wrap.appendChild(el);
        return { wrap: wrap, el: el };
    }

    /* Né nút mở Mobile Menu dạng tab dọc cùng phía (Menu.Context — left/right-vertical): dời Side tab lên 30%. */
    function avoidSlideTrigger(wrap, side) {
        try {
            var b = D.querySelectorAll(".navi-slide-trigger-btn--vertical");
            for (var i = 0; i < b.length; i++) {
                var r = b[i].getBoundingClientRect();
                if (!r.width) continue;
                if ((side === "left" && r.left < 80) || (side === "right" && r.right > window.innerWidth - 80)) {
                    wrap.classList.add("navi-cmp-sidewrap--up");
                    return;
                }
            }
        } catch (e) {}
    }

    /* Cuối: hẹn giờ/hiệu ứng/✕ (T0) — ✕ LUÔN có ở điểm trang (plan g10c mục C). Trả false nếu khách đã ✕ trong phiên. */
    function timing(el, w) {
        var cfg = Object.assign({}, cfgOf(w), { close: 1 });
        delete cfg["closePos"];   /* g68: điểm trang có chỗ ✕ CỐ ĐỊNH (thanh: phải · Side tab: góc ngoài) — bỏ Position của g65 (Floating bị thanh 40px cắt) */
        var st = C.applyTiming(el, cfg, { type: w.t["type"], cid: C._id(w.c["id"]), tid: C._id(w.t["id"]), embedId: "page", preview: false });
        return !(st === null && el.classList.contains("navi-cmp-shut"));
    }

    /* Đo view: 1 lần / tool / lượt tải khi khối thật sự hiện (giao khung nhìn, không visibility:hidden — khối chờ showAfter
       chưa tính). Đăng ký C._watchers["page"].kick để applyTiming (T0) đá kiểm lại đúng lúc gỡ trạng thái chờ. */
    var pending = [];
    function checkViews() {
        pending = pending.filter(function (el) {
            if (!el.isConnected || el.classList.contains("navi-cmp-shut")) return false;
            if (!C._isShown(el)) return true;
            var ids = C.idsOf(el);
            if (ids) { try { B.view(ids.cid, ids.tid); } catch (e) {} }
            return false;
        });
    }
    function watchViews(el) {
        pending.push(el);
        if (!watchViews.on) {
            watchViews.on = true;
            var io = window.IntersectionObserver ? new IntersectionObserver(function () { requestAnimationFrame(checkViews); }) : null;
            watchViews.io = io;
            C._watchers["page"] = { root: D.documentElement, io: io || { disconnect: function () {} }, mo: { disconnect: function () {} },
                raf: 0, rt: [], kick: function () { requestAnimationFrame(checkViews); } };
            [300, 1500, 4000, 10000].forEach(function (ms) { setTimeout(checkViews, ms); });
        }
        if (watchViews.io) watchViews.io.observe(el);
        requestAnimationFrame(checkViews);
    }

    /* Tìm header theme cho page:header: selector server (`hdr`, nhiều mục ngăn ",") → dự phòng theme phổ biến → <header>.
       Chỉ nhận phần tử đang hiện, mép trên ≤ 400px (header thật ở đầu trang, tránh khớp nhầm footer/sidebar). Trả phần tử
       để chèn SAU: section Shopify bọc header nếu có. */
    var HDR_FALLBACK = [".section-header", ".header-section", "header-component", "sticky-header", "x-header",
        "#shopify-section-header", ".shopify-section-group-header-group header", "header[role=banner]", "header"];
    function findHeader() {
        var list = (B.hdr ? B.hdr.split(",") : []).concat(HDR_FALLBACK);
        for (var i = 0; i < list.length; i++) {
            var s = String(list[i]).trim();
            if (!s) continue;
            var el = null;
            try { el = D.querySelector(s); } catch (e) { el = null; }
            if (!el || !el.getClientRects().length) continue;
            var r = el.getBoundingClientRect();
            if (r.height <= 0 || r.top + window.pageYOffset > 400) continue;
            /* chèn sau CẢ section Shopify bọc header (section header có thể sticky — thanh nằm ngoài, cuộn theo trang) */
            var sec = el.closest ? el.closest(".shopify-section") : null;
            return sec || el;
        }
        return null;
    }

    /* Chèn thanh đỉnh trang: trong dòng chảy (đầu <body>) hoặc nổi (fixed) khi có hẹn giờ. */
    function placeTop(w) {
        var timed = isTimed(cfgOf(w));
        var el = buildBar(w, "navi-cmp-pbar--top" + (timed ? " navi-cmp-pbar--float" : ""));
        if (!el) return;
        D.body.insertBefore(el, D.body.firstChild);
        if (timing(el, w)) watchViews(el);
    }

    /* Chèn thanh dưới header (chờ header tối đa 10 s, không thấy → đỉnh trang). Có hẹn giờ → khung cao 0 + thanh absolute
       (nổi đè ngay dưới header, không đẩy nội dung). */
    function placeHeader(w) {
        var done = false, mo = null, to = 0;
        var tryPlace = function (final) {
            if (done) return;
            var h = findHeader();
            if (!h && !final) return;
            done = true;
            if (mo) mo.disconnect();
            clearTimeout(to);
            if (!h) { placeTop(w); return; }
            var timed = isTimed(cfgOf(w));
            var el = buildBar(w, "navi-cmp-pbar--header" + (timed ? " navi-cmp-pbar--abs" : ""));
            if (!el) return;
            var node = el;
            if (timed) {
                node = D.createElement("div");
                node.className = "navi-cmp-phold";
                node.appendChild(el);
                for (var k = 0; k < ticks.length; k++) if (ticks[k].el === el) ticks[k].rm = node;
            }
            h.parentNode.insertBefore(node, h.nextSibling);
            if (timing(el, w)) watchViews(el);
        };
        tryPlace(false);
        if (done) return;
        if (window.MutationObserver) {
            mo = new MutationObserver(function () { tryPlace(false); });
            mo.observe(D.documentElement, { childList: true, subtree: true });
        }
        var waitLoad = function () { setTimeout(function () { tryPlace(false); }, 50); };
        if (D.readyState !== "complete") window.addEventListener("load", waitLoad, { once: true });
        to = setTimeout(function () { tryPlace(true); }, 10000);
    }

    function placeSide(w, side) {
        var o = buildSide(w, side);
        if (!o) return;
        D.body.appendChild(o.wrap);
        avoidSlideTrigger(o.wrap, side);
        setTimeout(function () { avoidSlideTrigger(o.wrap, side); }, 2500);   /* nút Slide có thể vẽ sau */
        if (timing(o.el, w)) watchViews(o.el);
        else o.wrap.parentNode.removeChild(o.wrap);
    }

    function run() {
        ensureCss();
        var wins = B.wins || {};
        /* ✕ trong phiên → bỏ hẳn (0 DOM) trước khi vẽ */
        var open = function (spot) {
            var w = wins[spot];
            return w && !C._isClosed(C._id(w.c["id"]), C._id(w.t["id"])) ? w : null;
        };
        var w;
        if ((w = open("page:header"))) placeHeader(w);
        if ((w = open("page:top"))) placeTop(w);
        if ((w = open("page:left"))) placeSide(w, "left");
        if ((w = open("page:right"))) placeSide(w, "right");
    }

    try {
        if (D.body) run();
        else D.addEventListener("DOMContentLoaded", function () { try { run(); } catch (e) {} }, { once: true });
    } catch (e) {}

    /* test Node: cầu nối giữ tham chiếu hàm nội bộ */
    B._t = { fmtLeft: fmtLeft, hrefOf: hrefOf, isTimed: isTimed, findHeader: findHeader, CSS: CSS };
})(typeof window !== "undefined" ? window.naviCmpPageBridge : null);
