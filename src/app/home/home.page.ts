import { Component, OnInit } from '@angular/core';
import { CuestionarioService } from './../servicios/cuestionario.service';
import { AlertController } from '@ionic/angular';
import { IPregunta } from './../interfaces/interfaces';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage implements OnInit {
  galderak: IPregunta[] = [];

  constructor(
    private cuestionarioService: CuestionarioService,
    private alertCtrl: AlertController
  ) {}

  ngOnInit() {
    this.cuestionarioService.galderak$.subscribe(datos => {
      this.galderak = datos;
    });
  }

  async erantzunGaldera(index: number) {
    const zuzena = await this.cuestionarioService.erantzunGaldera(index);
  }

  public gordeBotoia() {
  }
}