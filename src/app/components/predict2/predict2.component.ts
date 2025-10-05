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

  constructor(private router: Router) {
    const nav = this.router.getCurrentNavigation();
    this.state = nav?.extras.state;

    if (this.state) {
      console.log('Model:', this.state['model']);
      console.log('Columns:', this.state['columns']);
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

  predict() {
  console.log('Columns:', this.state['columns']);
    this.rows.forEach((row, index) => {
      const rowArray = this.headers.map(header => row[header]);
      console.log(index, rowArray);
    });
  }
}
