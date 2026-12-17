import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Trener } from '../models/trener';
import { Trening } from '../models/trening';

@Injectable({
  providedIn: 'root',
})
export class TrenerService {
  uri = 'http://localhost:4000/treneri';

  private http = inject(HttpClient)

  dohvatiTrenere(objekat: string, sport: string) {
    const data = {
      objekat: objekat,
      sport: sport,
    };
    return this.http.post<Trener[]>(`${this.uri}/dohvatiTrenere`, data);
  }

  zakaziTrening(id: string, kor_ime: string, teren: string, datum: string, od: number, doSat: number) {
    const data = {
      id: id,
      kor_ime: kor_ime,
      teren: teren,
      datum: datum,
      od: od,
      do: doSat,
    };
    return this.http.post<string>(`${this.uri}/zakaziTrening`, data);
  }

  mojiTreninzi(kor_ime: string) {
    const data = {
      kor_ime: kor_ime,
    };
    return this.http.post<Trening[]>(`${this.uri}/mojiTreninzi`, data);
  }

  potvrdiTrening(id: string, kor_ime: string, datum: string, od: number, odluka: string) {
    const data = {
      id: id,
      kor_ime: kor_ime,
      datum: datum,
      od: od,
      odluka: odluka,
    };
    return this.http.post<string>(`${this.uri}/potvrdiTrening`, data);
  }

  oceniTrenera(id: string, kor_ime: string, ocena: number) {
    const data = {
      id: id,
      kor_ime: kor_ime,
      ocena: ocena,
    };
    return this.http.post<string>(`${this.uri}/oceniTrenera`, data);
  }

  sviTreneri() {
    return this.http.get<any[]>(`${this.uri}/sviTreneri`);
  }

  promeniStatusTrenera(id: string, status: string) {
    const data = {
      id: id,
      status: status,
    };
    return this.http.post<string>(`${this.uri}/promeniStatusTrenera`, data);
  }
}
