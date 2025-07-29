import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-predict',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './predict.component.html',
  styleUrl: './predict.component.scss'
})
export class PredictComponent {
  resultColumn: string[] = [];
  headers: string[] = [];

  activeIndex: number = 0;
  activeIndex2: number = -1;
  buttons = ['เติม', 'อัพโหลด'];
  buttons2 = ['ExtraTree', 'SVM', 'XGBoots', 'AdaBoots'];
  rows: any[] = [];

  ngOnInit() {
    if (this.headers && this.headers.length > 0) {
      this.addRow(); // เพิ่มแถวเริ่มต้นเมื่อ headers พร้อม
    }
  }

  getResultText(): string {
  return this.buttons2[this.activeIndex2];
}

  addRow() {
    const newRow: any = {};
    this.headers.forEach(header => {
      newRow[header] = '';
    });
    this.rows.push(newRow);
  }



  onImpute(index: number): void {
    this.activeIndex = index;
  }

  onImpute2(index: number) {
    this.activeIndex2 = index;
  }

  constructor(private router: Router) {
    // รับข้อมูลจาก Router State
    const navigation = this.router.getCurrentNavigation();
    if (navigation?.extras.state) {
      this.headers = navigation.extras.state['headers'] || [];
      this.resultColumn = navigation.extras.state['resultColumn'] || [];


      console.log('Headers after removal:', this.headers.length);
      console.log('resultColumn after removal:', this.resultColumn.length);
    }
  }
}
