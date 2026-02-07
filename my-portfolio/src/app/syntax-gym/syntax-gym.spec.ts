import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SyntaxGym } from './syntax-gym';

describe('SyntaxGym', () => {
  let component: SyntaxGym;
  let fixture: ComponentFixture<SyntaxGym>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SyntaxGym]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SyntaxGym);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
