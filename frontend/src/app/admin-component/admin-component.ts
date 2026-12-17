import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HeaderComponent } from '../header-component/header-component';
import { FooterComponent } from '../footer-component/footer-component';
import { UserService } from '../services/user-service';
import { ObjekatService } from '../services/objekat-service';
import { TrenerService } from '../services/trener-service';
import { SportService } from '../services/sport-service';
import { Korisnik } from '../models/korisnik';
import { Objekat } from '../models/objekat';
import { Sport } from '../models/sport';

@Component({
  selector: 'app-admin-component',
  imports: [FormsModule, HeaderComponent, FooterComponent],
  templateUrl: './admin-component.html',
  styleUrl: './admin-component.css',
})
export class AdminComponent {
  private userService = inject(UserService)
  private objekatService = inject(ObjekatService)
  private trenerService = inject(TrenerService)
  private sportService = inject(SportService)

  tab: string = "zahtevi";

  zahtevi: Korisnik[] = [];
  korisnici: Korisnik[] = [];
  objekti: Objekat[] = [];
  treneri: any[] = [];
  sportovi: Sport[] = [];

  izabraniKorisnik: Korisnik | null = null;
  noviSport: string = "";
  poruka: string = "";
  uspeh: string = "";

  ngOnInit() {
    this.osvezi()
  }

  osvezi() {
    this.userService.dohvatiZahteve().subscribe(data => {
      if (data) {
        this.zahtevi = data
      }
    })
    this.userService.dohvatiSveKorisnike().subscribe(data => {
      if (data) {
        this.korisnici = data
      }
    })
    this.objekatService.objektiNaCekanju().subscribe(data => {
      if (data) {
        this.objekti = data
      }
    })
    this.trenerService.sviTreneri().subscribe(data => {
      if (data) {
        this.treneri = data
      }
    })
    this.sportService.dohvatiSportove().subscribe(data => {
      if (data) {
        this.sportovi = data
      }
    })
  }

  promeniTab(tab: string) {
    this.tab = tab
    this.poruka = ""
    this.uspeh = ""
    this.izabraniKorisnik = null
  }

  odgovoriNaZahtev(kor_ime: string, odluka: string) {
    this.userService.odgovoriNaZahtev(kor_ime, odluka).subscribe(odgovor => {
      if (odgovor == "ok") {
        this.osvezi()
      } else {
        this.poruka = odgovor
      }
    })
  }

  izaberiKorisnika(korisnik: Korisnik) {
    this.izabraniKorisnik = korisnik
    this.poruka = ""
    this.uspeh = ""
  }

  sacuvajKorisnika() {
    if (!this.izabraniKorisnik) {
      return
    }
    this.userService.azurirajKorisnika(this.izabraniKorisnik).subscribe(odgovor => {
      if (odgovor == "ok") {
        this.uspeh = "Nalog je azuriran"
        this.izabraniKorisnik = null
        this.osvezi()
      } else {
        this.poruka = odgovor
      }
    })
  }

  obrisiKorisnika(kor_ime: string) {
    this.userService.obrisiKorisnika(kor_ime).subscribe(odgovor => {
      if (odgovor == "ok") {
        this.osvezi()
      } else {
        this.poruka = odgovor
      }
    })
  }

  odgovoriNaObjekat(naziv: string, odluka: string) {
    this.objekatService.odgovoriNaObjekat(naziv, odluka).subscribe(odgovor => {
      if (odgovor == "ok") {
        this.osvezi()
      } else {
        this.poruka = odgovor
      }
    })
  }

  promeniStatusTrenera(trener: any) {
    let status = "neaktivan"
    if (trener.status == "neaktivan") {
      status = "aktivan"
    }
    this.trenerService.promeniStatusTrenera(trener._id, status).subscribe(odgovor => {
      if (odgovor == "ok") {
        this.osvezi()
      } else {
        this.poruka = odgovor
      }
    })
  }

  dodajSport() {
    this.poruka = ""
    this.uspeh = ""
    if (this.noviSport == "") {
      this.poruka = "Unesite naziv sporta"
      return
    }
    this.sportService.dodajSport(this.noviSport).subscribe(odgovor => {
      if (odgovor == "ok") {
        this.uspeh = "Sport je dodat"
        this.noviSport = ""
        this.osvezi()
      } else {
        this.poruka = odgovor
      }
    })
  }
}
