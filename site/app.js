/* =====================================================
   REPOST · KPI dashboard motion + charts
   ===================================================== */

// ---------- Data extracted from otchet.xlsx ----------
const KPI_DATA = {
  month: 'Апрель 2026',
  finalKpi: 79,
  uptime: 99.98,
  incidents: 1,
  critical: 0,
  mttr: 10,
  downtimeMin: 10,
  worksTotal: 1,
  worksDone: 0,
  daily: [
    // [day, kpi, downtimeMin, incidents]
    [1,94,0,0],[2,94,0,0],[3,94,0,0],[4,94,0,0],[5,94,0,0],
    [6,94,0,0],[7,94,0,0],[8,94,0,0],[9,94,0,0],[10,94,0,0],
    [11,94,0,0],[12,94,0,0],[13,94,0,0],[14,94,0,0],[15,94,0,0],
    [16,94,0,0],[17,94,0,0],[18,94,0,0],[19,94,0,0],[20,94,0,0],
    [21,94,0,0],[22,94,0,0],[23,94,0,0],[24,91.5,10,1],[25,94,0,0],
    [26,94,0,0],[27,94,0,0],[28,94,0,0],[29,94,0,0],[30,94,0,0]
  ]
};

// ---------- Reveal on scroll ----------
const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const delay = el.dataset.delay ? Number(el.dataset.delay) : 0;
      el.style.setProperty('--reveal-delay', delay + 'ms');
      el.classList.add('is-visible');
      io.unobserve(el);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// Hero title words: stagger in immediately
window.addEventListener('load', () => {
  document.querySelectorAll('.hero__title .word').forEach((w, i) => {
    setTimeout(() => w.classList.add('is-visible'), 120 + i * 120);
  });
});

// ---------- Animated counters ----------
function animateCounter(el) {
  const target = Number(el.dataset.counter);
  const decimals = Number(el.dataset.decimals || 0);
  const duration = 1800;
  const start = performance.now();
  const easeOut = t => 1 - Math.pow(1 - t, 3);

  function step(now) {
    const t = Math.min(1, (now - start) / duration);
    const v = target * easeOut(t);
    el.textContent = decimals > 0 ? v.toFixed(decimals) : Math.round(v);
    if (t < 1) requestAnimationFrame(step);
    else el.textContent = decimals > 0 ? target.toFixed(decimals) : target;
  }
  requestAnimationFrame(step);
}

const counterIO = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      counterIO.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });
document.querySelectorAll('[data-counter]').forEach(el => counterIO.observe(el));

// ---------- Gauge animation ----------
function animateGauge() {
  const circumference = 2 * Math.PI * 92; // 578.05
  const value = KPI_DATA.finalKpi;
  const offset = circumference - (value / 100) * circumference;
  const bar = document.getElementById('gaugeBar');
  const valueEl = document.getElementById('kpiValue');
  bar.style.strokeDashoffset = offset;

  // counter
  const duration = 2200;
  const start = performance.now();
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  function step(now) {
    const t = Math.min(1, (now - start) / duration);
    valueEl.textContent = Math.round(value * easeOut(t));
    if (t < 1) requestAnimationFrame(step);
    else valueEl.textContent = value;
  }
  requestAnimationFrame(step);
}
window.addEventListener('load', () => setTimeout(animateGauge, 400));

// ---------- KPI line chart ----------
function buildKpiChart() {
  const ctx = document.getElementById('kpiChart');
  if (!ctx) return;

  const labels = KPI_DATA.daily.map(d => String(d[0]).padStart(2, '0'));
  const kpiSeries = KPI_DATA.daily.map(d => d[1]);
  const downtime = KPI_DATA.daily.map(d => d[2]);

  const gradient = ctx.getContext('2d').createLinearGradient(0, 0, 0, 380);
  gradient.addColorStop(0, 'rgba(247, 201, 72, 0.45)');
  gradient.addColorStop(0.6, 'rgba(247, 201, 72, 0.08)');
  gradient.addColorStop(1, 'rgba(247, 201, 72, 0)');

  new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'KPI дня (%)',
          data: kpiSeries,
          borderColor: '#f7c948',
          backgroundColor: gradient,
          borderWidth: 2.5,
          fill: true,
          tension: 0.35,
          pointRadius: kpiSeries.map(v => v < 94 ? 6 : 0),
          pointHoverRadius: 8,
          pointBackgroundColor: '#ff5e5b',
          pointBorderColor: '#0c0e15',
          pointBorderWidth: 2,
          yAxisID: 'y'
        },
        {
          label: 'Простой (мин)',
          data: downtime,
          borderColor: 'rgba(255, 94, 91, 0.8)',
          backgroundColor: 'rgba(255, 94, 91, 0.15)',
          borderWidth: 2,
          fill: true,
          tension: 0,
          stepped: true,
          pointRadius: 0,
          yAxisID: 'y1'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 1800, easing: 'easeOutCubic' },
      interaction: { intersect: false, mode: 'index' },
      plugins: {
        legend: {
          position: 'top',
          align: 'end',
          labels: {
            color: '#8b91a3',
            font: { family: 'JetBrains Mono', size: 11 },
            usePointStyle: true,
            pointStyle: 'rectRounded',
            padding: 16
          }
        },
        tooltip: {
          backgroundColor: 'rgba(7, 8, 12, 0.95)',
          borderColor: 'rgba(247, 201, 72, 0.4)',
          borderWidth: 1,
          padding: 14,
          titleFont: { family: 'JetBrains Mono', size: 11, weight: '600' },
          bodyFont: { family: 'Inter', size: 13 },
          titleColor: '#f7c948',
          bodyColor: '#e9ecf3',
          callbacks: {
            title: (items) => `Апрель · ${items[0].label}`,
          }
        }
      },
      scales: {
        x: {
          grid: { color: 'rgba(255,255,255,0.04)' },
          ticks: { color: '#5b6076', font: { family: 'JetBrains Mono', size: 10 } }
        },
        y: {
          position: 'left',
          min: 85, max: 100,
          grid: { color: 'rgba(255,255,255,0.05)' },
          ticks: {
            color: '#5b6076',
            font: { family: 'JetBrains Mono', size: 10 },
            callback: v => v + '%'
          }
        },
        y1: {
          position: 'right',
          min: 0, max: 30,
          grid: { display: false },
          ticks: {
            color: '#5b6076',
            font: { family: 'JetBrains Mono', size: 10 },
            callback: v => v + ' мин'
          }
        }
      }
    }
  });
}

