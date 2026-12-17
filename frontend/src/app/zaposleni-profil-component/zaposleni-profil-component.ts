import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HeaderComponent } from '../header-component/header-component';
import { FooterComponent } from '../footer-component/footer-component';
import { UserService } from '../services/user-service';
import { ObjekatService } from '../services/objekat-service';
import { Korisnik } from '../models/korisnik';
import { Objekat } from '../models/objekat';

@Component({
  selector: 'app-zaposleni-profil-component',
  imports: [FormsModule, HeaderComponent, FooterComponent],
  templateUrl: './zaposleni-profil-component.html',
  styleUrl: './zaposleni-profil-component.css',
})
export class ZaposleniProfilComponent {
  private userService = inject(UserService)
  private objekatService = inject(ObjekatService)

  uploadsUri = 'http://localhost:4000/';

  korisnik: Korisnik = new Korisnik();
  ime: string = "";
  prezime: string = "";
  telefon: string = "";
  mejl: string = "";
  slikaFajl: File | null = null;
  poruka: string = "";
  uspeh: string = "";

  objekti: Objekat[] = [];

  ngOnInit() {
    let ulogovan = localStorage.getItem("ulogovan")
    if (ulogovan) {
      this.korisnik = JSON.parse(ulogovan)
      this.ime = this.korisnik.ime
      this.prezime = this.korisnik.prezime
      this.telefon = this.korisnik.telefon
      this.mejl = this.korisnik.mejl
      this.objekatService.objektiZaZaposlenog(this.korisnik.maticni_broj).subscribe(data => {
        if (data) {
          this.objekti = data
        }
      })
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
    let formData = new FormData()
    formData.append("kor_ime", this.korisnik.kor_ime)
    formData.append("ime", this.ime)
    formData.append("prezime", this.prezime)
    formData.append("telefon", this.telefon)
    formData.append("mejl", this.mejl)
    formData.append("sportovi", JSON.stringify(this.korisnik.sportovi))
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

  nazivTerena(objekat: Objekat) {
    return objekat.tereni.map(t => t.naziv + " (" + t.tip + ", " + t.kapacitet + " mesta)").join(", ")
  }
}
