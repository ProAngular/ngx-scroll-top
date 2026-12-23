import { Component } from '@angular/core';

/** Page content, kept clear of the fixed header. */
@Component({
  selector: 'ngx-body',
  styleUrl: './body.scss',
  template: `
    <main>
      <ng-content />
    </main>
  `,
})
export class Body {}
