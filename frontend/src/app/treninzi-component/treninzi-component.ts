import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HeaderComponent } from '../header-component/header-component';
import { FooterComponent } from '../footer-component/footer-component';
import { TrenerService } from '../services/trener-service';
import { ObjekatService } from '../services/objekat-service';
import { SportService } from '../services/sport-service';
import { Trener } from '../models/trener';
import { Sport } from '../models/sport';
import { Korisnik } from '../models/korisnik';
import { PretragaRed } from '../models/pretragaRed';
import { Teren } from '../models/teren';

@Component({
  selector: 'app-treninzi-component',
  imports: [FormsModule, HeaderComponent, FooterComponent],
  templateUrl: './treninzi-component.html',
  styleUrl: './treninzi-component.css',
})
export class TreninziComponent {
  private trenerService = inject(TrenerService)
  private objekatService = inject(ObjekatService)
  private sportService = inject(SportService)

  korisnik: Korisnik = new Korisnik();
  treneri: Trener[] = [];
  sportovi: Sport[] = [];
  objekti: PretragaRed[] = [];

  filterObjekat: string = "";
  filterSport: string = "";

  izabraniTrener: Trener | null = null;
  tereni: Teren[] = [];
  formTeren: string = "";
  formDatum: string = "";
  formOd: number = 0;
  formDo: number = 0;
  satiObjekta: number[] = [];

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
    this.objekatService.pretraga("", [], "", "", false).subscribe(data => {
      if (data) {
        this.objekti = data
      }
    })
    this.pretrazi()
  }

  pretrazi() {
    this.trenerService.dohvatiTrenere(this.filterObjekat, this.filterSport).subscribe(data => {
      if (data) {
        this.treneri = data
        this.izabraniTrener = null
      }
    })
  }

  izaberi(trener: Trener) {
    this.izabraniTrener = trener
    this.poruka = ""
    this.uspeh = ""
    this.objekatService.detalji(trener.objekat).subscribe(objekat => {
      if (objekat) {
        this.tereni = objekat.tereni.filter(t => t.sport == trener.sport)
        if (this.tereni.length == 0) {
          this.tereni = objekat.tereni
        }
        if (this.tereni.length > 0) {
          this.formTeren = this.tereni[0].naziv
        }
        this.satiObjekta = []
        for (let s = objekat.radno_od; s < objekat.radno_do; s++) {
          this.satiObjekta.push(s)
        }
      }
    })
  }

  zakazi() {
    this.poruka = ""
    this.uspeh = ""
    if (!this.izabraniTrener) {
      return
    }
    if (this.formTeren == "" || this.formDatum == "") {
      this.poruka = "Popunite sva polja"
      return
    }
    if (this.formOd >= this.formDo) {
      this.poruka = "Vreme pocetka mora biti pre vremena kraja"
      return
    }
    this.trenerService.zakaziTrening(this.izabraniTrener._id, this.korisnik.kor_ime, this.formTeren, this.formDatum, Number(this.formOd), Number(this.formDo)).subscribe(odgovor => {
      if (odgovor == "ok") {
        this.uspeh = "Trening je zakazan. Pregled treninga imate u svom profilu."
      } else {
        this.poruka = odgovor
      }
    })
  }
}
