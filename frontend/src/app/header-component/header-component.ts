import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Korisnik } from '../models/korisnik';

@Component({
  selector: 'app-header-component',
  imports: [RouterLink],
  templateUrl: './header-component.html',
  styleUrl: './header-component.css',
})
export class HeaderComponent {
  private router = inject(Router)

  korisnik: Korisnik = new Korisnik();
  ulogovan: boolean = false;

  ngOnInit() {
    let ulogovan = localStorage.getItem("ulogovan")
    if (ulogovan) {
      this.korisnik = JSON.parse(ulogovan)
      this.ulogovan = true
    }
  }

  izloguj() {
    localStorage.clear()
    this.router.navigate([''])
  }
}
