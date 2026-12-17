import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { HeaderComponent } from '../header-component/header-component';
import { FooterComponent } from '../footer-component/footer-component';
import { LoginComponent } from '../login-component/login-component';
import { ObjekatService } from '../services/objekat-service';
import { TopObjekat } from '../models/topObjekat';
import { PromoRed } from '../models/promoRed';

@Component({
  selector: 'app-pocetna-component',
  imports: [HeaderComponent, FooterComponent, LoginComponent],
  templateUrl: './pocetna-component.html',
  styleUrl: './pocetna-component.css',
})
export class PocetnaComponent {
  private router = inject(Router)
  private objekatService = inject(ObjekatService)

  brojAktivnih: number = 0;
  topTri: TopObjekat[] = [];
  promocije: PromoRed[] = [];
  ulogovan: boolean = false;

  ngOnInit() {
    let ulogovan = localStorage.getItem("ulogovan")
    if (ulogovan) {
      this.ulogovan = true
    }
    this.objekatService.brojAktivnih().subscribe(broj => {
      this.brojAktivnih = broj
    })
    this.objekatService.topTri().subscribe(data => {
      if (data) {
        this.topTri = data
      }
    })
    this.objekatService.aktuelnePromocije().subscribe(data => {
      if (data) {
        this.promocije = data
      }
    })
  }

  detalji(naziv: string) {
    localStorage.setItem("detaljiObjekat", naziv)
    this.router.navigate(['detalji'])
  }
}
