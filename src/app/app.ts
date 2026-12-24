import { Component } from '@angular/core';

import { Body, Footer, Header } from 'src/app/layout';

import { NgxScrollTopComponent } from 'src/app/public/public';

/** Demo page that is long enough to scroll. */
@Component({
  imports: [Body, Footer, Header, NgxScrollTopComponent],
  selector: 'ngx-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly paragraphs: number[] = Array.from(
    { length: 88 },
    (_value: unknown, index: number): number => index,
  );
}
