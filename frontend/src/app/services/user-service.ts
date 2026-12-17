import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Korisnik } from '../models/korisnik';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  uri = 'http://localhost:4000/users';

  private http = inject(HttpClient)

  prijavaNaSistem(kor_ime: string, lozinka: string) {
    const data = {
      kor_ime: kor_ime,
      lozinka: lozinka,
    };
    return this.http.post<Korisnik>(`${this.uri}/login`, data);
  }

  dohvatiKorisnika(kor_ime: string) {
    const data = {
      kor_ime: kor_ime,
    };
    return this.http.post<Korisnik>(`${this.uri}/getUser`, data);
  }

  registracija(formData: FormData) {
    return this.http.post<string>(`${this.uri}/registracija`, formData);
  }

  azurirajProfil(formData: FormData) {
    return this.http.post<string>(`${this.uri}/azurirajProfil`, formData);
  }

  zaboravljenaLozinka(unos: string) {
    const data = {
      unos: unos,
    };
    return this.http.post<string>(`${this.uri}/zaboravljenaLozinka`, data);
  }

  resetLozinka(token: string, lozinka: string) {
    const data = {
      token: token,
      lozinka: lozinka,
    };
    return this.http.post<string>(`${this.uri}/resetLozinka`, data);
  }

  dohvatiSveKorisnike() {
    return this.http.get<Korisnik[]>(`${this.uri}/dohvatiSveKorisnike`);
  }

  dohvatiZahteve() {
    return this.http.get<Korisnik[]>(`${this.uri}/dohvatiZahteve`);
  }

  odgovoriNaZahtev(kor_ime: string, odluka: string) {
    const data = {
      kor_ime: kor_ime,
      odluka: odluka,
    };
    return this.http.post<string>(`${this.uri}/odgovoriNaZahtev`, data);
  }

  azurirajKorisnika(korisnik: Korisnik) {
    const data = {
      kor_ime: korisnik.kor_ime,
      ime: korisnik.ime,
      prezime: korisnik.prezime,
      telefon: korisnik.telefon,
      mejl: korisnik.mejl,
      status: korisnik.status,
    };
    return this.http.post<string>(`${this.uri}/azurirajKorisnika`, data);
  }

  obrisiKorisnika(kor_ime: string) {
    const data = {
      kor_ime: kor_ime,
    };
    return this.http.post<string>(`${this.uri}/obrisiKorisnika`, data);
  }
}
