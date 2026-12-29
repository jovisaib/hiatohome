/**
 * HIATO live graphics. Small fragment-shader pieces, no libraries.
 * Each piece draws only while it is on screen.
 */
(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const HEAD = `precision highp float;
uniform vec2 R, M; uniform float T, P, S;
const vec3 INK = vec3(.10,.075,.38), VIO = vec3(.35,.23,.88), MAG = vec3(.90,.30,.68), TEA = vec3(.13,.66,.72), PEA = vec3(1.,.80,.62), PAP = vec3(1.);
float h(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a*n(p); p = p*2.03 + 7.1; a *= .5; } return s; }
// antialiased stripe: v in periods, w = filled share, e = size of one pixel in periods
float line(float v, float w, float e){ float d = abs(fract(v) - .5) * 2.; return 1. - smoothstep(w - e*2., w + e*2., d); }
`;

    // The word, drawn in fine lines on twisted faces. The pointer opens a gap in it.
    const MARK = `uniform sampler2D W;
void main(){
    vec2 p = vec2(gl_FragCoord.x, R.y - gl_FragCoord.y) / S, r = R / S, m = M / S;
    float span = min(r.x, 1500.);
    float open = P * span * .062 * exp(-pow((p.y - m.y) / (r.y * .34), 2.));
    float d = p.x - m.x, a = abs(d);
    if (a < open) { gl_FragColor = vec4(PAP, 1.); return; }
    float away = a - open * exp(-(a - open) / (span * .13));
    float step01 = smoothstep(.02, .2, P);
    vec2 q = vec2(m.x + sign(d) * away, p.y);
    float ink = texture2D(W, q / r).r;
    float twist = q.x / (span * .105) + .55 * sin(q.y / (r.y * .30) + T * .35) + .25 * sin(q.x / span * 9. - T * .22);
    float face = floor(twist), f = fract(twist), odd = mod(face, 2.);
    float tilt = mix(-.34, .30, odd) + .10 * sin(T * .3 + face);
    float step = clamp(span / 260., 3.2, 5.2);
    float v = (q.x + q.y * tilt) / step;
    float squeeze = 1. + .8 * exp(-(a - open) / (span * .05)) * P;
    float s = line(v, .58 + .26 * f, 1.6 * squeeze / (step * S));
    float y = q.y / r.y + .12 * sin(face * 1.7);
    vec3 c = mix(VIO, mix(MAG, TEA, odd), smoothstep(.18, .85, y * .75 + f * .35));
    c = mix(c, INK, .32 * (1. - f));
    gl_FragColor = vec4(mix(PAP, c, s * smoothstep(.35, .65, ink) * smoothstep(0., 9., a - open + 9. * (1. - step01))), 1.);
}`;

    const SKETCH = {
        // dunes: stacked ridges, the pointer is the wind
        rimal: `void main(){ vec2 u = gl_FragCoord.xy / R.y, m = M / R.y; m.y = 1. - m.y; vec3 c = mix(vec3(1.,.93,.86), vec3(1.,.86,.80), u.y);
    for (int i = 0; i < 9; i++){ float k = float(i), z = 1. - k/9.; float gust = P * .13 * exp(-pow((u.x - m.x)/.22, 2.)) * (1. - abs(z - m.y));
        float y = .10 + z*.68 + (fbm(vec2(u.x*(1.1 + k*.12) + k*3.7 + T*.03, k)) - .5) * .34 + gust;
        float d = y - u.y; float on = smoothstep(0., 2./R.y, d);
        vec3 a = mix(PEA, MAG, k/11.), b = mix(a, VIO, .55);
        float g = line(d*(34. - k*1.6) + fbm(vec2(u.x*3., k))*1.5, .46, (34. - k*1.6)/R.y*1.5);
        c = mix(c, mix(a, b, g * smoothstep(.45, 0., d)), on); }
    gl_FragColor = vec4(c, 1.); }`,
        // light tubes
        lumina: `void main(){ vec2 p = gl_FragCoord.xy / R.y, m = M / R.y; m.y = 1. - m.y; float N = 26.; float id = floor(p.x*N), f = fract(p.x*N) - .5; float x = (id + .5)/N;
    float near = exp(-pow((x - m.x)/.16, 2.)) * P; float idle = pow(.5 + .5*sin(id*.55 - T*.9), 6.) * .5; float on = clamp(near + idle, 0., 1.);
    float top = .16 + .70*on + .05*sin(id*2.3); float body = 1. - smoothstep(.27, .27 + 1.5*N/R.y, abs(f));
    float lit = smoothstep(top + .03, top - .03, abs(p.y - mix(.5, m.y, near*.5))*2.);
    vec3 off = vec3(.86,.93,.96), col = mix(TEA, VIO, clamp(abs(p.y - m.y)*1.3, 0., 1.)); col = mix(col, vec3(1.), .55*on*(1. - abs(f)*3.));
    float glow = on * .35 * exp(-abs(f)*2.) * lit; vec3 bg = mix(vec3(.95,.985,.99), mix(TEA, vec3(1.), .4), glow);
    gl_FragColor = vec4(mix(bg, mix(off, col, lit), body), 1.); }`,
        // current
        flux: `void main(){ vec2 p = gl_FragCoord.xy / R.y, m = M / R.y; m.y = 1. - m.y; vec2 d = p - m; float k = P * exp(-dot(d,d)/.07);
    float w = n(vec2(p.x*1.5 - T*.10, p.y*1.2 + T*.05)), w2 = n(vec2(p.x*2.6 + 5. - T*.14, p.y*1.7));
    float v = p.y + (w - .5)*.75 + (w2 - .5)*.22 + k * (d.y > 0. ? -.16 : .16) * smoothstep(0., .12, abs(d.y));
    float N = 26.; float s = line(v*N, .30 + .45*w2, N*2.6/R.y);
    vec3 c = mix(VIO, MAG, smoothstep(.2, .75, w)); c = mix(c, vec3(1.,.55,.45), smoothstep(.55, .95, w2)*.8);
    gl_FragColor = vec4(mix(vec3(.99,.96,1.), c, s), 1.); }`,
        // water
        oasis: `void main(){ vec2 p = gl_FragCoord.xy / R.y, m = M / R.y; m.y = 1. - m.y; float a = 0.; vec2 q = p;
    for (int i = 0; i < 3; i++){ float k = float(i); vec2 c = vec2(.35 + .55*k*.8, .5 + .28*sin(k*2.4 + T*.12)); float r = length(p - c); a += sin(r*46. - T*1.6 + k) * exp(-r*2.6) * .55; }
    float r = length(p - m); a += P * 1.5 * sin(r*60. - T*4.) * exp(-r*4.5);
    float w = fbm(p*3. + a*.16 + T*.08); float l = pow(1. - abs(w*2. - 1. + a*.22), 7.);
    vec3 c = mix(vec3(.82,.965,.97), TEA, smoothstep(-.7, 1.1, a*.7 + (w - .5)*1.6)); c = mix(c, vec3(1.), l*.85); c = mix(c, VIO, .30*smoothstep(.5, 1.5, a));
    gl_FragColor = vec4(c, 1.); }`,
        // rings against rings: the interference is the image
        pulse: `void main(){ vec2 p = gl_FragCoord.xy / R.y, z = R / R.y * .5, m = M / R.y; m.y = 1. - m.y; vec2 b = mix(z + .07*vec2(cos(T*.5), sin(T*.37)), m, P);
    float beat = .5 + .5*sin(T*1.5); float r1 = length(p - z), r2 = length(p - b); float e = 34.*1.5/R.y;
    float s1 = line(r1*34. - T*.35, .46 + .08*beat, e), s2 = line(r2*34. - T*.35, .46, e);
    vec3 c = vec3(1.,.96,.985); c = mix(c, MAG, s1*.9); c = mix(c, s1 > .5 ? INK : VIO, s2*.9);
    gl_FragColor = vec4(c, 1.); }`,
        // projection on a cube façade
        meridian: `void main(){ vec2 p = gl_FragCoord.xy / R.y * 4.2, m = M / R.y * 4.2; m.y = 4.2 - m.y;
    vec2 g = vec2(p.x/.8660254, p.y/1.5); float row = floor(g.y); 
    vec2 best = vec2(0.); float bd = 9.; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++){ float ry = row + float(j); float ox = mod(ry, 2.)*.8660254; float cx = (floor((p.x - ox)/1.7320508 + .5) + float(i))*1.7320508 + ox; vec2 c = vec2(cx, ry*1.5); float d = length(p - c); if (d < bd){ bd = d; best = c; } }
    vec2 d = p - best; float an = atan(d.y, d.x); float f = an > .5235988 && an < 2.6179939 ? 0. : (an <= .5235988 && an > -1.5707963 ? 1. : 2.);
    float t = T*.45 + h(best)*6.28; float near = P * exp(-dot(best - m, best - m)/1.6); float sel = smoothstep(.2, .9, .5 + .5*sin(t + f*2.1)); sel = max(sel*.75, near);
    float v = f < .5 ? d.x*.5 + d.y*.866 : f < 1.5 ? d.x : d.x; v = f < .5 ? (d.x*.5 + d.y*.866)*7. : f < 1.5 ? (d.y - d.x*.577)*6. : d.x*7.;
    float s = line(v + T*.4, mix(.12, .62, sel), 7.*4.2*1.5/R.y); vec3 base = f < .5 ? vec3(.985,.98,1.) : f < 1.5 ? vec3(.92,.91,.98) : vec3(.85,.84,.95);
    vec3 col = f < .5 ? TEA : f < 1.5 ? VIO : MAG; gl_FragColor = vec4(mix(base, col, s*(.15 + .85*sel)), 1.); }`
    };

    function piece(canvas, body, { maxDpr = 1.5, onResize, rest } = {}) {
        const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
        if (!gl) return null;
        const make = (type, src) => {
            const s = gl.createShader(type);
            gl.shaderSource(s, src);
            gl.compileShader(s);
            if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
            return s;
        };
        const prog = gl.createProgram();
        gl.attachShader(prog, make(gl.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }'));
        gl.attachShader(prog, make(gl.FRAGMENT_SHADER, HEAD + body));
        gl.linkProgram(prog);
        gl.useProgram(prog);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(prog, 'a');
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        const u = Object.fromEntries('RMTPS'.split('').map(k => [k, gl.getUniformLocation(prog, k)]));

        const st = { x: 0, y: 0, tx: 0, ty: 0, p: 0, tp: 0, vx: 0, vy: 0, t: Math.random() * 20, dpr: 1, w: 0, h: 0, seen: false, raf: 0, last: 0 };
        const size = () => {
            const w = canvas.clientWidth, h = canvas.clientHeight;
            if (!w || !h) return;
            st.dpr = Math.min(devicePixelRatio || 1, maxDpr);
            st.w = w; st.h = h;
            canvas.width = Math.round(w * st.dpr);
            canvas.height = Math.round(h * st.dpr);
            gl.viewport(0, 0, canvas.width, canvas.height);
            if (onResize) onResize(gl, st);
            if (!st.tp) { st.x = st.tx = w / 2; st.y = st.ty = h / 2; }
            draw();
        };
        const draw = () => {
            gl.uniform2f(u.R, canvas.width, canvas.height);
            gl.uniform2f(u.M, st.x * st.dpr, st.y * st.dpr);
            gl.uniform1f(u.T, st.t);
            gl.uniform1f(u.P, st.p);
            gl.uniform1f(u.S, st.dpr);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        };
        const tick = now => {
            const dt = Math.min(.05, (now - st.last) / 1000 || .016);
            st.last = now;
            if (!calm) st.t += dt;
            if (rest && !st.held) rest(st);
            const k = 1 - Math.exp(-dt * 7);
            st.x += (st.tx - st.x) * k;
            st.y += (st.ty - st.y) * k;
            // the gap opens with a little spring
            st.vx += ((st.tp - st.p) * 90 - st.vx * 11) * dt;
            st.p = Math.max(0, st.p + st.vx * dt);
            draw();
            const still = calm && Math.abs(st.tx - st.x) + Math.abs(st.ty - st.y) < .3 && Math.abs(st.tp - st.p) + Math.abs(st.vx) < .004;
            st.raf = st.seen && !still ? requestAnimationFrame(tick) : 0;
        };
        const wake = () => { if (st.seen && !st.raf) { st.last = performance.now(); st.raf = requestAnimationFrame(tick); } };
        new ResizeObserver(size).observe(canvas);
        new IntersectionObserver(([e]) => { st.seen = e.isIntersecting; wake(); }, { rootMargin: '80px' }).observe(canvas);
        st.point = e => {
            const b = canvas.getBoundingClientRect();
            st.tx = e.clientX - b.left; st.ty = e.clientY - b.top;
            if (st.p < .02) { st.x = st.tx; st.y = st.ty; }
            st.tp = 1; st.held = true; wake();
        };
        st.leave = () => { st.held = false; if (!rest || calm) st.tp = 0; wake(); };
        st.size = size;
        return st;
    }
    const listen = (el, st) => {
        el.addEventListener('pointermove', st.point);
        el.addEventListener('pointerdown', st.point);
        el.addEventListener('pointerleave', st.leave);
        el.addEventListener('pointercancel', st.leave);
    };

    // ---- the word
    const mark = document.getElementById('mark');
    const word = document.createElement('canvas');
    let tex;
    const writeWord = (gl, st) => {
        const k = Math.min(st.dpr, 1.5), w = st.w, h = st.h, c = word.getContext('2d');
        word.width = Math.round(w * k); word.height = Math.round(h * k);
        c.scale(k, k);
        c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
        c.fillStyle = '#fff'; c.textBaseline = 'alphabetic';
        const rows = w / h < .95 ? ['HIA', 'TO'] : ['HIATO'];
        const pad = Math.min(64, Math.max(20, w * .04)), base = 200;
        c.font = `800 ${base}px Syne, sans-serif`;
        const cap = c.measureText('H').actualBoundingBoxAscent, top = 84, room = h - top - (rows.length > 1 ? 170 : 130);
        const gapY = rows.length > 1 ? 22 : 0;
        // each row is stretched to the full measure, so the letters reach both margins
        const rh = Math.min((room - gapY * (rows.length - 1)) / rows.length, rows.length > 1 ? h * .34 : w * .36);
        const total = rh * rows.length + gapY * (rows.length - 1), y0 = top + Math.max(0, (room - total) / 2);
        rows.forEach((s, i) => {
            const b = c.measureText(s), bw = b.actualBoundingBoxLeft + b.actualBoundingBoxRight;
            c.save();
            c.translate(pad, y0 + rh + i * (rh + gapY));
            c.scale((w - pad * 2) / bw, rh / cap);
            c.fillText(s, b.actualBoundingBoxLeft, 0);
            c.restore();
        });
        if (!tex) {
            tex = gl.createTexture();
            gl.bindTexture(gl.TEXTURE_2D, tex);
            for (const [a, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, v);
        }
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, word);
    };
    document.fonts.load('800 200px Syne', 'HIATO').catch(() => {}).then(() => {
        const st = piece(mark, MARK, {
            maxDpr: 2,
            onResize: writeWord,
            // left alone, the gap wanders through the word by itself
            rest: calm ? undefined : s => { s.tp = .75; s.tx = s.w * (.5 + .36 * Math.sin(s.t * .32)); s.ty = s.h * (.5 + .12 * Math.sin(s.t * .5)); }
        });
        if (st) listen(document.querySelector('.hero'), st);
        else document.documentElement.classList.add('no-gl');
    });

    // ---- the six concepts
    document.querySelectorAll('.slat').forEach(li => {
        const st = piece(li.querySelector('canvas'), SKETCH[li.dataset.sketch], { maxDpr: 1.25 });
        if (st) listen(li.querySelector('button'), st);
    });
})();
