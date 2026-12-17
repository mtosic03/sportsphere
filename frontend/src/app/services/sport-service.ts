import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Sport } from '../models/sport';

@Injectable({
  providedIn: 'root',
})
export class SportService {
  uri = 'http://localhost:4000/sportovi';

  private http = inject(HttpClient)

  dohvatiSportove() {
    return this.http.get<Sport[]>(`${this.uri}/dohvatiSportove`);
  }

  dodajSport(naziv: string) {
    const data = {
      naziv: naziv,
    };
    return this.http.post<string>(`${this.uri}/dodajSport`, data);
  }
}
