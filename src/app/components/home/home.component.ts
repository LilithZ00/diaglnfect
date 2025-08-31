import { Component } from '@angular/core';
import * as XLSX from 'xlsx';
import { FileSystemFileEntry, NgxFileDropEntry } from 'ngx-file-drop';
import { NgxFileDropModule } from 'ngx-file-drop';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
@Component({
  selector: 'app-home',
  standalone: true,
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  imports: [NgxFileDropModule, CommonModule, FormsModule],
})
export class HomeComponent {
  fileData: any[] = [];
  headers: string[] = [];
  currentPage = 1;
  pageSize = 10; // แสดง 100 แถวต่อหน้า
  max = 10; // จำนวนหน้าที่แสดงพร้อมกัน
  selectedColumns: boolean[] = [];
  selectedResultColumn: string = '';
  focusedIndex: number | null = null;
  originalHeaders: string[] = [];
  headerMap: { [key: string]: string } = {}; // เก็บการ mapping คอลัมน์ใหม่ -> คอลัมน์เดิม
  data: any[] = []; // เก็บข้อมูลตาราง
  fileUploaded = false; // ไฟล์เข้าไม่เข้า
  trainTestSplit: number = 0.8;
  fileInfo: { name: string; extension: string; size: string } | null = null;
  isPopupOpen = false;
  constructor(private router: Router) {}

  // ฟังก์ชันเลื่อนสไล
  onSliderChange() {
    console.log('Train/Test Split: ', this.trainTestSplit);
    const slider = document.querySelector('.slider') as HTMLInputElement;
    const value = parseFloat(slider.value) * 100;
    slider.style.background = `linear-gradient(to right, rgba(90, 203, 255, 1) 0%, rgba(90, 203, 255, 1) ${value}%, rgba(255, 107, 107, 1) ${value}%, rgba(255, 107, 107, 1) 100%)`;
  }

  // Missing Values
  MissingValue(header: string): number {
    return this.fileData.filter(
      (row) =>
        row[header] === null || row[header] === undefined || row[header] === ''
    ).length;
  }

  // ฟังก์ชันรีเซ็ตการอัปโหลดไฟล์
  public resetUpload() {
    this.fileUploaded = false; // แสดง UI อัปโหลดอีกครั้ง
    this.fileData = []; // ล้างข้อมูลไฟล์เก่า
    this.headers = [];
  }

  ColumnSe() {
    let index = this.headers.indexOf(this.selectedResultColumn);
    // ถ้าคอลัมน์ผลลัพธ์ถูกติ๊กออก
    if (index !== -1 && !this.selectedColumns[index]) {
      // ถอย
      for (let i = index - 1; i >= 0; i--) {
        if (this.selectedColumns[i]) {
          this.selectedResultColumn = this.headers[i];
          return;
        }
      }

      // เพิ่ม
      for (let i = index + 1; i < this.headers.length; i++) {
        if (this.selectedColumns[i]) {
          this.selectedResultColumn = this.headers[i];
          return;
        }
      }

      // หากไม่มีคอลัมน์ใดถูกเลือกเลย ให้รีเซ็ตเป็นค่าแรกสุด
      this.selectedResultColumn = this.headers[0] || '';
    }
  }

  // ฟังก์ชันที่ใช้เพื่ออัปเดตข้อมูลเมื่อแก้ไขชื่อคอลัมน์ //เพราะแก้แล้วข้อมูลหาย
  updateFileData() {
    this.fileData = this.fileData.map((row) => {
      const newRow: any = {};
      Object.keys(row).forEach((originalHeader) => {
        // ค้นหาชื่อใหม่ที่แมพไปยังชื่อเดิม
        const newHeader =
          Object.keys(this.headerMap).find(
            (key) => this.headerMap[key] === originalHeader
          ) || originalHeader;
        newRow[newHeader] = row[originalHeader] ?? ''; // คงค่าของข้อมูลเดิม
      });
      return newRow;
    });
  }

