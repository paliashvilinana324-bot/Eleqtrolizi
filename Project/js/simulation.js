// ლაბორატორიული სიმულაციის ძრავა (რეალური დროის dt + მაღალი გარჩევადობის Canvas)

class ElectrolysisSimulation {
  constructor(canvas, chartCanvas, onMetricsUpdate) {
    this.canvas = canvas;
    this.chartCanvas = chartCanvas;
    this.onMetricsUpdate = onMetricsUpdate;

    this.currentExpId = "jewelry";
    this.running = false;
    this.simTime = 0; // წამი
    this.charge = 0; // კულონი
    this.visualProgress = 0; // 0..1 ვიზუალური ეფექტის პროგრესი
    this.animPhase = 0;
    this.currentA = 2.0;
    this.speed = 60; // ნაგულისხმევი 60x, რათა გრამები მარტივად დაილექოს
    this.history = [];
    this.lastRecordT = -1;
    this.lastFrameTime = null;

    this._raf = this._loop.bind(this);
    requestAnimationFrame(this._raf);
  }

  setExperiment(expId) {
    this.currentExpId = expId;
    this.reset();
  }

  setCurrent(val) {
    this.currentA = val;
  }

  setSpeed(val) {
    this.speed = val;
  }

  setRunning(flag) {
    this.running = flag;
    this.lastFrameTime = performance.now();
  }

  reset() {
    this.running = false;
    this.simTime = 0;
    this.charge = 0;
    this.visualProgress = 0;
    this.history = [];
    this.lastRecordT = -1;
    this.lastFrameTime = null;
    this.emitMetrics();
    this.renderChart();
  }

  getCurrentOutputs() {
    const exp = EXPERIMENTS[this.currentExpId];
    const y1 = computeSpecOutput(exp.cathodeSpec, this.charge);
    const y2 = exp.anodeSpec ? computeSpecOutput(exp.anodeSpec, this.charge) : 0;
    return { exp, y1, y2 };
  }

  emitMetrics() {
    const { exp, y1, y2 } = this.getCurrentOutputs();
    if (this.onMetricsUpdate) {
      this.onMetricsUpdate({
        simTime: this.simTime,
        charge: this.charge,
        y1,
        y2,
        exp
      });
    }
  }

  renderChart() {
    const exp = EXPERIMENTS[this.currentExpId];
    drawLabLiveChart(this.chartCanvas, this.history, exp);
  }

  _loop(now) {
    if (this.lastFrameTime === null) {
      this.lastFrameTime = now;
    }
    const realDt = Math.min(0.1, (now - this.lastFrameTime) / 1000);
    this.lastFrameTime = now;

    if (this.running) {
      const simDt = realDt * this.speed;
      this.simTime += simDt;
      this.charge += this.currentA * simDt;
      this.animPhase += realDt * (1.6 + this.currentA * 0.7);
      // ვიზუალური ეფექტი (საფარი, ინდიკატორი) სავსე ხდება დაახლოებით 4000 კლ-ზე
      this.visualProgress = Math.min(1, this.charge / 4000);

      if (this.lastRecordT < 0 || this.simTime - this.lastRecordT >= this.speed * 0.25) {
        const { y1, y2 } = this.getCurrentOutputs();
        this.history.push({ t: this.simTime, y1, y2 });
        if (this.history.length > 260) {
          this.history.shift();
        }
        this.lastRecordT = this.simTime;
        this.renderChart();
      }
      this.emitMetrics();
    }

    this._drawScene();
    requestAnimationFrame(this._raf);
  }

  _drawScene() {
    const exp = EXPERIMENTS[this.currentExpId];
    const { ctx, w, h } = prepareHiDpiCanvas(this.canvas, 680, 390);
    ctx.clearRect(0, 0, w, h);

    const cathodeX = 195;
    const anodeX = 485;

    // ფონი
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);

    // ზედა სადენის პანელი და მუდმივი დენის წყარო
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(150, 32, 380, 6);

    // DC წყაროს ბლოკი
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.roundRect(275, 10, 130, 46, 10);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("DC წყარო", 340, 28);
    ctx.fillStyle = "#fde047";
    ctx.font = "bold 11px sans-serif";
    ctx.fillText(`I = ${this.currentA.toFixed(1)} A  |  - / +`, 340, 45);

