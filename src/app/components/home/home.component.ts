import { Component } from '@angular/core';
import * as XLSX from 'xlsx';
import { FileSystemFileEntry, NgxFileDropEntry } from 'ngx-file-drop';
import { NgxFileDropModule } from 'ngx-file-drop';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  imports: [NgxFileDropModule, CommonModule]
})
export class HomeComponent {

  
  fileData: any[] = [];
  headers: string[] = [];
  currentPage = 1;
  pageSize = 100; // แสดง 100 แถวต่อหน้า

  // ฟังก์ชันสำหรับลากแล้ววางไฟล์
  public dropped(files: NgxFileDropEntry[]) {
    for (const droppedFile of files) {
      if (droppedFile.fileEntry.isFile) {
        const fileEntry = droppedFile.fileEntry as FileSystemFileEntry;
        fileEntry.file((file: File) => {
          this.readFile(file);
        });
      }
    }
  }

  // ฟังก์ชันสำหรับเลือกไฟล์จาก input
  public fileSelect(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.readFile(file);
    }
  }

  // ฟังก์ชันสำหรับอ่านไฟล์ Excel/CSV
  private readFile(file: File) {
    const reader = new FileReader();
    reader.onload = (e: any) => {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: 'array' });

      // อ่านเฉพาะชีตแรก
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];

      // แปลงข้อมูลเป็น JSON (อ่านแบบ header: 1)
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

      if (jsonData.length > 0) {
        this.headers = jsonData[0] as string[]; // หัวตาราง

        // แมปข้อมูลให้ตรงกับ headers
        this.fileData = this.cleanData(jsonData.slice(1).map((row: any) => {
          return this.headers.reduce((acc, key, i) => {
            acc[key] = row[i] !== undefined ? row[i] : ''; // คงลำดับของ headers
            return acc;
          }, {} as Record<string, any>);
        }));

        this.currentPage = 1; // รีเซ็ตเป็นหน้าที่ 1 เมื่ออัปโหลดไฟล์ใหม่
        console.log(`จำนวนคอลัมน์: ${this.headers.length}`);
      console.log(`จำนวนแถว: ${this.fileData.length}`);
      }
    };
    reader.readAsArrayBuffer(file);
  }

  private cleanData(data: any[]) {
    return data.filter(row => 
      Object.values(row).some(value => value !== '' && value !== null && value !== undefined)
    );
  }

  // ฟังก์ชันดึงข้อมูลที่ต้องแสดงในหน้านี้
  get paginatedData() {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    return this.fileData.slice(start, end);
  }

  // ฟังก์ชันเปลี่ยนหน้า
  changePage(page: number) {
    this.currentPage = page;
  }

  // ฟังก์ชันหาจำนวนหน้าทั้งหมด
  get totalPages() {
    return Math.ceil(this.fileData.length / this.pageSize);
  }

  constructor(private router: Router) {}
  // ฟังก์ชันส่งข้อมูลไปที่หน้า Classified
  goToClassified() {
    this.router.navigateByUrl('/classified', { state: { data: this.fileData, headers: this.headers } });
  }
}
