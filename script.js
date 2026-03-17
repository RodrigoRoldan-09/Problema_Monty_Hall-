// ============================================================
// PROBLEMA DE MONTY HALL — Simulación completa
// El jugador SIEMPRE cambia de puerta
// ============================================================

// ---------- Simulación núcleo ----------
function montyHallSimulation(n) {
    let wins = 0;

    for (let i = 0; i < n; i++) {
        // 1. El auto se coloca detrás de una puerta al azar (0, 1 o 2)
        const carDoor = Math.floor(Math.random() * 3);

        // 2. El participante elige una puerta al azar
        const playerChoice = Math.floor(Math.random() * 3);

        // 3. El presentador abre una puerta que:
        //    - NO es la que eligió el jugador
        //    - NO tiene el auto (siempre muestra una cabra)
        let hostDoor;
        const possibleHostDoors = [0, 1, 2].filter(
            d => d !== playerChoice && d !== carDoor
        );
        hostDoor = possibleHostDoors[Math.floor(Math.random() * possibleHostDoors.length)];

        // 4. El jugador CAMBIA a la puerta restante
        const switchDoor = [0, 1, 2].find(
            d => d !== playerChoice && d !== hostDoor
        );

        // 5. ¿Ganó?
        if (switchDoor === carDoor) {
            wins++;
        }
    }

    return { wins, total: n, probability: wins / n };
}

// ---------- Resultados predefinidos ----------
const PREDEFINED_N = [500, 1000, 2500, 5000, 6000];
let allResults = [];

function runAllSimulations() {
    const tbody = document.getElementById('results-body');
    tbody.innerHTML = '';
    allResults = [];

    PREDEFINED_N.forEach((n, idx) => {
        setTimeout(() => {
            const result = montyHallSimulation(n);
            allResults.push(result);
            addResultRow(result, tbody);

            // Dibujar gráfica después de la última
            if (idx === PREDEFINED_N.length - 1) {
                drawChart(allResults);
            }
        }, idx * 120); // pequeño delay visual
    });
}

function runCustomSimulation() {
    const input = document.getElementById('custom-n');
    const n = parseInt(input.value);
    if (isNaN(n) || n < 1) {
        alert('Ingresa un valor válido de n (≥ 1)');
        return;
    }

    const tbody = document.getElementById('results-body');
    const result = montyHallSimulation(n);
    allResults.push(result);
    addResultRow(result, tbody);
    drawChart(allResults);
}

function addResultRow(result, tbody) {
    const tr = document.createElement('tr');
    tr.classList.add('highlight');

    const pct = (result.probability * 100).toFixed(2);
    const probClass = result.probability >= 0.6 ? 'high' : 'mid';

    tr.innerHTML = `
        <td><strong>${result.total.toLocaleString()}</strong></td>
        <td>${result.wins.toLocaleString()}</td>
        <td>${result.total.toLocaleString()}</td>
        <td><span class="prob-value ${probClass}">${result.probability.toFixed(4)} (${pct}%)</span></td>
        <td class="progress-bar-cell">
            <div class="progress-bar-bg">
                <div class="progress-bar-fill" style="width: ${pct}%" data-pct="${pct}%"></div>
            </div>
        </td>
    `;
    tbody.appendChild(tr);
}

// ============================================================
// SIMULACIÓN VISUAL (paso a paso)
// ============================================================
let visualBusy = false;

