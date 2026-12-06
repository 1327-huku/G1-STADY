// stack-ui.js (Ultimate Edition - Enhanced Visuals & Physics)
// 描画・アニメーション・物理演算を管理するモジュール
// ※必ず事前に stack-audio.js を読み込んでください。

class Spring {
    constructor(stiffness = 0.1, damping = 0.8) {
        this.value = 0;
        this.target = 0;
        this.velocity = 0;
        this.stiffness = stiffness;
        this.damping = damping;
    }
    update() {
        const force = (this.target - this.value) * this.stiffness;
        this.velocity = (this.velocity + force) * this.damping;
        this.value += this.velocity;
        return this.value;
    }
    setTarget(t) {
        this.target = t;
    }
}

class ParticleSystem {
    constructor(container) {
        this.canvas = document.createElement('canvas');
        this.canvas.style.position = 'absolute';
        this.canvas.style.inset = '0';
        this.canvas.style.pointerEvents = 'none';
        this.canvas.style.zIndex = '9999';
        container.appendChild(this.canvas);
        
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        this.width = this.canvas.width = window.innerWidth;
        this.height = this.canvas.height = window.innerHeight;
    }

    spawnBurst(x, y, dirX, dirY) {
        const count = 50; // パーティクル数を増量
        for (let i = 0; i < count; i++) {
            const baseAngle = Math.atan2(dirY, dirX);
            const spread = (Math.random() - 0.5) * 2.0; // 拡散を広く
            const angle = baseAngle + spread;
            const speed = Math.random() * 50 + 20;
            
            this.particles.push({
                x: x,
                y: y,
                z: Math.random() * 60 - 30,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                vz: (Math.random() - 0.5) * 15,
                life: 1.0,
                decay: Math.random() * 0.02 + 0.01,
                size: Math.random() * 6 + 2,
                color: Math.random() > 0.3 ? '#ffd700' : '#ffffff',
                rotation: Math.random() * Math.PI * 2,
                rotSpeed: (Math.random() - 0.5) * 0.8
            });
        }
    }

    updateAndDraw() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            
            p.x += p.vx;
            p.y += p.vy;
            p.z += p.vz;
            
            p.vx *= 0.90; 
            p.vy *= 0.90;
            p.vz *= 0.90;
            
            p.rotation += p.rotSpeed;
            p.life -= p.decay;
            
            const scale = Math.max(0.1, (p.z + 100) / 100);
            
            this.ctx.save();
            this.ctx.globalAlpha = Math.max(0, Math.pow(p.life, 1.5)); // 消え方をより自然に
            this.ctx.fillStyle = p.color;
            this.ctx.shadowColor = p.color;
            this.ctx.shadowBlur = 20 * scale;
            
            this.ctx.translate(p.x, p.y);
            this.ctx.rotate(p.rotation);
            this.ctx.scale(scale, scale);
            
            this.ctx.beginPath();
            this.ctx.moveTo(0, -p.size);
            this.ctx.lineTo(p.size / 2, 0);
            this.ctx.lineTo(0, p.size);
            this.ctx.lineTo(-p.size / 2, 0);
            this.ctx.closePath();
            this.ctx.fill();
            
            this.ctx.restore();
            
            if (p.life <= 0) this.particles.splice(i, 1);
        }
    }
}

