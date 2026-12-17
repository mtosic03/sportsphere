import { Teren } from "./teren"
import { Rezervacija } from "./rezervacija"
import { Komentar } from "./komentar"
import { Reakcija } from "./reakcija"
import { Promocija } from "./promocija"

export class Objekat{
    naziv=""
    grad=""
    adresa=""
    opis=""
    maticni_broj=""
    cena_po_satu=0
    radno_od=0
    radno_do=0
    broj_kaznenih=0
    sportovi: string[]=[]
    status=""
    lat=0
    lng=0
    galerija: string[]=[]
    tereni: Teren[]=[]
    rezervacije: Rezervacija[]=[]
    komentari: Komentar[]=[]
    reakcije: Reakcija[]=[]
    promocije: Promocija[]=[]
    blokirani: string[]=[]
}
