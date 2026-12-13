// მთავარი აპლიკაციის ლოგიკა: ნავიგაცია, PPE, ოქმი, კალკულატორი და ქვიზი

document.addEventListener("DOMContentLoaded", () => {
  // 1. ტაბების ნავიგაცია (URL ჰეშის მხარდაჭერით GitHub Pages-ისთვის)
  const navButtons = document.querySelectorAll(".nav-btn");
  const sections = document.querySelectorAll(".section");

  function switchTab(tabId, updateHash = true) {
    if (!document.getElementById(tabId)) tabId = "home";
    navButtons.forEach((b) => b.classList.toggle("active", b.dataset.tab === tabId));
    sections.forEach((s) => s.classList.toggle("active", s.id === tabId));
    if (updateHash && window.location.hash !== `#${tabId}`) {
      history.replaceState(null, "", `#${tabId}`);
    }
    if (tabId === "theory") {
      drawReductionSeriesChart(document.getElementById("reductionChart"));
    } else if (tabId === "problems") {
      updateCalculatorAndChart();
    } else if (tabId === "lab" && window.sim) {
      window.sim.renderChart();
    }
  }

  navButtons.forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  document.querySelectorAll("[data-goto-tab]").forEach((el) => {
    el.addEventListener("click", () => {
      switchTab(el.dataset.gotoTab);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  // 2. პროექტის გვერდზე ექსპერიმენტების ბარათების გენერაცია
  const previewGrid = document.getElementById("expPreviewGrid");
  Object.values(EXPERIMENTS).forEach((exp) => {
    const card = document.createElement("div");
    card.className = "exp-preview-card";
    card.innerHTML = `
      <div>
        <h4>${exp.pill}</h4>
        <p>${exp.summary}</p>
      </div>
      <div>
        <button type="button" class="btn btn-outline btn-sm" data-launch-exp="${exp.id}">
          ლაბორატორიაში გახსნა →
        </button>
      </div>
    `;
    previewGrid.appendChild(card);
  });

  previewGrid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-launch-exp]");
    if (!btn) return;
    selectExperiment(btn.dataset.launchExp);
    switchTab("lab");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // 3. ლაბორატორიის აბების გენერაცია
  const pillsBox = document.getElementById("expPills");
  Object.values(EXPERIMENTS).forEach((exp, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `mode-pill${idx === 0 ? " active" : ""}`;
    btn.dataset.exp = exp.id;
    btn.textContent = exp.pill;
    pillsBox.appendChild(btn);
  });

  // 4. PPE უსაფრთხოება
  const ppe = { glasses: false, gloves: false, hood: false };
  const ppeGlassesBtn = document.getElementById("ppe-glasses");
  const ppeGlovesBtn = document.getElementById("ppe-gloves");
  const ppeHoodBtn = document.getElementById("ppe-hood");
  const ppeMsg = document.getElementById("ppe-msg");

  function isPpeValid(expId) {
    const exp = EXPERIMENTS[expId];
    return ppe.glasses && ppe.gloves && (!exp.needsHood || ppe.hood);
  }

  function updatePpeUI(highlightMissing = false) {
    const exp = EXPERIMENTS[sim.currentExpId];
    ppeGlassesBtn.classList.toggle("checked", ppe.glasses);
    ppeGlovesBtn.classList.toggle("checked", ppe.gloves);
    ppeHoodBtn.classList.toggle("checked", ppe.hood);

    ppeGlassesBtn.classList.toggle("required-missing", highlightMissing && !ppe.glasses);
    ppeGlovesBtn.classList.toggle("required-missing", highlightMissing && !ppe.gloves);
    ppeHoodBtn.classList.toggle("required-missing", highlightMissing && exp.needsHood && !ppe.hood);

    if (isPpeValid(sim.currentExpId)) {
      ppeMsg.className = "feedback show ok";
      ppeMsg.textContent = "ყოჩაღ! უსაფრთხოების ყველა საჭირო პირობა დაცულია — შეგიძლია ელექტროლიზი ჩართო.";
    } else if (!ppe.glasses || !ppe.gloves) {
      ppeMsg.className = highlightMissing ? "feedback show danger" : "feedback show warn";
      ppeMsg.textContent = "უსაფრთხოების მოთხოვნა: ელექტროლიზის ჩართვამდე მოირგე დამცავი სათვალე და ხელთათმანები.";
    } else if (exp.needsHood && !ppe.hood) {
      ppeMsg.className = highlightMissing ? "feedback show danger" : "feedback show warn";
      ppeMsg.textContent = exp.isMolten
        ? "ყურადღება: მაღალტემპერატურული ლღობიდან აირების გამოყოფის გამო აუცილებლად ჩართე გამწოვი კარადა!"
        : "ყურადღება: ამ ექსპერიმენტში გამოიყოფა ქლორის (Cl₂) აირი — ჩართე გამწოვი კარადა!";
    }
  }

  ppeGlassesBtn.addEventListener("click", () => {
    ppe.glasses = !ppe.glasses;
    updatePpeUI(false);
  });
  ppeGlovesBtn.addEventListener("click", () => {
    ppe.gloves = !ppe.gloves;
    updatePpeUI(false);
  });
  ppeHoodBtn.addEventListener("click", () => {
    ppe.hood = !ppe.hood;
    updatePpeUI(false);
  });

  // 5. სიმულაციის ინიციალიზაცია
  const toggleBtn = document.getElementById("toggleBtn");
  const currentSlider = document.getElementById("currentSlider");
  const timeSlider = document.getElementById("timeSlider");
  const speedSteps = [1, 10, 60, 200];

  function formatSimTime(sec) {
    const s = Math.floor(sec);
    if (s < 60) return `${s} წმ`;
    const mins = Math.floor(s / 60);
    const rem = s % 60;
    return `${mins} წთ ${rem} წმ`;
  }

  const sim = new ElectrolysisSimulation(
    document.getElementById("simCanvas"),
    document.getElementById("labChartCanvas"),
    ({ simTime, charge, y1, y2, exp }) => {
      document.getElementById("mTime").textContent = formatSimTime(simTime);
      document.getElementById("mCharge").textContent = `${charge.toFixed(1)} კლ`;
      document.getElementById("mCathode").textContent =
        charge > 0 ? `${exp.cathodeProd} (${formatSpecOutput(exp.cathodeSpec, y1)})` : exp.cathodeProd;
      document.getElementById("mAnode").textContent =
        exp.anodeSpec && charge > 0
          ? `${exp.anodeProd} (${formatSpecOutput(exp.anodeSpec, y2)})`
          : exp.anodeProd;
    }
  );
  window.sim = sim;

  function syncExpDetails(expId) {
    const exp = EXPERIMENTS[expId];
    document.getElementById("labChartTitle").textContent = exp.chartTitle;
    document.getElementById("labChartSub").textContent = exp.title;
    document.getElementById("hypoText").textContent = exp.hypo;
    document.getElementById("expDesc").textContent = exp.desc;
    document.getElementById("expEq").textContent = exp.eq;
    toggleBtn.textContent = "▶️ ელექტროლიზის ჩართვა";
    updatePpeUI(false);
  }

  function selectExperiment(expId) {
    document.querySelectorAll(".mode-pill").forEach((p) => {
      p.classList.toggle("active", p.dataset.exp === expId);
    });
    sim.setExperiment(expId);
    syncExpDetails(expId);
  }

  pillsBox.addEventListener("click", (e) => {
    const pill = e.target.closest(".mode-pill");
    if (!pill) return;
    selectExperiment(pill.dataset.exp);
  });

  currentSlider.addEventListener("input", () => {
    const val = parseFloat(currentSlider.value);
    document.getElementById("currentVal").textContent = `${val.toFixed(1)} A`;
    sim.setCurrent(val);
  });

  timeSlider.addEventListener("input", () => {
    const idx = parseInt(timeSlider.value, 10);
    const speed = speedSteps[idx] || 60;
    document.getElementById("speedVal").textContent = `${speed}x`;
    sim.setSpeed(speed);
  });

  toggleBtn.addEventListener("click", () => {
    if (!sim.running && !isPpeValid(sim.currentExpId)) {
      updatePpeUI(true);
      return;
    }
    sim.setRunning(!sim.running);
    toggleBtn.textContent = sim.running ? "⏸️ პაუზა" : "▶️ ელექტროლიზის გაგრძელება";
  });

  document.getElementById("resetBtn").addEventListener("click", () => {
    sim.reset();
    toggleBtn.textContent = "▶️ ელექტროლიზის ჩართვა";
  });

  syncExpDetails("jewelry");

  // 6. ლაბორატორიული ოქმი (ჩანაწერების შენახვა და CSV ექსპორტი)
  const logEntries = [];
  const logBody = document.getElementById("labLogBody");
  const exportCsvBtn = document.getElementById("exportCsvBtn");

  function renderLabLog() {
    if (logEntries.length === 0) {
      logBody.innerHTML = `<tr><td colspan="6" style="color: var(--muted);">ჩანაწერები ჯერ არ არის — ჩაატარე ცდა და დააჭირე „ოქმში ჩაწერას“.</td></tr>`;
      exportCsvBtn.disabled = true;
      return;
    }
    exportCsvBtn.disabled = false;
    logBody.innerHTML = logEntries
      .map(
        (row, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td>${row.expTitle}</td>
        <td>${row.current} A</td>
        <td>${row.timeStr}</td>
        <td>${row.charge} კლ</td>
        <td><strong>${row.output}</strong></td>
      </tr>
    `
      )
      .join("");
  }

  document.getElementById("saveLogBtn").addEventListener("click", () => {
    if (sim.charge <= 0) {
      ppeMsg.className = "feedback show warn";
      ppeMsg.textContent = "ოქმში ჩასაწერად ჯერ ჩართე სიმულაცია რამდენიმე წამით.";
      return;
    }
    const { exp, y1, y2 } = sim.getCurrentOutputs();
    const out1 = `${exp.cathodeSpec.name}: ${formatSpecOutput(exp.cathodeSpec, y1)}`;
    const out2 = exp.anodeSpec && exp.id !== "jewelry" ? ` | ${exp.anodeSpec.name}: ${formatSpecOutput(exp.anodeSpec, y2)}` : "";

    logEntries.push({
      expTitle: exp.pill,
      current: sim.currentA.toFixed(1),
      timeStr: formatSimTime(sim.simTime),
      charge: sim.charge.toFixed(1),
      output: out1 + out2
    });
    renderLabLog();
  });

  document.getElementById("clearLogBtn").addEventListener("click", () => {
    logEntries.length = 0;
    renderLabLog();
  });

  exportCsvBtn.addEventListener("click", () => {
    if (logEntries.length === 0) return;
    const header = ["#", "ექსპერიმენტი", "დენის ძალა (A)", "დრო", "მუხტი (კლ)", "შედეგი"];
    const lines = [header.join(",")];
    logEntries.forEach((r, i) => {
      const cells = [i + 1, `"${r.expTitle}"`, r.current, `"${r.timeStr}"`, r.charge, `"${r.output}"`];
      lines.push(cells.join(","));
    });
    const csvContent = "\uFEFF" + lines.join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "electrolysis-lab-report.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });

  renderLabLog();

  // 7. ფარადეის კალკულატორი და შედარებითი გრაფიკი
  const calcMode = document.getElementById("calcMode");
  const calcMetal = document.getElementById("calcMetal");
  const calcI = document.getElementById("calcI");
  const calcT = document.getElementById("calcT");
  const calcTargetM = document.getElementById("calcTargetM");
  const calcTimeField = document.getElementById("calcTimeField");
  const calcMassField = document.getElementById("calcMassField");
  const calcResult = document.getElementById("calcResult");
  const faradayChartCanvas = document.getElementById("faradayChart");

  function updateCalcModeVisibility() {
    const mode = calcMode.value;
    calcTimeField.style.display = mode === "mass" ? "block" : "none";
    calcMassField.style.display = mode === "time" ? "block" : "none";
  }

  function updateCalculatorAndChart() {
    const selectedKey = calcMetal.value;
    const [mStr, nStr, name] = selectedKey.split("|");
    const M = parseFloat(mStr);
    const n = parseFloat(nStr);
    const I = parseFloat(calcI.value);
    const mode = calcMode.value;

    if (isNaN(I) || I <= 0) {
      calcResult.className = "feedback show warn";
      calcResult.textContent = "შეიყვანე დადებითი დენის ძალა (I > 0).";
      return;
    }

    if (mode === "mass") {
      const t = parseFloat(calcT.value);
      if (isNaN(t) || t <= 0) {
        calcResult.className = "feedback show warn";
        calcResult.textContent = "შეიყვანე დადებითი დრო წამებში (t > 0).";
        return;
      }
      const Q = I * t;
      const mass = (M * Q) / (n * FARADAY);
      calcResult.className = "feedback show ok";
      calcResult.innerHTML = `მუხტი Q = ${Q.toFixed(1)} კლ. გამოყოფილი ნივთიერების მასა (${name}): <strong>${mass.toFixed(3)} გ</strong>.`;
      drawFaradayComparisonChart(faradayChartCanvas, I, selectedKey, t);
    } else {
      const targetM = parseFloat(calcTargetM.value);
      if (isNaN(targetM) || targetM <= 0) {
        calcResult.className = "feedback show warn";
        calcResult.textContent = "შეიყვანე დადებითი სამიზნე მასა გრამებში (m > 0).";
        return;
      }
      const Q = (targetM * n * FARADAY) / M;
      const t = Q / I;
      calcResult.className = "feedback show ok";
      calcResult.innerHTML = `${targetM.toFixed(2)} გ ${name}-ის მისაღებად ${I.toFixed(1)} A დენით საჭიროა Q = ${Q.toFixed(1)} კლ, ანუ <strong>${Math.round(t)} წმ (${(t / 60).toFixed(2)} წთ)</strong>.`;
      drawFaradayComparisonChart(faradayChartCanvas, I, selectedKey, t);
    }
  }

  calcMode.addEventListener("change", () => {
    updateCalcModeVisibility();
    updateCalculatorAndChart();
  });
  [calcMetal, calcI, calcT, calcTargetM].forEach((el) => {
    el.addEventListener("input", updateCalculatorAndChart);
  });
  document.getElementById("calcBtn").addEventListener("click", updateCalculatorAndChart);
  updateCalcModeVisibility();
  updateCalculatorAndChart();

  // 8. 8-კითხვიანი ქვიზი
  let qIdx = 0;
  let score = 0;
  let answered = false;

  function renderQuiz() {
    const item = QUIZ_QUESTIONS[qIdx];
    answered = false;
    document.getElementById("quizProgress").textContent = `კითხვა ${qIdx + 1} / ${QUIZ_QUESTIONS.length} • ქულა: ${score}`;
    document.getElementById("quizProgressFill").style.width = `${((qIdx + 1) / QUIZ_QUESTIONS.length) * 100}%`;
    document.getElementById("quizQuestion").textContent = item.q;
    const optsBox = document.getElementById("quizOptions");
    optsBox.innerHTML = "";
    const fb = document.getElementById("quizFeedback");
    fb.className = "feedback";
    fb.textContent = "";
    document.getElementById("nextQuizBtn").style.display = "none";
    document.getElementById("restartQuizBtn").style.display = "none";

    item.options.forEach((optText, idx) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "quiz-option";
      b.textContent = optText;
      b.addEventListener("click", () => {
        if (answered) return;
        answered = true;
        Array.from(optsBox.children).forEach((btn) => (btn.disabled = true));
        if (idx === item.correct) {
          b.classList.add("correct");
          score++;
          fb.className = "feedback show ok";
          fb.textContent = `სწორია! ${item.tip}`;
        } else {
          b.classList.add("wrong");
          optsBox.children[item.correct].classList.add("correct");
          fb.className = "feedback show warn";
          fb.textContent = `სწორი პასუხია: „${item.options[item.correct]}“. ${item.tip}`;
        }
        document.getElementById("quizProgress").textContent = `კითხვა ${qIdx + 1} / ${QUIZ_QUESTIONS.length} • ქულა: ${score}`;
        if (qIdx < QUIZ_QUESTIONS.length - 1) {
          document.getElementById("nextQuizBtn").style.display = "inline-flex";
        } else {
          const pct = Math.round((score / QUIZ_QUESTIONS.length) * 100);
          fb.textContent += ` საბოლოო შედეგი: ${score} / ${QUIZ_QUESTIONS.length} (${pct}%).`;
          document.getElementById("restartQuizBtn").style.display = "inline-flex";
        }
      });
      optsBox.appendChild(b);
    });
  }

  document.getElementById("nextQuizBtn").addEventListener("click", () => {
    qIdx++;
    renderQuiz();
  });

  document.getElementById("restartQuizBtn").addEventListener("click", () => {
    qIdx = 0;
    score = 0;
    renderQuiz();
  });

  renderQuiz();

  // საწყისი ჰეშის წაკითხვა
  const initialHash = window.location.hash.replace("#", "");
  if (initialHash && document.getElementById(initialHash)) {
    switchTab(initialHash, false);
  }
});
