import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HeaderComponent } from '../header-component/header-component';
import { FooterComponent } from '../footer-component/footer-component';
import { UserService } from '../services/user-service';

@Component({
  selector: 'app-reset-lozinke-component',
  imports: [FormsModule, HeaderComponent, FooterComponent],
  templateUrl: './reset-lozinke-component.html',
  styleUrl: './reset-lozinke-component.css',
})
export class ResetLozinkeComponent {
  private route = inject(ActivatedRoute)
  private router = inject(Router)
  private userService = inject(UserService)

  token: string = "";
  lozinka: string = "";
  lozinka2: string = "";
  poruka: string = "";
  uspeh: string = "";

  ngOnInit() {
    let token = this.route.snapshot.paramMap.get("token")
    if (token) {
      this.token = token
    }
  }

  promeni() {
    let regexLozinka = /^(?=[A-Za-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*_.,?])[A-Za-z0-9!@#$%^&*_.,?]{8,12}$/
    if (!regexLozinka.test(this.lozinka)) {
      this.poruka = "Lozinka mora imati 8-12 karaktera, bar jedno veliko slovo, jedan broj i jedan specijalni karakter i mora pocinjati slovom"
      return
    }
    if (this.lozinka != this.lozinka2) {
      this.poruka = "Lozinke se ne poklapaju"
      return
    }
    this.userService.resetLozinka(this.token, this.lozinka).subscribe(odgovor => {
      if (odgovor == "ok") {
        this.poruka = ""
        this.uspeh = "Lozinka je uspesno promenjena. Mozete se prijaviti."
      } else {
        this.poruka = odgovor
      }
    })
  }

  naPocetnu() {
    this.router.navigate([''])
  }
}
