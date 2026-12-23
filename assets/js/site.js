/* JD Infraconnect website script */
{
  const WA = "919420176906";
  const EMAIL = "jdinfraconnect@gmail.com";

  // mobile menu (off-canvas drawer)
  const btn = document.querySelector(".menu-btn");
  const nav = document.querySelector("nav.main");
  const scrim = document.querySelector(".scrim");
  const closeBtn = document.querySelector(".close-btn");
  const mq = matchMedia("(max-width: 1080px)");
  let lastFocus = null;
  const setOpen = open => {
    if (!nav) return;
    nav.classList.toggle("open", open);
    btn?.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.classList.toggle("menu-open", open);
    if (scrim) { if (open) { scrim.hidden = false; requestAnimationFrame(() => scrim.classList.add("on")); } else { scrim.classList.remove("on"); setTimeout(() => { if (!nav.classList.contains("open")) scrim.hidden = true; }, 300); } }
    if (open) { lastFocus = document.activeElement; setTimeout(() => closeBtn?.focus(), 50); }
    else if (lastFocus) { lastFocus.focus(); lastFocus = null; }
  };
  if (btn && nav) {
    nav.setAttribute("aria-hidden", mq.matches ? "true" : "false");
    btn.addEventListener("click", () => { setOpen(true); nav.setAttribute("aria-hidden", "false"); });
    closeBtn?.addEventListener("click", () => setOpen(false));
    scrim?.addEventListener("click", () => setOpen(false));
    nav.addEventListener("click", e => { if (e.target.closest("a")) setOpen(false); });
    addEventListener("keydown", e => {
      if (!nav.classList.contains("open")) return;
      if (e.key === "Escape") setOpen(false);
      if (e.key === "Tab") { // keep focus inside the drawer
        const f = [...nav.querySelectorAll("a,button")].filter(x => x.offsetParent !== null);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
    mq.addEventListener?.("change", () => { setOpen(false); nav.setAttribute("aria-hidden", mq.matches ? "true" : "false"); });
    nav.addEventListener("transitionend", () => { if (!nav.classList.contains("open") && mq.matches) nav.setAttribute("aria-hidden", "true"); });
  }

  const hd = document.querySelector("header.site");
  if (hd) { const onS = () => hd.classList.toggle("scrolled", window.scrollY > 8); addEventListener("scroll", onS, { passive: true }); onS(); }
  const started = Date.now();

  // project photos open larger in a dialog; without JS the links open the image
  const shots = [...document.querySelectorAll("a[data-lightbox]")];
  if (shots.length && window.HTMLDialogElement) {
    const box = document.createElement("dialog");
    box.className = "lightbox";
    box.setAttribute("aria-label", "Project photo");
    box.innerHTML = '<img alt=""><button type="button" class="lb-prev" aria-label="Previous photo">‹</button><button type="button" class="lb-next" aria-label="Next photo">›</button><button type="button" class="lb-close" aria-label="Close photo">×</button>';
    document.body.append(box);
    const big = box.querySelector("img");
    let at = 0;
    const go = i => {
      at = (i + shots.length) % shots.length;
      big.src = shots[at].href;
      big.alt = shots[at].querySelector("img").alt;
    };
    shots.forEach((a, i) => a.addEventListener("click", e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault(); go(i); box.showModal();
    }));
    box.querySelector(".lb-prev").addEventListener("click", () => go(at - 1));
    box.querySelector(".lb-next").addEventListener("click", () => go(at + 1));
    box.addEventListener("click", e => { if (e.target === box || e.target.closest(".lb-close")) box.close(); });
    box.addEventListener("keydown", e => {
      if (e.key === "ArrowLeft") go(at - 1);
      if (e.key === "ArrowRight") go(at + 1);
    });
  }

  const y = document.getElementById("year");
  if (y) y.textContent = String(new Date().getFullYear());

  function sessionStorageSafe(k, v) {
    try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; }
  }

  // product preselect from ?p= or #product
  const form = document.getElementById("quote-form");
  if (form) {
    const want = (location.hash || "").replace("#", "");
    const r = form.querySelector(`input[name="product"][value="${CSS.escape(want)}"]`);
    if (r) r.checked = true;

    const msg = document.getElementById("fmsg");
    const show = (cls, text) => { msg.className = "fmsg " + cls; msg.textContent = text; };

    const summary = () => {
      const d = new FormData(form);
      const lines = [
        "New enquiry from the JD Infraconnect website",
        "Name: " + (d.get("name") || ""),
        "Company: " + (d.get("company") || ""),
        "Phone: " + (d.get("phone") || ""),
        "Email: " + (d.get("email") || ""),
        "Product: " + (d.get("product") || ""),
        "Quantity: " + (d.get("quantity") || ""),
        "Size / thickness: " + (d.get("size") || ""),
        "Delivery location: " + (d.get("location") || ""),
        "Details: " + (d.get("message") || "")
      ];
      return lines.join("\n");
    };

    document.getElementById("send-wa")?.addEventListener("click", () => {
      if (!form.reportValidity()) return;
      const url = "https://wa.me/" + WA + "?text=" + encodeURIComponent(summary());
      const a = document.createElement("a");
      a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer";
      document.body.appendChild(a); a.click(); a.remove();
      show("ok", "WhatsApp is opening with your enquiry filled in. Press send there to reach our team.");
    });

    form.addEventListener("submit", async e => {
      e.preventDefault();
      if (form.querySelector(".hp input").value) return;           // honeypot: bots fill hidden field
      if (Date.now() - started < 3000) { show("err", "Please take a moment to fill in the form."); return; } // too fast to be human
      if (!form.reportValidity()) return;
      if (sessionStorageSafe("jd_last_send") && Date.now() - Number(sessionStorageSafe("jd_last_send")) < 60000) { show("err", "Your enquiry was just sent. Please wait a minute before sending another."); return; }
      const b = form.querySelector("button[type=submit]");
      b.disabled = true; b.textContent = "Sending…";
      try {
        const d = Object.fromEntries(new FormData(form));
        delete d._honey;
        d._subject = "Website enquiry: " + (d.product || "Purlins") + " – " + (d.name || "");
        d._template = "table";
        d._captcha = "false";
        for (const k of Object.keys(d)) d[k] = String(d[k]).slice(0, 2000).replace(/[<>]/g, "");
        const res = await fetch("https://formsubmit.co/ajax/" + EMAIL, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify(d)
        });
        if (!res.ok) throw new Error("bad status");
        sessionStorageSafe("jd_last_send", String(Date.now()));
        show("ok", "Thank you. Your enquiry has reached our team and we will contact you shortly.");
        form.reset();
      } catch (err) {
        show("err", "We could not send the form just now. Please use “Send on WhatsApp” or call +91 94201 76906.");
      } finally {
        b.disabled = false; b.textContent = "Submit enquiry";
      }
    });
  }
}
