import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CdkDrag, CdkDropList, CdkDropListGroup, CdkDragDrop } from '@angular/cdk/drag-drop';
import { HeaderComponent } from '../header-component/header-component';
import { FooterComponent } from '../footer-component/footer-component';
import { ObjekatService } from '../services/objekat-service';
import { Korisnik } from '../models/korisnik';
import { Objekat } from '../models/objekat';
import { Termin } from '../models/termin';

@Component({
  selector: 'app-zaposleni-kalendar-component',
  imports: [FormsModule, CdkDrag, CdkDropList, CdkDropListGroup, HeaderComponent, FooterComponent],
  templateUrl: './zaposleni-kalendar-component.html',
  styleUrl: './zaposleni-kalendar-component.css',
})
export class ZaposleniKalendarComponent {
  private objekatService = inject(ObjekatService)

  korisnik: Korisnik = new Korisnik();
  objekti: Objekat[] = [];
  izabraniObjekat: string = "";
  objekat: Objekat = new Objekat();
  izabraniTeren: string = "";
  termini: Termin[] = [];

  nedeljaOffset: number = 0;
  dani: any[] = [];
  sati: number[] = [];
  poruka: string = "";

  ngOnInit() {
    let ulogovan = localStorage.getItem("ulogovan")
    if (ulogovan) {
      this.korisnik = JSON.parse(ulogovan)
      this.objekatService.objektiZaZaposlenog(this.korisnik.maticni_broj).subscribe(data => {
        if (data) {
          this.objekti = data
          if (data.length > 0) {
            this.izabraniObjekat = data[0].naziv
            this.ucitajObjekat()
          }
        }
      })
    }
    this.napraviNedelju()
  }

  ucitajObjekat() {
    this.objekatService.detalji(this.izabraniObjekat).subscribe(objekat => {
      if (objekat) {
        this.objekat = objekat
        if (objekat.tereni.length > 0) {
          this.izabraniTeren = objekat.tereni[0].naziv
        }
        this.sati = []
        for (let s = objekat.radno_od; s < objekat.radno_do; s++) {
          this.sati.push(s)
        }
        this.osveziTermine()
      }
    })
  }

  osveziTermine() {
    this.objekatService.dohvatiZauzece(this.izabraniObjekat).subscribe(data => {
      if (data) {
        this.termini = data
      }
    })
  }

  datumString(d: Date) {
    let mesec = "" + (d.getMonth() + 1)
    if (d.getMonth() + 1 < 10) {
      mesec = "0" + (d.getMonth() + 1)
    }
    let dan = "" + d.getDate()
    if (d.getDate() < 10) {
      dan = "0" + d.getDate()
    }
    return d.getFullYear() + "-" + mesec + "-" + dan
  }

  napraviNedelju() {
    let danas = new Date()
    let ponedeljak = new Date(danas)
    let danUNedelji = (danas.getDay() + 6) % 7
    ponedeljak.setDate(danas.getDate() - danUNedelji + this.nedeljaOffset * 7)
    this.dani = []
    let nazivi = ["PON", "UTO", "SRE", "CET", "PET", "SUB", "NED"]
    for (let i = 0; i < 7; i++) {
      let d = new Date(ponedeljak)
      d.setDate(ponedeljak.getDate() + i)
      this.dani.push({ naziv: nazivi[i], datum: this.datumString(d), prikaz: d.getDate() + "." + (d.getMonth() + 1) + "." })
    }
  }

  prethodnaNedelja() {
    this.nedeljaOffset--
    this.napraviNedelju()
  }

  sledecaNedelja() {
    this.nedeljaOffset++
    this.napraviNedelju()
  }

  terminZa(datum: string, sat: number) {
    for (let t of this.termini) {
      if (t.teren == this.izabraniTeren && t.datum == datum && t.od == sat) {
        return t
      }
    }
    return null
  }

  pokriven(datum: string, sat: number) {
    for (let t of this.termini) {
      if (t.teren == this.izabraniTeren && t.datum == datum && sat > t.od && sat < t.do) {
        return true
      }
    }
    return false
  }

  mozeDrag() {
    let moze = false
    this.objekat.tereni.forEach(t => {
      if (t.naziv == this.izabraniTeren && (t.tip == "zatvoreni" || t.tip == "dvorana")) {
        moze = true
      }
    })
    return moze
  }

  prevuci(event: CdkDragDrop<any>) {
    this.poruka = ""
    if (event.previousContainer == event.container) {
      return
    }
    let termin = event.item.data
    let cilj = event.container.data
    this.objekatService.pomeriTermin(this.izabraniObjekat, termin.teren, termin.kor_ime, termin.datum, termin.od, cilj.datum, cilj.sat, termin.tip).subscribe(odgovor => {
      if (odgovor == "ok") {
        this.osveziTermine()
      } else {
        this.poruka = odgovor
      }
    })
  }
}