// ---------- Radar chart for KPI composition ----------
function buildRadarChart() {
  const ctx = document.getElementById('radarChart');
  if (!ctx) return;

  new Chart(ctx, {
    type: 'radar',
    data: {
      labels: ['Аптайм', 'Инциденты', 'MTTR', 'Выполнение работ'],
      datasets: [
        {
          label: 'Цель',
          data: [100, 100, 100, 100],
          borderColor: 'rgba(255, 255, 255, 0.18)',
          backgroundColor: 'rgba(255, 255, 255, 0.03)',
          borderWidth: 1.5,
          borderDash: [4, 4],
          pointRadius: 0
        },
        {
          label: 'Факт',
          data: [99.98, 90, 100, 0],
          borderColor: '#f7c948',
          backgroundColor: 'rgba(247, 201, 72, 0.18)',
          borderWidth: 2.5,
          pointBackgroundColor: '#f7c948',
          pointBorderColor: '#0c0e15',
          pointBorderWidth: 2,
          pointRadius: 5,
          pointHoverRadius: 7
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 1800, easing: 'easeOutCubic' },
      plugins: {
        legend: {
          position: 'top',
          align: 'end',
          labels: {
            color: '#8b91a3',
            font: { family: 'JetBrains Mono', size: 11 },
            usePointStyle: true,
            padding: 14
          }
        },
        tooltip: {
          backgroundColor: 'rgba(7, 8, 12, 0.95)',
          borderColor: 'rgba(247, 201, 72, 0.4)',
          borderWidth: 1,
          titleColor: '#f7c948',
          bodyColor: '#e9ecf3',
          padding: 12
        }
      },
      scales: {
        r: {
          min: 0, max: 100,
          grid: { color: 'rgba(255,255,255,0.06)' },
          angleLines: { color: 'rgba(255,255,255,0.06)' },
          pointLabels: {
            color: '#e9ecf3',
            font: { family: 'Inter', size: 12, weight: '600' }
          },
          ticks: {
            display: false,
            stepSize: 25
          }
        }
      }
    }
  });
}

window.addEventListener('load', () => {
  buildKpiChart();
  buildRadarChart();
});

// ---------- Particles ----------
(function particles() {
  const c = document.getElementById('particles');
  if (!c) return;
  const ctx = c.getContext('2d');
  let w, h, dots;

  function resize() {
    w = c.width = window.innerWidth;
    h = c.height = window.innerHeight;
    const count = Math.min(80, Math.floor((w * h) / 18000));
    dots = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.18,
      vy: (Math.random() - 0.5) * 0.18,
      r: Math.random() * 1.4 + 0.4,
      a: Math.random() * 0.5 + 0.15
    }));
  }
  window.addEventListener('resize', resize);
  resize();

  function tick() {
    ctx.clearRect(0, 0, w, h);
    dots.forEach(d => {
      d.x += d.vx; d.y += d.vy;
      if (d.x < 0 || d.x > w) d.vx *= -1;
      if (d.y < 0 || d.y > h) d.vy *= -1;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(247, 201, 72, ${d.a})`;
      ctx.fill();
    });
    // connect close dots
    for (let i = 0; i < dots.length; i++) {
      for (let j = i + 1; j < dots.length; j++) {
        const dx = dots[i].x - dots[j].x;
        const dy = dots[i].y - dots[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 140) {
          ctx.beginPath();
          ctx.moveTo(dots[i].x, dots[i].y);
          ctx.lineTo(dots[j].x, dots[j].y);
          ctx.strokeStyle = `rgba(247, 201, 72, ${0.08 * (1 - dist / 140)})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(tick);
  }
  tick();
})();

// ---------- Subtle parallax on hero glows ----------
window.addEventListener('mousemove', (e) => {
  const x = (e.clientX / window.innerWidth - 0.5) * 20;
  const y = (e.clientY / window.innerHeight - 0.5) * 20;
  document.querySelectorAll('.bg-glow').forEach((g, i) => {
    const k = (i + 1) * 0.6;
    g.style.transform = `translate(${x * k}px, ${y * k}px)`;
  });
});
