document.addEventListener('DOMContentLoaded', () => {
    // Inputs
    const timeInput = document.getElementById('well-time');
    const timeVal = document.getElementById('well-time-val');
    const gravityInput = document.getElementById('well-gravity');
    const gravityVal = document.getElementById('well-gravity-val');
    const soundInput = document.getElementById('well-sound');
    const soundVal = document.getElementById('well-sound-val');

    // Outputs
    const equationsBox = document.getElementById('well-equations');
    const canvas = document.getElementById('canvas-well');
    const ctx = canvas.getContext('2d');
    const btnAnimate = document.getElementById('btn-animate-well');

    // Variables
    let T = parseFloat(timeInput.value);
    let g = parseFloat(gravityInput.value);
    let vs = parseFloat(soundInput.value);

    // Calculated values
    let h = 0;
    let t_fall = 0;
    let t_sound = 0;

    // Animation state
    let animationId = null;
    let isAnimating = false;
    let startTime = 0;

    function updateValues() {
        T = parseFloat(timeInput.value);
        g = parseFloat(gravityInput.value);
        vs = parseFloat(soundInput.value);

        timeVal.textContent = T.toFixed(1);
        gravityVal.textContent = g.toFixed(2);
        soundVal.textContent = vs.toFixed(2);

        calculateMath();
        updateEquationsBox();

        if (!isAnimating) {
            drawStaticScene();
        }
    }

    function calculateMath() {
        // T = t_fall + t_sound
        // h = 0.5 * g * t_fall^2
        // h = vs * t_sound  => t_sound = h / vs
        // T = t_fall + (0.5 * g * t_fall^2) / vs
        // (0.5 * g / vs) * t_fall^2 + t_fall - T = 0
        // Quadratic equation: a*x^2 + b*x + c = 0
        // a = 0.5 * g / vs
        // b = 1
        // c = -T

        const a = 0.5 * g / vs;
        const b = 1;
        const c = -T;

        // Positive root
        t_fall = (-b + Math.sqrt(b*b - 4*a*c)) / (2*a);
        t_sound = T - t_fall;
        h = 0.5 * g * t_fall * t_fall;
    }

    function updateEquationsBox() {
        equationsBox.innerHTML = `
            <p><strong>Total Time (T):</strong> ${T.toFixed(2)} s</p>
            <p><strong>Gravity (g):</strong> ${g.toFixed(2)} m/s²</p>
            <p><strong>Speed of Sound (v_s):</strong> ${vs.toFixed(2)} m/s</p>
            <hr style="margin:10px 0; border-color: rgba(255,255,255,0.2);">
            <p>T = t<sub>fall</sub> + t<sub>sound</sub></p>
            <p>h = 0.5 &times; g &times; t<sub>fall</sub>²</p>
            <p>t<sub>sound</sub> = h / v<sub>s</sub></p>
            <hr style="margin:10px 0; border-color: rgba(255,255,255,0.2);">
            <p><strong>Time falling:</strong> ${t_fall.toFixed(3)} s</p>
            <p><strong>Time of sound:</strong> ${t_sound.toFixed(3)} s</p>
            <p style="color: #ffcc00; font-size: 16px; margin-top: 10px;"><strong>Calculated Depth (h): ${h.toFixed(2)} m</strong></p>
        `;
    }

    function drawStaticScene() {
        const bd = window.BlueprintDraw;
        const width = canvas.width;
        const height = canvas.height;

        bd.clear(ctx, width, height);
        bd.drawGrid(ctx, width, height);

        // Draw Well
        const wellTop = 100;
        const wellBottom = height - 100;
        const wellWidth = 120;
        const centerX = width / 2;

        // Ground line
        bd.drawLine(ctx, 50, wellTop, width - 50, wellTop, '#66b2ff', 3);
        // Well walls
        bd.drawLine(ctx, centerX - wellWidth/2, wellTop, centerX - wellWidth/2, wellBottom, '#ffffff', 2);
        bd.drawLine(ctx, centerX + wellWidth/2, wellTop, centerX + wellWidth/2, wellBottom, '#ffffff', 2);
        // Water
        bd.drawLine(ctx, centerX - wellWidth/2, wellBottom, centerX + wellWidth/2, wellBottom, '#66b2ff', 4);

        // Depth label
        bd.drawLine(ctx, centerX + wellWidth/2 + 30, wellTop, centerX + wellWidth/2 + 30, wellBottom, '#ffcc00', 1, [5, 5]);
        bd.drawText(ctx, `h = ${h.toFixed(2)} m`, centerX + wellWidth/2 + 40, (wellTop + wellBottom)/2, '16px', '#ffcc00');

        // Initial Stone Position
        bd.drawCircle(ctx, centerX, wellTop - 15, 10, true, '#ffffff');
    }

    function animate(timestamp) {
        if (!startTime) startTime = timestamp;
        const elapsed = (timestamp - startTime) / 1000; // in seconds

        const bd = window.BlueprintDraw;
        const width = canvas.width;
        const height = canvas.height;
        const wellTop = 100;
        const wellBottom = height - 100;
        const wellHeightPx = wellBottom - wellTop;
        const centerX = width / 2;

        bd.clear(ctx, width, height);
        bd.drawGrid(ctx, width, height);

        // Draw static parts
        const wellWidth = 120;
        bd.drawLine(ctx, 50, wellTop, width - 50, wellTop, '#66b2ff', 3);
        bd.drawLine(ctx, centerX - wellWidth/2, wellTop, centerX - wellWidth/2, wellBottom, '#ffffff', 2);
        bd.drawLine(ctx, centerX + wellWidth/2, wellTop, centerX + wellWidth/2, wellBottom, '#ffffff', 2);
        bd.drawLine(ctx, centerX - wellWidth/2, wellBottom, centerX + wellWidth/2, wellBottom, '#66b2ff', 4);
        bd.drawLine(ctx, centerX + wellWidth/2 + 30, wellTop, centerX + wellWidth/2 + 30, wellBottom, '#ffcc00', 1, [5, 5]);
        bd.drawText(ctx, `h = ${h.toFixed(2)} m`, centerX + wellWidth/2 + 40, (wellTop + wellBottom)/2, '16px', '#ffcc00');

        // Scale factor: h (meters) -> wellHeightPx (pixels)
        const scale = wellHeightPx / h;

        if (elapsed < t_fall) {
            // Stone falling
            // y = 0.5 * g * t^2
            const currentDist = 0.5 * g * elapsed * elapsed;
            const yPx = wellTop + (currentDist * scale);

            bd.drawCircle(ctx, centerX, yPx, 10, true, '#ffffff');

            // Draw speed vector
            const v = g * elapsed;
            bd.drawLine(ctx, centerX, yPx, centerX, yPx + v * 2, '#ffcc00', 2);

            bd.drawText(ctx, `t = ${elapsed.toFixed(2)} s`, 20, 40, '18px', '#ffffff');
            bd.drawText(ctx, `Falling...`, 20, 65, '16px', '#66b2ff');

            animationId = requestAnimationFrame(animate);
        } else if (elapsed < T) {
            // Sound traveling up
            // Time since hit = elapsed - t_fall
            // Sound dist = vs * (elapsed - t_fall)
            const soundElapsed = elapsed - t_fall;
            const soundDist = vs * soundElapsed;
            const yPx = wellBottom - (soundDist * scale);

            // Stone is at bottom
            bd.drawCircle(ctx, centerX, wellBottom - 10, 10, true, '#ffffff');

            // Sound wave indicator
            bd.drawLine(ctx, centerX - 40, yPx, centerX + 40, yPx, '#ffcc00', 3, [10, 5]);
            bd.drawText(ctx, "))) SOUND (((", centerX, yPx - 10, '14px', '#ffcc00', 'center');

            bd.drawText(ctx, `t = ${elapsed.toFixed(2)} s`, 20, 40, '18px', '#ffffff');
            bd.drawText(ctx, `Sound traveling up!`, 20, 65, '16px', '#ffcc00');

            animationId = requestAnimationFrame(animate);
        } else {
            // Animation complete
            bd.drawCircle(ctx, centerX, wellBottom - 10, 10, true, '#ffffff');
            bd.drawText(ctx, `t = ${T.toFixed(2)} s`, 20, 40, '18px', '#ffffff');
            bd.drawText(ctx, `Complete!`, 20, 65, '16px', '#00ff00');
            isAnimating = false;
        }
    }

    // Event Listeners
    timeInput.addEventListener('input', updateValues);
    gravityInput.addEventListener('input', updateValues);
    soundInput.addEventListener('input', updateValues);

    btnAnimate.addEventListener('click', () => {
        if (isAnimating) return;
        isAnimating = true;
        startTime = 0;
        cancelAnimationFrame(animationId);
        animationId = requestAnimationFrame(animate);
    });

    window.addEventListener('moduleSwitched', (e) => {
        if (e.detail.moduleId === 'module-well') {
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