  // เมื่อมีการแก้ไขชื่อคอลัมน์ ให้เรียกฟังก์ชันนี้เพื่ออัปเดตข้อมูล
  onHeaderChange(index: number) {
    const oldName = this.originalHeaders[index]; // ชื่อเดิมของคอลัมน์
    let newName = this.headers[index].trim(); // ชื่อใหม่ที่ผู้ใช้ป้อน

    if (!newName) {
      // ถ้าผู้ใช้ลบชื่อออกจนว่าง ให้ใช้ชื่อเดิม
      this.headers[index] = oldName;
      return;
    }

    // ตรวจสอบว่าชื่อใหม่ซ้ำกับคอลัมน์อื่นหรือไม่
    const isDuplicate = this.headers.some(
      (h, i) => h === newName && i !== index
    );
    if (isDuplicate) {
      alert(`ชื่อ "${newName}" ซ้ำกัน กรุณาใช้ชื่ออื่น`);
      setTimeout(() => {
        this.headers[index] = oldName;
      });
      return;
    }

    // เก็บข้อมูลเดิมของคอลัมน์ ก่อนเปลี่ยนชื่อ
    if (oldName !== newName) {
      // ย้ายข้อมูลจากชื่อเก่าไปยังชื่อใหม่ //เพราะข้อมูลจำเฉพาะชื่อเก่า
      this.data.forEach((row: any) => {
        row[newName] = row[oldName]; // คัดลอกข้อมูลจากชื่อเดิม
        delete row[oldName]; // ลบชื่อเดิม
      });

      // อัปเดต headerMap เพื่อให้ชื่อใหม่แมพกับข้อมูลเก่า
      delete this.headerMap[oldName]; // ลบ mapping เดิม
      this.headerMap[newName] = oldName; // เพิ่ม mapping ใหม่
    }

    // อัปเดต selectedResultColumn หากชื่อที่แก้ไขตรงกับคอลัมน์ผลลัพธ์ปัจจุบัน
    if (this.selectedResultColumn === oldName) {
      this.selectedResultColumn = newName;
    }

    // อัปเดตชื่อคอลัมน์ใน originalHeaders
    this.originalHeaders[index] = newName;

    // อัปเดตข้อมูลในตาราง
    this.updateFileData();
  }