async function playVisualRound() {
    if (visualBusy) return;
    visualBusy = true;

    const btnPlay = document.getElementById('btn-play');
    btnPlay.disabled = true;
    btnPlay.textContent = '⏳ Simulando...';

    // Reset puertas
    for (let i = 0; i < 3; i++) {
        const door = document.getElementById(`door-${i}`);
        door.className = 'door';
        document.getElementById(`door-back-${i}`).textContent = '';
        document.getElementById(`door-label-${i}`).textContent = '';
        document.getElementById(`door-label-${i}`).className = 'door-label';
    }

    const info = document.getElementById('sim-info');
    info.textContent = '🎲 Colocando el auto detrás de una puerta al azar...';
    await sleep(1000);

    // 1. Auto al azar
    const carDoor = Math.floor(Math.random() * 3);
    for (let i = 0; i < 3; i++) {
        document.getElementById(`door-back-${i}`).textContent = (i === carDoor) ? '🚗' : '🐐';
    }

    // 2. Jugador elige
    const playerChoice = Math.floor(Math.random() * 3);
    document.getElementById(`door-${playerChoice}`).classList.add('selected');
    document.getElementById(`door-label-${playerChoice}`).textContent = '👉 Tu elección';
    document.getElementById(`door-label-${playerChoice}`).classList.add('player-choice');
    info.textContent = `🤔 El jugador eligió la Puerta ${playerChoice + 1}.`;
    await sleep(1500);

    // 3. Presentador abre puerta con cabra
    const possibleHostDoors = [0, 1, 2].filter(d => d !== playerChoice && d !== carDoor);
    const hostDoor = possibleHostDoors[Math.floor(Math.random() * possibleHostDoors.length)];

    document.getElementById(`door-${hostDoor}`).classList.add('host-opened', 'opened');
    document.getElementById(`door-label-${hostDoor}`).textContent = '🎤 Presentador abre';
    document.getElementById(`door-label-${hostDoor}`).classList.add('host-reveal');
    info.textContent = `🎤 El presentador abre la Puerta ${hostDoor + 1} y muestra una cabra 🐐.`;
    await sleep(2000);

    // 4. Jugador cambia
    const switchDoor = [0, 1, 2].find(d => d !== playerChoice && d !== hostDoor);
    document.getElementById(`door-${playerChoice}`).classList.remove('selected');
    document.getElementById(`door-label-${playerChoice}`).textContent = '';
    document.getElementById(`door-label-${playerChoice}`).className = 'door-label';

    document.getElementById(`door-${switchDoor}`).classList.add('switched');
    document.getElementById(`door-label-${switchDoor}`).textContent = '🔄 Cambió aquí';
    document.getElementById(`door-label-${switchDoor}`).classList.add('player-switch');
    info.textContent = `🔄 El jugador CAMBIA a la Puerta ${switchDoor + 1}.`;
    await sleep(1500);

    // 5. Revelar resultado
    const won = switchDoor === carDoor;
    document.getElementById(`door-${switchDoor}`).classList.add('opened', won ? 'win' : 'lose');

    // También revelar la otra puerta cerrada (si es diferente)
    for (let i = 0; i < 3; i++) {
        if (i !== hostDoor) {
            document.getElementById(`door-${i}`).classList.add('opened');
        }
    }

    if (won) {
        info.innerHTML = `🎉 <strong>¡GANÓ!</strong> La Puerta ${switchDoor + 1} tenía el auto 🚗. ¡Cambiar fue la mejor decisión!`;
    } else {
        info.innerHTML = `😢 <strong>Perdió.</strong> El auto estaba en la Puerta ${carDoor + 1}. ¡Mala suerte esta vez!`;
    }

    await sleep(500);
    btnPlay.disabled = false;
    btnPlay.textContent = '▶ Jugar otra ronda';
    visualBusy = false;
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// ============================================================
// GRÁFICA EN CANVAS
// ============================================================
function drawChart(results) {
    const canvas = document.getElementById('chart-canvas');
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    // Limpiar
    ctx.clearRect(0, 0, W, H);

    if (results.length === 0) return;

    // Márgenes
    const ml = 70, mr = 30, mt = 30, mb = 60;
    const cw = W - ml - mr;
    const ch = H - mt - mb;

    // Ejes
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ml, mt);
    ctx.lineTo(ml, mt + ch);
    ctx.lineTo(ml + cw, mt + ch);
    ctx.stroke();

    // Escala Y: 0 a 1
    ctx.fillStyle = '#aaa';
    ctx.font = '12px Segoe UI';
    ctx.textAlign = 'right';
    for (let i = 0; i <= 10; i++) {
        const y = mt + ch - (i / 10) * ch;
        const val = (i / 10).toFixed(1);
        ctx.fillText(val, ml - 8, y + 4);

        // Gridline
        ctx.strokeStyle = 'rgba(255,255,255,0.06)';
        ctx.beginPath();
        ctx.moveTo(ml, y);
        ctx.lineTo(ml + cw, y);
        ctx.stroke();
    }

    // Línea teórica 2/3
    const theorY = mt + ch - (2 / 3) * ch;
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.5)';
    ctx.setLineDash([8, 4]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ml, theorY);
    ctx.lineTo(ml + cw, theorY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#4ade80';
    ctx.textAlign = 'left';
    ctx.font = 'bold 12px Segoe UI';
    ctx.fillText('Teórico: 2/3 ≈ 0.6667', ml + cw - 160, theorY - 8);

    // Datos
    const barWidth = Math.min(60, (cw / results.length) * 0.6);
    const gap = cw / results.length;

    results.forEach((r, i) => {
        const x = ml + gap * i + (gap - barWidth) / 2;
        const barH = r.probability * ch;
        const y = mt + ch - barH;

        // Barra con gradiente
        const grad = ctx.createLinearGradient(x, y, x, mt + ch);
        grad.addColorStop(0, '#ffd200');
        grad.addColorStop(1, '#f7971e');
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, barWidth, barH);

        // Borde
        ctx.strokeStyle = 'rgba(255,210,0,0.5)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, barWidth, barH);

        // Valor arriba de la barra
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 11px Segoe UI';
        ctx.textAlign = 'center';
        ctx.fillText(r.probability.toFixed(4), x + barWidth / 2, y - 8);

        // Etiqueta eje X
        ctx.fillStyle = '#ccc';
        ctx.font = '11px Segoe UI';
        ctx.fillText(`n=${r.total.toLocaleString()}`, x + barWidth / 2, mt + ch + 20);
    });

    // Labels ejes
    ctx.fillStyle = '#ffd200';
    ctx.font = 'bold 13px Segoe UI';
    ctx.textAlign = 'center';
    ctx.fillText('Número de repeticiones (n)', ml + cw / 2, H - 8);

    ctx.save();
    ctx.translate(16, mt + ch / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('P(ganar)', 0, 0);
    ctx.restore();
}
