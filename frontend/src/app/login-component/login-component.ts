import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { UserService } from '../services/user-service';

@Component({
  selector: 'app-login-component',
  imports: [FormsModule, RouterLink],
  templateUrl: './login-component.html',
  styleUrl: './login-component.css',
})
export class LoginComponent {
  private router = inject(Router)
  private userService = inject(UserService)

  kor_ime: string = "";
  lozinka: string = "";
  poruka: string = "";

  prijavaNaSistem() {
    if (this.kor_ime == "" || this.lozinka == "") {
      this.poruka = "Unesite korisnicko ime i lozinku"
      return
    }
    this.userService.prijavaNaSistem(this.kor_ime, this.lozinka).subscribe(korisnik => {
      if (!korisnik) {
        this.poruka = 'Pogresno korisnicko ime ili lozinka';
      }
      else {
        if (korisnik.tip == "administrator") {
          this.poruka = 'Pogresan tip korisnika';
        }
        else if (korisnik.status == "na cekanju") {
          this.poruka = 'Nalog jos uvek nije odobren od strane administratora';
        }
        else if (korisnik.status != "aktivan") {
          this.poruka = 'Nalog nije aktivan';
        }
        else {
          this.poruka = '';
          localStorage.setItem('ulogovan', JSON.stringify(korisnik));
          if (korisnik.tip == "sportista") {
            this.router.navigate(['profil']);
          }
          else {
            this.router.navigate(['zaposleni-profil']);
          }
        }
      }
    })
  }
}