  // ใช้ trackBy เพื่อลดการรีเรนเดอร์ที่ไม่จำเป็น
  trackByIndex(index: number, _: any) {
    return index;
  }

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
      this.fileUploaded = true; // เมื่ออัปโหลดไฟล์แล้วให้ซ่อน UI อัปโหลด
      const fileName = file.name; // ชื่อไฟล์
      const fileExtension = fileName.split('.').pop(); // นามสกุลไฟล์
      const fileSize = file.size; // ขนาดไฟล์ในไบต์
      const readableSize = this.formatFileSize(fileSize); // แปลงขนาดไฟล์ให้ดูง่าย
      this.displayFileInfo(fileName, fileExtension, readableSize); // เรียกฟังก์ชันเพื่อแสดงชื่อไฟล์และนามสกุล
    }
  }

  private formatFileSize(sizeInBytes: number): string {
    const units = ['B', 'KB', 'MB', 'GB'];
    let index = 0;
    let size = sizeInBytes;

    while (size >= 1024 && index < units.length - 1) {
      size /= 1024;
      index++;
    }

    return `${size.toFixed(2)} ${units[index]}`; // แสดงขนาดในหน่วยที่เหมาะสม
  }

  private displayFileInfo(
    fileName: string,
    fileExtension: string,
    fileSize: string
  ): void {
    console.log('ชื่อไฟล์:', fileName);
    console.log('นามสกุลไฟล์:', fileExtension);
    console.log('ขนาดไฟล์:', fileSize);
    this.fileInfo = {
      name: fileName,
      extension: fileExtension,
      size: fileSize,
    }; // เก็บข้อมูลไว้ในตัวแปร
  }

  // ฟังก์ชันสำหรับอ่านไฟล์ Excel/CSV
  private readFile(file: File) {
    const reader = new FileReader();
    reader.onload = (e: any) => {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: 'array' });

      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];

      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

      if (jsonData.length > 0) {
        this.headers = jsonData[0] as string[];
        this.originalHeaders = [...this.headers];
        this.selectedColumns = new Array(this.headers.length).fill(true);

        // **สร้าง mapping ของ header**
        this.headerMap = this.headers.reduce((acc, key) => {
          acc[key] = key;
          return acc;
        }, {} as { [key: string]: string });

        this.fileData = this.cleanData(
          jsonData.slice(1).map((row: any) => {
            return this.headers.reduce((acc, key, i) => {
              acc[key] = row[i] !== undefined ? row[i] : '';
              return acc;
            }, {} as Record<string, any>);
          })
        );

        this.currentPage = 1;
        this.selectedResultColumn = this.headers[this.headers.length - 1] || '';
        console.log('Data:', this.fileData.length);
        console.log('Headers:', this.headers.length);
      }
    };
    reader.readAsArrayBuffer(file);
  }

  private cleanData(data: any[]) {
    return data.filter((row) =>
      Object.values(row).some(
        (value) => value !== '' && value !== null && value !== undefined
      )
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

  // ฟังก์ชันหาช่วงหน้า (แสดงเพียง 10 หน้า) //เเละขยับเลขเรื่อยๆหากถึงตรงกลาง
  get pageRange() {
    const total = this.totalPages;
    let start = Math.max(1, this.currentPage - Math.floor(this.max / 2));
    let end = start + this.max - 1;

    if (end > total) {
      end = total;
      start = Math.max(1, end - this.max + 1);
    }
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }

  // ฟังก์ชันหาจำนวนหน้าทั้งหมด
  get totalPages() {
    return Math.ceil(this.fileData.length / this.pageSize);
  }

  // ดึงข้อมูลที่ต้องแสดงในตาราง
  get displayedHeaders() {
    return this.headers.filter((_, i) => this.selectedColumns[i]);
  }

  // ฟังก์ชันส่งข้อมูลไปที่หน้า Classified
  goToClassified() {
    // ตรวจสอบว่ามีคอลัมน์ที่เลือกมากกว่า 1 คอลัมน์หรือไม่
    const selectedHeaders = this.displayedHeaders;

    if (selectedHeaders.length < 2) {
      alert('กรุณาเลือกคอลัมน์อย่างน้อย 2 คอลัมน์ก่อนที่จะไปยังหน้าถัดไป');
      return; // หยุดการทำงานของฟังก์ชันถ้าคอลัมน์ที่เลือกไม่ถึง 2
    }

    // คัดลอกข้อมูลจาก fileData และเลือกเฉพาะคอลัมน์ที่ถูกเลือก
    const filteredData = this.fileData.map((row) => {
      const newRow: any = {};
      selectedHeaders.forEach((header) => (newRow[header] = row[header]));
      return newRow;
    });

    // หาชื่อคอลัมน์ที่มีค่า missing
    const missingColumns = selectedHeaders.filter((header) =>
      this.fileData.some(
        (row) =>
          row[header] === null ||
          row[header] === undefined ||
          row[header] === ''
      )
    );

    // ส่งข้อมูลที่มีการแก้ไขและคอลัมน์ผลลัพธ์ที่เลือกไปยังหน้า /classified
    this.router.navigateByUrl('/classified', {
      state: {
        data: filteredData, // ข้อมูลที่มีการเลือกคอลัมน์
        headers: this.originalHeaders, // ชื่อคอลัมน์ที่แก้ไขแล้ว
        resultColumn: this.selectedResultColumn, // คอลัมน์ผลลัพธ์ที่เลือก
        trainTestSplit: this.trainTestSplit, // ค่า test train
        missingColumns: missingColumns // ส่งชื่อคอลัมน์ที่มี missing
      },
    });
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    const dropArea = document.getElementById('drop-area');
    if (dropArea) dropArea.classList.add('drag-over');
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    const dropArea = document.getElementById('drop-area');
    if (dropArea) dropArea.classList.remove('drag-over');
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    const dropArea = document.getElementById('drop-area');
    if (dropArea) dropArea.classList.remove('drag-over');

    if (event.dataTransfer?.files.length) {
      const files = event.dataTransfer.files;
      this.fileSelect({ target: { files } });
      this.readFile(event.dataTransfer.files[0]);
      this.fileUploaded = true; // เมื่ออัปโหลดไฟล์แล้วให้ซ่อน UI อัปโหลด
    }
  }

  get getHeaders(): string[] {
    return this.headers.filter((_, index) => this.selectedColumns[index]);
  }
}
