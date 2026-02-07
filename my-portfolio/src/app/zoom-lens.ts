import { Directive, ElementRef, Input, OnDestroy, OnInit } from '@angular/core';

@Directive({
  selector: '[zoomlens]'
})
export class ZoomLensDirective implements OnInit, OnDestroy {

  @Input({ required: true }) zoomResult!: HTMLElement;
  lens!: HTMLDivElement;
  cx = 1;
  cy = 1;

  moveListener = (e: MouseEvent | TouchEvent) => this.moveLens(e);

  constructor(private el: ElementRef) { }

  ngOnInit() {
    const img = this.el.nativeElement as HTMLElement;

    // Create lens
    this.lens = document.createElement('div');
    this.lens.classList.add('img-zoom-lens');
    img.parentElement!.insertBefore(this.lens, img);

    // Set background of result panel (Angular-safe)
    const svg = img.querySelector('svg');
    if (svg) {
      const cloned = new XMLSerializer().serializeToString(svg);
      const encoded = 'data:image/svg+xml;base64,' + btoa(cloned);
      this.zoomResult.style.backgroundImage = `url('${encoded}')`;
    }

    // Ratios
    this.cx = this.zoomResult.offsetWidth / this.lens.offsetWidth;
    this.cy = this.zoomResult.offsetHeight / this.lens.offsetHeight;

    this.zoomResult.style.backgroundSize =
      `${img.clientWidth * this.cx}px ${img.clientHeight * this.cy}px`;

    // listeners
    this.lens.addEventListener('mousemove', this.moveListener);
    img.addEventListener('mousemove', this.moveListener);
    this.lens.addEventListener('touchmove', this.moveListener);
    img.addEventListener('touchmove', this.moveListener);
  }

  ngOnDestroy() {
    this.lens.removeEventListener('mousemove', this.moveListener);
    this.el.nativeElement.removeEventListener('mousemove', this.moveListener);
  }

  moveLens(e: any) {
    e.preventDefault();

    const img = this.el.nativeElement;
    const pos = this.getCursorPos(e);

    let x = pos.x - this.lens.offsetWidth / 2;
    let y = pos.y - this.lens.offsetHeight / 2;

    x = Math.max(0, Math.min(x, img.clientWidth - this.lens.offsetWidth));
    y = Math.max(0, Math.min(y, img.clientHeight - this.lens.offsetHeight));

    this.lens.style.left = x + 'px';
    this.lens.style.top = y + 'px';

    this.zoomResult.style.backgroundPosition =
      `-${x * this.cx}px -${y * this.cy}px`;
  }

  getCursorPos(e: any) {
    const img = this.el.nativeElement;
    const rect = img.getBoundingClientRect();

    let x = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
    let y = (e.touches ? e.touches[0].clientY : e.clientY) - rect.top;

    return { x, y };
  }
}
