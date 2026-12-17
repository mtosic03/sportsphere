import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HeaderComponent } from '../header-component/header-component';
import { FooterComponent } from '../footer-component/footer-component';
import { UserService } from '../services/user-service';

@Component({
  selector: 'app-admin-login-component',
  imports: [FormsModule, HeaderComponent, FooterComponent],
  templateUrl: './admin-login-component.html',
  styleUrl: './admin-login-component.css',
})
export class AdminLoginComponent {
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
        if (korisnik.tip != "administrator") {
          this.poruka = 'Pogresan tip korisnika';
        }
        else {
          this.poruka = '';
          localStorage.setItem('ulogovan', JSON.stringify(korisnik));
          this.router.navigate(['admin-panel']);
        }
      }
    })
  }
}
