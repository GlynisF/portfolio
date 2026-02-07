import { ElementRef, Inject, Injectable, InjectionToken, NgZone } from '@angular/core';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { Draggable } from 'gsap/Draggable';


interface ContentElement extends HTMLElement {
  enter?: () => void;
  leave?: () => void;
}

interface WrappedScrollTrigger extends ScrollTrigger {
  wrapping?: boolean;
}

interface Vars {
  trigger?: gsap.DOMTarget;
}

export interface LoopOptions {
  repeat?: number;
  paused?: boolean;
  draggable?: boolean;
  onChange?: (el: HTMLElement, index: number) => void;
}

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

@Injectable({
  providedIn: 'root'
})
export class Gsap {

  private contexts: gsap.Context[] = [];

  constructor(private ngZone: NgZone) { }


  infiniteScroll(start: string, pin: string) {
    gsap.to("img", { opacity: 1, delay: 0.1 });

    let iteration = 0; // iteration counter for seamless looping
    const spacing = 0.1; // stagger spacing
    const snap = gsap.utils.snap(spacing);
    const cards = gsap.utils.toArray<HTMLElement>('.cards li'); // convert node list
    const seamlessLoop = this.buildSeamlessLoop(cards, spacing);

    // Tween for scrubbing playhead on the seamless loop
    const scrub = gsap.to(seamlessLoop, {
      totalTime: 0,
      duration: 0.5,
      ease: "power3",
      paused: true
    });

    // ScrollTrigger setup
    const trigger: WrappedScrollTrigger = ScrollTrigger.create({
      // trigger: '.gallery-container',
      start: start,
      onUpdate: (self) => {
        const st = self as WrappedScrollTrigger;

        if (self.progress === 1 && self.direction > 0 && !st.wrapping) {
          this.wrapForward(st);
        } else if (self.progress < 1e-5 && self.direction < 0 && !st.wrapping) {
          this.wrapBackward(st);
        } else {
          scrub.vars['totalTime'] = snap((iteration + self.progress) * seamlessLoop.duration());
          scrub.invalidate().restart();
          st.wrapping = false;
        }
      }, end: "+=5000",
      pin: pin,
    }) as WrappedScrollTrigger;

    // Helper function to jump scrub to a given totalTime
    const scrubTo = (totalTime: number) => {
      const progress = (totalTime - seamlessLoop.duration() * iteration) / seamlessLoop.duration();
      if (progress > 1) this.wrapForward(trigger);
      else if (progress < 0) this.wrapBackward(trigger);
      else trigger.scroll(trigger.start + progress * (trigger.end - trigger.start));
    };

    // Click listeners for next/prev controls
    document.querySelector(".next")?.addEventListener("click", () =>
      scrubTo(scrub.vars['totalTime'] + spacing)
    );

    document.querySelector(".prev")?.addEventListener("click", () =>
      scrubTo(scrub.vars['totalTime'] - spacing)
    );

    // Forward/Backward helpers defined after use
    this.wrapForward = (tr: WrappedScrollTrigger) => {
      iteration++;
      tr.wrapping = true;
      tr.scroll(tr.start + 1);
    };

    this.wrapBackward = (tr: WrappedScrollTrigger) => {
      iteration--;
      if (iteration < 0) {
        iteration = 9;
        seamlessLoop.totalTime(seamlessLoop.totalTime() + seamlessLoop.duration() * 10);
        scrub.pause();
      }
      tr.wrapping = true;
      tr.scroll(tr.end - 1);
    };
  }

  private wrapForward(trigger: WrappedScrollTrigger) { }
  private wrapBackward(trigger: WrappedScrollTrigger) { }

