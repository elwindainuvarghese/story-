import './style.css'
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// --- Audio Handling ---
const musicBtn = document.getElementById('music-toggle');
const bgMusic = document.getElementById('bg-music');
let isPlaying = false;

const playAudio = () => {
  if (!isPlaying) {
    bgMusic.volume = 0.3;
    bgMusic.play().then(() => {
      isPlaying = true;
      musicBtn.innerHTML = '🔇 Pause Magic';
    }).catch(e => console.log("Audio autoplay blocked", e));
  }
  window.removeEventListener('scroll', playAudio);
  window.removeEventListener('click', playAudio);
};

// Autoplay triggers
window.addEventListener('scroll', playAudio, { once: true });
window.addEventListener('click', playAudio, { once: true });

musicBtn.addEventListener('click', (e) => {
  e.stopPropagation(); // prevent double triggering
  if (isPlaying) {
    bgMusic.pause();
    musicBtn.innerHTML = '🎵 Play Magic';
  } else {
    bgMusic.play();
    musicBtn.innerHTML = '🔇 Pause Magic';
  }
  isPlaying = !isPlaying;
});

// --- GSAP Animations ---
const initAnimations = () => {
  // Title reveal letter by letter
  const title = document.querySelector('.title');
  const titleText = title.textContent;
  title.textContent = '';
  titleText.split('').forEach(char => {
    const span = document.createElement('span');
    span.textContent = char;
    span.style.opacity = '0';
    span.style.display = 'inline-block';
    if(char === ' ') span.style.width = '10px';
    title.appendChild(span);
  });

  gsap.to('.title span', {
    opacity: 1,
    duration: 0.1,
    stagger: 0.05,
    ease: 'power2.inOut',
    delay: 0.5
  });

  // Background Color Transitions
  const chapters = document.querySelectorAll('.chapter');
  const colors = [
    '#0b0b2a', // Cover: midnight
    '#2a1b10', // Chap 1: warm dark brown/gold
    '#1a202c', // Chap 2: cool dark
    '#1c2d22', // Chap 3: forest dark
    '#080812', // Chap 4: very dark
    '#0f0c29', // Chap 5: starry dark purple
    '#3a1c28', // Chap 6: cherry blossom dark
    '#050505'  // Final: black
  ];

  chapters.forEach((chapter, i) => {
    ScrollTrigger.create({
      trigger: chapter,
      start: "top 50%",
      end: "bottom 50%",
      onEnter: () => gsap.to('body', { backgroundColor: colors[i], duration: 1.5, ease: "power2.out" }),
      onEnterBack: () => gsap.to('body', { backgroundColor: colors[i], duration: 1.5, ease: "power2.out" }),
    });
  });

  // Parallax Backgrounds (Images)
  gsap.utils.toArray('.parallax-bg').forEach((bg) => {
    gsap.to(bg, {
      yPercent: 30,
      ease: 'none',
      scrollTrigger: {
        trigger: bg.parentElement,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
      }
    });
  });

  // Word-by-Word Text Reveals
  const splitTextToWords = (element) => {
    const text = element.innerText;
    element.innerHTML = '';
    text.split(' ').forEach(word => {
      const span = document.createElement('span');
      span.textContent = word + ' ';
      span.style.opacity = '0';
      span.style.display = 'inline-block';
      element.appendChild(span);
    });
    return element.querySelectorAll('span');
  };

  gsap.utils.toArray('.glass-panel p, .fade-text').forEach(textEl => {
    const words = splitTextToWords(textEl);
    gsap.to(words, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      stagger: 0.08,
      ease: 'power1.out',
      scrollTrigger: {
        trigger: textEl,
        start: 'top 85%',
      }
    });
  });

  // Question Dialogue
  const bubbles = gsap.utils.toArray('.question-dialogue .bubble');
  const tlQuestion = gsap.timeline({
    scrollTrigger: {
      trigger: '#chapter-5',
      start: 'top 50%',
    }
  });

  bubbles.forEach((bubble) => {
    tlQuestion.from(bubble, { opacity: 0, y: 20, duration: 1 }, "+=0.5");
  });
  
  tlQuestion.to('.star-names', { 
    opacity: 1, 
    scale: 1.1, 
    duration: 2, 
    ease: "elastic.out(1, 0.4)",
    onStart: triggerExplosion
  }, "+=1");

  // Final Page Reveal Dramatically
  const tlFinal = gsap.timeline({
    scrollTrigger: {
      trigger: '#chapter-final',
      start: 'top 50%',
    }
  });

  tlFinal.to('.line-1', { opacity: 1, duration: 2 })
         .to('.line-2', { opacity: 1, duration: 2 }, "+=2") // long pause
         .to('.line-3', { opacity: 1, duration: 2 }, "+=2.5") // longer pause
         .to('.glowing-names', { opacity: 1, y: -20, duration: 3 }, "+=1.5");
};

