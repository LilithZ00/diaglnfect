import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-predict',
  standalone: true,
  imports: [],
  templateUrl: './predict.component.html',
  styleUrl: './predict.component.scss'
})
export class PredictComponent {
  resultColumn: string[] = [];
  headers: string[] = [];

  constructor(private router: Router) {
    // รับข้อมูลจาก Router State
    const navigation = this.router.getCurrentNavigation();
    if (navigation?.extras.state) {
      this.resultColumn = navigation.extras.state['resultColumn'] || [];
      console.log('resultColumn after removal:', this.resultColumn.length);
    }
  }
}
