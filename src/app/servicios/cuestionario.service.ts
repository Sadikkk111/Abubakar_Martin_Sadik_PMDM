import { HttpClient } from '@angular/common/http';
import { AlertController } from '@ionic/angular';
import { IPregunta } from './../interfaces/interfaces';
import { Observable } from 'rxjs';
import { GestionStorageService } from './gestion-storage.service';
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs'; 


@Injectable({
  providedIn: 'root'
})
export class CuestionarioService {
  // Array para almacenar todas las preguntas del json. Recordad inicializar el array para evitar problemas
  private galderak: IPregunta[] = [];
  private galderakSubject = new BehaviorSubject<IPregunta[]>([]);
  public galderak$ = this.galderakSubject.asObservable(); 
  
  private jsonUrl = 'assets/datos/datos.json';
  //Añadir los componentes y servicios que se necesitan
  constructor(
    private http: HttpClient,           
    private alertCtrl: AlertController, 
    private storage: GestionStorageService 
  ) {
    this.kargatuGalderak();
  }

  // Método que devolverá un array de IPregunta, es decir, todas las preguntas del cuestionario en un array

  getGalderak(): IPregunta[] {
    return this.galderak;
  }
  // Recupera las preguntas de Storage. Si no hay ninguna almacenada, las lee del fichero
  // Controlar la asincronía.
  private kargatuGalderak(): void {
    this.irakurriJSONtik();
  }

   // Lee los datos de un fichero y los almacena en un array
  private irakurriJSONtik(): void {
    this.http.get<any[]>(this.jsonUrl).subscribe({
      next: (datosJSON) => {
        this.galderak = datosJSON.map(item => ({
          logotipo: item.logotipo,
          respuesta: item.respuesta,
          respuestasIncorrectas: [], 
          intentos: 0,               
          acierto: false             
        }));
        
        this.galderakSubject.next(this.galderak); 
      },
    });
  }

  // Abre una alerta con el enunciado de la pregunta y comprueba la respuesta
  async erantzunGaldera(preguntaIndex: number): Promise<boolean> {
    if (preguntaIndex < 0 || preguntaIndex >= this.galderak.length) {
      return false;
    }

    const galdera = this.galderak[preguntaIndex];
    
    return new Promise(async (resolve) => {
      const alert = await this.alertCtrl.create({
        header: 'Zehaztu logotipoaren izena',
        inputs: [{
          name: 'erantzuna',
          type: 'text',
          placeholder: 'Zein da logotipoaren izena?'
        }],
        buttons: [
          {
            text: 'Utzi',
            role: 'cancel',
            handler: () => resolve(false)
          },
          {
            text: 'Bidali',
            handler: (data) => {
              const zuzena = this.egiaztatuEtaEguneratu(preguntaIndex, data.erantzuna);
              resolve(zuzena);
              return true;
            }
          }
        ]
      });

      await alert.present();
    });
  }

  // 1- En función de si es correcta o no, actualiza el estado de acierto.
  // 2- Si no se acierta:
  // 2.1- Restará el valor de los intentos
  // 2.2- Guardará el valor añadido en el array respuestasIncorrectas

  private egiaztatuEtaEguneratu(index: number, erantzuna: string): boolean {
    const galdera = this.galderak[index];
    
    galdera.intentos++;
    
    if (erantzuna.toLowerCase().trim() === galdera.respuesta.toLowerCase().trim()) {
      galdera.acierto = true;
      this.gordeStoragean();
      this.galderakSubject.next([...this.galderak]); 
      return true;
    } else {
      galdera.respuestasIncorrectas.push(erantzuna);
      this.gordeStoragean();
      this.galderakSubject.next([...this.galderak]); 
      return false;
    }
  }
  // Almacenar el array de preguntas en Storage
  private gordeStoragean(): void {
    this.storage.setObject('galderak', this.galderak);
  }
}
