import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HeaderComponent } from '../header-component/header-component';
import { FooterComponent } from '../footer-component/footer-component';
import { ObjekatService } from '../services/objekat-service';
import { SportService } from '../services/sport-service';
import { Korisnik } from '../models/korisnik';
import { Objekat } from '../models/objekat';
import { Teren } from '../models/teren';
import { Sport } from '../models/sport';

@Component({
  selector: 'app-zaposleni-objekti-component',
  imports: [FormsModule, HeaderComponent, FooterComponent],
  templateUrl: './zaposleni-objekti-component.html',
  styleUrl: './zaposleni-objekti-component.css',
})
export class ZaposleniObjektiComponent {
  private objekatService = inject(ObjekatService)
  private sportService = inject(SportService)

  korisnik: Korisnik = new Korisnik();
  objekti: Objekat[] = [];
  sportovi: Sport[] = [];

  naziv: string = "";
  grad: string = "";
  adresa: string = "";
  opis: string = "";
  cena_po_satu: number = 0;
  radno_od: number = 8;
  radno_do: number = 22;
  broj_kaznenih: number = 2;
  izabraniSportovi: string[] = [];
  lat: number = 44.8;
  lng: number = 20.46;
  tereni: Teren[] = [];

  terenNaziv: string = "";
  terenTip: string = "otvoreni";
  terenKapacitet: number = 4;
  terenSport: string = "";
  terenOpis: string = "";

  poruka: string = "";
  uspeh: string = "";

  izabraniObjekat: Objekat | null = null;
  izmenaCena: number = 0;
  izmenaOd: number = 8;
  izmenaDo: number = 22;
  izmenaKazneni: number = 2;
  izmenaOpis: string = "";
  noviTeren: Teren = new Teren();
  porukaIzmena: string = "";
  uspehIzmena: string = "";

  ngOnInit() {
    let ulogovan = localStorage.getItem("ulogovan")
    if (ulogovan) {
      this.korisnik = JSON.parse(ulogovan)
      this.osvezi()
    }
    this.sportService.dohvatiSportove().subscribe(data => {
      if (data) {
        this.sportovi = data
      }
    })
  }

  osvezi() {
    this.objekatService.objektiZaZaposlenog(this.korisnik.maticni_broj).subscribe(data => {
      if (data) {
        this.objekti = data
      }
    })
  }

  promeniSport(naziv: string) {
    if (this.izabraniSportovi.includes(naziv)) {
      this.izabraniSportovi = this.izabraniSportovi.filter(s => s != naziv)
    } else {
      this.izabraniSportovi.push(naziv)
    }
  }

  dodajTerenUListu() {
    this.poruka = ""
    if (this.terenNaziv == "" || this.terenSport == "") {
      this.poruka = "Popunite naziv i sport terena"
      return
    }
    let postoji = false
    this.tereni.forEach(t => {
      if (t.naziv == this.terenNaziv) {
        postoji = true
      }
    })
    if (postoji) {
      this.poruka = "Teren sa tim nazivom je vec dodat"
      return
    }
    if (this.terenOpis.length > 300) {
      this.poruka = "Opis opreme moze imati najvise 300 karaktera"
      return
    }
    let teren = new Teren()
    teren.naziv = this.terenNaziv
    teren.tip = this.terenTip
    teren.kapacitet = Number(this.terenKapacitet)
    teren.sport = this.terenSport
    teren.opis_opreme = this.terenOpis
    this.tereni.push(teren)
    this.terenNaziv = ""
    this.terenOpis = ""
  }

  ukloniTeren(teren: Teren) {
    this.tereni = this.tereni.filter(t => t != teren)
  }

