(function () {
  const chronoButtons = document.querySelectorAll('[data-chronotype]');
  const wakeRange = document.getElementById('wake-range');
  const wakeVal = document.getElementById('wake-val');
  const coffeeHourRange = document.getElementById('coffee-hour-range');
  const coffeeHourVal = document.getElementById('coffee-hour-val');
  const coffeeMgRange = document.getElementById('coffee-mg-range');
  const coffeeMgVal = document.getElementById('coffee-mg-val');

  const outSunlight = document.getElementById('out-sunlight');
  const outPeak = document.getElementById('out-peak');
  const outCutoff = document.getElementById('out-cutoff');
  const outMelatonin = document.getElementById('out-melatonin');
  const outVerdict = document.getElementById('out-verdict');

  let state = {
    chronotype: 'solar_balanced',
    wakeHour: 7.0,
    coffeeHour: 13.5,
    coffeeMg: 140,
  };

  function fmtHour(h) {
    const norm = ((h % 24) + 24) % 24;
    const totalMins = Math.round(norm * 60);
    const h24 = Math.floor(totalMins / 60) % 24;
    const m = totalMins % 60;
    const ampm = h24 >= 12 ? 'PM' : 'AM';
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
  }

  function recalc() {
    if (!outSunlight) return;
    const wake = state.wakeHour;
    const bedtime = (wake - 8 + 24) % 24;
    const cutoff = (bedtime - 8 + 24) % 24;
    const melatonin = (bedtime - 1.5 + 24) % 24;

    if (wakeVal) wakeVal.textContent = fmtHour(wake);
    if (coffeeHourVal) coffeeHourVal.textContent = fmtHour(state.coffeeHour);
    if (coffeeMgVal) coffeeMgVal.textContent = `${state.coffeeMg} mg`;

    outSunlight.textContent = `${fmtHour(wake + 0.15)} – ${fmtHour(wake + 1.0)}`;
    outPeak.textContent = `${fmtHour(wake + 2.5)} – ${fmtHour(wake + 6.0)}`;
    outCutoff.textContent = fmtHour(cutoff);
    outMelatonin.textContent = fmtHour(melatonin);

    // 5.5-hour biological caffeine half-life decay to bedtime
    const effBed = bedtime < 6 ? bedtime + 24 : bedtime;
    const elapsed = Math.max(0, effBed - state.coffeeHour);
    const residual = Math.round(state.coffeeMg * Math.pow(0.5, elapsed / 5.5));
    const safe = residual <= 50;

    if (outVerdict) {
      outVerdict.className = `caffeine-verdict ${safe ? 'verdict-safe' : 'verdict-warn'}`;
      outVerdict.innerHTML = safe
        ? `<strong>Bedtime Residual: ${residual} mg</strong> — Safe for deep slow-wave sleep & REM architecture.`
        : `<strong>Bedtime Residual: ${residual} mg</strong> — Above 50 mg threshold. Shift your last cup before ${fmtHour(cutoff)} to protect deep sleep.`;
    }
  }

  chronoButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      chronoButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const id = btn.getAttribute('data-chronotype');
      state.chronotype = id;
      const defaults = { early_lark: 6.0, solar_balanced: 7.0, night_owl: 8.5 };
      state.wakeHour = defaults[id] || 7.0;
      if (wakeRange) wakeRange.value = String(state.wakeHour);
      recalc();
    });
  });

  if (wakeRange) {
    wakeRange.addEventListener('input', (e) => {
      state.wakeHour = parseFloat(e.target.value);
      recalc();
    });
  }
  if (coffeeHourRange) {
    coffeeHourRange.addEventListener('input', (e) => {
      state.coffeeHour = parseFloat(e.target.value);
      recalc();
    });
  }
  if (coffeeMgRange) {
    coffeeMgRange.addEventListener('input', (e) => {
      state.coffeeMg = parseInt(e.target.value, 10);
      recalc();
    });
  }

  recalc();

  // FAQ Accordion
  document.querySelectorAll('.faq-q').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach((el) => el.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });

  // App Store / TestFlight Launch Email Capture
  const form = document.getElementById('download-form');
  const feedback = document.getElementById('form-feedback');
  if (form && feedback) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input[type="email"]');
      if (!input || !input.value.includes('@')) {
        feedback.textContent = 'Please enter a valid email address.';
        return;
      }
      feedback.textContent = `Sent! Your personalized Soltide iOS download & 14-day Founding Member Pro pass is on its way to ${input.value}.`;
      input.value = '';
    });
  }
})();
