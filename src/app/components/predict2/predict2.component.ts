import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import * as XLSX from 'xlsx';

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
  model: string = '';

  constructor(private router: Router) {
    const nav = this.router.getCurrentNavigation();
    this.state = nav?.extras.state;

    if (this.state) {
      console.log('Model:', this.state['model']);
      console.log('Columns:', this.state['columns']);
      this.filled_data = this.state['filled_data'];
      this.model = this.state['model'];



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

  removeRow() {
    if (this.rows.length > 1) {
      this.rows.pop();
      this.results.pop();
    } else {
      alert('ต้องมีอย่างน้อย 1 แถวข้อมูลครับ');
    }
  }

  validateRow(row: any, rowIndex: number) {
    row.invalid = {}; // รีเซ็ตสถานะ invalid ของ row

    // ช่อง 1 และ 2: Decimal 1 ตำแหน่ง, <=100
    [0, 1].forEach(i => {
      const val = parseFloat(row[this.headers[i]]);
      if (isNaN(val) || val < 0 || val > 100 || !/^\d+(\.\d)?$/.test(row[this.headers[i]])) {
        row.invalid[this.headers[i]] = true;
      }
    });

    // ช่อง 3: integer, <=1,000,000
    let val3 = parseInt(row[this.headers[2]]);
    if (isNaN(val3) || val3 < 0 || val3 > 1000000) row.invalid[this.headers[2]] = true;

    // ช่อง 4: integer, <=100
    let val4 = parseInt(row[this.headers[3]]);
    if (isNaN(val4) || val4 < 0 || val4 > 100) row.invalid[this.headers[3]] = true;

    // ช่อง 5: integer, <=10,000
    let val5 = parseInt(row[this.headers[4]]);
    if (isNaN(val5) || val5 < 0 || val5 > 10000) row.invalid[this.headers[4]] = true;

    // ช่อง 6: Boolean Positive/Negative
    if (row[this.headers[5]] !== 'Positive' && row[this.headers[5]] !== 'Negative') {
      row.invalid[this.headers[5]] = true;
    }
  }

  // ตรวจสอบว่าทุกช่องถูกต้อง
  canPredict(): boolean {
    return this.rows.every(row => !row.invalid || Object.keys(row.invalid).length === 0);
  }


  async predict() {
    // ตรวจสอบว่าช่องกรอกครบหรือไม่
    for (let i = 0; i < this.rows.length; i++) {
      for (let header of this.headers) {
        if (!this.rows[i][header] || this.rows[i][header].toString().trim() === '') {
          alert(`กรุณากรอกข้อมูลให้ครบทุกช่อง`);
          return;
        }
      }
    }

    const data = this.rows.map(row => this.headers.map(header => row[header]));
    const body = {
      filled_data: this.filled_data,
      columns: this.state['columns'] || [],
      data: data,
      resultColumn: this.resultColumn,
    };

    const response = await fetch('http://localhost:8000/ExtraTree_prediction', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  const response = await fetch('https://back-diaglnfect.onrender.com/ExtraTree_prediction', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

    const result = await response.json();
    console.log("ผลลัพธ์จาก backend:", result);

    // แปลงผลลัพธ์ให้แสดงข้อความเต็ม
    this.results = result.predictions.map((p: string) => {
      if (p === 'L') return 'เนื้อเยื่ออักเสบ';
      if (p === 'M') return 'โรคเนื้อเน่า';
      return p;
    });

    return result;
  }

  fileUploaded = false; // สถานะไฟล์อัปโหลด

  // เมื่อเลือกไฟล์ผ่าน input
  fileSelect(event: any) {
    const file = event.target.files[0];
    this.handleFile(file);
  }

  // Drag & Drop: drop file
  onDrop(event: DragEvent) {
    event.preventDefault();
    const file = event.dataTransfer?.files[0];
    if (file) {
      this.handleFile(file);
    }
  }

  handleFile(file: File) {
    const reader = new FileReader();

    reader.onload = (e: any) => {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: 'array' });

      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];

      const jsonData: any[] = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

      if (jsonData.length > 0) {
        // กรองเฉพาะ 6 คอลัมน์แรก
        const allHeaders = Object.keys(jsonData[0]);
        this.headers = allHeaders.slice(0, 6); // เอาแค่ 6 ช่องแรก
        this.rows = jsonData.map(row => {
          const newRow: any = {};
          this.headers.forEach(h => newRow[h] = row[h]);
          return newRow;
        });

        this.fileUploaded = true;
      }
    };

    reader.readAsArrayBuffer(file);
  }
}
