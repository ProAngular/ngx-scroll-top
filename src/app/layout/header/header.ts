import { Component } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';

/** Fixed header with the logo and the repository link. */
@Component({
  imports: [MatToolbarModule],
  selector: 'ngx-header',
  styleUrl: './header.scss',
  templateUrl: './header.html',
})
export class Header {}
