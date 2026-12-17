import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Oglas } from '../models/oglas';

@Injectable({
  providedIn: 'root',
})
export class OglasService {
  uri = 'http://localhost:4000/oglasi';

  private http = inject(HttpClient)

  dodajOglas(autor: string, sport: string, grad: string, datum: string, od: number, doSat: number, broj_igraca: number) {
    const data = {
      autor: autor,
      sport: sport,
      grad: grad,
      datum: datum,
      od: od,
      do: doSat,
      broj_igraca: broj_igraca,
    };
    return this.http.post<string>(`${this.uri}/dodajOglas`, data);
  }

  aktivniOglasi() {
    return this.http.get<Oglas[]>(`${this.uri}/aktivniOglasi`);
  }

  posaljiZahtev(id: string, kor_ime: string) {
    const data = {
      id: id,
      kor_ime: kor_ime,
    };
    return this.http.post<string>(`${this.uri}/posaljiZahtev`, data);
  }

  odgovoriNaZahtev(id: string, kor_ime: string, odluka: string) {
    const data = {
      id: id,
      kor_ime: kor_ime,
      odluka: odluka,
    };
    return this.http.post<string>(`${this.uri}/odgovoriNaZahtev`, data);
  }

  zatvoriOglas(id: string) {
    const data = {
      id: id,
    };
    return this.http.post<string>(`${this.uri}/zatvoriOglas`, data);
  }
}