// --- Three.js Background System ---
const canvas = document.querySelector('#three-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x000000, 0.015);
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 5;

// 1. Starfield (Parallax)
const starsGeo = new THREE.BufferGeometry();
const starsCount = 3000;
const starsPos = new Float32Array(starsCount * 3);
for(let i=0; i<starsCount*3; i++) {
  starsPos[i*3] = (Math.random() - 0.5) * 40;
  starsPos[i*3+1] = (Math.random() - 0.5) * 40;
  starsPos[i*3+2] = (Math.random() - 0.5) * 20;
}
starsGeo.setAttribute('position', new THREE.BufferAttribute(starsPos, 3));
const starsMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.02, transparent: true, opacity: 0.8 });
const starsMesh = new THREE.Points(starsGeo, starsMat);
scene.add(starsMesh);

// 2. Parallax Clouds/Dust
const cloudsGeo = new THREE.BufferGeometry();
const cloudsCount = 300;
const cloudsPos = new Float32Array(cloudsCount * 3);
for(let i=0; i<cloudsCount*3; i++) {
  cloudsPos[i*3] = (Math.random() - 0.5) * 30;
  cloudsPos[i*3+1] = (Math.random() - 0.5) * 30;
  cloudsPos[i*3+2] = (Math.random() - 0.5) * 10;
}
cloudsGeo.setAttribute('position', new THREE.BufferAttribute(cloudsPos, 3));
const cloudsMat = new THREE.PointsMaterial({ color: 0x8888cc, size: 0.15, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending });
const cloudsMesh = new THREE.Points(cloudsGeo, cloudsMat);
scene.add(cloudsMesh);

// 3. Cherry Blossoms (Chapter 6)
const blossomsGeo = new THREE.BufferGeometry();
const blossomsCount = 800;
const blossomsPos = new Float32Array(blossomsCount * 3);
const blossomsVel = [];
for(let i=0; i<blossomsCount; i++) {
  blossomsPos[i*3] = (Math.random() - 0.5) * 20;
  blossomsPos[i*3+1] = Math.random() * 20 + 5; // Start above camera
  blossomsPos[i*3+2] = (Math.random() - 0.5) * 10;
  blossomsVel.push({
    x: (Math.random() - 0.5) * 0.01,
    y: -0.01 - Math.random() * 0.02,
    z: (Math.random() - 0.5) * 0.01
  });
}
blossomsGeo.setAttribute('position', new THREE.BufferAttribute(blossomsPos, 3));
const blossomsMat = new THREE.PointsMaterial({ color: 0xffb7c5, size: 0.08, transparent: true, opacity: 0 });
const blossomsMesh = new THREE.Points(blossomsGeo, blossomsMat);
scene.add(blossomsMesh);

// 4. Golden Explosion (Chapter 5)
const explosionGeo = new THREE.BufferGeometry();
const explosionCount = 1500;
const explosionPos = new Float32Array(explosionCount * 3);
const explosionVel = [];
let explosionActive = false;

