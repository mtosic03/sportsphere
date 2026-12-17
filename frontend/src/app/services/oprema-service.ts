import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Oprema } from '../models/oprema';
import { Porudzbina } from '../models/porudzbina';
import { Stavka } from '../models/stavka';

@Injectable({
  providedIn: 'root',
})
export class OpremaService {
  uri = 'http://localhost:4000/oprema';

  private http = inject(HttpClient)

  katalog() {
    return this.http.get<Oprema[]>(`${this.uri}/katalog`);
  }

  dodajOpremu(formData: FormData) {
    return this.http.post<string>(`${this.uri}/dodajOpremu`, formData);
  }

  azurirajOpremu(naziv: string, cena: number, zalihe: number) {
    const data = {
      naziv: naziv,
      cena: cena,
      zalihe: zalihe,
    };
    return this.http.post<string>(`${this.uri}/azurirajOpremu`, data);
  }

  naruci(kor_ime: string, stavke: Stavka[]) {
    const data = {
      kor_ime: kor_ime,
      stavke: stavke,
    };
    return this.http.post<string>(`${this.uri}/naruci`, data);
  }

  mojePorudzbine(kor_ime: string) {
    const data = {
      kor_ime: kor_ime,
    };
    return this.http.post<Porudzbina[]>(`${this.uri}/mojePorudzbine`, data);
  }

  svePorudzbine() {
    return this.http.get<Porudzbina[]>(`${this.uri}/svePorudzbine`);
  }

  promeniStatusPorudzbine(id: string, status: string) {
    const data = {
      id: id,
      status: status,
    };
    return this.http.post<string>(`${this.uri}/promeniStatusPorudzbine`, data);
  }

  ukupnaPotrosnja() {
    return this.http.get<number>(`${this.uri}/ukupnaPotrosnja`);
  }

  prometZaMesec(mesec: number, godina: number) {
    const data = {
      mesec: mesec,
      godina: godina,
    };
    return this.http.post<any>(`${this.uri}/prometZaMesec`, data);
  }
}
