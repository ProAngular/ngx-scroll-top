import { Component } from '@angular/core';

/** Footer that the demo keeps the button from covering. */
@Component({
  selector: 'ngx-footer',
  styleUrl: './footer.component.scss',
  templateUrl: './footer.component.html',
})
export class FooterComponent {
  protected readonly currentYear: number = new Date().getFullYear();
}
