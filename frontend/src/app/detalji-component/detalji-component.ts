import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import * as L from 'leaflet';
import { HeaderComponent } from '../header-component/header-component';
import { FooterComponent } from '../footer-component/footer-component';
import { ObjekatService } from '../services/objekat-service';
import { Objekat } from '../models/objekat';
import { Termin } from '../models/termin';
import { Korisnik } from '../models/korisnik';
import { Komentar } from '../models/komentar';

@Component({
  selector: 'app-detalji-component',
  imports: [FormsModule, HeaderComponent, FooterComponent],
  templateUrl: './detalji-component.html',
  styleUrl: './detalji-component.css',
})
export class DetaljiComponent {
  private objekatService = inject(ObjekatService)

  uploadsUri = 'http://localhost:4000/';

  objekat: Objekat = new Objekat();
  ucitano: boolean = false;
  termini: Termin[] = [];
  korisnik: Korisnik = new Korisnik();
  ulogovanSportista: boolean = false;

  lajkovi: number = 0;
  dislajkovi: number = 0;
  poslednjiKomentari: Komentar[] = [];

  izabraniTerenIndex: number = 0;
  nedeljaOffset: number = 0;
  dani: any[] = [];
  sati: number[] = [];
  izabranDatum: string = "";
  izabranSat: number = -1;

  formTeren: string = "";
  formDatum: string = "";
  formOd: number = 0;
  formDo: number = 0;
  porukaRez: string = "";
  uspehRez: string = "";

  komentarTekst: string = "";
  porukaKomentar: string = "";

  mapa: any = null;

  ngOnInit() {
    let ulogovan = localStorage.getItem("ulogovan")
    if (ulogovan) {
      this.korisnik = JSON.parse(ulogovan)
      if (this.korisnik.tip == "sportista") {
        this.ulogovanSportista = true
      }
    }
    let naziv = localStorage.getItem("detaljiObjekat")
    if (naziv) {
      this.ucitaj(naziv)
    }
    this.napraviNedelju()
  }

  ucitaj(naziv: string) {
    this.objekatService.detalji(naziv).subscribe(objekat => {
      if (objekat) {
        this.objekat = objekat
        this.ucitano = true
        this.lajkovi = 0
        this.dislajkovi = 0
        objekat.reakcije.forEach(r => {
          if (r.tip == "lajk") {
            this.lajkovi++
          } else {
            this.dislajkovi++
          }
        })
        let komentari = objekat.komentari.slice()
        komentari.sort((a, b) => b.datum.localeCompare(a.datum))
        this.poslednjiKomentari = komentari.slice(0, 5)
        this.sati = []
        for (let s = objekat.radno_od; s < objekat.radno_do; s++) {
          this.sati.push(s)
        }
        if (objekat.tereni.length > 0) {
          this.formTeren = objekat.tereni[0].naziv
        }
        if (this.ulogovanSportista) {
          setTimeout(() => {
            this.napraviMapu()
          }, 200)
        }
      }
    })
    this.objekatService.dohvatiZauzece(naziv).subscribe(data => {
      if (data) {
        this.termini = data
      }
    })
  }

  napraviMapu() {
    if (this.mapa != null) {
      return
    }
    this.mapa = L.map('mapa').setView([this.objekat.lat, this.objekat.lng], 15)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap'
    }).addTo(this.mapa)
    let ikonica = L.icon({
      iconUrl: 'marker-icon.png',
      shadowUrl: 'marker-shadow.png',
      iconAnchor: [12, 41],
    })
    L.marker([this.objekat.lat, this.objekat.lng], { icon: ikonica }).addTo(this.mapa)
      .bindPopup(this.objekat.naziv)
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

  prethodniTeren() {
    this.izabraniTerenIndex--
    if (this.izabraniTerenIndex < 0) {
      this.izabraniTerenIndex = this.objekat.tereni.length - 1
    }
  }

  sledeciTeren() {
    this.izabraniTerenIndex++
    if (this.izabraniTerenIndex >= this.objekat.tereni.length) {
      this.izabraniTerenIndex = 0
    }
  }

  stanje(datum: string, sat: number) {
    let teren = this.objekat.tereni[this.izabraniTerenIndex]
    if (!teren) {
      return "slobodan"
    }
    for (let t of this.termini) {
      if (t.teren == teren.naziv && t.datum == datum && sat >= t.od && sat < t.do) {
        if (t.kor_ime == this.korisnik.kor_ime) {
          return "moj"
        }
        return "zauzet"
      }
    }
    let sada = new Date()
    let danasStr = this.datumString(sada)
    if (datum < danasStr || (datum == danasStr && sat <= sada.getHours())) {
      return "prosao"
    }
    if (datum == this.izabranDatum && sat == this.izabranSat) {
      return "izabran"
    }
    return "slobodan"
  }

  boja(datum: string, sat: number) {
    let stanje = this.stanje(datum, sat)
    if (stanje == "zauzet") {
      return "table-danger"
    }
    if (stanje == "moj") {
      return "table-info"
    }
    if (stanje == "izabran") {
      return "table-primary"
    }
    if (stanje == "prosao") {
      return "table-secondary"
    }
    return "table-success"
  }

  klikNaTermin(datum: string, sat: number) {
    let stanje = this.stanje(datum, sat)
    if (stanje != "slobodan" && stanje != "izabran") {
      return
    }
    this.izabranDatum = datum
    this.izabranSat = sat
    let teren = this.objekat.tereni[this.izabraniTerenIndex]
    this.formTeren = teren.naziv
    this.formDatum = datum
    this.formOd = sat
    this.formDo = sat + 1
  }

  rezervisi() {
    this.porukaRez = ""
    this.uspehRez = ""
    if (this.formTeren == "" || this.formDatum == "" || this.formOd == 0 && this.formDo == 0) {
      this.porukaRez = "Popunite sva polja rezervacije"
      return
    }
    if (this.formOd >= this.formDo) {
      this.porukaRez = "Vreme pocetka mora biti pre vremena kraja"
      return
    }
    let sport = ""
    this.objekat.tereni.forEach(t => {
      if (t.naziv == this.formTeren) {
        sport = t.sport
      }
    })
    this.objekatService.dodajRezervaciju(this.objekat.naziv, this.korisnik.kor_ime, this.formTeren, sport, this.formDatum, Number(this.formOd), Number(this.formDo)).subscribe(odgovor => {
      if (odgovor == "ok") {
        this.uspehRez = "Rezervacija je uspesno kreirana"
        this.izabranDatum = ""
        this.izabranSat = -1
        this.objekatService.dohvatiZauzece(this.objekat.naziv).subscribe(data => {
          if (data) {
            this.termini = data
          }
        })
      } else {
        this.porukaRez = odgovor
      }
    })
  }

  posaljiKomentar() {
    this.porukaKomentar = ""
    if (this.komentarTekst == "") {
      this.porukaKomentar = "Unesite tekst komentara"
      return
    }
    this.objekatService.ostaviKomentar(this.objekat.naziv, this.korisnik.kor_ime, this.komentarTekst).subscribe(odgovor => {
      if (odgovor == "ok") {
        this.komentarTekst = ""
        this.ucitaj(this.objekat.naziv)
      } else {
        this.porukaKomentar = odgovor
      }
    })
  }

  reaguj(tip: string) {
    this.porukaKomentar = ""
    this.objekatService.reaguj(this.objekat.naziv, this.korisnik.kor_ime, tip).subscribe(odgovor => {
      if (odgovor == "ok") {
        this.ucitaj(this.objekat.naziv)
      } else {
        this.porukaKomentar = odgovor
      }
    })
  }
}
