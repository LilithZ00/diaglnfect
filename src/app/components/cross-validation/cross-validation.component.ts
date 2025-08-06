import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-cross-validation',
  standalone: true,
  imports: [],
  templateUrl: './cross-validation.component.html',
  styleUrl: './cross-validation.component.scss',
})
export class CrossValidationComponent {

  trainTestSplit: any;
  data: any[] = [];
  train: number = 0;
  test: number = 0;
  resultColumn: string[] = [];
  headers: string[] = [];

  logs: string[] = [];

  constructor(private router: Router) {
    const navigation = this.router.getCurrentNavigation();
    if (navigation?.extras.state) {
      this.data = navigation.extras.state['data'] || [];
      this.headers = navigation.extras.state['headers'] || [];
      this.resultColumn = navigation.extras.state['resultColumn'] || [];
      this.trainTestSplit = navigation.extras.state['trainTestSplit'] || []; // สมมติ default เป็น 0.7
      this.logs = navigation.extras.state['logs'] || [];

      this.train = this.trainTestSplit;
      this.test = Math.round((1 - this.trainTestSplit) * 100) / 100;

      // console.log('Data received:', this.data);
      // console.log('Headers received:', this.headers);
      // console.log('resultColumn received:', this.resultColumn);
      // console.log('Train:', this.train);
      // console.log('Test:', this.test);
      // console.log('Test:', this.logs);
    }
  }
}
