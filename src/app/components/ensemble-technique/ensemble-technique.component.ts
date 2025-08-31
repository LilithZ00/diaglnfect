import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-ensemble-technique',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ensemble-technique.component.html',
  styleUrl: './ensemble-technique.component.scss',
})
export class EnsembleTechniqueComponent {
  resultColumn: string[] = [];
  headers: string[] = [];

  activeIndex: number = 0;
  activeIndex2: number = -1;
  buttons = ['เติม', 'อัพโหลด'];
  buttons2 = [
    // { label: 'ExtraTree', handler: this.handleExtraTree.bind(this) },
    // { label: 'SVM', handler: this.handleSVM.bind(this) },
    { label: 'XGBoots', handler: this.handleXGBoost.bind(this) },
    { label: 'AdaBoots', handler: this.handleAdaBoost.bind(this) },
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

  hdbscan: any;
  kmeans: any;
  meanshift: any;
  missingColumns: any;

  constructor(private router: Router) {
    // รับข้อมูลจาก Router State
    const navigation = this.router.getCurrentNavigation();
    if (navigation?.extras.state) {
      this.hdbscan = navigation.extras.state['hdbscan'] || null;
      this.kmeans = navigation.extras.state['kmeans'] || null;
      this.meanshift = navigation.extras.state['meanshift'] || null;

      this.resultColumn = navigation.extras.state['resultColumn'];
      this.train = navigation.extras.state['train'];
      this.test = navigation.extras.state['test'];

      this.missingColumns = navigation.extras.state['missingColumns'];
    }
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

  rowss: any[] = [{ CRP: '' }]; // เริ่มต้นมี 1 ช่อง CRP เลย

  addRow() {
    const newRow: any = { CRP: '' };
    this.rowss.push(newRow);
  }

  onClick1(index: number): void {
    this.activeIndex = index;
  }

  onClick2(index: number, handler: (data: any[][]) => Promise<any>) {
    this.activeIndex2 = index;
    this.isLoading2 = true;
    handler(this.data as any[][]).then(() => {
      this.isLoading2 = false;
    });
  }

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

  async handleXGBoost(): Promise<any> {
    // console.log('hdbscan:', this.hdbscan.filled_data);
    try {
      const response = await fetch('http://localhost:8000/XGBoots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hdbscan: {
            columns: this.hdbscan.columns,
            data: this.hdbscan.filled_data,
          },
          kmeans: {
            columns: this.kmeans.columns,
            data: this.kmeans.filled_data,
          },
          meanshift: {
            columns: this.meanshift.columns,
            data: this.meanshift.filled_data,
          },
          missingColumns: this.missingColumns,
          train: this.train,
          test: this.test,
          resultColumn: this.resultColumn,
        }),
      });

      // แปลง response เป็น JSON
      const result = await response.json();

      // log ผลลัพธ์
      console.log('XGBoost response:', result);

      // return result เพื่อใช้งานต่อ
      return result;
      
    } catch (error) {
      console.error('Error during XGBoost ensemble:', error);
      throw error;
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
