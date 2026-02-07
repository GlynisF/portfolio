import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MaterialCompsModule } from './materialcomps/materialcomps.module';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, MaterialCompsModule, CommonModule, MatIconModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('Home');
}
