import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Location } from '@angular/common';

@Component({
  selector: 'app-cross-validation',
  standalone: true,
  imports: [CommonModule],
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

  report: {
    test_indices: any;
    train_indices: any;
    fold: number;
    report: {
      label: string;
      precision: number;
      recall: number;
      ['f1-score']: number;
      support: number;
    }[];
  }[] = [];
  accuracies: any;

  constructor(private router: Router, private location: Location) {
    const navigation = this.router.getCurrentNavigation();
    if (navigation?.extras.state) {
      this.data = navigation.extras.state['data'] || [];
      this.headers = navigation.extras.state['headers'] || [];
      this.resultColumn = navigation.extras.state['resultColumn'] || [];
      this.trainTestSplit = navigation.extras.state['trainTestSplit'] || []; // สมมติ default เป็น 0.7
      this.report = navigation.extras.state['logs'] || [];

      this.train = this.trainTestSplit;
      this.test = Math.round((1 - this.trainTestSplit) * 100) / 100;

      console.log('Data received:', this.data);
      // console.log('Headers received:', this.headers);
      // console.log('resultColumn received:', this.resultColumn);
      console.log('Train:', this.train);
      console.log('Test:', this.test);
      console.log('Test:', this.report);
    }
  }

  goBack(): void {
    this.location.back(); // กลับไปหน้าเดิม
  }

  highestAccuracyFold: number | null = null;
  highestAccuracyValue: number = 0;

  ngOnInit() {
    if (this.report?.length) {
      this.findHighestAccuracyFold();
    }
  }

  findHighestAccuracyFold(): void {
    let maxAcc = 0;
    let bestFold = null;

    this.report.forEach((log) => {
      const accuracyRow = log.report.find((r: any) => r.label === 'accuracy');
      const accuracy = accuracyRow?.['f1-score'];

      if (typeof accuracy === 'number' && accuracy > maxAcc) {
        maxAcc = accuracy;
        bestFold = log.fold;
      }
    });

    this.highestAccuracyFold = bestFold;
    this.highestAccuracyValue = maxAcc;
  }

  useBestModel(): void {
    const bestFoldData = this.report.find(
      (log) => log.fold === this.highestAccuracyFold
    );
    // console.log('Best Fold Data:', bestFoldData);

    if (bestFoldData) {
      this.router.navigate(['/predict'], {
        state: {
          best: bestFoldData.fold,
          test_indices: bestFoldData.test_indices,
          train_indices: bestFoldData.train_indices,
          data: this.data,
          headers: this.headers,
          resultColumn: this.resultColumn,
          trainTestSplit: this.trainTestSplit,
        },
      });
    } else {
      console.warn('No best fold data found!');
    }
  }
}
