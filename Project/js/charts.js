// Canvas-ზე აგებული მაღალი გარჩევადობის გრაფიკები (გარე ბიბლიოთეკების გარეშე)

function prepareHiDpiCanvas(canvas, logicalW, logicalH) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const targetW = Math.round(logicalW * dpr);
  const targetH = Math.round(logicalH * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w: logicalW, h: logicalH };
}

function niceMax(val, fallback) {
  if (!val || val <= 0) return fallback;
  const pow = Math.pow(10, Math.floor(Math.log10(val)));
  const norm = val / pow;
  let nice;
  if (norm <= 1.2) nice = 1.2;
  else if (norm <= 1.5) nice = 1.5;
  else if (norm <= 2) nice = 2;
  else if (norm <= 3) nice = 3;
  else if (norm <= 5) nice = 5;
  else if (norm <= 8) nice = 8;
  else nice = 10;
  return nice * pow;
}

function formatAxisNum(val) {
  if (val === 0) return "0";
  if (val >= 100) return Math.round(val).toString();
  if (val >= 10) return val.toFixed(1);
  if (val >= 1) return val.toFixed(2).replace(/\.00$/, "");
  return val.toFixed(3).replace(/0+$/, "").replace(/\.$/, "");
}

// 1. ლაბორატორიის რეალური დროის გრაფიკი: m(t) და/ან V(t)
function drawLabLiveChart(canvas, history, exp) {
  const { ctx, w, h } = prepareHiDpiCanvas(canvas, 440, 320);
  ctx.clearRect(0, 0, w, h);

  const hasSecond = Boolean(exp.anodeSpec && exp.id !== "jewelry");
  const dualAxis = hasSecond && exp.primaryMode === "mixed";

  const pad = { left: 56, right: dualAxis ? 56 : 22, top: 38, bottom: 44 };
  const plotW = w - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;

  // ფონი და ჩარჩო
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, w, h);

  // დროის მასშტაბი
  const lastT = history.length > 0 ? history[history.length - 1].t : 0;
  const useMinutes = lastT >= 180;
  const maxT = Math.max(useMinutes ? 180 : 30, niceMax(lastT * 1.15, 30));

  // Y ღერძის მაქსიმუმი
  let maxY1 = 0;
  let maxY2 = 0;
  for (const pt of history) {
    if (pt.y1 > maxY1) maxY1 = pt.y1;
    if (hasSecond && pt.y2 > maxY2) maxY2 = pt.y2;
  }

  if (!dualAxis && hasSecond) {
    const shared = Math.max(maxY1, maxY2);
    maxY1 = niceMax(shared * 1.15, exp.primaryMode === "gas" ? 10 : 0.5);
    maxY2 = maxY1;
  } else {
    maxY1 = niceMax(maxY1 * 1.15, exp.cathodeSpec.type === "mass" ? 0.5 : 10);
    if (hasSecond) {
      maxY2 = niceMax(maxY2 * 1.15, exp.anodeSpec.type === "mass" ? 0.5 : 10);
    }
  }

  // ჰორიზონტალური ბადე
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 1;
  ctx.font = "11px sans-serif";
  ctx.fillStyle = "#4b6584";
  for (let i = 0; i <= 4; i++) {
    const y = pad.top + (plotH * i) / 4;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(pad.left + plotW, y);
    ctx.stroke();

    const val1 = maxY1 * (1 - i / 4);
    ctx.textAlign = "right";
    ctx.fillText(formatAxisNum(val1), pad.left - 8, y + 4);

    if (dualAxis) {
      const val2 = maxY2 * (1 - i / 4);
      ctx.textAlign = "left";
      ctx.fillStyle = exp.anodeSpec.color;
      ctx.fillText(formatAxisNum(val2), pad.left + plotW + 6, y + 4);
      ctx.fillStyle = "#4b6584";
    }
  }

  // ვერტიკალური ბადე
  for (let i = 0; i <= 4; i++) {
    const x = pad.left + (plotW * i) / 4;
    ctx.beginPath();
    ctx.moveTo(x, pad.top);
    ctx.lineTo(x, pad.top + plotH);
    ctx.stroke();

    const tVal = (maxT * i) / 4;
    ctx.textAlign = "center";
    ctx.fillText(useMinutes ? `${(tVal / 60).toFixed(1)}` : `${Math.round(tVal)}`, x, pad.top + plotH + 17);
  }

  // ღერძები
  ctx.strokeStyle = "#64748b";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(pad.left, pad.top);
  ctx.lineTo(pad.left, pad.top + plotH);
  ctx.lineTo(pad.left + plotW, pad.top + plotH);
  ctx.stroke();

  // X ღერძის სათაური
  ctx.fillStyle = "#0f2537";
  ctx.font = "bold 11.5px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(useMinutes ? "დრო t (წუთი)" : "დრო t (წამი)", pad.left + plotW / 2, h - 8);

  // Y ღერძის სათაური
  ctx.save();
  ctx.translate(15, pad.top + plotH / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = exp.cathodeSpec.color;
  ctx.fillText(exp.cathodeSpec.name, 0, 0);
  ctx.restore();

  if (dualAxis) {
    ctx.save();
    ctx.translate(w - 13, pad.top + plotH / 2);
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = exp.anodeSpec.color;
    ctx.fillText(exp.anodeSpec.name, 0, 0);
    ctx.restore();
  }

  // ლეგენდა ზემოთ
  ctx.font = "bold 11.5px sans-serif";
  ctx.textAlign = "left";
  ctx.fillStyle = exp.cathodeSpec.color;
  ctx.fillRect(pad.left, 13, 12, 4);
  ctx.fillText(exp.cathodeSpec.name, pad.left + 17, 19);

  if (hasSecond) {
    const offset = pad.left + 135;
    ctx.fillStyle = exp.anodeSpec.color;
    ctx.fillRect(offset, 13, 12, 4);
    ctx.fillText(exp.anodeSpec.name, offset + 17, 19);
  }

  // მრუდების დახატვა
  if (history.length === 0) {
    ctx.fillStyle = "#64748b";
    ctx.font = "13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("ჩართე ელექტროლიზი გრაფიკის ასაგებად", pad.left + plotW / 2, pad.top + plotH / 2);
    return;
  }

  function plotSeries(key, maxY, color, dashed) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.6;
    if (dashed) ctx.setLineDash([5, 4]);
    ctx.beginPath();
    history.forEach((pt, idx) => {
      const px = pad.left + (pt.t / maxT) * plotW;
      const py = pad.top + plotH - (pt[key] / maxY) * plotH;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
    ctx.restore();

    const last = history[history.length - 1];
    const lx = pad.left + (last.t / maxT) * plotW;
    const ly = pad.top + plotH - (last[key] / maxY) * plotH;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(lx, ly, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // მსუბუქი შევსება პირველი მრუდის ქვეშ
  ctx.save();
  ctx.beginPath();
  history.forEach((pt, idx) => {
    const px = pad.left + (pt.t / maxT) * plotW;
    const py = pad.top + plotH - (pt.y1 / maxY1) * plotH;
    if (idx === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  const lastPt = history[history.length - 1];
  ctx.lineTo(pad.left + (lastPt.t / maxT) * plotW, pad.top + plotH);
  ctx.lineTo(pad.left, pad.top + plotH);
  ctx.closePath();
  ctx.fillStyle = "rgba(11, 110, 253, 0.08)";
  ctx.fill();
  ctx.restore();

  plotSeries("y1", maxY1, exp.cathodeSpec.color, false);
  if (hasSecond) {
    plotSeries("y2", maxY2, exp.anodeSpec.color, false);
  }
}

// 2. ფარადეის კანონის შედარებითი გრაფიკი (ამოცანების გვერდი)
function drawFaradayComparisonChart(canvas, currentA, activeKey, targetTimeSec) {
  const { ctx, w, h } = prepareHiDpiCanvas(canvas, 680, 320);
  ctx.clearRect(0, 0, w, h);

  const metals = [
    { key: "108|1|ვერცხლი (Ag)", label: "Ag (M=108, n=1)", M: 108, n: 1, color: "#0b6efd" },
    { key: "197|3|ოქრო (Au³⁺)", label: "Au (M=197, n=3)", M: 197, n: 3, color: "#d97706" },
    { key: "64|2|სპილენძი (Cu)", label: "Cu (M=64, n=2)", M: 64, n: 2, color: "#c2410c" },
    { key: "27|3|ალუმინი (Al)", label: "Al (M=27, n=3)", M: 27, n: 3, color: "#475569" }
  ];

  const targetMin = Math.max(1, targetTimeSec / 60);
  const maxMin = Math.max(40, niceMax(targetMin * 1.25, 40));

  // მაქსიმალური მასა ყველა მეტალისთვის (ყოველთვის Ag ლიდერობს, რადგან M/n = 108)
  const maxQ = currentA * maxMin * 60;
  const maxMassRaw = (108 * maxQ) / (1 * FARADAY);
  const maxMass = niceMax(maxMassRaw * 1.08, 2);

  const pad = { left: 60, right: 24, top: 44, bottom: 46 };
  const plotW = w - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, w, h);

  // ბადე
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 1;
  ctx.font = "11.5px sans-serif";
  ctx.fillStyle = "#4b6584";
  for (let i = 0; i <= 5; i++) {
    const y = pad.top + (plotH * i) / 5;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(pad.left + plotW, y);
    ctx.stroke();
    ctx.textAlign = "right";
    ctx.fillText(formatAxisNum(maxMass * (1 - i / 5)), pad.left - 8, y + 4);
  }

  for (let i = 0; i <= 5; i++) {
    const x = pad.left + (plotW * i) / 5;
    ctx.beginPath();
    ctx.moveTo(x, pad.top);
    ctx.lineTo(x, pad.top + plotH);
    ctx.stroke();
    ctx.textAlign = "center";
    ctx.fillText(`${Math.round((maxMin * i) / 5)} წთ`, x, pad.top + plotH + 18);
  }

  // ღერძები
  ctx.strokeStyle = "#64748b";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(pad.left, pad.top);
  ctx.lineTo(pad.left, pad.top + plotH);
  ctx.lineTo(pad.left + plotW, pad.top + plotH);
  ctx.stroke();

  ctx.fillStyle = "#0f2537";
  ctx.font = "bold 12px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`დრო t (წუთი) — დენის ძალა I = ${currentA.toFixed(1)} A`, pad.left + plotW / 2, h - 8);

  ctx.save();
  ctx.translate(16, pad.top + plotH / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText("გამოყოფილი მასა m (გ)", 0, 0);
  ctx.restore();

  // ლეგენდა ზემოთ
  let lx = pad.left;
  ctx.font = "bold 11.5px sans-serif";
  ctx.textAlign = "left";
  metals.forEach((m) => {
    const isActive = m.key === activeKey;
    ctx.fillStyle = m.color;
    ctx.fillRect(lx, 14, 14, isActive ? 5 : 3);
    ctx.fillText(m.label, lx + 18, 20);
    lx += 150;
  });

  // წრფეები
  metals.forEach((m) => {
    const isActive = m.key === activeKey;
    const endMass = (m.M * currentA * maxMin * 60) / (m.n * FARADAY);
    const x0 = pad.left;
    const y0 = pad.top + plotH;
    const x1 = pad.left + plotW;
    const y1 = pad.top + plotH - (endMass / maxMass) * plotH;

    ctx.save();
    ctx.strokeStyle = m.color;
    ctx.lineWidth = isActive ? 3.5 : 1.8;
    ctx.globalAlpha = isActive ? 1 : 0.65;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    ctx.restore();

    if (isActive && targetTimeSec > 0) {
      const mVal = (m.M * currentA * targetTimeSec) / (m.n * FARADAY);
      const px = pad.left + (targetMin / maxMin) * plotW;
      const py = pad.top + plotH - (mVal / maxMass) * plotH;

      // პუნქტირი ღერძებამდე
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = m.color;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(px, pad.top + plotH);
      ctx.lineTo(px, py);
      ctx.lineTo(pad.left, py);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = m.color;
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.stroke();

      const badge = `${mVal.toFixed(2)} გ`;
      ctx.fillStyle = "#0f2537";
      ctx.font = "bold 12px sans-serif";
      ctx.textAlign = px > pad.left + plotW * 0.72 ? "right" : "left";
      ctx.fillText(badge, px + (px > pad.left + plotW * 0.72 ? -10 : 10), Math.max(pad.top + 16, py - 8));
    }
  });
}

// 3. თეორიის გვერდი: კათიონების განმუხტვის რიგი (სტანდარტული პოტენციალი E⁰)
function drawReductionSeriesChart(canvas) {
  const { ctx, w, h } = prepareHiDpiCanvas(canvas, 680, 320);
  ctx.clearRect(0, 0, w, h);

  const pad = { left: 95, right: 28, top: 36, bottom: 38 };
  const plotW = w - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, w, h);

  const minE = -3.2;
  const maxE = 1.8;
  const zeroX = pad.left + ((0 - minE) / (maxE - minE)) * plotW;

  // მარცხენა და მარჯვენა ზონების ფონი
  ctx.fillStyle = "rgba(245, 158, 11, 0.08)";
  ctx.fillRect(pad.left, pad.top, zeroX - pad.left, plotH);
  ctx.fillStyle = "rgba(16, 185, 129, 0.08)";
  ctx.fillRect(zeroX, pad.top, pad.left + plotW - zeroX, plotH);

  // ზონების წარწერები
  ctx.font = "bold 11.5px sans-serif";
  ctx.fillStyle = "#b45309";
  ctx.textAlign = "center";
  ctx.fillText("წყალხსნარში კათოდზე გამოიყოფა H₂", (pad.left + zeroX) / 2, 22);
  ctx.fillStyle = "#15803d";
  ctx.fillText("კათოდზე აღდგება მეტალი", (zeroX + pad.left + plotW) / 2, 22);

  // ნულოვანი ხაზი (H⁺/H₂)
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(zeroX, pad.top - 4);
  ctx.lineTo(zeroX, pad.top + plotH + 4);
  ctx.stroke();

  const rowH = plotH / REDUCTION_SERIES.length;
  REDUCTION_SERIES.forEach((item, idx) => {
    const cy = pad.top + idx * rowH + rowH / 2;
    const valX = pad.left + ((item.e0 - minE) / (maxE - minE)) * plotW;

    ctx.fillStyle = "#0f2537";
    ctx.font = "bold 12px sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(item.label, pad.left - 10, cy + 4);

    if (item.e0 !== 0) {
      const barStart = Math.min(zeroX, valX);
      const barW = Math.abs(valX - zeroX);
      ctx.fillStyle = item.e0 < 0 ? "#f59e0b" : "#0b6efd";
      ctx.fillRect(barStart, cy - 8, barW, 16);
    } else {
      ctx.fillStyle = "#334155";
      ctx.beginPath();
      ctx.arc(zeroX, cy, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#334155";
    ctx.font = "11px sans-serif";
    ctx.textAlign = item.e0 < 0 ? "right" : "left";
    const textOffset = item.e0 < 0 ? -6 : 6;
    ctx.fillText(`${item.e0 > 0 ? "+" : ""}${item.e0.toFixed(2)} V`, valX + textOffset, cy + 4);
  });

  ctx.fillStyle = "#4b6584";
  ctx.font = "bold 11.5px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("სტანდარტული აღდგენის პოტენციალი E⁰ (ვოლტი) — რაც მეტია E⁰, მით ადვილად აღდგება კათოდზე", pad.left + plotW / 2, h - 10);
}
