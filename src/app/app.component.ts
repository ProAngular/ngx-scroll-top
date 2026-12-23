import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import {
  BodyComponent,
  FooterComponent,
  HeaderComponent,
} from 'src/app/layout';

import { NgxScrollTopComponent } from 'src/app/public/public';

/** Demo page that is long enough to scroll. */
@Component({
  selector: 'ngx-root',
  imports: [
    BodyComponent,
    FooterComponent,
    HeaderComponent,
    NgxScrollTopComponent,
    RouterOutlet,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  protected readonly paragraphs: number[] = Array.from(
    { length: 88 },
    (_value: unknown, index: number): number => index,
  );
}
