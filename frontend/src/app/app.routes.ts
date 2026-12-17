import { Routes } from '@angular/router';
import { PocetnaComponent } from './pocetna-component/pocetna-component';
import { RegistracijaComponent } from './registracija-component/registracija-component';
import { ZaboravljenaLozinkaComponent } from './zaboravljena-lozinka-component/zaboravljena-lozinka-component';
import { ResetLozinkeComponent } from './reset-lozinke-component/reset-lozinke-component';
import { AdminLoginComponent } from './admin-login-component/admin-login-component';
import { PretragaComponent } from './pretraga-component/pretraga-component';
import { DetaljiComponent } from './detalji-component/detalji-component';
import { ProfilComponent } from './profil-component/profil-component';
import { OglasiComponent } from './oglasi-component/oglasi-component';
import { TreninziComponent } from './treninzi-component/treninzi-component';
import { ProdavnicaComponent } from './prodavnica-component/prodavnica-component';
import { StatistikaComponent } from './statistika-component/statistika-component';
import { ZaposleniProfilComponent } from './zaposleni-profil-component/zaposleni-profil-component';
import { ZaposleniObjektiComponent } from './zaposleni-objekti-component/zaposleni-objekti-component';
import { ZaposleniRezervacijeComponent } from './zaposleni-rezervacije-component/zaposleni-rezervacije-component';
import { ZaposleniOpremaComponent } from './zaposleni-oprema-component/zaposleni-oprema-component';
import { ZaposleniKalendarComponent } from './zaposleni-kalendar-component/zaposleni-kalendar-component';
import { IzvestajiComponent } from './izvestaji-component/izvestaji-component';
import { AdminComponent } from './admin-component/admin-component';

export const routes: Routes = [
    {path: "", component: PocetnaComponent},
    {path: "registracija", component: RegistracijaComponent},
    {path: "zaboravljena-lozinka", component: ZaboravljenaLozinkaComponent},
    {path: "reset/:token", component: ResetLozinkeComponent},
    {path: "admin", component: AdminLoginComponent},
    {path: "admin-panel", component: AdminComponent},
    {path: "pretraga", component: PretragaComponent},
    {path: "detalji", component: DetaljiComponent},
    {path: "profil", component: ProfilComponent},
    {path: "oglasi", component: OglasiComponent},
    {path: "treninzi", component: TreninziComponent},
    {path: "prodavnica", component: ProdavnicaComponent},
    {path: "statistika", component: StatistikaComponent},
    {path: "zaposleni-profil", component: ZaposleniProfilComponent},
    {path: "zaposleni-objekti", component: ZaposleniObjektiComponent},
    {path: "zaposleni-rezervacije", component: ZaposleniRezervacijeComponent},
    {path: "zaposleni-oprema", component: ZaposleniOpremaComponent},
    {path: "zaposleni-kalendar", component: ZaposleniKalendarComponent},
    {path: "izvestaji", component: IzvestajiComponent},
];
