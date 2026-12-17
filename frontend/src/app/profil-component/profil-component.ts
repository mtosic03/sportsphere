import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HeaderComponent } from '../header-component/header-component';
import { FooterComponent } from '../footer-component/footer-component';
import { UserService } from '../services/user-service';
import { ObjekatService } from '../services/objekat-service';
import { TrenerService } from '../services/trener-service';
import { OpremaService } from '../services/oprema-service';
import { SportService } from '../services/sport-service';
import { Korisnik } from '../models/korisnik';
import { RezRed } from '../models/rezRed';
import { Trening } from '../models/trening';
import { Porudzbina } from '../models/porudzbina';
import { Sport } from '../models/sport';

@Component({
  selector: 'app-profil-component',
  imports: [FormsModule, HeaderComponent, FooterComponent],
  templateUrl: './profil-component.html',
  styleUrl: './profil-component.css',
})
export class ProfilComponent {
  private userService = inject(UserService)
  private objekatService = inject(ObjekatService)
  private trenerService = inject(TrenerService)
  private opremaService = inject(OpremaService)
  private sportService = inject(SportService)

  uploadsUri = 'http://localhost:4000/';

  korisnik: Korisnik = new Korisnik();
  ime: string = "";
  prezime: string = "";
  telefon: string = "";
  mejl: string = "";
  izabraniSportovi: string[] = [];
  sportovi: Sport[] = [];
  slikaFajl: File | null = null;
  poruka: string = "";
  uspeh: string = "";

  rezervacije: RezRed[] = [];
  sortKolona: string = "";
  sortRastuce: boolean = true;
  porukaRez: string = "";

  treninzi: Trening[] = [];
  ocene: any = {};
  porukaTrening: string = "";

  porudzbine: Porudzbina[] = [];
  porukaPor: string = "";

  ngOnInit() {
    let ulogovan = localStorage.getItem("ulogovan")
    if (ulogovan) {
      this.korisnik = JSON.parse(ulogovan)
      this.ime = this.korisnik.ime
      this.prezime = this.korisnik.prezime
      this.telefon = this.korisnik.telefon
      this.mejl = this.korisnik.mejl
      this.izabraniSportovi = this.korisnik.sportovi.slice()
      this.osvezi()
    }
    this.sportService.dohvatiSportove().subscribe(data => {
      if (data) {
        this.sportovi = data
      }
    })
  }

  osvezi() {
    this.objekatService.mojeRezervacije(this.korisnik.kor_ime).subscribe(data => {
      if (data) {
        this.rezervacije = data
      }
    })
    this.trenerService.mojiTreninzi(this.korisnik.kor_ime).subscribe(data => {
      if (data) {
        this.treninzi = data
      }
    })
    this.opremaService.mojePorudzbine(this.korisnik.kor_ime).subscribe(data => {
      if (data) {
        this.porudzbine = data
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

  izaberiSliku(event: any) {
    let fajl = event.target.files[0]
    if (fajl) {
      if (fajl.type != "image/png" && fajl.type != "image/jpeg") {
        this.poruka = "Slika mora biti PNG ili JPG"
        this.slikaFajl = null
        return
      }
      this.poruka = ""
      this.slikaFajl = fajl
    }
  }

  azuriraj() {
    this.poruka = ""
    this.uspeh = ""
    if (this.ime == "" || this.prezime == "" || this.telefon == "" || this.mejl == "") {
      this.poruka = "Popunite sva polja"
      return
    }
    let regexMejl = /^[^@ ]+@[^@ ]+\.[a-z]+$/
    if (!regexMejl.test(this.mejl)) {
      this.poruka = "Mejl nije u dobrom formatu"
      return
    }
    if (this.izabraniSportovi.length > 5) {
      this.poruka = "Mozete izabrati najvise 5 sportova"
      return
    }
    let formData = new FormData()
    formData.append("kor_ime", this.korisnik.kor_ime)
    formData.append("ime", this.ime)
    formData.append("prezime", this.prezime)
    formData.append("telefon", this.telefon)
    formData.append("mejl", this.mejl)
    formData.append("sportovi", JSON.stringify(this.izabraniSportovi))
    if (this.slikaFajl) {
      formData.append("slika", this.slikaFajl)
    }
    this.userService.azurirajProfil(formData).subscribe(odgovor => {
      if (odgovor == "ok") {
        this.uspeh = "Podaci su uspesno azurirani"
        this.userService.dohvatiKorisnika(this.korisnik.kor_ime).subscribe(korisnik => {
          if (korisnik) {
            this.korisnik = korisnik
            localStorage.setItem("ulogovan", JSON.stringify(korisnik))
          }
        })
      } else {
        this.poruka = odgovor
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
    this.rezervacije.sort((a: any, b: any) => {
      let x = a[kolona]
      let y = b[kolona]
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

  mozeOtkaz(rez: RezRed) {
    if (rez.status != "na cekanju") {
      return false
    }
    let sat = "" + rez.od
    if (rez.od < 10) {
      sat = "0" + rez.od
    }
    let pocetak = new Date(rez.datum + "T" + sat + ":00:00")
    return pocetak.getTime() - Date.now() >= 12 * 60 * 60 * 1000
  }

  otkazi(rez: RezRed) {
    this.porukaRez = ""
    this.objekatService.otkaziRezervaciju(rez.objekat, this.korisnik.kor_ime, rez.teren, rez.datum, rez.od).subscribe(odgovor => {
      if (odgovor == "ok") {
        this.osvezi()
      } else {
        this.porukaRez = odgovor
      }
    })
  }

  oceni(trening: Trening) {
    this.porukaTrening = ""
    let ocena = this.ocene[trening.trener_id]
    if (!ocena) {
      this.porukaTrening = "Izaberite ocenu"
      return
    }
    this.trenerService.oceniTrenera(trening.trener_id, this.korisnik.kor_ime, Number(ocena)).subscribe(odgovor => {
      if (odgovor == "ok") {
        this.porukaTrening = "Trener je ocenjen"
      } else {
        this.porukaTrening = odgovor
      }
    })
  }

  mozeOtkazPorudzbine(porudzbina: Porudzbina) {
    return porudzbina.status == "naruceno" || porudzbina.status == "prihvaceno"
  }

  otkaziPorudzbinu(porudzbina: Porudzbina) {
    this.porukaPor = ""
    this.opremaService.promeniStatusPorudzbine(porudzbina._id, "otkazano").subscribe(odgovor => {
      if (odgovor == "ok") {
        this.osvezi()
      } else {
        this.porukaPor = odgovor
      }
    })
  }
}
