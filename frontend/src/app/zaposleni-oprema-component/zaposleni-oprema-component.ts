import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HeaderComponent } from '../header-component/header-component';
import { FooterComponent } from '../footer-component/footer-component';
import { ObjekatService } from '../services/objekat-service';
import { OpremaService } from '../services/oprema-service';
import { SportService } from '../services/sport-service';
import { Korisnik } from '../models/korisnik';
import { Objekat } from '../models/objekat';
import { Oprema } from '../models/oprema';
import { Porudzbina } from '../models/porudzbina';
import { Promocija } from '../models/promocija';
import { Sport } from '../models/sport';

@Component({
  selector: 'app-zaposleni-oprema-component',
  imports: [FormsModule, HeaderComponent, FooterComponent],
  templateUrl: './zaposleni-oprema-component.html',
  styleUrl: './zaposleni-oprema-component.css',
})
export class ZaposleniOpremaComponent {
  private objekatService = inject(ObjekatService)
  private opremaService = inject(OpremaService)
  private sportService = inject(SportService)

  korisnik: Korisnik = new Korisnik();
  objekti: Objekat[] = [];
  sportovi: Sport[] = [];

  izabraniObjekat: string = "";
  promocije: Promocija[] = [];
  promocija: Promocija = new Promocija();
  izmenaPromocije: boolean = false;
  porukaPromo: string = "";
  uspehPromo: string = "";

  katalog: Oprema[] = [];
  novaOprema: Oprema = new Oprema();
  slikaFajl: File | null = null;
  porukaOprema: string = "";
  uspehOprema: string = "";

  porudzbine: Porudzbina[] = [];
  porukaPor: string = "";

  ngOnInit() {
    let ulogovan = localStorage.getItem("ulogovan")
    if (ulogovan) {
      this.korisnik = JSON.parse(ulogovan)
      this.objekatService.objektiZaZaposlenog(this.korisnik.maticni_broj).subscribe(data => {
        if (data) {
          this.objekti = data
          if (data.length > 0) {
            this.izabraniObjekat = data[0].naziv
            this.ucitajPromocije()
          }
        }
      })
    }
    this.sportService.dohvatiSportove().subscribe(data => {
      if (data) {
        this.sportovi = data
      }
    })
    this.osveziOpremu()
    this.osveziPorudzbine()
  }

  ucitajPromocije() {
    this.objekatService.detalji(this.izabraniObjekat).subscribe(objekat => {
      if (objekat) {
        this.promocije = objekat.promocije
      }
    })
  }

  izmeniPromociju(promocija: Promocija) {
    this.promocija = new Promocija()
    this.promocija.naziv = promocija.naziv
    this.promocija.od = promocija.od
    this.promocija.do = promocija.do
    this.promocija.procenat = promocija.procenat
    this.promocija.fiksno = promocija.fiksno
    this.promocija.sport = promocija.sport
    this.izmenaPromocije = true
  }

  sacuvajPromociju() {
    this.porukaPromo = ""
    this.uspehPromo = ""
    if (this.promocija.naziv == "" || this.promocija.od == "" || this.promocija.do == "") {
      this.porukaPromo = "Popunite naziv i period promocije"
      return
    }
    if (this.promocija.od > this.promocija.do) {
      this.porukaPromo = "Pocetak promocije mora biti pre kraja"
      return
    }
    if (this.promocija.procenat <= 0 && this.promocija.fiksno <= 0) {
      this.porukaPromo = "Unesite procenat ili fiksni popust"
      return
    }
    this.promocija.procenat = Number(this.promocija.procenat)
    this.promocija.fiksno = Number(this.promocija.fiksno)
    if (this.izmenaPromocije) {
      this.objekatService.azurirajPromociju(this.izabraniObjekat, this.promocija).subscribe(odgovor => {
        if (odgovor == "ok") {
          this.uspehPromo = "Promocija je azurirana"
          this.izmenaPromocije = false
          this.promocija = new Promocija()
          this.ucitajPromocije()
        } else {
          this.porukaPromo = odgovor
        }
      })
    } else {
      this.objekatService.dodajPromociju(this.izabraniObjekat, this.promocija).subscribe(odgovor => {
        if (odgovor == "ok") {
          this.uspehPromo = "Promocija je dodata"
          this.promocija = new Promocija()
          this.ucitajPromocije()
        } else {
          this.porukaPromo = odgovor
        }
      })
    }
  }

  osveziOpremu() {
    this.opremaService.katalog().subscribe(data => {
      if (data) {
        this.katalog = data
      }
    })
  }

  sacuvajOpremu(artikal: Oprema) {
    this.porukaOprema = ""
    this.uspehOprema = ""
    this.opremaService.azurirajOpremu(artikal.naziv, Number(artikal.cena), Number(artikal.zalihe)).subscribe(odgovor => {
      if (odgovor == "ok") {
        this.uspehOprema = "Artikal " + artikal.naziv + " je azuriran"
        this.osveziOpremu()
      } else {
        this.porukaOprema = odgovor
      }
    })
  }

  izaberiSliku(event: any) {
    let fajl = event.target.files[0]
    if (fajl) {
      this.slikaFajl = fajl
    }
  }

  dodajOpremu() {
    this.porukaOprema = ""
    this.uspehOprema = ""
    if (this.novaOprema.naziv == "" || this.novaOprema.sport == "") {
      this.porukaOprema = "Popunite naziv i sport opreme"
      return
    }
    if (this.novaOprema.cena <= 0) {
      this.porukaOprema = "Cena mora biti veca od 0"
      return
    }
    let formData = new FormData()
    formData.append("naziv", this.novaOprema.naziv)
    formData.append("sport", this.novaOprema.sport)
    formData.append("cena", "" + this.novaOprema.cena)
    formData.append("zalihe", "" + this.novaOprema.zalihe)
    if (this.slikaFajl) {
      formData.append("slika", this.slikaFajl)
    }
    this.opremaService.dodajOpremu(formData).subscribe(odgovor => {
      if (odgovor == "ok") {
        this.uspehOprema = "Artikal je dodat u katalog"
        this.novaOprema = new Oprema()
        this.slikaFajl = null
        this.osveziOpremu()
      } else {
        this.porukaOprema = odgovor
      }
    })
  }

  osveziPorudzbine() {
    this.opremaService.svePorudzbine().subscribe(data => {
      if (data) {
        this.porudzbine = data
      }
    })
  }

  aktivna(porudzbina: Porudzbina) {
    return porudzbina.status == "naruceno" || porudzbina.status == "prihvaceno"
  }

  promeniStatus(porudzbina: Porudzbina, status: string) {
    this.porukaPor = ""
    this.opremaService.promeniStatusPorudzbine(porudzbina._id, status).subscribe(odgovor => {
      if (odgovor == "ok") {
        this.osveziPorudzbine()
        this.osveziOpremu()
      } else {
        this.porukaPor = odgovor
      }
    })
  }
}