  // Build seamless looping GSAP timeline
  private buildSeamlessLoop(items: HTMLElement[], spacing: number) {
    const overlap = Math.ceil(1 / spacing);
    const startTime = items.length * spacing + 0.5;
    const loopTime = (items.length + overlap) * spacing + 1;

    const rawSequence = gsap.timeline({ paused: true });
    const seamlessLoop = gsap.timeline({
      paused: true,
      repeat: -1,
      onRepeat() {
        // TypeScript-safe access to private GSAP internals
        const t = this as any;
        if (t['_time'] === t['_dur']) {
          t['_tTime'] += t['_dur'] - 0.01;
        }
      }
    });

    gsap.set(items, { xPercent: 400, opacity: 0, scale: 0 });

    // Create animations for each card (with overlap on ends for looping)
    for (let i = 0; i < items.length + overlap * 2; i++) {
      const index = i % items.length;
      const item = items[index];
      const time = i * spacing;

      rawSequence
        .fromTo(
          item,
          { scale: 0, opacity: 0 },
          {
            scale: 1.5,
            opacity: 1,
            zIndex: 100,
            duration: 0.5,
            yoyo: true,
            repeat: 1,
            ease: "power1.in",
            immediateRender: false
          },
          time
        )
        .fromTo(
          item,
          { xPercent: 400 },
          { xPercent: -400, duration: 1, ease: "none", immediateRender: false },
          time
        );

      if (i <= items.length) seamlessLoop.add("label" + i, time);
    }

    // Make the playhead move seamlessly
    rawSequence.time(startTime);
    seamlessLoop
      .to(rawSequence, { time: loopTime, duration: loopTime - startTime, ease: "none" })
      .fromTo(
        rawSequence,
        { time: overlap * spacing + 1 },
        { time: startTime, duration: startTime - (overlap * spacing + 1), ease: "none" }
      );

    return seamlessLoop;

  }


  horizontalScroll(element: string, trigger: string, pin: string, position?: string | number, positionY?: string | number) {
    const sections = gsap.utils.toArray<HTMLElement>(element);

    if (!sections.length) {
      console.warn('⚠️ No images found for GSAP horizontal scroll.');
      return;
    }

    gsap.to(sections, {
      xPercent: -100 * (sections.length - 1),
      ease: "none",
      scrollTrigger: {
        trigger: trigger,
        pin: pin,
        scrub: 1,
        start: `{{position}} {{positionY}}`,
        end: () => "+=" + (window.innerWidth * sections.length),
        markers: true // turn ON markers to debug
      }
    });
  }

  pinnedScroll() {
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

  hScroll() {
    let sections = gsap.utils.toArray(".wrapper .box");

    let scrollTween = gsap.to(sections, {
      xPercent: -100 * (sections.length - 1),
      ease: "none", // <-- IMPORTANT!
      scrollTrigger: {
        trigger: ".wrapper",
        pin: true,
        scrub: 0.1,
        //snap: directionalSnap(1 / (sections.length - 1)),
        end: "+=3000"
      }
    });

    gsap.set(".frame-1, .frame-2", { y: 100 });
    ScrollTrigger.defaults({ markers: { startColor: "white", endColor: "white" } });

    // red section
    gsap.to(".frame-1", {
      y: -130,
      duration: 2,
      ease: "elastic",
      scrollTrigger: {
        trigger: ".frame-1",
        containerAnimation: scrollTween,
        start: "left center",
        toggleActions: "play none none reset",
        id: "1",
      }
    });


    // gray section
    gsap.to(".frame-2", {
      y: -120,
      ease: "none",
      scrollTrigger: {
        trigger: ".frame-2",
        containerAnimation: scrollTween,
        start: "center 80%",
        end: "center 20%",
        scrub: true,
        id: "2"
      }
    });

    // purple section
    ScrollTrigger.create({
      trigger: ".frame-3",
      containerAnimation: scrollTween,
      toggleClass: "active",
      start: "center 60%",
      id: "3"
    });

    // green section
    ScrollTrigger.create({
      trigger: ".frame-4",
      containerAnimation: scrollTween,
      start: "center 65%",
      end: "center 51%",
      onEnter: () => console.log("enter"),
      onLeave: () => console.log("leave"),
      onEnterBack: () => console.log("enterBack"),
      onLeaveBack: () => console.log("leaveBack"),
      onToggle: self => console.log("active", self.isActive),
      id: "4"
    });

    // only show the relevant section's markers at any given time
    gsap.set(".gsap-marker-start, .gsap-marker-end, .gsap-marker-scroller-start, .gsap-marker-scroller-end", { autoAlpha: 0 });
    ["red", "gray", "purple", "green"].forEach((triggerClass, i) => {
      ScrollTrigger.create({
        trigger: "." + triggerClass,
        containerAnimation: scrollTween,
        start: "left 30%",
        end: i === 3 ? "right right" : "right 30%",
        markers: false,
        onToggle: self => gsap.to(".marker-" + (i + 1), { duration: 0.25, autoAlpha: self.isActive ? 1 : 0 })
      });
    });
  }



}




