import { Component, inject } from '@angular/core';
import { HeaderComponent } from '../header-component/header-component';
import { FooterComponent } from '../footer-component/footer-component';
import { ObjekatService } from '../services/objekat-service';
import { TrenerService } from '../services/trener-service';
import { Korisnik } from '../models/korisnik';
import { ZapRez } from '../models/zapRez';

@Component({
  selector: 'app-zaposleni-rezervacije-component',
  imports: [HeaderComponent, FooterComponent],
  templateUrl: './zaposleni-rezervacije-component.html',
  styleUrl: './zaposleni-rezervacije-component.css',
})
export class ZaposleniRezervacijeComponent {
  private objekatService = inject(ObjekatService)
  private trenerService = inject(TrenerService)

  korisnik: Korisnik = new Korisnik();
  rezervacije: ZapRez[] = [];
  poruka: string = "";

  ngOnInit() {
    let ulogovan = localStorage.getItem("ulogovan")
    if (ulogovan) {
      this.korisnik = JSON.parse(ulogovan)
      this.osvezi()
    }
  }

  osvezi() {
    this.objekatService.rezervacijeZaZaposlenog(this.korisnik.maticni_broj).subscribe(data => {
      if (data) {
        data.sort((a, b) => (b.datum + b.od).localeCompare(a.datum + a.od))
        this.rezervacije = data
      }
    })
  }

  vidiDugmad(rez: ZapRez) {
    if (rez.tip == "rezervacija" && rez.status != "na cekanju") {
      return false
    }
    if (rez.tip == "trening" && rez.status != "zakazan") {
      return false
    }
    let sat = "" + rez.od
    if (rez.od < 10) {
      sat = "0" + rez.od
    }
    let pocetak = new Date(rez.datum + "T" + sat + ":00:00")
    return Date.now() <= pocetak.getTime() + 10 * 60 * 1000
  }

  odgovori(rez: ZapRez, odluka: string) {
    this.poruka = ""
    if (rez.tip == "rezervacija") {
      this.objekatService.potvrdiDolazak(rez.objekat, rez.kor_ime, rez.teren, rez.datum, rez.od, odluka).subscribe(odgovor => {
        if (odgovor == "ok") {
          this.osvezi()
        } else {
          this.poruka = odgovor
        }
      })
    } else {
      this.trenerService.potvrdiTrening(rez.trener_id, rez.kor_ime, rez.datum, rez.od, odluka).subscribe(odgovor => {
        if (odgovor == "ok") {
          this.osvezi()
        } else {
          this.poruka = odgovor
        }
      })
    }
  }
}