window.CardStack = {
    async run(results) {
        return new Promise((resolve) => {
            if (!results || !Array.isArray(results) || results.length === 0) {
                return resolve();
            }

            // --- STAGE SETUP ---
            const overlay = document.createElement('div');
            overlay.style.position = 'fixed';
            overlay.style.inset = '0';
            overlay.style.zIndex = '2147483647';
            overlay.style.background = 'radial-gradient(circle at 50% 30%, #1e1e2d 0%, #030305 70%, #000000 100%)';
            
            overlay.style.opacity = '0';
            overlay.style.transition = 'opacity 0.5s ease-out';
            overlay.style.touchAction = 'none'; 
            overlay.style.userSelect = 'none';
            overlay.style.webkitUserSelect = 'none';
            document.body.appendChild(overlay);

            const scene = document.createElement('div');
            scene.style.position = 'absolute';
            scene.style.inset = '0';
            scene.style.perspective = '1500px'; 
            scene.style.webkitPerspective = '1500px';
            scene.style.display = 'flex';
            scene.style.justifyContent = 'center';
            scene.style.alignItems = 'center';
            overlay.appendChild(scene);

            const particleSys = new ParticleSystem(overlay);

            // --- STACK AREA ---
            const stackArea = document.createElement('div');
            stackArea.style.position = 'relative';
            stackArea.style.width = 'min(72%, 350px)'; 
            stackArea.style.aspectRatio = '63/88'; 
            stackArea.style.transformStyle = 'preserve-3d';
            stackArea.style.webkitTransformStyle = 'preserve-3d';
            scene.appendChild(stackArea);

            const fakeShadow = document.createElement('div');
            fakeShadow.style.position = 'absolute';
            fakeShadow.style.inset = '-15%';
            fakeShadow.style.background = 'rgba(0,0,0,0.85)';
            fakeShadow.style.filter = 'blur(50px)';
            fakeShadow.style.transform = 'translateZ(-250px)';
            stackArea.appendChild(fakeShadow);

            const message = document.createElement('div');
            message.innerText = 'スワイプで傾き / タップでめくる';
            message.style.position = 'absolute';
            message.style.bottom = '12%';
            message.style.width = '100%';
            message.style.textAlign = 'center';
            message.style.color = 'rgba(255,255,255,0.9)';
            message.style.fontSize = '18px';
            message.style.fontWeight = 'bold';
            message.style.letterSpacing = '0.25em';
            message.style.pointerEvents = 'none';
            message.style.textShadow = '0 4px 15px rgba(255,255,255,0.6)';
            message.style.animation = 'pulse-opacity-ultimate 1.5s infinite ease-in-out';
            overlay.appendChild(message);

            // --- CARDS GENERATION ---
            const cardWrappers = [];
            const THICKNESS = 5; // 品質向上のため層を増加
            const LAYER_GAP = 1.2; 
            
            results.forEach((res, index) => {
                const wrapper = document.createElement('div');
                wrapper.style.position = 'absolute';
                wrapper.style.inset = '0';
                wrapper.style.transformStyle = 'preserve-3d';
                wrapper.style.webkitTransformStyle = 'preserve-3d';
                wrapper.style.zIndex = results.length - index; 
                
                const depthZ = index * -(THICKNESS * LAYER_GAP + 2.0); 
                wrapper.style.transform = `translateZ(${depthZ}px)`;
                
                const frontSurface = document.createElement('div');
                frontSurface.style.position = 'absolute';
                frontSurface.style.inset = '0';
                frontSurface.style.transform = 'translateZ(1px)';
                frontSurface.style.containerType = 'inline-size'; 
                wrapper.appendChild(frontSurface);

                const cardDOM = typeof window.makeCard === 'function' ? window.makeCard(res.c) : document.createElement('div');
                cardDOM.style.position = 'absolute';
                cardDOM.style.inset = '0';
                cardDOM.style.width = '100%';
                cardDOM.style.height = '100%';
                frontSurface.appendChild(cardDOM);
                
                const shine = document.createElement('div');
                shine.style.position = 'absolute';
                shine.style.inset = '0';
                shine.style.borderRadius = 'min(4.5cqw, 15px)'; 
                shine.style.background = `
                    linear-gradient(
                        115deg, 
                        transparent 20%, 
                        rgba(255, 255, 255, 0.5) 40%, 
                        rgba(255, 255, 255, 1.0) 50%, 
                        rgba(255, 255, 255, 0.5) 60%, 
                        transparent 80%
                    )
                `;
                shine.style.backgroundSize = '250% 250%';
                shine.style.mixBlendMode = 'color-dodge'; 
                shine.style.pointerEvents = 'none';
                shine.style.opacity = '0'; 
                frontSurface.appendChild(shine);
                wrapper.shineElement = shine;

                for (let i = 0; i <= THICKNESS; i++) {
                    const layer = document.createElement('div');
                    layer.style.position = 'absolute';
                    layer.style.inset = '0';
                    layer.style.borderRadius = 'min(4.5cqw, 15px)';
                    layer.style.background = i === THICKNESS ? '#1a1a1a' : (i % 2 === 0 ? '#eeeeee' : '#dddddd');
                    layer.style.border = '1px solid rgba(0,0,0,0.15)';
                    layer.style.transform = `translateZ(${-i * LAYER_GAP}px)`;
                    
                    if (i === THICKNESS) {
                        layer.style.boxShadow = '0 12px 30px rgba(0,0,0,0.9), inset 0 0 15px rgba(0,0,0,0.6)';
                    }
                    wrapper.appendChild(layer);
                }

                stackArea.appendChild(wrapper);
                cardWrappers.push(wrapper);
                
                if (typeof window.fit === 'function') {
                    requestAnimationFrame(() => window.fit(cardDOM));
                }
            });

            // --- INTERACTION ---
            const springX = new Spring(0.12, 0.75); // レスポンス向上
            const springY = new Spring(0.12, 0.75);
            const springZ = new Spring(0.15, 0.7); 
            
            let isDragging = false;
            let startX = 0, startY = 0, lastX = 0, lastY = 0;
            let dragDistance = 0;

            const handlePointerDown = (e) => {
                if (window.audioEngine) window.audioEngine.unlock(); 
                
                const clientX = e.touches ? e.touches[0].clientX : e.clientX;
                const clientY = e.touches ? e.touches[0].clientY : e.clientY;
                isDragging = true;
                startX = lastX = clientX;
                startY = lastY = clientY;
                dragDistance = 0;
                
                springZ.setTarget(-70);
            };

            const handlePointerMove = (e) => {
                if (!isDragging) return;
                e.preventDefault(); 
                const clientX = e.touches ? e.touches[0].clientX : e.clientX;
                const clientY = e.touches ? e.touches[0].clientY : e.clientY;
                
                const dx = clientX - lastX;
                const dy = clientY - lastY;
                lastX = clientX;
                lastY = clientY;
                
                dragDistance += Math.sqrt(dx * dx + dy * dy);
                
                let targetX = springX.target - dy * 0.8; 
                let targetY = springY.target + dx * 0.8;
                
                springX.setTarget(Math.max(-75, Math.min(75, targetX)));
                springY.setTarget(Math.max(-75, Math.min(75, targetY)));
            };

            const handlePointerUp = () => {
                if (!isDragging) return;
                isDragging = false;
                
                springZ.setTarget(0); 
                
                if (dragDistance < 15) {
                    drawEpicCard(lastX, lastY);
                } else {
                    springX.setTarget(0);
                    springY.setTarget(0);
                }
            };

            const preventDefaultTouch = (e) => {
                // スワイプによるリロードやスクロールを完全に防止
                if (e.cancelable) e.preventDefault();
            };

            overlay.addEventListener('mousedown', handlePointerDown);
            window.addEventListener('mousemove', handlePointerMove, {passive: false});
            window.addEventListener('mouseup', handlePointerUp);
            
            overlay.addEventListener('touchstart', handlePointerDown, {passive: false});
            window.addEventListener('touchmove', handlePointerMove, {passive: false});
            // iOSのバウンシング（画面全体のスクロール）を防止するためドキュメントレベルでイベントを停止
            document.addEventListener('touchmove', preventDefaultTouch, {passive: false}); 
            window.addEventListener('touchend', handlePointerUp);

            // --- ANIMATION LOOP ---
            let rafId;
            let cameraShakeX = 0;
            let cameraShakeY = 0;
            let cameraShakeZ = 0;
            
            const loop = (time) => {
                if (overlay.style.opacity === '0' && stackArea.children.length === 1) return; 
                
                const rotX = springX.update();
                const rotY = springY.update();
                const pushZ = springZ.update();
                
                cameraShakeX *= 0.85;
                cameraShakeY *= 0.85;
                cameraShakeZ *= 0.85;
                
                const floatY = isDragging ? 0 : Math.sin(time / 500) * 15; 
                
                stackArea.style.transform = `
                    translate3d(${cameraShakeX}px, ${floatY + cameraShakeY}px, ${pushZ + cameraShakeZ}px) 
                    rotateX(${rotX}deg) 
                    rotateY(${rotY}deg)
                `;

                const tiltIntensity = Math.min(1, (Math.abs(rotX) + Math.abs(rotY)) / 45);
                const bgPosX = 50 + (rotY * 1.5);
                const bgPosY = 50 - (rotX * 1.5);
                
                cardWrappers.forEach((wrapper, i) => {
                    if (wrapper.shineElement && i === currentIndex) {
                        wrapper.shineElement.style.opacity = isDragging ? tiltIntensity + 0.3 : (Math.sin(time/250)*0.2 + 0.15);
                        wrapper.shineElement.style.backgroundPosition = `${bgPosX}% ${bgPosY}%`;
                    }
                });

                particleSys.updateAndDraw();
                
                rafId = requestAnimationFrame(loop);
            };
            requestAnimationFrame(loop);

            // --- DRAW EPIC CARD ---
            let currentIndex = 0;
            let isAnimating = false;

            const drawEpicCard = (x, y) => {
                if (isAnimating || currentIndex >= cardWrappers.length) return;
                isAnimating = true;

                const wrapper = cardWrappers[currentIndex];
                
                // ★ Phase 1: 溜め
                if (window.audioEngine) window.audioEngine.play(); 
                
                wrapper.style.transition = 'transform 0.12s cubic-bezier(0.2, 0.9, 0.3, 1.3)';
                wrapper.style.transform = `translate3d(0, 0, 250px) scale(1.18)`; 
                
                if(wrapper.shineElement) {
                    wrapper.shineElement.style.transition = 'opacity 0.1s, background-position 0.1s';
                    wrapper.shineElement.style.opacity = '1';
                    wrapper.shineElement.style.backgroundPosition = '50% 50%';
                }

                // ★ Phase 2: 上方向へ一直線に吹き飛ばす
                setTimeout(() => {
                    if (window.audioEngine) window.audioEngine.play(); 
                    
                    cameraShakeX = (Math.random() - 0.5) * 100;
                    cameraShakeY = (Math.random() - 0.5) * 100;
                    
                    const dir = (Math.random() * 2) - 1; 
                    const throwDistance = Math.max(window.innerWidth, window.innerHeight) * 1.8; 
                    const throwX = dir * throwDistance * 0.6; 
                    const throwY = -throwDistance * (1 - Math.abs(dir)*0.3);
                    
                    particleSys.spawnBurst(x || window.innerWidth/2, y || window.innerHeight/2, throwX, throwY);

                    // 直線的でダイナミックな軌道
                    wrapper.style.transition = 'transform 0.4s cubic-bezier(0.4, 0, 1, 1)';
                    
                    const rotZ = dir * 180 + (Math.random() * 90 - 45); 
                    const rotY = dir * 90;
                    
                    wrapper.style.transform = `translate3d(${throwX}px, ${throwY}px, 400px) rotateY(${rotY}deg) rotateZ(${rotZ}deg) scale(1.4)`;
                    wrapper.style.opacity = '1'; 
                    
                    currentIndex++;
                    
                    // 10連タップのためにアニメーションロック時間を短縮
                    setTimeout(() => { isAnimating = false; }, 100); 
                    
                    if (currentIndex >= cardWrappers.length) {
                        message.style.opacity = '0';
                        setTimeout(() => {
                            overlay.style.opacity = '0';
                            setTimeout(() => {
                                cancelAnimationFrame(rafId);
                                window.removeEventListener('mousemove', handlePointerMove);
                                window.removeEventListener('mouseup', handlePointerUp);
                                window.removeEventListener('touchmove', handlePointerMove);
                                document.removeEventListener('touchmove', preventDefaultTouch);
                                window.removeEventListener('touchend', handlePointerUp);
                                if (document.body.contains(overlay)) document.body.removeChild(overlay);
                                resolve(); 
                            }, 500); 
                        }, 800); 
                    }
                }, 130);
            };

            setTimeout(() => { overlay.style.opacity = '1'; }, 50);
        });
    }
};

if (!document.getElementById('stack-animations-ultimate')) {
    const style = document.createElement('style');
    style.id = 'stack-animations-ultimate';
    style.innerHTML = `
    @keyframes pulse-opacity-ultimate {
        0% { opacity: 0.2; transform: scale(0.97); }
        50% { opacity: 1; transform: scale(1.03); text-shadow: 0 0 25px rgba(255,255,255,0.9); }
        100% { opacity: 0.2; transform: scale(0.97); }
    }
    `;
    document.head.appendChild(style);
}
