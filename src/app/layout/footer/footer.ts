import { Component } from '@angular/core';

// The build keeps only what is named here, so the rest of the file
// never reaches the browser.
import { version } from 'package.json';

/** Footer that the demo keeps the button from covering. */
@Component({
  selector: 'ngx-footer',
  styleUrl: './footer.scss',
  templateUrl: './footer.html',
})
export class Footer {
  protected readonly version: string = version;

  /** The first year, and this one as soon as it is another. */
  protected readonly years: string = [
    ...new Set<number>([2022, new Date().getFullYear()]),
  ].join(' - ');
}