  dodajObjekat() {
    this.poruka = ""
    this.uspeh = ""
    if (this.naziv == "" || this.grad == "" || this.adresa == "") {
      this.poruka = "Popunite naziv, grad i adresu objekta"
      return
    }
    if (this.cena_po_satu <= 0) {
      this.poruka = "Cena po satu mora biti veca od 0"
      return
    }
    if (Number(this.radno_od) >= Number(this.radno_do)) {
      this.poruka = "Radno vreme nije ispravno"
      return
    }
    if (this.izabraniSportovi.length == 0) {
      this.poruka = "Izaberite bar jedan sport"
      return
    }
    let objekat = {
      naziv: this.naziv,
      grad: this.grad,
      adresa: this.adresa,
      opis: this.opis,
      maticni_broj: this.korisnik.maticni_broj,
      cena_po_satu: Number(this.cena_po_satu),
      radno_od: Number(this.radno_od),
      radno_do: Number(this.radno_do),
      broj_kaznenih: Number(this.broj_kaznenih),
      sportovi: this.izabraniSportovi,
      lat: Number(this.lat),
      lng: Number(this.lng),
      tereni: this.tereni,
    }
    this.objekatService.dodajObjekat(objekat).subscribe(odgovor => {
      if (odgovor == "ok") {
        this.uspeh = "Objekat je poslat na odobrenje administratoru"
        this.tereni = []
        this.naziv = ""
        this.osvezi()
      } else {
        this.poruka = odgovor
      }
    })
  }

  ucitajJson(event: any) {
    this.poruka = ""
    this.uspeh = ""
    let fajl = event.target.files[0]
    if (!fajl) {
      return
    }
    let citac = new FileReader()
    citac.onload = () => {
      try {
        let objekat = JSON.parse("" + citac.result)
        objekat.maticni_broj = this.korisnik.maticni_broj
        this.objekatService.dodajObjekat(objekat).subscribe(odgovor => {
          if (odgovor == "ok") {
            this.uspeh = "Objekat iz JSON fajla je poslat na odobrenje administratoru"
            this.osvezi()
          } else {
            this.poruka = odgovor
          }
        })
      } catch (e) {
        this.poruka = "JSON fajl nije u dobrom formatu"
      }
    }
    citac.readAsText(fajl)
  }

  izaberi(objekat: Objekat) {
    this.izabraniObjekat = objekat
    this.izmenaCena = objekat.cena_po_satu
    this.izmenaOd = objekat.radno_od
    this.izmenaDo = objekat.radno_do
    this.izmenaKazneni = objekat.broj_kaznenih
    this.izmenaOpis = objekat.opis
    this.noviTeren = new Teren()
    this.porukaIzmena = ""
    this.uspehIzmena = ""
  }

  sacuvajIzmene() {
    this.porukaIzmena = ""
    this.uspehIzmena = ""
    if (!this.izabraniObjekat) {
      return
    }
    if (Number(this.izmenaOd) >= Number(this.izmenaDo)) {
      this.porukaIzmena = "Radno vreme nije ispravno"
      return
    }
    this.objekatService.azurirajObjekat(this.izabraniObjekat.naziv, Number(this.izmenaCena), Number(this.izmenaOd), Number(this.izmenaDo), Number(this.izmenaKazneni), this.izmenaOpis).subscribe(odgovor => {
      if (odgovor == "ok") {
        this.uspehIzmena = "Objekat je azuriran"
        this.osvezi()
      } else {
        this.porukaIzmena = odgovor
      }
    })
  }

  dodajNoviTeren() {
    this.porukaIzmena = ""
    this.uspehIzmena = ""
    if (!this.izabraniObjekat) {
      return
    }
    if (this.noviTeren.naziv == "" || this.noviTeren.sport == "") {
      this.porukaIzmena = "Popunite naziv i sport terena"
      return
    }
    if (this.noviTeren.opis_opreme.length > 300) {
      this.porukaIzmena = "Opis opreme moze imati najvise 300 karaktera"
      return
    }
    this.noviTeren.kapacitet = Number(this.noviTeren.kapacitet)
    this.objekatService.dodajTeren(this.izabraniObjekat.naziv, this.noviTeren).subscribe(odgovor => {
      if (odgovor == "ok") {
        this.uspehIzmena = "Teren je dodat"
        this.noviTeren = new Teren()
        this.osvezi()
      } else {
        this.porukaIzmena = odgovor
      }
    })
  }
}
