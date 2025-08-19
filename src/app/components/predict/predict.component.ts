import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-predict',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './predict.component.html',
  styleUrl: './predict.component.scss',
})
export class PredictComponent {
  resultColumn: string[] = [];
  headers: string[] = [];

  activeIndex: number = 0;
  activeIndex2: number = -1;
  buttons = ['เติม', 'อัพโหลด'];
  buttons2 = [
    { label: 'ExtraTree', handler: this.handleExtraTree.bind(this) },
    { label: 'SVM', handler: this.handleSVM.bind(this) },
    // { label: 'XGBoots', handler: this.handleXGBoost.bind(this) },
    // { label: 'AdaBoots', handler: this.handleAdaBoost.bind(this) },
    { label: 'Ensemble-Technique', handler: this.MoreModel.bind(this) }
  ];
  rows: any[] = [];
  trainTestSplit: any;
  data: any[] = [];
  isLoading2 = false;
  train: number = 0;
  test: number = 0;

  result: any;

  tableRows: any[] = [];
  hasParsedReport: boolean = false;
  bestFoldData: any;
  test_indices: any;
  train_indices: any;

  async MoreModel(): Promise<void> {
    this.router.navigateByUrl('/ensemble', {
      state: {
        resultColumn: this.resultColumn,
        headers: this.headers,
        trainTestSplit: this.trainTestSplit,
        data: this.data,
      },
    });
  }

  parseReportToTable() {
    if (!this.result?.report || this.hasParsedReport) return;

    const lines = this.result.report
      .trim()
      .split('\n')
      .filter((line: string) => line.trim());
    const dataLines = lines.filter((line: string) => line.match(/\d+\.\d+/)); // บรรทัดที่มีตัวเลขทศนิยม

    this.tableRows = dataLines.map((line: string) => {
      const parts = line.trim().split(/\s+/);

      let label = '';
      let precision = '',
        recall = '',
        f1 = '',
        support = '';

      if (parts[0].toLowerCase() === 'accuracy') {
        // กรณี Accuracy
        label = parts[0];
        // สมมติให้ precision, recall = "-" เพราะไม่มีค่า
        precision = ' ';
        recall = ' ';
        f1 = parts[1]; // ช่องที่ 1 คือ ตัวเลข accuracy
        support = parts[2]; // ช่องที่ 2 คือ support
      } else if (parts.length === 5) {
        // label ตัวเดียว เช่น L, M
        [label, precision, recall, f1, support] = parts;
      } else if (parts.length === 6) {
        // label 2 คำ เช่น macro avg หรือ weighted avg
        label = parts[0] + ' ' + parts[1];
        [precision, recall, f1, support] = parts.slice(2);
      } else {
        label = parts[0];
        [precision, recall, f1, support] = parts.slice(1);
      }

      return { label, precision, recall, f1, support };
    });

    this.hasParsedReport = true;
  }

  ngOnInit() {
    if (this.headers && this.headers.length > 0) {
      this.addRow(); // เพิ่มแถวเริ่มต้นเมื่อ headers พร้อม
    }
  }

  // getResultText(): string {
  //   return this.buttons2[this.activeIndex2];
  // }

  addRow() {
    const newRow: any = {};
    this.headers.forEach((header) => {
      newRow[header] = '';
    });
    this.rows.push(newRow);
  }

  onClick1(index: number): void {
    this.activeIndex = index;
  }

  // constructor(private router: Router) {
  //   const navigation = this.router.getCurrentNavigation();
  //   if (navigation?.extras.state) {
  //     this.data = navigation.extras.state['data'] || [];
  //     this.headers = navigation.extras.state['headers'] || [];
  //     this.resultColumn = navigation.extras.state['resultColumn'] || [];
  //     this.trainTestSplit = navigation.extras.state['trainTestSplit'] || [];

  //     this.train = this.trainTestSplit;
  //     this.test = Math.round((1 - this.trainTestSplit) * 100) / 100;

  //     // console.log('Data received:', this.data);
  //     // console.log('Headers received:', this.headers);
  //     // console.log('resultColumn received:', this.resultColumn);
  //     // console.log('Train:', this.train);
  //     // console.log('Test:', this.test);
  //   }
  // }

