import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Objekat } from '../models/objekat';
import { TopObjekat } from '../models/topObjekat';
import { PromoRed } from '../models/promoRed';
import { PretragaRed } from '../models/pretragaRed';
import { RezRed } from '../models/rezRed';
import { ZapRez } from '../models/zapRez';
import { Termin } from '../models/termin';
import { Teren } from '../models/teren';
import { Promocija } from '../models/promocija';

@Injectable({
  providedIn: 'root',
})
export class ObjekatService {
  uri = 'http://localhost:4000/objekti';

  private http = inject(HttpClient)

  brojAktivnih() {
    return this.http.get<number>(`${this.uri}/brojAktivnih`);
  }

  topTri() {
    return this.http.get<TopObjekat[]>(`${this.uri}/topTri`);
  }

  aktuelnePromocije() {
    return this.http.get<PromoRed[]>(`${this.uri}/aktuelnePromocije`);
  }

  dohvatiGradove() {
    return this.http.get<string[]>(`${this.uri}/dohvatiGradove`);
  }

  pretraga(naziv: string, gradovi: string[], sport: string, tip_terena: string, samo_danas: boolean) {
    const data = {
      naziv: naziv,
      gradovi: gradovi,
      sport: sport,
      tip_terena: tip_terena,
      samo_danas: samo_danas,
    };
    return this.http.post<PretragaRed[]>(`${this.uri}/pretraga`, data);
  }

  detalji(naziv: string) {
    const data = {
      naziv: naziv,
    };
    return this.http.post<Objekat>(`${this.uri}/detalji`, data);
  }

  dohvatiZauzece(naziv: string) {
    const data = {
      naziv: naziv,
    };
    return this.http.post<Termin[]>(`${this.uri}/dohvatiZauzece`, data);
  }

  dodajRezervaciju(naziv: string, kor_ime: string, teren: string, sport: string, datum: string, od: number, doSat: number) {
    const data = {
      naziv: naziv,
      kor_ime: kor_ime,
      teren: teren,
      sport: sport,
      datum: datum,
      od: od,
      do: doSat,
    };
    return this.http.post<string>(`${this.uri}/dodajRezervaciju`, data);
  }

  mojeRezervacije(kor_ime: string) {
    const data = {
      kor_ime: kor_ime,
    };
    return this.http.post<RezRed[]>(`${this.uri}/mojeRezervacije`, data);
  }

  otkaziRezervaciju(naziv: string, kor_ime: string, teren: string, datum: string, od: number) {
    const data = {
      naziv: naziv,
      kor_ime: kor_ime,
      teren: teren,
      datum: datum,
      od: od,
    };
    return this.http.post<string>(`${this.uri}/otkaziRezervaciju`, data);
  }

  rezervacijeZaZaposlenog(maticni_broj: string) {
    const data = {
      maticni_broj: maticni_broj,
    };
    return this.http.post<ZapRez[]>(`${this.uri}/rezervacijeZaZaposlenog`, data);
  }

  potvrdiDolazak(naziv: string, kor_ime: string, teren: string, datum: string, od: number, odluka: string) {
    const data = {
      naziv: naziv,
      kor_ime: kor_ime,
      teren: teren,
      datum: datum,
      od: od,
      odluka: odluka,
    };
    return this.http.post<string>(`${this.uri}/potvrdiDolazak`, data);
  }

  pomeriTermin(naziv: string, teren: string, kor_ime: string, datum: string, od: number, novi_datum: string, novi_od: number, tip: string) {
    const data = {
      naziv: naziv,
      teren: teren,
      kor_ime: kor_ime,
      datum: datum,
      od: od,
      novi_datum: novi_datum,
      novi_od: novi_od,
      tip: tip,
    };
    return this.http.post<string>(`${this.uri}/pomeriTermin`, data);
  }

  dodajObjekat(objekat: any) {
    return this.http.post<string>(`${this.uri}/dodajObjekat`, objekat);
  }

  azurirajObjekat(naziv: string, cena_po_satu: number, radno_od: number, radno_do: number, broj_kaznenih: number, opis: string) {
    const data = {
      naziv: naziv,
      cena_po_satu: cena_po_satu,
      radno_od: radno_od,
      radno_do: radno_do,
      broj_kaznenih: broj_kaznenih,
      opis: opis,
    };
    return this.http.post<string>(`${this.uri}/azurirajObjekat`, data);
  }

  dodajTeren(naziv: string, teren: Teren) {
    const data = {
      naziv: naziv,
      teren: teren,
    };
    return this.http.post<string>(`${this.uri}/dodajTeren`, data);
  }

  objektiZaZaposlenog(maticni_broj: string) {
    const data = {
      maticni_broj: maticni_broj,
    };
    return this.http.post<Objekat[]>(`${this.uri}/objektiZaZaposlenog`, data);
  }

  objektiNaCekanju() {
    return this.http.get<Objekat[]>(`${this.uri}/objektiNaCekanju`);
  }

  odgovoriNaObjekat(naziv: string, odluka: string) {
    const data = {
      naziv: naziv,
      odluka: odluka,
    };
    return this.http.post<string>(`${this.uri}/odgovoriNaObjekat`, data);
  }

  ostaviKomentar(naziv: string, kor_ime: string, tekst: string) {
    const data = {
      naziv: naziv,
      kor_ime: kor_ime,
      tekst: tekst,
    };
    return this.http.post<string>(`${this.uri}/ostaviKomentar`, data);
  }

  reaguj(naziv: string, kor_ime: string, tip: string) {
    const data = {
      naziv: naziv,
      kor_ime: kor_ime,
      tip: tip,
    };
    return this.http.post<string>(`${this.uri}/reaguj`, data);
  }

  dodajPromociju(naziv: string, promocija: Promocija) {
    const data = {
      naziv: naziv,
      promocija: promocija,
    };
    return this.http.post<string>(`${this.uri}/dodajPromociju`, data);
  }

  azurirajPromociju(naziv: string, promocija: Promocija) {
    const data = {
      naziv: naziv,
      promocija: promocija,
    };
    return this.http.post<string>(`${this.uri}/azurirajPromociju`, data);
  }

  izvestajPopunjenost(naziv: string, mesec: number, godina: number) {
    const data = {
      naziv: naziv,
      mesec: mesec,
      godina: godina,
    };
    return this.http.post<any[]>(`${this.uri}/izvestajPopunjenost`, data);
  }

  statistikaPoSportu(kor_ime: string) {
    const data = {
      kor_ime: kor_ime,
    };
    return this.http.post<any[]>(`${this.uri}/statistikaPoSportu`, data);
  }

  statistikaMesecna(kor_ime: string) {
    const data = {
      kor_ime: kor_ime,
    };
    return this.http.post<any[]>(`${this.uri}/statistikaMesecna`, data);
  }
}
