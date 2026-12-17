import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HeaderComponent } from '../header-component/header-component';
import { FooterComponent } from '../footer-component/footer-component';
import { OpremaService } from '../services/oprema-service';
import { SportService } from '../services/sport-service';
import { Oprema } from '../models/oprema';
import { Sport } from '../models/sport';
import { Stavka } from '../models/stavka';
import { Korisnik } from '../models/korisnik';

@Component({
  selector: 'app-prodavnica-component',
  imports: [FormsModule, HeaderComponent, FooterComponent],
  templateUrl: './prodavnica-component.html',
  styleUrl: './prodavnica-component.css',
})
export class ProdavnicaComponent {
  private opremaService = inject(OpremaService)
  private sportService = inject(SportService)

  uploadsUri = 'http://localhost:4000/';

  korisnik: Korisnik = new Korisnik();
  katalog: Oprema[] = [];
  sportovi: Sport[] = [];
  filterSport: string = "";
  kolicine: any = {};

  korpa: Stavka[] = [];
  poruka: string = "";
  uspeh: string = "";

  ngOnInit() {
    let ulogovan = localStorage.getItem("ulogovan")
    if (ulogovan) {
      this.korisnik = JSON.parse(ulogovan)
    }
    this.sportService.dohvatiSportove().subscribe(data => {
      if (data) {
        this.sportovi = data
      }
    })
    this.osvezi()
  }

  osvezi() {
    this.opremaService.katalog().subscribe(data => {
      if (data) {
        this.katalog = data
      }
    })
  }

  filtrirano() {
    if (this.filterSport == "") {
      return this.katalog
    }
    return this.katalog.filter(o => o.sport == this.filterSport)
  }

  dodajUKorpu(artikal: Oprema) {
    this.poruka = ""
    this.uspeh = ""
    let kolicina = Number(this.kolicine[artikal.naziv])
    if (!kolicina || kolicina < 1) {
      kolicina = 1
    }
    if (kolicina > artikal.zalihe) {
      this.poruka = "Nema dovoljno na zalihama za: " + artikal.naziv
      return
    }
    let postojeca = this.korpa.find(s => s.naziv == artikal.naziv)
    if (postojeca) {
      postojeca.kolicina += kolicina
    } else {
      let stavka = new Stavka()
      stavka.naziv = artikal.naziv
      stavka.kolicina = kolicina
      stavka.cena = artikal.cena
      this.korpa.push(stavka)
    }
  }

  ukloni(stavka: Stavka) {
    this.korpa = this.korpa.filter(s => s != stavka)
  }

  ukupno() {
    let suma = 0
    this.korpa.forEach(s => {
      suma += s.kolicina * s.cena
    })
    return suma
  }

  naruci() {
    this.poruka = ""
    this.uspeh = ""
    if (this.korpa.length == 0) {
      this.poruka = "Korpa je prazna"
      return
    }
    this.opremaService.naruci(this.korisnik.kor_ime, this.korpa).subscribe(odgovor => {
      if (odgovor == "ok") {
        this.uspeh = "Porudzbina je uspesno kreirana. Pregled porudzbina imate u svom profilu."
        this.korpa = []
        this.osvezi()
      } else {
        this.poruka = odgovor
      }
    })
  }
}
