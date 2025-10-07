import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-predict2',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './predict2.component.html',
  styleUrl: './predict2.component.scss'
})
export class Predict2Component {
  state: any;
  headers: string[] = [];
  rows: any[] = [];
  resultColumn: string = '';
  filled_data: any[] = [];
  results: any[] = [];

  constructor(private router: Router) {
    const nav = this.router.getCurrentNavigation();
    this.state = nav?.extras.state;

    if (this.state) {
      console.log('Model:', this.state['model']);
      console.log('Columns:', this.state['columns']);
      this.filled_data = this.state['filled_data'];



      console.log('Filled Data:', this.state['filled_data']);
      console.log('resultColumn:', this.state['resultColumn']);

      this.resultColumn = this.state['resultColumn'];
      this.headers = (this.state['columns'] || []).filter(
        (col: string) => col !== this.resultColumn
      );
    }
  }

  ngOnInit() {
    if (this.headers.length > 0) {
      this.addRow();
    }
  }

  getResultText(): string {
    return this.resultColumn || 'ผลลัพธ์';
  }

  addRow() {
    const newRow: any = {};
    this.headers.forEach(header => {
      newRow[header] = '';
    });
    this.rows.push(newRow);
  }

  async predict() {
  const data = this.rows.map(row => this.headers.map(header => row[header]));
  const body = {
    filled_data: this.filled_data,
    columns: this.state['columns'] || [],
    data: data,
    resultColumn: this.resultColumn,
  };

  const response = await fetch('https://back-diaglnfect.onrender.com/ExtraTree_prediction', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const result = await response.json();
  console.log("ผลลัพธ์จาก backend:", result);

  // เก็บผลลัพธ์จาก predictions
  this.results = result.predictions;

  return result;
}
}