for(let i=0; i<explosionCount; i++) {
  explosionPos[i*3] = 0;
  explosionPos[i*3+1] = 0;
  explosionPos[i*3+2] = 0;
  
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos((Math.random() * 2) - 1);
  const speed = 0.05 + Math.random() * 0.2;
  
  explosionVel.push({
    x: Math.sin(phi) * Math.cos(theta) * speed,
    y: Math.sin(phi) * Math.sin(theta) * speed,
    z: Math.cos(phi) * speed
  });
}
explosionGeo.setAttribute('position', new THREE.BufferAttribute(explosionPos, 3));
const explosionMat = new THREE.PointsMaterial({ color: 0xffd700, size: 0.04, transparent: true, opacity: 0, blending: THREE.AdditiveBlending });
const explosionMesh = new THREE.Points(explosionGeo, explosionMat);
scene.add(explosionMesh);

function triggerExplosion() {
  explosionActive = true;
  explosionMat.opacity = 1;
  // Reset positions
  const positions = explosionGeo.attributes.position.array;
  for(let i=0; i<explosionCount*3; i++) {
    positions[i] = 0;
  }
  // Fade out over time
  gsap.to(explosionMat, { opacity: 0, duration: 4, delay: 0.5, ease: "power2.out" });
}

// Handle Resize
window.addEventListener('resize', () => {
  renderer.setSize(window.innerWidth, window.innerHeight);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
});

// Scroll Effects
let scrollY = window.scrollY;
let maxScroll = document.body.scrollHeight - window.innerHeight;
window.addEventListener('scroll', () => {
  scrollY = window.scrollY;
  maxScroll = document.body.scrollHeight - window.innerHeight;
});

// Animation Loop
const clock = new THREE.Clock();

const tick = () => {
  const elapsedTime = clock.getElapsedTime();
  const scrollPercent = scrollY / (maxScroll || 1);

  // 1. Starfield movement
  starsMesh.rotation.y = elapsedTime * 0.02;
  starsMesh.position.y = scrollY * 0.005; // Parallax up

  // 2. Clouds movement
  cloudsMesh.rotation.y = elapsedTime * 0.01;
  cloudsMesh.position.y = scrollY * 0.008; // Faster parallax
  cloudsMesh.position.x = Math.sin(elapsedTime * 0.2) * 0.5;

  // 3. Cherry Blossoms (Chapter 6 trigger roughly > 0.7)
  if (scrollPercent > 0.7) {
    blossomsMat.opacity = gsap.utils.clamp(0, 1, blossomsMat.opacity + 0.02);
    const bPos = blossomsGeo.attributes.position.array;
    for(let i=0; i<blossomsCount; i++) {
      bPos[i*3] += blossomsVel[i].x + Math.sin(elapsedTime + i)*0.005;
      bPos[i*3+1] += blossomsVel[i].y;
      bPos[i*3+2] += blossomsVel[i].z;

      // Reset if too low
      if(bPos[i*3+1] < -5) {
        bPos[i*3+1] = 5 + Math.random() * 5;
        bPos[i*3] = (Math.random() - 0.5) * 20;
      }
    }
    blossomsGeo.attributes.position.needsUpdate = true;
  } else {
    blossomsMat.opacity = gsap.utils.clamp(0, 1, blossomsMat.opacity - 0.05);
  }

  // 4. Explosion update
  if (explosionActive && explosionMat.opacity > 0) {
    const ePos = explosionGeo.attributes.position.array;
    for(let i=0; i<explosionCount; i++) {
      ePos[i*3] += explosionVel[i].x;
      ePos[i*3+1] += explosionVel[i].y;
      ePos[i*3+2] += explosionVel[i].z;
      
      // Gravity / slowdown
      explosionVel[i].y -= 0.002;
      explosionVel[i].x *= 0.98;
      explosionVel[i].z *= 0.98;
    }
    explosionGeo.attributes.position.needsUpdate = true;
  }

  renderer.render(scene, camera);
  window.requestAnimationFrame(tick);
};

// Initialize
initAnimations();
tick();
