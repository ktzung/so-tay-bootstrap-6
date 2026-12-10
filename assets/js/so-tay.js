/* ============================================================================
   Sổ tay Bootstrap 6 — tương tác trang
   Không phụ thuộc mạng: highlight.js, phông chữ và Bootstrap đều nằm trong assets/.
   ========================================================================== */
(function () {
  "use strict";

  var html = document.documentElement;

  /* ── 1. Giao diện sáng / tối / theo hệ thống ─────────────────────────── */

  var BIEN_TUONG = ["light", "dark", "auto"];

  function uu_the() {
    try {
      var t = localStorage.getItem("st-theme");
      return BIEN_TUONG.indexOf(t) >= 0 ? t : "auto";
    } catch (e) {
      return "auto";
    }
  }

  function dang_sang() {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function ap_dung(t) {
    html.setAttribute("data-bs-theme", t === "auto" ? dang_sang() : t);
    html.setAttribute("data-st-theme-pref", t);
  }

  window
    .matchMedia("(prefers-color-scheme: dark)")
    .addEventListener("change", function () {
      if (uu_the() === "auto") ap_dung("auto");
    });

  document.addEventListener("DOMContentLoaded", function () {
    var pref = uu_the();
    ap_dung(pref);

    document.querySelectorAll("[data-st-menu]").forEach(function (menu) {
      var btn = menu.querySelector("[data-st-menu-btn]");
      if (!btn) return;
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        var mo = menu.classList.toggle("is-open");
        btn.setAttribute("aria-expanded", mo ? "true" : "false");
      });
      menu.querySelectorAll("[data-st-theme-value]").forEach(function (item) {
        if (item.getAttribute("data-st-theme-value") === pref) item.classList.add("is-active");
        item.addEventListener("click", function () {
          var t = item.getAttribute("data-st-theme-value");
          try {
            localStorage.setItem("st-theme", t);
          } catch (e) {}
          menu.querySelector(".is-active") && menu.querySelector(".is-active").classList.remove("is-active");
          item.classList.add("is-active");
          requestAnimationFrame(function () {
            ap_dung(t);
            do_sang();
          });
          menu.classList.remove("is-open");
          btn.setAttribute("aria-expanded", "false");
        });
      });
      document.addEventListener("click", function () {
        menu.classList.remove("is-open");
        btn.setAttribute("aria-expanded", "false");
      });
    });
  });

  function do_sang() {
    var pref = uu_the();
    var icon = document.querySelector(".st-icon-active use");
    if (icon) icon.setAttribute("href", "#st-i-" + pref);
  }

  /* ── 2. Sidebar trên màn hẹp ─────────────────────────────────────────── */

  document.addEventListener("DOMContentLoaded", function () {
    var sidebar = document.getElementById("st-sidebar");
    var scrim = document.getElementById("st-scrim");
    var btn = document.getElementById("st-menu-btn");
    if (!sidebar || !btn) return;

    function dong() {
      sidebar.classList.remove("is-open");
      if (scrim) scrim.hidden = true;
      btn.setAttribute("aria-expanded", "false");
    }
    btn.addEventListener("click", function () {
      var mo = sidebar.classList.toggle("is-open");
      if (scrim) scrim.hidden = !mo;
      btn.setAttribute("aria-expanded", mo ? "true" : "false");
    });
    if (scrim) scrim.addEventListener("click", dong);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") dong();
    });
    sidebar.addEventListener("click", function (e) {
      // Drawer đóng sau mỗi cú bấm ở hai hoàn cảnh: màn hẹp (vốn có) VÀ trang bàn dựng
      // (`layout: tron`), nơi drawer được bật ở MỌI bề rộng — nếu chỉ đếm innerWidth thì
      // ở 1440px chọn xong khối nào drawer cũng nằm đè lên sân khấu.
      if (e.target.closest("a") && (window.innerWidth < 1024 || document.body.classList.contains("st-body--tron"))) dong();
    });
  });

  /* ── 3. Thanh tiến độ đọc + scrollspy mục lục cạnh trang ─────────────── */

  document.addEventListener("DOMContentLoaded", function () {
    var thanh = document.getElementById("st-progress-bar");
    var main = document.getElementById("st-chinh");
    if (thanh && main) {
      var Tinh = function () {
        var dai = main.offsetHeight - window.innerHeight;
        var da = Math.min(Math.max(-main.getBoundingClientRect().top, 0), Math.max(dai, 1));
        thanh.style.width = (dai > 0 ? (da / dai) * 100 : 0) + "%";
      };
      window.addEventListener("scroll", Tinh, { passive: true });
      window.addEventListener("resize", Tinh);
      Tinh();
    }

    var links = Array.prototype.slice.call(document.querySelectorAll(".st-toc__link"));
    if (!links.length) return;
    var map = {};
    links.forEach(function (a) {
      var id = a.getAttribute("href").slice(1);
      var el = document.getElementById(id);
      if (el) map[id] = { el: el, link: a };
    });
    var ids = Object.keys(map);
    var capNhat = function () {
      var goc = window.scrollY + 110;
      var chot = ids[0];
      ids.forEach(function (id) {
        if (map[id].el.offsetTop <= goc) chot = id;
      });
      links.forEach(function (a) {
        a.classList.toggle("is-active", a === (map[chot] && map[chot].link));
      });
    };
    window.addEventListener("scroll", capNhat, { passive: true });
    capNhat();
  });

  /* ── 4. Khối mã tĩnh: highlight, chip ngôn ngữ, nút chép ──────────────── */

  var TEN_NGON_NGU = {
    xml: "HTML", html: "HTML", css: "CSS", scss: "SCSS", sass: "Sass",
    javascript: "JS", js: "JS", typescript: "TS", json: "JSON",
    bash: "Shell", shell: "Shell", sh: "Shell", text: "Text",
  };

  function danh_dau(root) {
    if (!window.hljs) return;
    root.querySelectorAll("pre > code").forEach(function (block) {
      if (block.dataset.daDanhDau) return;
      block.dataset.daDanhDau = "1";
      var lop = (block.className.match(/language-([\w-]+)/) || [])[1] || "text";
      try {
        window.hljs.highlightElement(block);
      } catch (e) {}
      var pre = block.parentElement;
      if (!pre.closest(".st-article")) return;
      pre.style.position = "relative";
      var chip = document.createElement("span");
      chip.className = "st-codelang";
      chip.textContent = TEN_NGON_NGU[lop] || lop.toUpperCase();
      pre.appendChild(chip);

      var nut = document.createElement("button");
      nut.type = "button";
      nut.className = "st-copy";
      nut.textContent = "Chép";
      nut.addEventListener("click", function () {
        chep(block.textContent).then(function (ok) {
          nut.textContent = ok ? "Đã chép" : "Bôi thủ công";
          nut.classList.add("is-done");
          setTimeout(function () {
            nut.textContent = "Chép";
            nut.classList.remove("is-done");
          }, 1600);
        });
      });
      pre.appendChild(nut);
    });
  }

  function chep(van) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(van).then(
        function () {
          return true;
        },
        function () {
          return chep_alt(van);
        }
      );
    }
    return Promise.resolve(chep_alt(van));
  }

  function chep_alt(van) {
    var ta = document.createElement("textarea");
    ta.value = van;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:-1000px";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {}
    ta.remove();
    return ok;
  }

  /* ── 5. Khung demo trực tiếp ─────────────────────────────────────────── */

  function khoi_dong_demo(root) {
    root.querySelectorAll("[data-st-demo]").forEach(function ( widget, i ) {
      if (widget.dataset.daKhoiDong) return;
      widget.dataset.daKhoiDong = "1";

      var src = widget.querySelector(".st-demo__src");
      var canvas = widget.querySelector(".st-demo__canvas");
      var luu_so = widget.querySelector(".st-demo__ln");
      var goc = src.value;

      function ve() {
        canvas.innerHTML = src.value;
      }
      function so_dong() {
        var n = src.value.split("\n").length;
        var chuoi = [];
        for (var k = 1; k <= n; k++) chuoi.push(k);
        luu_so.textContent = chuoi.join("\n");
      }
      function tu_vong() {
        src.style.height = "auto";
        src.style.height = Math.min(Math.max(src.scrollHeight, 96), 420) + "px";
      }

      ve();
      so_dong();
      tu_vong();

      src.addEventListener("input", function () {
        ve();
        so_dong();
        tu_vong();
        widget.classList.toggle("is-dirty", src.value !== goc);
      });
      src.addEventListener("scroll", function () {
        luu_so.style.transform = "translateY(" + -src.scrollTop + "px)";
      });
      src.addEventListener("keydown", function (e) {
        if (e.key === "Tab") {
          e.preventDefault();
          var vi = src.selectionStart;
          src.value = src.value.slice(0, vi) + "  " + src.value.slice(src.selectionEnd);
          src.selectionStart = src.selectionEnd = vi + 2;
          src.dispatchEvent(new Event("input"));
        }
      });

      widget.querySelectorAll("[data-mode]").forEach(function (nut) {
        if (nut.tagName !== "BUTTON") return;
        nut.addEventListener("click", function () {
          widget.setAttribute("data-mode", nut.getAttribute("data-mode"));
          widget.querySelectorAll(".st-demo__mode").forEach(function (b) {
            b.classList.toggle("is-on", b === nut);
          });
        });
      });
      var che_do = widget.getAttribute("data-mode") || "split";
      var nut_mo = widget.querySelector('.st-demo__mode[data-mode="' + che_do + '"]');
      if (nut_mo) nut_mo.classList.add("is-on");

      var do_rong = widget.querySelector(".st-demo__width");
      if (do_rong)
        do_rong.addEventListener("change", function () {
          canvas.style.maxWidth = do_rong.value ? do_rong.value + "px" : "";
        });

      widget.querySelectorAll("[data-act]").forEach(function (nut) {
        nut.addEventListener("click", function () {
          var vien = nut.getAttribute("data-act");
          if (vien === "reset") {
            src.value = goc;
            widget.classList.remove("is-dirty");
            ve();
            so_dong();
            tu_vong();
          } else if (vien === "copy") {
            chep(src.value).then(function (ok) {
              nut.textContent = ok ? "Đã chép" : "Bôi thủ công";
              nut.classList.add("is-done");
              setTimeout(function () {
                nut.textContent = "Chép";
                nut.classList.remove("is-done");
              }, 1600);
            });
          }
        });
      });
    });
  }

  /* ── 6. Tìm kiếm ─────────────────────────────────────────────────────── */

  /* Bỏ dấu tiếng Việt nhưng GIỮ NGUYÊN ĐỘ DÀI chuỗi, để chỉ số tìm được
     dùng lại đúng trên văn bản gốc khi tô sáng <mark>. */
  var BAN_CHU = Object.create(null);

  function kh_dau(s) {
    var ra = "";
    s = String(s);
    for (var i = 0; i < s.length; i++) {
      var c = s.charAt(i);
      var chuan = BAN_CHU[c];
      if (chuan === undefined) {
        var tach = c.normalize("NFD").replace(/[\u0300-\u036f]/g, "").charAt(0);
        chuan = tach ? tach.toLowerCase() : c.toLowerCase();
        if (chuan.length !== 1) chuan = c.toLowerCase();
        BAN_CHU[c] = chuan;
      }
      ra += chuan;
    }
    return ra;
  }

  var chi_muc = null;

  function lap_chi_muc() {
    if (chi_muc || !window.ST_DATA) return chi_muc;
    chi_muc = window.ST_DATA.chi_muc.map(function (e) {
      return {
        goc: e,
        t: kh_dau(e.t),
        d: kh_dau(e.d),
        h: kh_dau((e.h || []).join(" ")),
        c: (e.c || []).map(function (x) {
          return x.toLowerCase();
        }),
        x: kh_dau(e.x || ""),
      };
    });
    return chi_muc;
  }

  function tim(q) {
    var danh = lap_chi_muc();
    var k = kh_dau(q).trim();
    if (!k) return [];
    var tu = k.split(/\s+/);
    var ra = [];
    danh.forEach(function (e) {
      var diem = 0;
      tu.forEach(function (w) {
        var dap = 0;
        if (e.c.indexOf(w) >= 0) dap += 90;
        else if (e.c.some(function (c) { return c.indexOf(w) === 0; })) dap += 60;
        else if (e.c.some(function (c) { return c.indexOf(w) >= 0; })) dap += 34;
        if (e.t.indexOf(w) >= 0) dap += e.t.indexOf(w) === 0 ? 46 : 30;
        if (e.h.indexOf(w) >= 0) dap += 16;
        if (e.d.indexOf(w) >= 0) dap += 10;
        if (e.x.indexOf(w) >= 0) dap += 4;
        if (!dap) dap = -1e9;
        diem += dap;
      });
      if (diem > -1e8 && diem > 0) ra.push({ e: e, diem: diem });
    });
    return ra.sort(function (a, b) { return b.diem - a.diem; }).slice(0, 9);
  }

  function noi_bo_tu(s, k) {
    if (!k) return s;
    var quy = kh_dau(s);
    var ra = "";
    var i = 0;
    while (i < s.length) {
      var vi = quy.indexOf(k, i);
      if (vi < 0) {
        ra += s.slice(i);
        break;
      }
      ra += s.slice(i, vi) + "<mark>" + s.slice(vi, vi + k.length) + "</mark>";
      i = vi + k.length;
    }
    return ra;
  }

  document.addEventListener("DOMContentLoaded", function () {
    var hop = document.getElementById("st-search");
    if (!hop) return;
    var o = document.getElementById("st-q");
    var danh_sach = document.getElementById("st-results");
    var moi = document.getElementById("st-search-open");
    var dan = -1;

    function mo() {
      hop.hidden = false;
      document.body.style.overflow = "hidden";
      setTimeout(function () {
        o.focus();
        o.select();
      }, 30);
    }
    function dong() {
      hop.hidden = true;
      document.body.style.overflow = "";
    }

    if (moi) moi.addEventListener("click", mo);
    hop.addEventListener("click", function (e) {
      if (e.target === hop) dong();
    });
    document.addEventListener("keydown", function (e) {
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName))) {
        e.preventDefault();
        mo();
      } else if (e.key === "Escape" && !hop.hidden) {
        dong();
      } else if (!hop.hidden && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
        e.preventDefault();
        var ket = danh_sach.querySelectorAll(".st-result");
        if (!ket.length) return;
        dan = (dan + (e.key === "ArrowDown" ? 1 : -1) + ket.length) % ket.length;
        ket.forEach(function (x, j) {
          x.classList.toggle("is-sel", j === dan);
        });
        ket[dan].scrollIntoView({ block: "nearest" });
      } else if (!hop.hidden && e.key === "Enter") {
        var chon = danh_sach.querySelector(".st-result.is-sel a") || danh_sach.querySelector(".st-result a");
        if (chon) location.href = chon.getAttribute("href");
      }
    });

    o.addEventListener("input", function () {
      var q = o.value.trim();
      dan = 0;
      if (!q) {
        danh_sach.innerHTML = "";
        return;
      }
      var ket = tim(kh_dau(q)).map(function (r) { return r.e.goc; });
      if (!ket.length) {
        danh_sach.innerHTML = '<li class="st-empty">Không thấy trang nào khớp “' + q.replace(/[<>&]/g, "") + '”.</li>';
        return;
      }
      var kq = kh_dau(q);
      danh_sach.innerHTML = ket
        .map(function (e) {
          var lop = (e.c || [])
            .filter(function (c) { return c.indexOf(kq) >= 0; })
            .slice(0, 5)
            .map(function (c) { return "<code>" + c + "</code>"; })
            .join("");
          return (
            '<li class="st-result"><a href="' + e.u + '" style="--st-rc:' + e.m + '">' +
            '<span class="st-result__top">' +
            '<span class="st-result__grp">' + e.n + "</span>" +
            '<span class="st-result__title">' + noi_bo_tu(e.t, kq) + "</span>" +
            (e.moi ? '<span class="st-tag-new">mới</span>' : "") +
            "</span>" +
            '<span class="st-result__desc">' + noi_bo_tu(e.d, kq) + "</span>" +
            (lop ? '<span class="st-result__lop">' + lop + "</span>" : "") +
            "</a></li>"
          );
        })
        .join("");
      var dau = danh_sach.querySelector(".st-result");
      if (dau) dau.classList.add("is-sel");
    });
  });

  /* ── 7. Hiện dần khi cuộn + khởi động chung ──────────────────────────── */

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll(".st-home__card, .st-shift__grid article, .st-home__main .st-prose > *").forEach(function (el) {
      el.classList.add("st-reveal");
    });
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(
        function (vao) {
          vao.forEach(function (x) {
            if (x.isIntersecting) {
              x.target.classList.add("is-in");
              io.unobserve(x.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.06 }
      );
      document.querySelectorAll(".st-reveal").forEach(function (el) {
        io.observe(el);
      });
    } else {
      document.querySelectorAll(".st-reveal").forEach(function (el) {
        el.classList.add("is-in");
      });
    }

    do_sang();
    danh_dau(document);
    khoi_dong_demo(document);
  });
})();
