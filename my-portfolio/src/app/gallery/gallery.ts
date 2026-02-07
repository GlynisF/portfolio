import {
  Component,
  AfterViewInit,
  OnDestroy,
  ElementRef,
  ViewChild,
} from '@angular/core';

import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';
import ModifiersPlugin from 'gsap/all';
import { prototypes } from '../syntax/syntax';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { MatTabChangeEvent } from '@angular/material/tabs';



gsap.registerPlugin(ScrollTrigger, ModifiersPlugin);

interface WrappedScrollTrigger extends ScrollTrigger {
  wrapping?: boolean;
}

@Component({
  standalone: true,
  imports: [MatIconModule, CommonModule],
  selector: 'app-gallery',
  templateUrl: './gallery.html',
  styleUrls: ['./gallery.scss']
})
export class Gallery implements AfterViewInit, OnDestroy {
  @ViewChild('gallery', { static: false }) gallery!: ElementRef<HTMLDivElement>;
  @ViewChild('cards', { static: false }) cardsContainer!: ElementRef<HTMLUListElement>;
  @ViewChild('nextBtn', { static: false }) nextBtn!: ElementRef<HTMLButtonElement>;
  @ViewChild('prevBtn', { static: false }) prevBtn!: ElementRef<HTMLButtonElement>;

  prototypes: any[] = [...prototypes];

  private scrub!: gsap.core.Tween;
  private seamlessLoop!: gsap.core.Timeline;
  private trigger!: WrappedScrollTrigger;
  private iteration = 0;
  private spacing = 0.1;
  galleryInitialized = false;

  ngAfterViewInit(): void {
    // Wait for DOM to render
    setTimeout(() => {
      if (this.gallery && this.cardsContainer && this.nextBtn && this.prevBtn) {
        this.initGsap();
      }
    }, 0);
  }



  ngOnDestroy(): void {
    ScrollTrigger.getAll().forEach(t => t.kill());
    gsap.globalTimeline.clear();
  }

  private initGsap() {
    const cards = Array.from(
      this.cardsContainer.nativeElement.querySelectorAll('li')
    );

    gsap.to("img", { opacity: 1, delay: 0.1 });
    ScrollTrigger.normalizeScroll(true);

    const snap = gsap.utils.snap(this.spacing);

    this.seamlessLoop = this.buildSeamlessLoop(cards as HTMLElement[], this.spacing);

    this.scrub = gsap.to(this.seamlessLoop, {
      totalTime: 0,
      duration: 0.5,
      ease: "power3",
      paused: true
    });

    this.trigger = ScrollTrigger.create({
      start: 0,
      end: "+=3000",
      pin: this.gallery.nativeElement,
      onUpdate: (self) => {
        const wrappedSelf = self as WrappedScrollTrigger;

        if (wrappedSelf.progress === 1 && wrappedSelf.direction > 0 && !wrappedSelf.wrapping) {
          this.wrapForward(wrappedSelf);
        } else if (wrappedSelf.progress < 1e-5 && wrappedSelf.direction < 0 && !wrappedSelf.wrapping) {
          this.wrapBackward(wrappedSelf);
        } else {
          this.scrub.vars['totalTime'] =
            snap((this.iteration + wrappedSelf.progress) * this.seamlessLoop.duration());
          this.scrub.invalidate().restart();
          wrappedSelf.wrapping = false;
        }
      }
    });

    // Buttons
    this.nextBtn.nativeElement.addEventListener('click', () =>
      this.scrubTo(this.scrub.vars['totalTime'] + this.spacing)
    );
    this.prevBtn.nativeElement.addEventListener('click', () =>
      this.scrubTo(this.scrub.vars['totalTime'] - this.spacing)
    );
  }

  private wrapForward(trigger: WrappedScrollTrigger) {
    this.iteration++;
    trigger.wrapping = true;
    trigger.scroll(trigger.start + 1); // tiny nudge to avoid stuck progress
  }

  private wrapBackward(trigger: WrappedScrollTrigger) {
    this.iteration--;
    if (this.iteration < 0) {
      this.iteration = 9;
      this.seamlessLoop.totalTime(
        this.seamlessLoop.totalTime() +
        this.seamlessLoop.duration() * 10
      );
      this.scrub.pause();
    }
    trigger.wrapping = true;
    trigger.scroll(trigger.end - 1);
  }

  private scrubTo(totalTime: number) {
    const loopDur = this.seamlessLoop.duration();
    let progress = (totalTime - loopDur * this.iteration) / loopDur;

    if (progress > 1) {
      this.wrapForward(this.trigger);
    } else if (progress < 0) {
      this.wrapBackward(this.trigger);
    } else {
      this.trigger.scroll(
        this.trigger.start + progress * (this.trigger.end - this.trigger.start)
      );
    }
  }

  private buildSeamlessLoop(items: HTMLElement[], spacing: number) {
    let overlap = Math.ceil(1 / spacing),
      startTime = items.length * spacing + 0.5,
      loopTime = (items.length + overlap) * spacing + 1,
      raw = gsap.timeline({ paused: true }),
      loop = gsap.timeline({
        paused: true,
        repeat: -1,
        onRepeat() {
          // rare GSAP fix
          // @ts-ignore
          this._time === this._dur && (this._tTime += this._dur - 0.01);
        }
      });

    gsap.set(items, { xPercent: 400, opacity: 0, scale: 0 });

    const total = items.length + overlap * 2;
    for (let i = 0; i < total; i++) {
      const item = items[i % items.length];
      const time = i * spacing;

      raw.fromTo(
        item,
        { scale: 0, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.5, repeat: 1, yoyo: true, ease: "power1.in" },
        time
      )
        .fromTo(
          item,
          { xPercent: 400 },
          { xPercent: -400, duration: 1, ease: "none" },
          time
        );
    }

    raw.time(startTime);

    loop.to(raw, {
      time: loopTime,
      duration: loopTime - startTime,
      ease: "none"
    }).fromTo(
      raw,
      { time: overlap * spacing + 1 },
      {
        time: startTime,
        duration: startTime - (overlap * spacing + 1),
        ease: "none"
      }
    );

    return loop;
  }

  trackByIndex(index: number, item: any) {
    return index;
  }

  onTabChange(event: MatTabChangeEvent) {
    if (event.index === 0 && !this.galleryInitialized) {
      this.initGsap();
      this.galleryInitialized = true;
    }
  }
}
