import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HeaderComponent } from '../header-component/header-component';
import { FooterComponent } from '../footer-component/footer-component';
import { OglasService } from '../services/oglas-service';
import { SportService } from '../services/sport-service';
import { Oglas } from '../models/oglas';
import { Sport } from '../models/sport';
import { Korisnik } from '../models/korisnik';

@Component({
  selector: 'app-oglasi-component',
  imports: [FormsModule, HeaderComponent, FooterComponent],
  templateUrl: './oglasi-component.html',
  styleUrl: './oglasi-component.css',
})
export class OglasiComponent {
  private oglasService = inject(OglasService)
  private sportService = inject(SportService)

  korisnik: Korisnik = new Korisnik();
  oglasi: Oglas[] = [];
  sportovi: Sport[] = [];

  sport: string = "";
  grad: string = "";
  datum: string = "";
  od: number = 18;
  doSat: number = 19;
  broj_igraca: number = 1;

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
    this.oglasService.aktivniOglasi().subscribe(data => {
      if (data) {
        this.oglasi = data
      }
    })
  }

  objavi() {
    this.poruka = ""
    this.uspeh = ""
    if (this.sport == "" || this.grad == "" || this.datum == "") {
      this.poruka = "Popunite sva polja oglasa"
      return
    }
    if (this.od >= this.doSat) {
      this.poruka = "Vreme pocetka mora biti pre vremena kraja"
      return
    }
    if (this.broj_igraca < 1) {
      this.poruka = "Broj igraca mora biti bar 1"
      return
    }
    this.oglasService.dodajOglas(this.korisnik.kor_ime, this.sport, this.grad, this.datum, Number(this.od), Number(this.doSat), Number(this.broj_igraca)).subscribe(odgovor => {
      if (odgovor == "ok") {
        this.uspeh = "Oglas je objavljen"
        this.osvezi()
      } else {
        this.poruka = odgovor
      }
    })
  }

  brojPrihvacenih(oglas: Oglas) {
    let broj = 0
    oglas.prijave.forEach(p => {
      if (p.status == "prihvacena") {
        broj++
      }
    })
    return broj
  }

  vecPrijavljen(oglas: Oglas) {
    let ima = false
    oglas.prijave.forEach(p => {
      if (p.kor_ime == this.korisnik.kor_ime) {
        ima = true
      }
    })
    return ima
  }

  posaljiZahtev(oglas: Oglas) {
    this.poruka = ""
    this.oglasService.posaljiZahtev(oglas._id, this.korisnik.kor_ime).subscribe(odgovor => {
      if (odgovor == "ok") {
        this.osvezi()
      } else {
        this.poruka = odgovor
      }
    })
  }

  odgovori(oglas: Oglas, kor_ime: string, odluka: string) {
    this.oglasService.odgovoriNaZahtev(oglas._id, kor_ime, odluka).subscribe(odgovor => {
      if (odgovor == "ok") {
        this.osvezi()
      } else {
        this.poruka = odgovor
      }
    })
  }

  zatvori(oglas: Oglas) {
    this.oglasService.zatvoriOglas(oglas._id).subscribe(odgovor => {
      if (odgovor == "ok") {
        this.osvezi()
      } else {
        this.poruka = odgovor
      }
    })
  }
}
