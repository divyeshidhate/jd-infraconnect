/* Purlin weight calculator */
{
  const $ = id => document.getElementById(id);
  const STEEL = 0.00785; // kg per mm² of section per metre of length
  const BEND = 1.644;    // strip saved per 90° bend, × thickness (inside radius = thickness)
  const names = { c: "C purlin", z: "Z purlin", a: "sheeting angle" };
  const labels = { d: ["Depth (mm)", "Leg 1 (mm)"], b: ["Flange (mm)", "Leg 2 (mm)"] };
  const fmt = (n, dp) => n.toLocaleString("en-IN", { minimumFractionDigits: dp, maximumFractionDigits: dp });

  const update = () => {
    const shape = $("shape").value;
    const angle = shape === "a";
    document.querySelector('[data-f="l"]').hidden = angle;
    for (const k of ["d", "b"]) document.querySelector(`label[for="${k}"]`).textContent = labels[k][angle ? 1 : 0];

    const [d, b, l, t, len, qty] = ["d", "b", "l", "t", "len", "qty"].map(id => Number($(id).value));
    const strip = angle ? d + b - BEND * t : d + 2 * b + 2 * l - 4 * BEND * t;
    const valid = d > 0 && b > 0 && t > 0 && len > 0 && qty > 0 && (angle || l >= 0) && strip > 0
      && t < Math.min(d, b) / 4;
    if (!valid) {
      for (const id of ["kgm", "kgp", "tot"]) $(id).textContent = "–";
      $("wmsg").textContent = "Check the sizes. Each one must be above zero, and the thickness must be much smaller than the section.";
      return;
    }
    const kgm = strip * t * STEEL;
    $("kgm").textContent = fmt(kgm, 2);
    $("kgp").textContent = fmt(kgm * len, 1);
    $("tot").textContent = fmt(kgm * len * qty, 0);
    $("wmsg").textContent = "Estimate before zinc coating. The quotation confirms the final weight.";
    const size = (angle ? [d, b, t] : [d, b, l, t]).join(" x ");
    $("wwa").href = "https://wa.me/919420176906?text=" + encodeURIComponent(
      `Hello JD Infraconnect, I would like a quotation for ${names[shape]} ${size} mm, ${len} m long, ${qty} pieces.`);
  };
  $("wcalc").addEventListener("input", update);
  $("wcalc").addEventListener("submit", e => e.preventDefault());
}