    // მარცხენა სადენი (კათოდი -)
    ctx.strokeStyle = "#0b6efd";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cathodeX, 35);
    ctx.lineTo(cathodeX, 132);
    ctx.stroke();

    // მარჯვენა სადენი (ანოდი +)
    ctx.strokeStyle = "#dc2626";
    ctx.beginPath();
    ctx.moveTo(anodeX, 35);
    ctx.lineTo(anodeX, 132);
    ctx.stroke();

    // ელექტრონების მოძრაობა (ანოდიდან კათოდისკენ)
    const eCount = 7;
    for (let i = 0; i < eCount; i++) {
      const t = (this.animPhase * 0.25 + i / eCount) % 1;
      const ex = anodeX - t * (anodeX - cathodeX);
      if (ex > 270 && ex < 410) continue; // წყაროს უკან დაიმალოს
      ctx.fillStyle = "#0284c7";
      ctx.beginPath();
      ctx.arc(ex, 35, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 9px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("e⁻", ex, 38);
    }

    // ჭურჭელი / ელექტროლიტის აბაზანა
    const bathX = 115;
    const bathY = 126;
    const bathW = 450;
    const bathH = 232;

    ctx.fillStyle = exp.bathColor;
    ctx.fillRect(bathX, bathY, bathW, bathH);

    // სპეციალური ფენები ხსნარში
    if (exp.alkaliCathodeHalo && this.visualProgress > 0.01) {
      const grad = ctx.createRadialGradient(cathodeX, 235, 8, cathodeX, 235, 35 + this.visualProgress * 95);
      grad.addColorStop(0, `rgba(219, 39, 119, ${0.42 * this.visualProgress + 0.12})`);
      grad.addColorStop(1, "rgba(219, 39, 119, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(bathX, bathY, bathW, bathH);
    }

    if (exp.iodineAnodePlume && this.visualProgress > 0.01) {
      const grad = ctx.createRadialGradient(anodeX, 235, 8, anodeX, 235, 30 + this.visualProgress * 95);
      grad.addColorStop(0, `rgba(146, 64, 14, ${0.55 * this.visualProgress + 0.15})`);
      grad.addColorStop(1, "rgba(146, 64, 14, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(bathX, bathY, bathW, bathH);
    }

    // ალუმინის ლღობილში თხევადი ალუმინის ფენა ფსკერზე
    if (exp.isMolten) {
      const poolH = 12 + this.visualProgress * 22;
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(bathX + 2, bathY + bathH - poolH, bathW - 4, poolH);
      ctx.fillStyle = "#1e293b";
      ctx.font = "bold 11px sans-serif";
      ctx.fillText("თხევადი Al ფენა (კათოდი -)", 340, bathY + bathH - 6);
    }

    // ჭურჭლის კონტური
    ctx.strokeStyle = exp.bathStroke;
    ctx.lineWidth = 3;
    ctx.strokeRect(bathX, bathY, bathW, bathH);

    // ელექტროლიტის წარწერა
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`ელექტროლიტი: ${exp.electrolyte}`, 340, exp.isMolten ? 316 : 344);

    // კათოდი (მარცხენა)
    if (exp.id === "jewelry") {
      ctx.strokeStyle = "#c2410c";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(cathodeX, 224, 34, 0, Math.PI * 2);
      ctx.stroke();

      if (this.visualProgress > 0) {
        ctx.strokeStyle = "#e2e8f0";
        ctx.lineWidth = 3 + this.visualProgress * 6;
        ctx.beginPath();
        ctx.arc(cathodeX, 224, 34, 0, Math.PI * 2 * this.visualProgress);
        ctx.stroke();
      }
    } else if (!exp.isMolten) {
      ctx.fillStyle = exp.id === "copper" ? "#c2410c" : "#64748b";
      const growth = (exp.id === "copper" || exp.id === "cucl2") ? this.visualProgress * 10 : 0;
      ctx.fillRect(cathodeX - 15 - growth / 2, 134, 30 + growth, 162);

      if (exp.cathodeCoatingColor && this.visualProgress > 0.01) {
        ctx.fillStyle = exp.cathodeCoatingColor;
        ctx.globalAlpha = Math.min(0.9, 0.25 + this.visualProgress * 0.75);
        ctx.fillRect(cathodeX - 15 - growth / 2, 134, 30 + growth, 162);
        ctx.globalAlpha = 1;
      }
    } else {
      // ალუმინის აბაზანაში მარცხენა კათოდური კონტაქტი ფსკერამდე
      ctx.fillStyle = "#334155";
      ctx.fillRect(cathodeX - 10, 134, 20, 210);
    }

    // ანოდი (მარჯვენა)
    const dissolve = (exp.id === "jewelry" || exp.id === "copper") ? this.visualProgress * 9 : 0;
    ctx.fillStyle = exp.id === "jewelry" ? "#cbd5e1" : exp.id === "copper" ? "#d97706" : "#475569";
    ctx.fillRect(anodeX - 15 + dissolve / 2, 134, Math.max(10, 30 - dissolve), 162);

    // ანოდური შლამი (სპილენძის რაფინირება)
    if (exp.anodeSludge && this.visualProgress > 0.02) {
      ctx.fillStyle = "#451a03";
      const count = Math.floor(6 + this.visualProgress * 18);
      for (let s = 0; s < count; s++) {
        const sx = anodeX - 24 + ((s * 17) % 48);
        const sy = bathY + bathH - 6 - ((s * 7) % 10);
        ctx.beginPath();
        ctx.arc(sx, sy, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.font = "11px sans-serif";
      ctx.fillText("ანოდური შლამი", anodeX, bathY + bathH - 18);
    }

    // ელექტროდების წარწერები
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 12.5px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(exp.cathodeLabel, cathodeX, 114);
    ctx.fillText(exp.anodeLabel, anodeX, 114);

    // იონების მოძრაობა ხსნარში
    for (let i = 0; i < 4; i++) {
      const y = 168 + i * 36;
      const shift = this.running ? Math.sin(this.animPhase * 1.4 + i) * 16 : 0;

      // კათიონი → კათოდისკენ
      ctx.fillStyle = "#15803d";
      ctx.beginPath();
      ctx.arc(290 + shift, y, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 9.5px sans-serif";
      ctx.fillText(exp.cationText, 290 + shift, y + 3.5);

      // ანიონი → ანოდისკენ
      ctx.fillStyle = "#9333ea";
      ctx.beginPath();
      ctx.arc(390 - shift, y, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.fillText(exp.anionText, 390 - shift, y + 3.5);
    }

    // აირის ბუშტუკები (წყლის შემთხვევაში კათოდზე 2x მეტი ბუშტუკი ვიდრე ანოდზე!)
    if (this.running && (exp.gasCathode || exp.gasAnode)) {
      if (exp.gasCathode) {
        const cBubbles = exp.ratio2to1 ? 10 : 6;
        for (let b = 0; b < cBubbles; b++) {
          const by = 296 - ((this.animPhase * 42 + b * 21) % 155);
          ctx.strokeStyle = "#0284c7";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(cathodeX + 22 + (b % 3) * 9, by, 4.5, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      if (exp.gasAnode) {
        const aBubbles = exp.ratio2to1 ? 5 : 6;
        for (let b = 0; b < aBubbles; b++) {
          const by = 296 - ((this.animPhase * 38 + b * 27) % 155);
          ctx.strokeStyle = exp.anodeGasColor || "#dc2626";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(anodeX - 22 - (b % 3) * 9, by, 4.5, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }

    // ჰოფმანის 2:1 ვიზუალური მაჩვენებელი წყლის ელექტროლიზისთვის
    if (exp.ratio2to1) {
      const { y1, y2 } = this.getCurrentOutputs();
      const maxH = 74;
      const ratioFill = Math.min(1, y1 / 40);
      const h2H = ratioFill * maxH;
      const o2H = ratioFill * (maxH / 2);

      // მარცხენა მილი (H₂)
      ctx.fillStyle = "rgba(11, 110, 253, 0.16)";
      ctx.fillRect(36, 150, 44, maxH);
      ctx.fillStyle = "#0b6efd";
      ctx.fillRect(36, 150, 44, h2H);
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(36, 150, 44, maxH);
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 11px sans-serif";
      ctx.fillText("H₂ (2x)", 58, 142);

      // მარჯვენა მილი (O₂)
      ctx.fillStyle = "rgba(220, 38, 38, 0.16)";
      ctx.fillRect(600, 150, 44, maxH);
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(600, 150, 44, o2H);
      ctx.strokeStyle = "#334155";
      ctx.strokeRect(600, 150, 44, maxH);
      ctx.fillStyle = "#0f172a";
      ctx.fillText("O₂ (1x)", 622, 142);
      void y2;
    }
  }
}
