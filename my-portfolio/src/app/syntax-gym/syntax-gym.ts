import { CommonModule } from '@angular/common';
import { Component, AfterViewInit, OnInit, inject, HostListener, ChangeDetectorRef, ViewChild, ElementRef } from '@angular/core';
import { MaterialCompsModule } from '../materialcomps/materialcomps.module';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { IconService } from '../icon-service';
import { MatChipsModule } from '@angular/material/chips';
import { DomSanitizer } from '@angular/platform-browser';
import { Gsap } from '../gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';


gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
ScrollTrigger.normalizeScroll(true);

// Extend HTMLElement to include optional enter/leave
interface ContentElement extends HTMLElement {
  enter?: () => void;
  leave?: () => void;
}

interface WrappedScrollTrigger extends ScrollTrigger {
  wrapping?: boolean;
}

interface Wireframe {
  img: string;
}

@Component({
  selector: 'app-syntax-gym',
  imports: [CommonModule, MaterialCompsModule, MatChipsModule],
  templateUrl: './syntax-gym.html',
  styleUrls: ['./syntax-gym.scss'],
})
export class SyntaxGym implements OnInit, AfterViewInit {
  iconService = inject(IconService);
  gsapService = inject(Gsap);
  cdr = inject(ChangeDetectorRef);

  icons: any[] = [];
  wireframes: any[] = [];
  dir: string = 'projectImages';

  @ViewChild('wrapper') wrapper!: ElementRef<HTMLDivElement>;
  @ViewChild('prev') prevBtn!: ElementRef<HTMLButtonElement>;
  @ViewChild('next') nextBtn!: ElementRef<HTMLButtonElement>;

  currentIndex = 0;

  constructor(private sanitizer: DomSanitizer) {
    // Register icons
    this.icons.push(
      { name: 'hero', dir: this.dir },
      { name: 'hero_deadlift', dir: this.dir },
      { name: 'hero_swim', dir: this.dir },
      { name: 'hero_yoga', dir: this.dir },
      { name: 'hero_kids', dir: this.dir }
    );

    this.iconService.registerIconWithName('concentric', 'concentric.svg', 'aesthetic');
    this.iconService.registerIconWithName('atomic 1', 'atomic 1.svg', 'aesthetic');
    this.iconService.registerIconWithName('homepage_wf', this.dir + '/wireframes/homepage.svg');
    this.iconService.registerIconWithName('search_wf', this.dir + '/wireframes/search_classes.svg');
    this.iconService.registerIconWithName('select_wf', this.dir + '/wireframes/select_class.svg');
    this.iconService.registerIconWithName('confirm_wf', this.dir + '/wireframes/Confirmation.svg');
    this.iconService.registerIconWithName('wf_spread', this.dir + '/wireframes/wf_spread.svg');

    // Wireframes
    this.wireframes.push(
      { name: 'wf_spread', img: sanitizer.bypassSecurityTrustResourceUrl(this.dir + '/wireframes/wf_spread.svg'), class: 'active frame_1 frame', divClass: 'box', label: "Syntax Gym wireframes" },
      { name: 'homepage_wf', img: sanitizer.bypassSecurityTrustResourceUrl(this.dir + '/wireframes/homepage.svg'), class: 'frame_2 frame', divClass: 'box', label: "Homepage" },
      { name: 'search_wf', img: sanitizer.bypassSecurityTrustResourceUrl(this.dir + '/wireframes/search_classes.svg'), class: 'frame_3 frame', divClass: 'box', label: "Search Classes" },
      { name: 'select_wf', img: sanitizer.bypassSecurityTrustResourceUrl(this.dir + '/wireframes/select_class.svg'), class: 'frame_4 frame', divClass: 'box', label: "Select Class" },
      { name: 'confirm_wf', img: sanitizer.bypassSecurityTrustResourceUrl(this.dir + '/wireframes/Confirmation.svg'), class: 'frame_5 frame', divClass: 'box final', label: "Signup Confirmation" }
    );
  }

  ngAfterViewInit(): void {
    // Add click events for infinite horizontal scroll
    this.prevBtn.nativeElement.addEventListener('click', () => this.scrollToFrame(this.currentIndex - 1));
    this.nextBtn.nativeElement.addEventListener('click', () => this.scrollToFrame(this.currentIndex + 1));


    let sections = gsap.utils.toArray('.wrapper .box');

    /* *gsap.to(sections, {
      xPercent: -100 * (sections.length - 1),
      ease: "none",
      scrollTrigger: {
        trigger: ".box",
        pin: true,
        start: "top bottom",
        //scrub: 1,
        snap: 1 / (sections.length - 1),
        end: "+=100",
        toggleClass: "active",
        markers: true

      }
    }) */

  }
  scrollToFrame(arg0: number): any {
    throw new Error('Method not implemented.');
  }

  wireframeSlideshow() {
    let frames = document.querySelector('.frame');


  }

  appendHead() {
    const body = document.getElementById('body');
    const script = document.createElement('script');
    const url = this.sanitizer.bypassSecurityTrustResourceUrl('gsap.js');
    script.src = '/gsap.js';
    if (body) {
      body.lastElementChild?.insertAdjacentHTML('afterend', `<script [src]="${url}" type="text/javascript"></script>`);
    }
  }

  ngOnInit(): void {
    this.onScroll();
    console.log(this.wireframes);

    const slides = document.querySelectorAll<HTMLImageElement>('.slideshow img');
    let index = 0;

    if (!slides.length) return;

    slides[0].classList.add('active');

    setInterval(() => {
      slides[index].classList.remove('active');
      index = (index + 1) % slides.length;
      slides[index].classList.add('active');
    }, 4000);
  }

  @HostListener('window:scroll', [])
  onScroll(): void {
    const scrollPos = window.scrollY + window.innerHeight;
    console.log(scrollPos);

    const docHeight = document.documentElement.scrollHeight;
    const footerVisible = scrollPos >= docHeight;
    const footer = document.getElementById('footer');

    if (footer) {
      if (!footerVisible) {
        footer.style.display = 'none';
      } else {
        footer.style.display = 'flex';
        footer.style.zIndex = '0';
      }
    }
  }


  nextFrame() {
    this.currentIndex = (this.currentIndex + 1) % this.wireframes.length;
  }

  prevFrame() {
    this.currentIndex =
      (this.currentIndex - 1 + this.wireframes.length) % this.wireframes.length;
  }

}
