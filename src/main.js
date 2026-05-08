import './style.css'
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// --- Audio Handling ---
const musicBtn = document.getElementById('music-toggle');
const bgMusic = document.getElementById('bg-music');
let isPlaying = false;

musicBtn.addEventListener('click', () => {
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
  // Title reveal
  const title = document.querySelector('.title');
  const titleText = title.textContent;
  title.textContent = '';
  
  // Split text for letter animation
  titleText.split('').forEach(char => {
    const span = document.createElement('span');
    span.textContent = char;
    span.style.opacity = '0';
    span.style.display = 'inline-block';
    title.appendChild(span);
  });

  gsap.to('.title span', {
    opacity: 1,
    y: 0,
    duration: 0.1,
    stagger: 0.05,
    ease: 'power2.inOut',
    delay: 0.5
  });

  // Parallax Backgrounds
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

  // Fade Text in Chapter 4
  gsap.utils.toArray('.fade-text').forEach(text => {
    gsap.from(text, {
      opacity: 0,
      y: 20,
      duration: 1.5,
      scrollTrigger: {
        trigger: text,
        start: 'top 80%',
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
  
  tlQuestion.to('.star-names', { opacity: 1, scale: 1.2, duration: 2, ease: "elastic.out(1, 0.3)" }, "+=1");

  // Final Page Reveal
  const tlFinal = gsap.timeline({
    scrollTrigger: {
      trigger: '#chapter-final',
      start: 'top 60%',
    }
  });

  tlFinal.to('.line-1', { opacity: 1, duration: 1.5 })
         .to('.line-2', { opacity: 1, duration: 1.5 }, "+=1")
         .to('.line-3', { opacity: 1, duration: 1.5 }, "+=1")
         .to('.glowing-names', { opacity: 1, y: -20, duration: 3 }, "+=1");
};

// --- Three.js Background System ---
const canvas = document.querySelector('#three-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 5;

// Particles (Stars / Rain / Blossoms)
const particlesGeometry = new THREE.BufferGeometry();
const particlesCount = 2000;
const posArray = new Float32Array(particlesCount * 3);

for(let i = 0; i < particlesCount * 3; i++) {
  posArray[i] = (Math.random() - 0.5) * 15;
}

particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

// Default Material (Stars)
const particlesMaterial = new THREE.PointsMaterial({
  size: 0.02,
  color: 0xfffdd0,
  transparent: true,
  opacity: 0.8,
  blending: THREE.AdditiveBlending
});

const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
scene.add(particlesMesh);

// Handle Resize
window.addEventListener('resize', () => {
  renderer.setSize(window.innerWidth, window.innerHeight);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
});

// Scroll Effects on Three.js
let scrollY = window.scrollY;
window.addEventListener('scroll', () => {
  scrollY = window.scrollY;
});

// Animation Loop
const clock = new THREE.Clock();

const tick = () => {
  const elapsedTime = clock.getElapsedTime();

  // Gentle rotation
  particlesMesh.rotation.y = elapsedTime * 0.05;
  particlesMesh.rotation.x = -scrollY * 0.0005; // Parallax effect

  // Change particle behavior based on scroll depth roughly
  const maxScroll = document.body.scrollHeight - window.innerHeight;
  const scrollPercent = scrollY / maxScroll;

  // Between 0.4 and 0.6 (Rainy scene) -> Make them look like rain
  if (scrollPercent > 0.4 && scrollPercent < 0.6) {
    particlesMaterial.color.setHex(0xaaaaaa);
    particlesMaterial.size = 0.04;
    particlesMesh.position.y = (elapsedTime * -2) % 5; 
  } 
  // Past 0.8 (Cherry Blossoms / Travel)
  else if (scrollPercent > 0.8) {
    particlesMaterial.color.setHex(0xffb7c5); // Pinkish
    particlesMaterial.size = 0.03;
    particlesMesh.position.y = Math.sin(elapsedTime * 0.5) * 0.5;
  }
  // Default (Stars)
  else {
    particlesMaterial.color.setHex(0xfffdd0);
    particlesMaterial.size = scrollPercent > 0.6 ? 0.05 : 0.02; // Bigger stars for rooftop
    particlesMesh.position.y = 0;
  }

  renderer.render(scene, camera);
  window.requestAnimationFrame(tick);
};

// Initialize
initAnimations();
tick();
