import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { createAvatar } from '@dicebear/core';
import { avataaars } from '@dicebear/collection';
import { HeaderComponent } from '../header-component/header-component';
import { FooterComponent } from '../footer-component/footer-component';
import { UserService } from '../services/user-service';
import { SportService } from '../services/sport-service';
import { Sport } from '../models/sport';

@Component({
  selector: 'app-registracija-component',
  imports: [FormsModule, HeaderComponent, FooterComponent],
  templateUrl: './registracija-component.html',
  styleUrl: './registracija-component.css',
})
export class RegistracijaComponent {
  private router = inject(Router)
  private userService = inject(UserService)
  private sportService = inject(SportService)

  kor_ime: string = "";
  lozinka: string = "";
  lozinka2: string = "";
  ime: string = "";
  prezime: string = "";
  telefon: string = "";
  mejl: string = "";
  tip: string = "sportista";
  naziv_objekta: string = "";
  adresa_sedista: string = "";
  maticni_broj: string = "";
  pib: string = "";

  sportovi: Sport[] = [];
  izabraniSportovi: string[] = [];

  slikaFajl: File | null = null;
  avatarSvg: string = "";
  avatarUrl: string = "";
  porukaAvatar: string = "";

  poruka: string = "";
  uspeh: string = "";

  ngOnInit() {
    this.sportService.dohvatiSportove().subscribe(data => {
      if (data) {
        this.sportovi = data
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
      this.avatarUrl = ""
      this.porukaAvatar = ""
    }
  }

  generisiAvatar() {
    let seed = this.kor_ime + Math.random()
    this.avatarSvg = createAvatar(avataaars, { seed: seed, size: 128 }).toString()
    this.avatarUrl = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(this.avatarSvg)
    this.porukaAvatar = ""
  }

  sacuvajAvatar() {
    if (this.avatarSvg == "") {
      return
    }
    let img = new Image()
    img.onload = () => {
      let canvas = document.createElement("canvas")
      canvas.width = 256
      canvas.height = 256
      let ctx = canvas.getContext("2d")
      if (ctx) {
        ctx.drawImage(img, 0, 0, 256, 256)
      }
      canvas.toBlob((blob) => {
        if (blob) {
          this.slikaFajl = new File([blob], "avatar.png", { type: "image/png" })
          this.porukaAvatar = "Avatar je sacuvan kao profilna slika"
        }
      }, "image/png")
    }
    img.src = this.avatarUrl
  }

  registruj() {
    this.uspeh = ""
    if (this.kor_ime == "" || this.lozinka == "" || this.ime == "" || this.prezime == "" || this.telefon == "" || this.mejl == "") {
      this.poruka = "Popunite sva obavezna polja"
      return
    }
    let regexLozinka = /^(?=[A-Za-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*_.,?])[A-Za-z0-9!@#$%^&*_.,?]{8,12}$/
    if (!regexLozinka.test(this.lozinka)) {
      this.poruka = "Lozinka mora imati 8-12 karaktera, bar jedno veliko slovo, jedan broj i jedan specijalni karakter i mora pocinjati slovom"
      return
    }
    if (this.lozinka != this.lozinka2) {
      this.poruka = "Lozinke se ne poklapaju"
      return
    }
    let regexMejl = /^[^@ ]+@[^@ ]+\.[a-z]+$/
    if (!regexMejl.test(this.mejl)) {
      this.poruka = "Mejl nije u dobrom formatu"
      return
    }
    let regexTelefon = /^[0-9]{9,10}$/
    if (!regexTelefon.test(this.telefon)) {
      this.poruka = "Telefon mora imati 9 ili 10 cifara"
      return
    }
    if (this.izabraniSportovi.length > 5) {
      this.poruka = "Mozete izabrati najvise 5 sportova"
      return
    }
    if (this.tip == "zaposleni") {
      if (this.naziv_objekta == "" || this.adresa_sedista == "") {
        this.poruka = "Popunite podatke o sportskom objektu"
        return
      }
      if (!/^[0-9]{8}$/.test(this.maticni_broj)) {
        this.poruka = "Maticni broj mora imati tacno 8 cifara"
        return
      }
      if (!/^[1-9][0-9]{8}$/.test(this.pib)) {
        this.poruka = "PIB mora imati tacno 9 cifara i ne sme pocinjati nulom"
        return
      }
    }

    let formData = new FormData()
    formData.append("kor_ime", this.kor_ime)
    formData.append("lozinka", this.lozinka)
    formData.append("ime", this.ime)
    formData.append("prezime", this.prezime)
    formData.append("telefon", this.telefon)
    formData.append("mejl", this.mejl)
    formData.append("tip", this.tip)
    formData.append("sportovi", JSON.stringify(this.izabraniSportovi))
    formData.append("naziv_objekta", this.naziv_objekta)
    formData.append("adresa_sedista", this.adresa_sedista)
    formData.append("maticni_broj", this.maticni_broj)
    formData.append("pib", this.pib)
    if (this.slikaFajl) {
      formData.append("slika", this.slikaFajl)
    }

    this.userService.registracija(formData).subscribe(odgovor => {
      if (odgovor == "ok") {
        this.poruka = ""
        this.uspeh = "Zahtev za registraciju je poslat. Sacekajte odobrenje administratora."
      } else {
        this.poruka = odgovor
      }
    })
  }
}
