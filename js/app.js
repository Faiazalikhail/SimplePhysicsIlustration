document.addEventListener('DOMContentLoaded', () => {
    // Tab switching logic
    const tabBtns = document.querySelectorAll('.tab-btn');
    const modules = document.querySelectorAll('.module');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all buttons and modules
            tabBtns.forEach(b => b.classList.remove('active'));
            modules.forEach(m => m.classList.add('hidden'));
            modules.forEach(m => m.classList.remove('active'));

            // Add active class to clicked button and corresponding module
            btn.classList.add('active');
            const targetId = btn.getAttribute('data-target');
            const targetModule = document.getElementById(targetId);

            targetModule.classList.remove('hidden');
            targetModule.classList.add('active');

            // Dispatch a custom event to notify modules to reset/redraw
            window.dispatchEvent(new CustomEvent('moduleSwitched', { detail: { moduleId: targetId } }));
        });
    });

    // Universal utility function for blueprint style canvas drawing
    window.BlueprintDraw = {
        clear: function(ctx, width, height) {
            ctx.clearRect(0, 0, width, height);
        },
        drawGrid: function(ctx, width, height) {
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
            ctx.lineWidth = 1;

            // Draw grid
            for (let x = 0; x <= width; x += 40) {
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x, height);
                ctx.stroke();
            }
            for (let y = 0; y <= height; y += 40) {
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(width, y);
                ctx.stroke();
            }
        },
        drawLine: function(ctx, x1, y1, x2, y2, color = '#ffffff', width = 2, dash = []) {
            ctx.strokeStyle = color;
            ctx.lineWidth = width;
            ctx.setLineDash(dash);
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
            ctx.setLineDash([]); // Reset
        },
        drawText: function(ctx, text, x, y, size = '16px', color = '#ffffff', align = 'left') {
            ctx.fillStyle = color;
            ctx.font = `${size} "Courier New", Courier, monospace`;
            ctx.textAlign = align;
            ctx.fillText(text, x, y);
        },
        drawCircle: function(ctx, x, y, radius, fill = false, color = '#ffffff', width = 2) {
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            if (fill) {
                ctx.fillStyle = color;
                ctx.fill();
            } else {
                ctx.strokeStyle = color;
                ctx.lineWidth = width;
                ctx.stroke();
            }
        }
    };
});