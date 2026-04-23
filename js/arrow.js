document.addEventListener('DOMContentLoaded', () => {
    // Inputs
    const v0Input = document.getElementById('arrow-v0');
    const v0Val = document.getElementById('arrow-v0-val');
    const angleInput = document.getElementById('arrow-angle');
    const angleVal = document.getElementById('arrow-angle-val');
    const distInput = document.getElementById('arrow-dist');
    const distVal = document.getElementById('arrow-dist-val');

    // Outputs
    const equationsBox = document.getElementById('arrow-equations');
    const canvas = document.getElementById('canvas-arrow');
    const ctx = canvas.getContext('2d');
    const btnAnimate = document.getElementById('btn-animate-arrow');

    // Variables
    const g = 9.81; // Gravity is constant here for simplicity
    let v0 = parseFloat(v0Input.value);
    let theta_deg = parseFloat(angleInput.value);
    let theta_rad = 0;
    let d = parseFloat(distInput.value);

    // Calculated values
    let v0x = 0;
    let v0y = 0;
    let t_hit = 0;
    let h_hit = 0;
    let v_apple = 0;
    let valid_shot = true;

    // Animation state
    let animationId = null;
    let isAnimating = false;
    let startTime = 0;

    function updateValues() {
        v0 = parseFloat(v0Input.value);
        theta_deg = parseFloat(angleInput.value);
        theta_rad = theta_deg * Math.PI / 180;
        d = parseFloat(distInput.value);

        v0Val.textContent = v0.toFixed(1);
        angleVal.textContent = theta_deg.toFixed(1);
        distVal.textContent = d.toFixed(1);

        calculateMath();
        updateEquationsBox();

        if (!isAnimating) {
            drawStaticScene();
        }
    }

    function calculateMath() {
        // Arrow components
        v0x = v0 * Math.cos(theta_rad);
        v0y = v0 * Math.sin(theta_rad);

        // Time for arrow to reach distance d
        // x(t) = v0x * t => t = d / v0x
        t_hit = d / v0x;

        // Height of arrow at distance d
        // y_arrow(t) = v0y * t - 0.5 * g * t^2
        h_hit = v0y * t_hit - 0.5 * g * t_hit * t_hit;

        // The famous "monkey and hunter" physics problem tells us that if the arrow points
        // directly at the target, and the target drops exactly when fired, they hit.
        // But here we are throwing an apple UP to be hit exactly by the arrow at time t_hit.
        // We want y_apple(t_hit) = y_arrow(t_hit)
        // Apple motion: y_apple(t) = v_apple * t - 0.5 * g * t^2 (thrown from same ground level)
        // Therefore: v_apple * t_hit - 0.5 * g * t_hit^2 = v0y * t_hit - 0.5 * g * t_hit^2
        // v_apple * t_hit = v0y * t_hit
        // v_apple = v0y

        v_apple = v0y;

        // Valid shot check: Does it hit before hitting the ground?
        valid_shot = h_hit >= 0;
    }

    function updateEquationsBox() {
        let statusHtml = valid_shot
            ? `<p style="color: #00ff00; font-size: 16px; margin-top: 10px;"><strong>Valid Hit! Collision height: ${h_hit.toFixed(2)} m</strong></p>`
            : `<p style="color: #ff3333; font-size: 16px; margin-top: 10px;"><strong>Miss! Arrow hits ground before reaching target.</strong></p>`;

        equationsBox.innerHTML = `
            <p><strong>Arrow v<sub>0</sub>:</strong> ${v0.toFixed(1)} m/s</p>
            <p><strong>Angle (&theta;):</strong> ${theta_deg.toFixed(1)}&deg;</p>
            <p><strong>Distance (d):</strong> ${d.toFixed(1)} m</p>
            <hr style="margin:10px 0; border-color: rgba(255,255,255,0.2);">
            <p>v<sub>0x</sub> = v<sub>0</sub> &times; cos(&theta;) = ${v0x.toFixed(2)} m/s</p>
            <p>v<sub>0y</sub> = v<sub>0</sub> &times; sin(&theta;) = ${v0y.toFixed(2)} m/s</p>
            <p>t<sub>hit</sub> = d / v<sub>0x</sub> = ${t_hit.toFixed(2)} s</p>
            <p>h<sub>hit</sub> = v<sub>0y</sub> &times; t<sub>hit</sub> - 0.5 &times; g &times; t<sub>hit</sub>²</p>
            <hr style="margin:10px 0; border-color: rgba(255,255,255,0.2);">
            <p style="color: #ffcc00;"><strong>Required Apple Speed: ${v_apple.toFixed(2)} m/s</strong></p>
            ${statusHtml}
        `;
    }

    function drawStaticScene() {
        const bd = window.BlueprintDraw;
        const width = canvas.width;
        const height = canvas.height;

        bd.clear(ctx, width, height);
        bd.drawGrid(ctx, width, height);

        const groundY = height - 50;
        const startX = 50;

        // Calculate max height for scaling
        const maxH = Math.max(h_hit, (v0y * v0y) / (2 * g), 10); // max apex of arrow
        const maxD = Math.max(d, 10);

        // Scale factors to fit in canvas
        const pxPerMeterX = (width - 100) / maxD;
        const pxPerMeterY = (height - 150) / maxH;
        // Use uniform scaling to keep angles visually accurate
        const scale = Math.min(pxPerMeterX, pxPerMeterY);

        // Ground
        bd.drawLine(ctx, 0, groundY, width, groundY, '#66b2ff', 2);

        // Archer position
        bd.drawCircle(ctx, startX, groundY, 5, true, '#ffffff');
        bd.drawText(ctx, "Archer", startX, groundY + 20, '14px', '#ffffff', 'center');

        // Assistant position
        const targetX = startX + d * scale;
        bd.drawCircle(ctx, targetX, groundY, 5, true, '#ffcc00');
        bd.drawText(ctx, "Assistant", targetX, groundY + 20, '14px', '#ffcc00', 'center');

        // Trajectory preview
        if (valid_shot) {
            ctx.beginPath();
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
            ctx.setLineDash([5, 5]);
            for (let t = 0; t <= t_hit; t += 0.05) {
                let px = startX + (v0x * t) * scale;
                let py = groundY - (v0y * t - 0.5 * g * t * t) * scale;
                if (t === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.stroke();
            ctx.setLineDash([]);
        }
    }

    function animate(timestamp) {
        if (!startTime) startTime = timestamp;
        let elapsed = (timestamp - startTime) / 1000; // in seconds

        const bd = window.BlueprintDraw;
        const width = canvas.width;
        const height = canvas.height;
        const groundY = height - 50;
        const startX = 50;

        bd.clear(ctx, width, height);
        bd.drawGrid(ctx, width, height);
        bd.drawLine(ctx, 0, groundY, width, groundY, '#66b2ff', 2);

        const maxH = Math.max(h_hit, (v0y * v0y) / (2 * g), 10);
        const maxD = Math.max(d, 10);
        const scale = Math.min((width - 100) / maxD, (height - 150) / maxH);
        const targetX = startX + d * scale;

        // Draw bases
        bd.drawCircle(ctx, startX, groundY, 5, true, '#ffffff');
        bd.drawCircle(ctx, targetX, groundY, 5, true, '#ffcc00');

        const animDuration = valid_shot ? t_hit : (2 * v0y / g); // if miss, time to ground
        const isDone = elapsed >= animDuration;
        if (isDone) elapsed = animDuration;

        // Arrow position
        let ax = startX + (v0x * elapsed) * scale;
        let ay = groundY - (v0y * elapsed - 0.5 * g * elapsed * elapsed) * scale;

        // Apple position
        let apx = targetX;
        let apy = groundY - (v_apple * elapsed - 0.5 * g * elapsed * elapsed) * scale;

        // Draw arrow
        bd.drawCircle(ctx, ax, ay, 4, true, '#ffffff');
        // Simple arrow line indicating direction
        const vx = v0x;
        const vy = v0y - g * elapsed;
        const speed = Math.sqrt(vx*vx + vy*vy);
        const normVx = vx / speed;
        const normVy = vy / speed; // negative since y points down in canvas
        bd.drawLine(ctx, ax, ay, ax + normVx * 15, ay - normVy * 15, '#ffffff', 2);

        // Draw apple
        if (elapsed <= t_hit) {
            bd.drawCircle(ctx, apx, apy, 6, true, '#ff3333');
            bd.drawCircle(ctx, apx, apy, 6, false, '#ffffff', 1);
        }

        // Stats
        bd.drawText(ctx, `Time: ${elapsed.toFixed(2)} s`, 20, 40, '18px', '#ffffff');
        bd.drawText(ctx, `Arrow H: ${((groundY - ay)/scale).toFixed(2)} m`, 20, 65, '18px', '#ffffff');

        if (isDone) {
            if (valid_shot) {
                bd.drawText(ctx, "BULLSEYE!", width/2, height/4, '32px', '#00ff00', 'center');
                // Explosion lines
                bd.drawLine(ctx, ax-10, ay-10, ax+10, ay+10, '#ffcc00', 3);
                bd.drawLine(ctx, ax-10, ay+10, ax+10, ay-10, '#ffcc00', 3);
            } else {
                bd.drawText(ctx, "MISS (Arrow hit ground)", width/2, height/4, '32px', '#ff3333', 'center');
            }
            isAnimating = false;
        } else {
            animationId = requestAnimationFrame(animate);
        }
    }

    // Event Listeners
    v0Input.addEventListener('input', updateValues);
    angleInput.addEventListener('input', updateValues);
    distInput.addEventListener('input', updateValues);

    btnAnimate.addEventListener('click', () => {
        if (isAnimating) return;
        isAnimating = true;
        startTime = 0;
        cancelAnimationFrame(animationId);
        animationId = requestAnimationFrame(animate);
    });

    window.addEventListener('moduleSwitched', (e) => {
        if (e.detail.moduleId === 'module-arrow') {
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