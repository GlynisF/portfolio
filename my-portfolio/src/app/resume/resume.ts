import { AfterViewInit, Component, OnDestroy } from '@angular/core';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-resume',
  imports: [],
  templateUrl: './resume.html',
  styleUrl: './resume.scss',
})
export class Resume implements AfterViewInit {
  ngAfterViewInit(): void {
    const sections = gsap.utils.toArray<HTMLElement>('.horizScroll img');

    if (!sections.length) {
      console.warn('⚠️ No images found for GSAP horizontal scroll.');
      return;
    }

    gsap.to(sections, {
      xPercent: -100 * (sections.length - 1),
      ease: "none",
      scrollTrigger: {
        trigger: ".gallery-container",
        pin: ".gallery",
        scrub: 1,
        start: "top top",
        end: () => "+=" + (window.innerWidth * sections.length),
        markers: true // turn ON markers to debug
      }
    });
  }




  private initScrollGallery(): void {
    const markers = gsap.utils.toArray<HTMLElement>('.contentMarker');
    const images = gsap.utils.toArray<HTMLImageElement>('.left-content img');
    let activeIndex = 0;

    // show first image
    images[0].classList.add('active');

    function showImage(index: number) {
      if (index === activeIndex) return;
      const prev = images[activeIndex];
      const next = images[index];

      prev.classList.remove('active');
      prev.classList.add('leaving');
      next.classList.add('active');

      // animate transition with GSAP for smoother control
      gsap.fromTo(
        next,
        { x: 150, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.8, ease: 'power2.out' }
      );
      gsap.to(prev, {
        x: -150,
        opacity: 0,
        duration: 0.5,
        ease: 'power2.in',
        onComplete: () => prev.classList.remove('leaving'),
      });

      activeIndex = index;
    }

    // scroll behavior
    markers.forEach((marker, i) => {
      ScrollTrigger.create({
        trigger: marker,
        start: 'top center',
        end: 'bottom center',
        onEnter: () => showImage(i),
        onEnterBack: () => showImage(i),
      });
    });

    // manual buttons
    document.querySelector('.next')?.addEventListener('click', () => {
      const next = (activeIndex + 1) % images.length;
      showImage(next);
    });

    document.querySelector('.prev')?.addEventListener('click', () => {
      const prev = (activeIndex - 1 + images.length) % images.length;
      showImage(prev);
    });

    // pin left side
    ScrollTrigger.create({
      trigger: '.content-container',
      start: 'top top',
      end: 'bottom bottom',
      pin: '.left-content',
      pinSpacing: false,
    });
  }
}
