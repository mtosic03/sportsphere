import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HeaderComponent } from '../header-component/header-component';
import { FooterComponent } from '../footer-component/footer-component';
import { ObjekatService } from '../services/objekat-service';
import { SportService } from '../services/sport-service';
import { Sport } from '../models/sport';
import { PretragaRed } from '../models/pretragaRed';
import { Korisnik } from '../models/korisnik';

@Component({
  selector: 'app-pretraga-component',
  imports: [FormsModule, HeaderComponent, FooterComponent],
  templateUrl: './pretraga-component.html',
  styleUrl: './pretraga-component.css',
})
export class PretragaComponent {
  private router = inject(Router)
  private objekatService = inject(ObjekatService)
  private sportService = inject(SportService)

  naziv: string = "";
  izabraniGradovi: string[] = [];
  sport: string = "";
  tip_terena: string = "";
  samoDanas: boolean = false;

  gradovi: string[] = [];
  sportovi: Sport[] = [];
  rezultati: PretragaRed[] = [];
  pretrazeno: boolean = false;

  korisnik: Korisnik = new Korisnik();
  ulogovanSportista: boolean = false;

  sortKolona: string = "";
  sortRastuce: boolean = true;

  ngOnInit() {
    let ulogovan = localStorage.getItem("ulogovan")
    if (ulogovan) {
      this.korisnik = JSON.parse(ulogovan)
      if (this.korisnik.tip == "sportista") {
        this.ulogovanSportista = true
      }
    }
    this.objekatService.dohvatiGradove().subscribe(data => {
      if (data) {
        this.gradovi = data
      }
    })
    this.sportService.dohvatiSportove().subscribe(data => {
      if (data) {
        this.sportovi = data
      }
    })
  }

  pretrazi() {
    this.objekatService.pretraga(this.naziv, this.izabraniGradovi, this.sport, this.tip_terena, this.samoDanas).subscribe(data => {
      if (data) {
        this.rezultati = data
        this.pretrazeno = true
        this.sortKolona = ""
      }
    })
  }

  sortiraj(kolona: string) {
    if (this.sortKolona == kolona) {
      this.sortRastuce = !this.sortRastuce
    } else {
      this.sortKolona = kolona
      this.sortRastuce = true
    }
    this.rezultati.sort((a: any, b: any) => {
      let x = a[kolona]
      let y = b[kolona]
      if (kolona == "sportovi") {
        x = a.sportovi.join(", ")
        y = b.sportovi.join(", ")
      }
      if (x < y) {
        return this.sortRastuce ? -1 : 1
      }
      if (x > y) {
        return this.sortRastuce ? 1 : -1
      }
      return 0
    })
  }

  strelica(kolona: string) {
    if (this.sortKolona != kolona) {
      return ""
    }
    if (this.sortRastuce) {
      return " ▲"
    }
    return " ▼"
  }

  detalji(naziv: string) {
    localStorage.setItem("detaljiObjekat", naziv)
    this.router.navigate(['detalji'])
  }
}
