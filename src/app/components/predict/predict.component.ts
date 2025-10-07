import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Router, Navigation } from '@angular/router';
import { FormsModule } from '@angular/forms';
import * as XLSX from 'xlsx';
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

  activeIndex: number = -1;
  activeIndex2: number = -1;
  buttons = ['Kmeans', 'MeanShift', 'HDBSCAN', 'RandomForest'];
  buttons1 = ['XGBoots'];
  selectedModels: string[] = [];   // เก็บชื่อโมเดลที่เลือก
  reportData: any[] = []; // เก็บข้อมูล report ที่ได้มา
  tableResults: { model: string; rows: any[] }[] = [];

  buttons2 = [
    { label: 'ExtraTree', handler: (data: any[][]) => this.handleModel('ExtraTree', data) },
    // { label: 'SVM', handler: (data: any[][]) => this.handleModel('SVM', data) },
  ];

  selectedModel = ['Kmeans', 'MeanShift', 'HDBSCAN', 'RandomForest'];
  checkedModels: { [key: string]: boolean } = {};
  rows: any[] = [];
  trainTestSplit: any;
  data: any[] = [];
  isLoading2 = false;
  train: number = 0;
  test: number = 0;
  predictions: any[] = [];

  result: any;

  tableRows: any[] = [];
  hasParsedReport: boolean = false;
  bestFoldData: any;
  test_indices: any;
  train_indices: any;
  best: any;

  fileUploaded2 = false;
  datafilled: any;

  metricsKMeans: { name: string; value: any }[] = [];
  metricsMeanShift: { name: string; value: any }[] = [];
  metricsHDBSCAN: { name: string; value: any }[] = [];
  metricsRandomForest: { name: string; value: any }[] = [];
  kmeans: any[] = [];
  meanshift: any[] = [];
  hdbscan: any[] = [];
  randomforest: any[] = [];

  kmeansFiltered: any[] = [];
  meanshiftFiltered: any[] = [];
  hdbscanFiltered: any[] = [];
  randomforestFiltered: any[] = [];

  models: any;
  missingColumns: any;
  nameModel: any;
  datafilledFiltered: any;
  selectedHeader: any;

  kmeansColumns: string[] | undefined;
  meanshiftColumns: string[] | undefined;
  hdbscanColumns: string[] | undefined;
  randomforestColumns: string[] | undefined;

  datafilled_XGBoots: any;
  datafilled_AdaBoots: any;
  metrics_AdaBoots: any;
  metrics_XGBoots: any;
  dataModels!: { name: string; data: any; metrics: any; }[];
  columns!: string[];
  selectedSplit: number | null = null;
  hasSelectedSplit: boolean = false;
  showCard2: boolean | undefined;

  isLoading: boolean = false;
  metrics: any;
  status: any;
  report: any;
  isSelected!: boolean;
  downloadModel: string | null = null;

  constructor(private router: Router) {
    const nav = this.router.getCurrentNavigation();
    const state = nav?.extras.state;

    if (state) {
      const source = state['source'] || '';  // ระบุแหล่งข้อมูล

      if (source === 'ensemble') {
        // กรณีมาจากหน้า Ensemble
        this.data = state['datafilled'] || [];
        this.headers = state['headers'] || [];
        this.train = state['train'] || 0;
        this.test = state['test'] || 0;
        this.resultColumn = state['resultColumn'] || '';
        // console.log('resultColumn:', this.resultColumn);
        // console.log('headers:', this.headers);
        // console.log('Ensemble datafilled:', this.data);
        // console.log('Train:', this.train, 'Test:', this.test);

        const navigation = this.router.getCurrentNavigation();

        if (navigation?.extras.state) {
          this.missingColumns = navigation.extras.state['missingColumns'];
          this.kmeans = navigation.extras.state['kmeans'] || null;
          this.meanshift = navigation.extras.state['meanshift'] || null;
          this.hdbscan = navigation.extras.state['hdbscan'] || null;

          // kmeans
          this.kmeans = navigation.extras.state['kmeans'] || null;
          const kmeans = this.kmeans as unknown as { columns: string[]; filled_data: any[][] };
          this.kmeansColumns = kmeans.columns;
          this.kmeansFiltered = kmeans.filled_data;

          // meanshift
          this.meanshift = navigation.extras.state['meanshift'] || null;
          const meanshift = this.meanshift as unknown as { columns: string[]; filled_data: any[][] };
          this.meanshiftColumns = meanshift.columns;
          this.meanshiftFiltered = meanshift.filled_data;

          // hdbscan
          this.hdbscan = navigation.extras.state['hdbscan'] || null;
          const hdbscan = this.hdbscan as unknown as { columns: string[]; filled_data: any[][] };
          this.hdbscanColumns = hdbscan.columns;
          this.hdbscanFiltered = hdbscan.filled_data;

          // randomforest
          this.randomforest = navigation.extras.state['randomforest'] || null;
          const randomforest = this.randomforest as unknown as { columns: string[]; filled_data: any[][] };
          this.randomforestColumns = randomforest.columns;
          this.randomforestFiltered = randomforest.filled_data;
        }

        this.metricsKMeans = state['metrics'].kmeans || [];
        this.metricsMeanShift = state['metrics'].meanshift || [];
        this.metricsHDBSCAN = state['metrics'].hdbscan || [];
        this.metricsRandomForest = state['metrics'].randomforest || [];

        // console.log("missingColumns:", this.missingColumns);
        // console.log("KMeans:", this.kmeans);
        // console.log("MeanShift:", this.meanshift);
        // console.log("HDBSCAN:", this.hdbscan);
        // console.log("metricsKMeans:", this.metricsKMeans);
        // console.log("metricsMeanShift:", this.metricsMeanShift);
        // console.log("metricsHDBSCAN:", this.metricsHDBSCAN);


        // XGBoots
        this.datafilled_XGBoots = state['datafilled_XGBoots'] || [];
        this.metrics_XGBoots = state['metrics_XGBoots'] || [];

        // AdaBoots
        this.datafilled_AdaBoots = state['datafilled_AdaBoots'] || [];
        this.metrics_AdaBoots = state['metrics_AdaBoots'] || [];

        // console.log('datafilled_XGBoots:', this.datafilled_XGBoots);
        // console.log('metrics_XGBoots:', this.metrics_XGBoots);
        // console.log('datafilled_AdaBoots:', this.datafilled_AdaBoots);
        // console.log('metrics_AdaBoots:', this.metrics_AdaBoots);

        // สมมติแต่ละ row เป็น object {col1: val1, ...}
        this.dataModels = [
          {
            name: 'XGBoots',
            data: state['datafilled_XGBoots'] || [],
            metrics: state['metrics_XGBoots'] ? Object.entries(state['metrics_XGBoots']).map(([key, value]) => ({ name: key, value }))
              : []
          },
          {
            name: 'AdaBoots',
            data: state['datafilled_AdaBoots'] || [],
            metrics: state['metrics_AdaBoots']
              ? Object.entries(state['metrics_AdaBoots']).map(([key, value]) => ({ name: key, value }))
              : []
          }
        ];

        // กำหนด columns จากโมเดลแรกที่มีข้อมูล
        const firstModelWithData = this.dataModels.find(m => m.data.length > 0);
        this.columns = firstModelWithData ? Object.keys(firstModelWithData.data[0]) : [];


      }
    }
  }

  selectedIndices: number[] = [];  // เก็บ index ที่เลือก

  toggleSelection(i: number) {
    const model = this.buttons[i];
    if (this.selectedModels.includes(model)) {
      // ถ้าเลือกแล้ว → คลิกซ้ำเป็นยกเลิก
      this.selectedModels = this.selectedModels.filter(m => m !== model);
    } else {
      this.selectedModels.push(model);
    }
    console.log("Selected Models:", this.selectedModels);
    this.activeIndex = -1;
  }



  get hasData(): boolean {
    return this.dataModels?.some(m => m.data?.length > 0) ?? false;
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
    this.setSelectedModelData(this.activeIndex);
    // เริ่มต้นให้ติ๊กทุกโมเดล
    this.selectedModel.forEach(m => this.checkedModels[m] = true);

    // log ข้อมูลของโมเดลที่ถูกเลือกตั้งแต่แรก
    this.logSelectedModels();
  }

  logSelectedModels() {
    const selectedData = this.selectedModel
      .filter(model => this.checkedModels[model])
      .map(model => {
        let data: any[] = [];
        switch (model) {
          case 'Kmeans':
            data = this.kmeansFiltered;
            break;
          case 'MeanShift':
            data = this.meanshiftFiltered;
            break;
          case 'HDBSCAN':
            data = this.hdbscanFiltered;
            break;
          case 'RandomForest':
            data = this.randomforestFiltered;
            break;
        }

        return { name: model, data };
      });

    console.log('Selected Models Data:', selectedData);
    return selectedData;
  }


  onCheckboxChange(model: string) {
    this.logSelectedModels(); // log ทุกครั้งที่เปลี่ยน checkbox
  }

  selectedModelData: any[][] = [];

  onClick1(index: number) {
    this.isLoading = true;
    this.activeIndex = index;
    this.setSelectedModelData(index);

    // กลับเหมือนเดิม
    this.activeIndex2 = -1;
    this.hasSelectedSplit = false;
    this.selectedSplit = null;
    this.showCard2 = false;
    this.isSelected = false;
    this.selectedModels = [];
  }

  setSelectedModelData(index: number) {
    switch (this.buttons[index]) {
      case 'Kmeans':
        this.selectedModelData = this.kmeansFiltered || [];
        break;
      case 'MeanShift':
        this.selectedModelData = this.meanshiftFiltered || [];
        break;
      case 'RandomForest':
        this.selectedModelData = this.hdbscanFiltered || [];
        break;
      case 'HDBSCAN':
        this.selectedModelData = this.randomforestFiltered || [];
        break;
      case 'XGBoots':
        this.selectedModelData = this.datafilled_XGBoots || [];
        break;
      case 'AdaBoots':
        this.selectedModelData = this.datafilled_AdaBoots || [];
        break;
    }
    this.showCard2 = false;
    // console.log('Model:', this.buttons[index]);
    // console.log('Data:', this.selectedModelData);
  }

  // เมื่อกดปุ่ม secondary
  async onClick2(index: number, handler: Function) {
  this.activeIndex2 = index;
  this.showCard2 = true;
  this.tableResults = []; // เคลียร์ของเก่า

  let allSelectedModels: string[] = [];

  if (this.activeIndex === -1) {
    // ไม่ได้เลือกปุ่ม XGB/Ada → รวมเฉพาะ clustering
    allSelectedModels = [...this.selectedModels];
  } else if (this.activeIndex === 0) {
    // ปุ่ม XGBoots/AdaBoots ถูกกด
    allSelectedModels = ['XGBoots', 'AdaBoots'];
  } else {
    // ปุ่มอื่น ๆ ถ้ามี
    allSelectedModels = [...this.selectedModels];
  }

  for (const model of allSelectedModels) {
    let data: any[][] = [];

    switch (model) {
      case 'Kmeans': data = this.kmeansFiltered; break;
      case 'MeanShift': data = this.meanshiftFiltered; break;
      case 'HDBSCAN': data = this.hdbscanFiltered; break;
      case 'RandomForest': data = this.randomforestFiltered; break;
      case 'XGBoots': data = this.datafilled_XGBoots; break;
      case 'AdaBoots': data = this.datafilled_AdaBoots; break;
    }

    if (data?.length) {
      const result = await handler(data);
      this.tableResults.push({ model, rows: result });
    }
  }
}

  setSplit(trainRatio: number) {

    this.selectedSplit = trainRatio;
    // เก็บค่า ratio ที่เลือก
    this.train_indices = trainRatio;
    this.test_indices = Number((1 - trainRatio).toFixed(2));;

    this.hasSelectedSplit = true;

    console.log(`Split: ${Math.round(trainRatio * 100)}:${100 - Math.round(trainRatio * 100)}`);
    console.log("train_indices:", this.train_indices);
    console.log("test_indices:", this.test_indices);
  }

  async handleModel(model: 'ExtraTree' | 'SVM', data: any[][]): Promise<any[]> {
    const body = {
      columns: this.headers,
      data,
      train: this.train_indices,
      test: this.test_indices,
      resultColumn: this.resultColumn,
    };

    const response = await fetch(`https://back-diaglnfect.onrender.com/${model}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const result = await response.json();

    // แปลง report เป็น tableRows
    const tableRows: any[] = this.parseReport(result.report);

    return tableRows;
  }

  // แยกฟังก์ชัน parse
  parseReport(report: string): any[] {
    const lines = report.trim().split('\n').filter(line => line.trim());
    const dataLines = lines.filter(line => line.match(/\d+\.\d+/));

    return dataLines.map(line => {
      const parts = line.trim().split(/\s+/);
      let label = '', precision = '', recall = '', f1 = '', support = '';

      if (parts[0].toLowerCase() === 'accuracy') {
        label = parts[0];
        precision = recall = '';
        f1 = parts[1];
        support = parts[2];
      } else if (parts.length === 5) {
        [label, precision, recall, f1, support] = parts;
      } else if (parts.length === 6) {
        label = parts[0] + ' ' + parts[1];
        [precision, recall, f1, support] = parts.slice(2);
      } else {
        label = parts[0];
        [precision, recall, f1, support] = parts.slice(1);
      }

      return { label, precision, recall, f1, support };
    });
  }

  fileUploaded = false;
  fileData: any[] = [];
  headers2: string[] = [];
  originalHeaders: string[] = [];
  selectedColumns: boolean[] = [];
  headerMap: { [key: string]: string } = {};
  selectedResultColumn: string = '';

  // เมื่อเลือกไฟล์
  fileSelect(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.readFile(file);
      this.fileUploaded2 = true;
    }
  }

  // Drag & Drop
  onDrop(event: DragEvent) {
    event.preventDefault();
    if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
      const file = event.dataTransfer.files[0];
      this.readFile(file);
      this.fileUploaded2 = true;
      event.dataTransfer.clearData();
    }
  }

  // ฟังก์ชันอ่านไฟล์
  private readFile(file: File) {
    const reader = new FileReader();
    reader.onload = (e: any) => {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: 'array' });

      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];

      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

      if (jsonData.length > 0) {
        const fileHeaders = jsonData[0] as string[]; // header จากไฟล์

        // ตรวจสอบจำนวนคอลัมน์
        if (fileHeaders.length !== this.headers.length) {
          alert(
            `จำนวนคอลัมน์ไม่ตรง! ช่องเติมมี ${this.headers.length} คอลัมน์ แต่ไฟล์มี ${fileHeaders.length} คอลัมน์`
          );
          this.fileUploaded2 = false; // ไม่โหลดไฟล์
          return;
        }

        // โหลดข้อมูลถ้า match
        this.rows = jsonData.slice(1).map((row: any) => {
          return this.headers.reduce((acc, key, i) => {
            acc[key] = row[i] !== undefined ? row[i] : '';
            return acc;
          }, {} as Record<string, any>);
        });

        this.fileUploaded2 = true; // แสดงตาราง input
        this.activeIndex = 0;
        console.log('Headers:', this.headers);
        console.log('Rows:', this.rows);
      }
    };
    reader.readAsArrayBuffer(file);
  }

  // ป้องกัน default behavior เวลา dragover
  onDragOver(event: DragEvent) {
    event.preventDefault();
  }

  // เมื่อลากออกจากพื้นที่
  onDragLeave(event: DragEvent) {
    event.preventDefault();
  }

  downloadCurrentTable() {
  if (!this.downloadModel) {
    console.warn("No model selected for export");
    return;
  }

  let dataToExport: any[] = [];
  let columns: string[] = [];
  let fileName = `${this.downloadModel}.xlsx`;

  switch (this.downloadModel) {
    case 'Kmeans':
      dataToExport = this.kmeansFiltered.map(row =>
        this.kmeansColumns!.reduce((acc, col, i) => {
          acc[col] = row[i];
          return acc;
        }, {} as any)
      );
      columns = this.kmeansColumns!;
      break;

    case 'MeanShift':
      dataToExport = this.meanshiftFiltered.map(row =>
        this.meanshiftColumns!.reduce((acc, col, i) => {
          acc[col] = row[i];
          return acc;
        }, {} as any)
      );
      columns = this.meanshiftColumns!;
      break;

    case 'HDBSCAN':
      dataToExport = this.hdbscanFiltered.map(row =>
        this.hdbscanColumns!.reduce((acc, col, i) => {
          acc[col] = row[i];
          return acc;
        }, {} as any)
      );
      columns = this.hdbscanColumns!;
      break;

    case 'RandomForest':
      dataToExport = this.randomforestFiltered.map(row =>
        this.randomforestColumns!.reduce((acc, col, i) => {
          acc[col] = row[i];
          return acc;
        }, {} as any)
      );
      columns = this.randomforestColumns!;
      break;

    case 'XGBoots':
      dataToExport = this.datafilled_XGBoots;
      columns = this.columns;
      break;

    case 'AdaBoots':
      dataToExport = this.datafilled_AdaBoots;
      columns = this.columns;
      break;
  }

  // สร้าง worksheet และดาวน์โหลด
  const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(dataToExport);
  const wb: XLSX.WorkBook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
  XLSX.writeFile(wb, fileName);
}

  async handleXGBoost() {
    this.isSelected = true;
    try {
      // เลือกเฉพาะโมเดลที่ติ๊ก
      const selectedData = this.selectedModel
        .filter(model => this.checkedModels[model])
        .map(model => {
          let data: any[] = [];
          switch (model) {
            case 'Kmeans':
              data = this.kmeansFiltered;
              break;
            case 'MeanShift':
              data = this.meanshiftFiltered;
              break;
            case 'HDBSCAN':
              data = this.hdbscanFiltered;
              break;
            case 'RandomForest':
              data = this.randomforestFiltered;
              break;
          }
          return { name: model, data };
        });

      console.log('Selected Models Data:', selectedData);

      // เตรียม body เริ่มต้น
      const body: any = {
        missingColumns: this.missingColumns,
        train: this.train,
        test: this.test,
        resultColumn: this.resultColumn,
      };

      // ใส่เฉพาะโมเดลที่เลือก
      selectedData.forEach(m => {
        switch (m.name) {
          case 'HDBSCAN':
            body.hdbscan = { columns: this.hdbscanColumns || [], data: this.hdbscanFiltered || [] };
            break;
          case 'Kmeans':
            body.kmeans = { columns: this.kmeansColumns || [], data: this.kmeansFiltered || [] };
            break;
          case 'MeanShift':
            body.meanshift = { columns: this.meanshiftColumns || [], data: this.meanshiftFiltered || [] };
            break;
          case 'RandomForest':
            body.randomforest = { columns: this.randomforestColumns || [], data: this.randomforestFiltered || [] };
            break;
        }
      });

      // ส่งไป backend
      const response = await fetch('https://back-diaglnfect.onrender.com/XGBoots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const result = await response.json();
      console.log('XGBoost response:', result);

      this.result = result;
      this.predictions = result.predictions?.CRP || [];
      this.status = result.status;
      this.datafilled_XGBoots = result.data_filled;
      this.metrics_XGBoots = result.metrics
        ? Object.entries(result.metrics).map(([name, value]) => ({ name, value }))
        : [];
      this.report = result.report;

      return result;

    } catch (error) {
      console.error('Error during XGBoost ensemble:', error);
      throw error;
    }
  }

  async handleAdaBoost() {
    this.isSelected = true;
    try {
      // เลือกเฉพาะโมเดลที่ติ๊ก
      const selectedData = this.selectedModel
        .filter(model => this.checkedModels[model])
        .map(model => {
          let data: any[] = [];
          switch (model) {
            case 'Kmeans':
              data = this.kmeansFiltered;
              break;
            case 'MeanShift':
              data = this.meanshiftFiltered;
              break;
            case 'HDBSCAN':
              data = this.hdbscanFiltered;
              break;
            case 'RandomForest':
              data = this.randomforestFiltered;
              break;
          }
          return { name: model, data };
        });

      console.log('Selected Models Data:', selectedData);

      // เตรียม body เริ่มต้น
      const body: any = {
        missingColumns: this.missingColumns,
        train: this.train,
        test: this.test,
        resultColumn: this.resultColumn,
      };

      // ใส่เฉพาะโมเดลที่เลือก
      selectedData.forEach(m => {
        switch (m.name) {
          case 'HDBSCAN':
            body.hdbscan = { columns: this.hdbscanColumns || [], data: this.hdbscanFiltered || [] };
            break;
          case 'Kmeans':
            body.kmeans = { columns: this.kmeansColumns || [], data: this.kmeansFiltered || [] };
            break;
          case 'MeanShift':
            body.meanshift = { columns: this.meanshiftColumns || [], data: this.meanshiftFiltered || [] };
            break;
          case 'RandomForest':
            body.randomforest = { columns: this.randomforestColumns || [], data: this.randomforestFiltered || [] };
            break;
        }
      });

      // ส่งไป backend
      const response = await fetch('https://back-diaglnfect.onrender.com/AdaBoots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const result = await response.json();
      console.log('AdaBoost response:', result);

      this.result = result;
      this.predictions = result.predictions?.CRP || [];
      this.status = result.status;
      this.datafilled_AdaBoots = result.data_filled;
      this.metrics_AdaBoots = result.metrics
        ? Object.entries(result.metrics).map(([name, value]) => ({ name, value }))
        : [];

      // --- Step 2: ส่ง data_filled ไปให้ ExtraTree / SVM ---
      if (this.checkedModels['ExtraTree']) {
        await this.handleModel('ExtraTree', this.datafilled_AdaBoots);
      }

      return result;

    } catch (error) {
      console.error('Error during AdaBoost ensemble:', error);
      throw error;
    }
  }

  async handleEnsemble() {
  this.isSelected = true;

  try {
    // เรียกทั้งสองโมเดลพร้อมกัน
    const [xgbResult, adaResult] = await Promise.all([
      this.handleXGBoost(),
      this.handleAdaBoost()
    ]);

    console.log('XGBoots Result:', xgbResult);
    console.log('AdaBoots Result:', adaResult);

    // รวม report ของทั้งสอง
    this.report = {
      XGBoots: xgbResult.report,
      AdaBoots: adaResult.report
    };

  } catch (error) {
    console.error('Error during ensemble:', error);
  }
}


  async collectAllResults() {
    const splits = [0.9, 0.8]; // train ratios
    const allResults: any[] = [];

    const clusteringModels = [
      { name: 'KMeans', columns: this.kmeansColumns, data: this.kmeansFiltered },
      { name: 'MeanShift', columns: this.meanshiftColumns, data: this.meanshiftFiltered },
      { name: 'HDBSCAN', columns: this.hdbscanColumns, data: this.hdbscanFiltered },
      { name: 'HDBSCAN', columns: this.hdbscanColumns, data: this.hdbscanFiltered },
    ];

    const ensembleModels = [
      { name: 'XGBoots', data: this.datafilled_XGBoots },
      { name: 'AdaBoots', data: this.datafilled_AdaBoots },
    ];

    // รวมทุกโมเดล
    const allModels = [...clusteringModels, ...ensembleModels];

    for (const split of splits) {
      const train = split;
      const test = Number((1 - split).toFixed(2));

      for (const model of allModels) {
        if (!model.data?.length) continue;

        // ส่งไป ExtraTree
        const extraTreeResult = await this.handleModel('ExtraTree', model.data);
        allResults.push({
          modelName: model.name,
          train,
          test,
          predictModel: 'ExtraTree',
          result: extraTreeResult,
        });

      }
    }

    console.log('All results with multiple splits:', allResults);
    return allResults;
  }

  goToModelPage(model: string) {
  let columns: string[] = [];
  let filled_data: any[] = [];

  switch (model) {
    case 'Kmeans':
      columns = this.kmeansColumns || [];
      filled_data = this.kmeansFiltered || [];
      break;
    case 'MeanShift':
      columns = this.meanshiftColumns || [];
      filled_data = this.meanshiftFiltered || [];
      break;
    case 'HDBSCAN':
      columns = this.hdbscanColumns || [];
      filled_data = this.hdbscanFiltered || [];
      break;
    case 'RandomForest':
      columns = this.randomforestColumns || [];
      filled_data = this.randomforestFiltered || [];
      break;
    case 'XGBoots':
      columns = this.kmeansColumns || [];
      filled_data = this.datafilled_XGBoots || [];
      break;
  }

  this.router.navigate(['/predict2'], {
    state: {
      model,
      columns,
      filled_data,
      resultColumn: this.resultColumn
    }
  });
}

}