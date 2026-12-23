import { Component } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';

/** Fixed header with the logo and the repository link. */
@Component({
  selector: 'ngx-header',
  imports: [MatToolbarModule],
  styleUrl: './header.component.scss',
  templateUrl: './header.component.html',
})
export class HeaderComponent {}
