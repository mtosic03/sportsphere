import { Component, inject } from '@angular/core';
import Chart from 'chart.js/auto';
import { HeaderComponent } from '../header-component/header-component';
import { FooterComponent } from '../footer-component/footer-component';
import { ObjekatService } from '../services/objekat-service';
import { OpremaService } from '../services/oprema-service';
import { Korisnik } from '../models/korisnik';

@Component({
  selector: 'app-statistika-component',
  imports: [HeaderComponent, FooterComponent],
  templateUrl: './statistika-component.html',
  styleUrl: './statistika-component.css',
})
export class StatistikaComponent {
  private objekatService = inject(ObjekatService)
  private opremaService = inject(OpremaService)

  korisnik: Korisnik = new Korisnik();
  ukupnaPotrosnja: number = 0;

  ngOnInit() {
    let ulogovan = localStorage.getItem("ulogovan")
    if (ulogovan) {
      this.korisnik = JSON.parse(ulogovan)
    }
    this.objekatService.statistikaPoSportu(this.korisnik.kor_ime).subscribe(data => {
      if (data) {
        new Chart("grafSportovi", {
          type: "bar",
          data: {
            labels: data.map(d => d.sport),
            datasets: [{
              label: "Broj termina po sportu",
              data: data.map(d => d.broj),
              backgroundColor: "#0d6efd",
            }]
          }
        })
      }
    })
    this.objekatService.statistikaMesecna(this.korisnik.kor_ime).subscribe(data => {
      if (data) {
        new Chart("grafMeseci", {
          type: "line",
          data: {
            labels: data.map(d => d.mesec),
            datasets: [{
              label: "Broj termina po mesecima",
              data: data.map(d => d.broj),
              borderColor: "#198754",
              fill: false,
            }]
          }
        })
      }
    })
    this.opremaService.ukupnaPotrosnja().subscribe(broj => {
      this.ukupnaPotrosnja = broj
    })
  }
}
