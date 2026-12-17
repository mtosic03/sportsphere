import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HeaderComponent } from '../header-component/header-component';
import { FooterComponent } from '../footer-component/footer-component';
import { UserService } from '../services/user-service';

@Component({
  selector: 'app-zaboravljena-lozinka-component',
  imports: [FormsModule, HeaderComponent, FooterComponent],
  templateUrl: './zaboravljena-lozinka-component.html',
  styleUrl: './zaboravljena-lozinka-component.css',
})
export class ZaboravljenaLozinkaComponent {
  private userService = inject(UserService)

  unos: string = "";
  link: string = "";
  poruka: string = "";

  posalji() {
    if (this.unos == "") {
      this.poruka = "Unesite korisnicko ime ili mejl"
      return
    }
    this.userService.zaboravljenaLozinka(this.unos).subscribe(odgovor => {
      if (odgovor == "nema") {
        this.poruka = "Ne postoji korisnik sa tim korisnickim imenom ili mejlom"
        this.link = ""
      } else {
        this.poruka = ""
        this.link = odgovor
      }
    })
  }
}
