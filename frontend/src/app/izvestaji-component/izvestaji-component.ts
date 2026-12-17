import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { HeaderComponent } from '../header-component/header-component';
import { FooterComponent } from '../footer-component/footer-component';
import { ObjekatService } from '../services/objekat-service';
import { OpremaService } from '../services/oprema-service';
import { Korisnik } from '../models/korisnik';
import { Objekat } from '../models/objekat';

@Component({
  selector: 'app-izvestaji-component',
  imports: [FormsModule, HeaderComponent, FooterComponent],
  templateUrl: './izvestaji-component.html',
  styleUrl: './izvestaji-component.css',
})
export class IzvestajiComponent {
  private objekatService = inject(ObjekatService)
  private opremaService = inject(OpremaService)

  korisnik: Korisnik = new Korisnik();
  objekti: Objekat[] = [];
  meseci: number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  izabraniObjekat: string = "";
  mesec: number = new Date().getMonth() + 1;
  godina: number = new Date().getFullYear();
  popunjenost: any[] = [];
  prikazanoPop: boolean = false;

  mesecPromet: number = new Date().getMonth() + 1;
  godinaPromet: number = new Date().getFullYear();
  promet: any = null;

  ngOnInit() {
    let ulogovan = localStorage.getItem("ulogovan")
    if (ulogovan) {
      this.korisnik = JSON.parse(ulogovan)
      this.objekatService.objektiZaZaposlenog(this.korisnik.maticni_broj).subscribe(data => {
        if (data) {
          this.objekti = data
          if (data.length > 0) {
            this.izabraniObjekat = data[0].naziv
          }
        }
      })
    }
  }

  prikaziPopunjenost() {
    this.objekatService.izvestajPopunjenost(this.izabraniObjekat, Number(this.mesec), Number(this.godina)).subscribe(data => {
      if (data) {
        this.popunjenost = data
        this.prikazanoPop = true
      }
    })
  }

  pdfPopunjenost() {
    let doc = new jsPDF()
    doc.text("Izvestaj o popunjenosti terena", 14, 15)
    doc.setFontSize(11)
    doc.text("Objekat: " + this.izabraniObjekat + ", mesec: " + this.mesec + "/" + this.godina, 14, 23)
    let redovi: any[] = []
    this.popunjenost.forEach(red => {
      redovi.push([red.teren, red.tip, red.zauzeto + " h", red.procenat + " %"])
    })
    autoTable(doc, {
      startY: 30,
      head: [["Teren/hala", "Tip", "Zauzeto sati", "Popunjenost (%)"]],
      body: redovi,
    })
    doc.save("popunjenost_" + this.mesec + "_" + this.godina + ".pdf")
  }

  prikaziPromet() {
    this.opremaService.prometZaMesec(Number(this.mesecPromet), Number(this.godinaPromet)).subscribe(data => {
      if (data) {
        this.promet = data
      }
    })
  }

  pdfPromet() {
    let doc = new jsPDF()
    doc.text("Izvestaj o prometu opreme", 14, 15)
    doc.setFontSize(11)
    doc.text("Mesec: " + this.mesecPromet + "/" + this.godinaPromet, 14, 23)
    let redovi: any[] = []
    this.promet.stavke.forEach((s: any) => {
      redovi.push([s.naziv, s.kolicina, s.ukupno + " din"])
    })
    redovi.push(["UKUPNO", "", this.promet.ukupno + " din"])
    autoTable(doc, {
      startY: 30,
      head: [["Artikal", "Prodato komada", "Promet"]],
      body: redovi,
    })
    doc.save("promet_opreme_" + this.mesecPromet + "_" + this.godinaPromet + ".pdf")
  }
}
