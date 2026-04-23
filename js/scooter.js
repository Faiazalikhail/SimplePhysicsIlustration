document.addEventListener('DOMContentLoaded', () => {
    // Inputs
    const v0Input = document.getElementById('scooter-v0');
    const v0Val = document.getElementById('scooter-v0-val');
    const aInput = document.getElementById('scooter-a');
    const aVal = document.getElementById('scooter-a-val');
    const dInput = document.getElementById('scooter-d');
    const dVal = document.getElementById('scooter-d-val');

    // Outputs
    const equationsBox = document.getElementById('scooter-equations');
    const canvas = document.getElementById('canvas-scooter');
    const ctx = canvas.getContext('2d');
    const btnAnimate = document.getElementById('btn-animate-scooter');

    // Variables
    let v0 = parseFloat(v0Input.value);
    let a = parseFloat(aInput.value);
    let d_pedestrian = parseFloat(dInput.value);

    // Calculated values
    let t_stop = 0;
    let d_stop = 0;
    let collision = false;
    let t_collision = 0;

    // Animation state
    let animationId = null;
    let isAnimating = false;
    let startTime = 0;

    function updateValues() {
        v0 = parseFloat(v0Input.value);
        a = parseFloat(aInput.value);
        d_pedestrian = parseFloat(dInput.value);

        v0Val.textContent = v0.toFixed(1);
        aVal.textContent = a.toFixed(1);
        dVal.textContent = d_pedestrian.toFixed(1);

        calculateMath();
        updateEquationsBox();

        if (!isAnimating) {
            drawStaticScene();
        }
    }

    function calculateMath() {
        // v = v0 + a * t
        // stop when v = 0 => t_stop = -v0 / a
        t_stop = -v0 / a;

        // d = v0 * t + 0.5 * a * t^2
        d_stop = v0 * t_stop + 0.5 * a * t_stop * t_stop;

        collision = d_stop >= d_pedestrian;

        if (collision) {
            // Find time of collision: d_pedestrian = v0*t + 0.5*a*t^2
            // 0.5*a*t^2 + v0*t - d_pedestrian = 0
            const qa = 0.5 * a;
            const qb = v0;
            const qc = -d_pedestrian;

            // We want the smallest positive root
            const root1 = (-qb + Math.sqrt(qb*qb - 4*qa*qc)) / (2*qa);
            const root2 = (-qb - Math.sqrt(qb*qb - 4*qa*qc)) / (2*qa);

            if (root1 > 0 && root2 > 0) {
                t_collision = Math.min(root1, root2);
            } else {
                t_collision = Math.max(root1, root2);
            }
        } else {
            t_collision = 0;
        }
    }

    function updateEquationsBox() {
        let statusHtml = collision
            ? `<p style="color: #ff3333; font-size: 16px; margin-top: 10px;"><strong>CRASH! Stopping dist > Pedestrian dist</strong></p>`
            : `<p style="color: #00ff00; font-size: 16px; margin-top: 10px;"><strong>SAFE! Stopped in time.</strong></p>`;

        equationsBox.innerHTML = `
            <p><strong>v<sub>0</sub>:</strong> ${v0.toFixed(1)} m/s</p>
            <p><strong>a (deceleration):</strong> ${a.toFixed(1)} m/s²</p>
            <p><strong>Pedestrian Dist:</strong> ${d_pedestrian.toFixed(1)} m</p>
            <hr style="margin:10px 0; border-color: rgba(255,255,255,0.2);">
            <p>v(t) = v<sub>0</sub> + a &times; t</p>
            <p>d(t) = v<sub>0</sub> &times; t + 0.5 &times; a &times; t²</p>
            <p>t<sub>stop</sub> = -v<sub>0</sub> / a</p>
            <hr style="margin:10px 0; border-color: rgba(255,255,255,0.2);">
            <p><strong>Time to stop:</strong> ${t_stop.toFixed(2)} s</p>
            <p style="color: #ffcc00;"><strong>Stopping Distance: ${d_stop.toFixed(2)} m</strong></p>
            ${statusHtml}
        `;
    }

    function drawScooter(x, y, scale = 1) {
        const bd = window.BlueprintDraw;
        // Simple scooter drawing
        bd.drawLine(ctx, x, y, x + 30 * scale, y, '#ffffff', 3); // board
        bd.drawCircle(ctx, x, y, 8 * scale, false, '#ffffff', 2); // back wheel
        bd.drawCircle(ctx, x + 30 * scale, y, 8 * scale, false, '#ffffff', 2); // front wheel
        bd.drawLine(ctx, x + 25 * scale, y, x + 20 * scale, y - 40 * scale, '#ffffff', 3); // stem
        bd.drawLine(ctx, x + 10 * scale, y - 40 * scale, x + 30 * scale, y - 40 * scale, '#ffffff', 3); // handlebars
    }

    function drawPedestrian(x, y, scale = 1) {
        const bd = window.BlueprintDraw;
        // Simple stick figure
        bd.drawCircle(ctx, x, y - 45 * scale, 8 * scale, false, '#ffcc00', 2); // head
        bd.drawLine(ctx, x, y - 37 * scale, x, y - 15 * scale, '#ffcc00', 2); // body
        bd.drawLine(ctx, x, y - 15 * scale, x - 10 * scale, y, '#ffcc00', 2); // leg L
        bd.drawLine(ctx, x, y - 15 * scale, x + 10 * scale, y, '#ffcc00', 2); // leg R
        bd.drawLine(ctx, x - 15 * scale, y - 30 * scale, x + 15 * scale, y - 30 * scale, '#ffcc00', 2); // arms
    }

    function drawStaticScene() {
        const bd = window.BlueprintDraw;
        const width = canvas.width;
        const height = canvas.height;

        bd.clear(ctx, width, height);
        bd.drawGrid(ctx, width, height);

        const groundY = height / 2 + 50;

        // Draw ground
        bd.drawLine(ctx, 0, groundY, width, groundY, '#66b2ff', 2);

        // Draw distance markers (every 5m)
        // Let's say max distance we care about is max(d_stop, d_pedestrian) + 10
        const maxDist = Math.max(d_stop, d_pedestrian) + 10;
        const pxPerMeter = (width - 100) / maxDist;
        const startX = 50;

        for (let m = 0; m <= maxDist; m += 5) {
            const x = startX + m * pxPerMeter;
            bd.drawLine(ctx, x, groundY, x, groundY + 10, '#ffffff', 1);
            if (m % 10 === 0) {
                bd.drawText(ctx, `${m}m`, x, groundY + 25, '12px', '#ffffff', 'center');
            }
        }

        // Draw scooter at 0
        drawScooter(startX, groundY - 8);

        // Draw pedestrian at d_pedestrian
        drawPedestrian(startX + d_pedestrian * pxPerMeter, groundY);
    }

    function animate(timestamp) {
        if (!startTime) startTime = timestamp;
        let elapsed = (timestamp - startTime) / 1000; // in seconds

        const bd = window.BlueprintDraw;
        const width = canvas.width;
        const height = canvas.height;
        const groundY = height / 2 + 50;

        bd.clear(ctx, width, height);
        bd.drawGrid(ctx, width, height);
        bd.drawLine(ctx, 0, groundY, width, groundY, '#66b2ff', 2);

        const maxDist = Math.max(d_stop, d_pedestrian) + 10;
        const pxPerMeter = (width - 100) / maxDist;
        const startX = 50;

        // Draw markers
        for (let m = 0; m <= maxDist; m += 5) {
            const x = startX + m * pxPerMeter;
            bd.drawLine(ctx, x, groundY, x, groundY + 10, '#ffffff', 1);
        }

        // Determine if animation is over
        const animationEndTime = collision ? t_collision : t_stop;
        const isDone = elapsed >= animationEndTime;
        if (isDone) elapsed = animationEndTime;

        // Calculate current state
        // d(t) = v0*t + 0.5*a*t^2
        const currentDist = v0 * elapsed + 0.5 * a * elapsed * elapsed;
        const currentV = v0 + a * elapsed;

        const currentX = startX + currentDist * pxPerMeter;

        drawPedestrian(startX + d_pedestrian * pxPerMeter, groundY);
        drawScooter(currentX, groundY - 8);

        // UI text overlays
        bd.drawText(ctx, `Time: ${elapsed.toFixed(2)} s`, 20, 40, '18px', '#ffffff');
        bd.drawText(ctx, `Speed: ${Math.max(0, currentV).toFixed(2)} m/s`, 20, 65, '18px', '#ffffff');
        bd.drawText(ctx, `Dist: ${currentDist.toFixed(2)} m`, 20, 90, '18px', '#ffffff');

        if (isDone) {
            if (collision) {
                bd.drawText(ctx, "COLLISION!", width/2, height/4, '32px', '#ff3333', 'center');
                // Draw some crash lines
                bd.drawLine(ctx, currentX + 30, groundY - 20, currentX + 50, groundY - 40, '#ff3333', 3);
                bd.drawLine(ctx, currentX + 30, groundY - 20, currentX + 60, groundY - 10, '#ff3333', 3);
            } else {
                bd.drawText(ctx, "STOPPED SAFELY", width/2, height/4, '32px', '#00ff00', 'center');
            }
            isAnimating = false;
        } else {
            animationId = requestAnimationFrame(animate);
        }
    }

    // Event Listeners
    v0Input.addEventListener('input', updateValues);
    aInput.addEventListener('input', updateValues);
    dInput.addEventListener('input', updateValues);

    btnAnimate.addEventListener('click', () => {
        if (isAnimating) return;
        isAnimating = true;
        startTime = 0;
        cancelAnimationFrame(animationId);
        animationId = requestAnimationFrame(animate);
    });

    window.addEventListener('moduleSwitched', (e) => {
        if (e.detail.moduleId === 'module-scooter') {
            if (isAnimating) {
                cancelAnimationFrame(animationId);
                isAnimating = false;
            }
            drawStaticScene();
        }
    });

    // Initialize
    updateValues();
});