  constructor(private router: Router) {
    const nav = this.router.getCurrentNavigation();
    const state = nav?.extras.state;

    if (state) {
      this.test_indices = state['test_indices'];
      this.train_indices = state['train_indices'];
      this.data = state['data'] || [];
      this.headers = state['headers'] || [];
      this.resultColumn = state['resultColumn'] || '';
      this.trainTestSplit = state['trainTestSplit'];

      this.train = this.trainTestSplit;
      this.test = Math.round((1 - this.trainTestSplit) * 100) / 100;

      console.log('test_indices:', this.test_indices);
      console.log('train_indices:', this.train_indices);
      console.log('data:', this.data);
      console.log('headers:', this.headers);
      console.log('resultColumn:', this.resultColumn);
      console.log('Train:', this.train);
      console.log('Test:', this.test);
    }
  }

  onClick2(index: number, handler: (data: any[][]) => Promise<any>) {
    this.activeIndex2 = index;
    this.isLoading2 = true;
    handler(this.data as any[][]).then(() => {
      this.isLoading2 = false;
    });
  }

  // async handleExtraTree(data: any[][], bestFold: any): Promise<any> {
  //   try {
  //     const response = await fetch('http://localhost:8000/ExtraTree', {
  //       method: 'POST',
  //       headers: { 'Content-Type': 'application/json' },
  //       body: JSON.stringify({
  //         columns: this.headers,
  //         data: data,
  //         train_indices: bestFold.train_indices,
  //         test_indices: bestFold.test_indices,
  //         resultColumn: this.resultColumn,
  //       }),
  //     });

  //     this.result = await response.json();
  //     this.tableRows = [];
  //     this.hasParsedReport = false;
  //     this.parseReportToTable();

  //     if (this.result.status === 'success') {
  //       console.log(this.result.report);
  //     } else {
  //       console.error('API error:', this.result);
  //     }

  //     return this.result;
  //   } catch (error) {
  //     console.error('Error during model usage:', error);
  //   }
  // }
  async handleExtraTree(data: any[][]): Promise<any> {
    try {
      const response = await fetch('http://localhost:8000/ExtraTree', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          columns: this.headers,
          data: data,
          train_indices: this.train_indices,
          test_indices: this.test_indices,
          resultColumn: this.resultColumn,
        }),
      });

      this.result = await response.json();
      this.tableRows = [];
      this.hasParsedReport = false;
      this.parseReportToTable();

      if (this.result.status === 'success') {
        console.log(this.result.report);
      } else {
        console.error('API error:', this.result);
      }

      return this.result;
    } catch (error) {
      console.error('Error during model usage:', error);
    }
  }

  async handleSVM(data: any[][]): Promise<any> {
    try {
      const response = await fetch('http://localhost:8000/SVM', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          columns: this.headers,
          data: data,
          train_indices: this.train_indices,
          test_indices: this.test_indices,
          resultColumn: this.resultColumn,
        }),
      });
      this.result = await response.json();

      this.tableRows = [];
      this.hasParsedReport = false;
      this.parseReportToTable();

      if (this.result.status === 'success') {
        // แสดงใน console
        console.log(this.result.report);
      } else {
        console.error('API error:', this.result);
      }

      return this.result;
    } catch (error) {
      console.error('Error during imputation:', error);
    }
  }

  async handleXGBoost(data: any[][]): Promise<any> {
    try {
      const response = await fetch('http://localhost:8000/XGBoots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          columns: this.headers,
          data: data,
          train: this.train,
          test: this.test,
          resultColumn: this.resultColumn,
        }),
      });
    } catch (error) {
      console.error('Error during imputation:', error);
    }
  }

  async handleAdaBoost(data: any[][]): Promise<any> {
    try {
      const response = await fetch('http://localhost:8000/AdaBoots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          columns: this.headers,
          data: data,
          train: this.train,
          test: this.test,
          resultColumn: this.resultColumn,
        }),
      });
    } catch (error) {
      console.error('Error during imputation:', error);
    }
  }
}
