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
  buttons2 = [
    { label: 'Run Models', handler: this.runBothModels.bind(this) },
  ];
  nameModel: string = '';

  rows: any[] = [];
  trainTestSplit: any;
  data: any[] = [];
  isLoading2 = false;
  train: number = 0;
  test: number = 0;

  result: any;
  selectedHeader: string = "";

  tableRows: any[] = [];
  hasParsedReport: boolean = false;
  bestFoldData: any;
  test_indices: any;
  train_indices: any;

  hdbscan: any;
  kmeans: any;
  meanshift: any;
  randomforest: any;

  metricsKMeans: { name: string; value: any }[] = [];
  metricsMeanShift: { name: string; value: any }[] = [];
  metricsHDBSCAN: { name: string; value: any }[] = [];
  metricsRandomForest: { name: string; value: any }[] = [];
  metricsXGBoots: { name: string; value: any }[] = [];
  metricsAdaBoots: { name: string; value: any }[] = [];

  missingColumns: any;
  hdbscanFiltered: any[] = [];
  kmeansFiltered: any[] = [];
  meanshiftFiltered: any[] = [];
  randomforestFiltered: any[] = [];
  hdbscanStats: { column: string; min: number; max: number; avg: number; sd: number; }[] | undefined;
  kmeansStats: { column: string; min: number; max: number; avg: number; sd: number; }[] | undefined;
  meanshiftStats: { column: string; min: number; max: number; avg: number; sd: number; }[] | undefined;
  randomforestStats: { column: string; min: number; max: number; avg: number; sd: number; }[] | undefined;

  models = [
    { name: 'KMeans', checked: true, data: () => this.kmeansFiltered },
    { name: 'MeanShift', checked: true, data: () => this.meanshiftFiltered },
    { name: 'HDBSCAN', checked: true, data: () => this.hdbscanFiltered },
    { name: 'RandomForest', checked: true, data: () => this.randomforestFiltered }
  ];

  //เก็บค่า respon จากรวมโมเดล
  predictions: any[] = [];
  status: string = '';
  datafilled: any;
  metricsSummary: any;
  metrics: any;
  datafilled_XGBoots: any;
  datafilled_AdaBoots: any;
  selectedModelData: any[][] = [];


  xgbPredictions: any[] = [];
  adaPredictions: any[] = [];
  xgbMetrics: any[] = [];
  adaMetrics: any[] = [];
  selectedHeaderXGB: string = '';
  selectedHeaderAda: string = '';
  metrics_XGBoots: any;
  metrics_AdaBoots: any;
  metricsAda: any;

  constructor(private router: Router) {
    // รับข้อมูลจาก Router State
    const navigation = this.router.getCurrentNavigation();
    if (navigation?.extras.state) {

      this.hdbscan = navigation.extras.state['hdbscan'] || null;
      this.kmeans = navigation.extras.state['kmeans'] || null;
      this.meanshift = navigation.extras.state['meanshift'] || null;
      this.randomforest = navigation.extras.state['randomforest'] || null;

      this.headers = navigation.extras.state['headers'];
      this.resultColumn = navigation.extras.state['resultColumn'];
      this.train = navigation.extras.state['train'];
      this.test = navigation.extras.state['test'];

      this.missingColumns = navigation.extras.state['missingColumns'];

      this.hdbscanFiltered = this.filterColumns(this.hdbscan.filled_data, this.hdbscan.columns);
      this.kmeansFiltered = this.filterColumns(this.kmeans.filled_data, this.kmeans.columns);
      this.meanshiftFiltered = this.filterColumns(this.meanshift.filled_data, this.meanshift.columns);
      this.randomforestFiltered = this.filterColumns(this.randomforest.filled_data, this.randomforest.columns);


      // สร้าง stats สำหรับแต่ละโมเดล
      this.hdbscanStats = this.calculateStats(this.hdbscanFiltered, this.missingColumns);
      this.kmeansStats = this.calculateStats(this.kmeansFiltered, this.missingColumns);
      this.meanshiftStats = this.calculateStats(this.meanshiftFiltered, this.missingColumns);
      this.randomforestStats = this.calculateStats(this.randomforestFiltered, this.missingColumns);

      this.metricsSummary = history.state.metricsSummary || [];

      console.log('headers : ', this.headers);
      console.log('metricsSummary : ', this.metricsSummary);
      console.log('missingColumns : ', this.missingColumns);
    }
  }

  goToPredict() {
    const state: any = {
      source: 'ensemble',
      datafilled: this.datafilled,
      headers: this.headers,
      train: this.train,
      test: this.test,
      resultColumn: this.resultColumn,

      kmeans: this.kmeans,
      meanshift: this.meanshift,
      hdbscan: this.hdbscan,
      randomforest: this.randomforest,
      missingColumns: this.missingColumns,
      metrics: {
        kmeans: this.metricsKMeans,
        meanshift: this.metricsMeanShift,
        hdbscan: this.metricsHDBSCAN,
        randomforest: this.metricsRandomForest,
      },
      predictions: this.predictions,
    };

    if (this.datafilled_XGBoots) {
  state.datafilled_XGBoots = this.datafilled_XGBoots;
  state.metrics_XGBoots = this.metrics_XGBoots;
}

if (this.datafilled_AdaBoots) {
  state.datafilled_AdaBoots = this.datafilled_AdaBoots;
  state.metrics_AdaBoots = this.metrics_AdaBoots;
}

    this.router.navigate(['/predict'], { state });
  }

  // ฟังก์ชันเมื่อติ้ก/ติ้กออก
  onToggleModel(event: MouseEvent, model: any) {
    const checkedModels = this.models.filter(m => m.checked);
    const isUnchecking = model.checked;

    if (isUnchecking && checkedModels.length <= 2) {
      alert('ต้องเลือกมากกว่า 1 โมเดล');
      event.preventDefault(); // ยกเลิกการเปลี่ยนค่า
      return;
    }

    // อัพเดตค่าเอง
    model.checked = !model.checked;

    // log ข้อมูลโมเดลที่ถูกติ้กอยู่
    const selectedData = this.models
      .filter(m => m.checked)
      .map(m => ({ name: m.name, data: m.data() }));
    console.log('Selected Models Data:', selectedData);
  }

  calculateStats(data: number[][], columns: string[]) {
    if (!data || data.length === 0) return [];

    return columns.map((col, colIdx) => {
      const values = data.map(row => row[colIdx]);
      const sum = values.reduce((a, b) => a + b, 0);
      const avg = sum / values.length;
      const min = Math.min(...values);
      const max = Math.max(...values);
      const sd = Math.sqrt(values.reduce((a, b) => a + Math.pow(b - avg, 2), 0) / values.length);

      return { column: col, min, max, avg, sd };
    });
  }

  filterColumns(data: any[][], columns: string[]) {
    if (!data || !columns) return [];

    // หา index ของคอลัมน์ที่ missing
    const indexes = this.missingColumns.map((col: string) => columns.indexOf(col)).filter((idx: number) => idx !== -1);

    // สร้าง array ใหม่เฉพาะคอลัมน์ missing
    return data.map(row => indexes.map((i: any) => row[i]));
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
    this.logSelectedModelsall();

    // ดึง JSON จาก localStorage
    const kmeansStr = localStorage.getItem('kmeanResult');
    const meanShiftStr = localStorage.getItem('meanShiftResult');
    const hdbStr = localStorage.getItem('HDBSCANSResult');
    const randomforestStr = localStorage.getItem('RandomForestResult');

    // แปลงเป็น object
    const kmeans = kmeansStr ? JSON.parse(kmeansStr) : null;
    const meanshift = meanShiftStr ? JSON.parse(meanShiftStr) : null;
    const hdb = hdbStr ? JSON.parse(hdbStr) : null;
    const randomforest = randomforestStr ? JSON.parse(randomforestStr) : null;
    const XGBoots = meanShiftStr ? JSON.parse(meanShiftStr) : null;
    const AdaBoots = hdbStr ? JSON.parse(hdbStr) : null;

    // log metrics ของแต่ละโมเดล
    // console.log('KMeans metrics:', kmeans?.metrics || {});
    // console.log('MeanShift metrics:', meanshift?.metrics || {});
    // console.log('HDBSCAN metrics:', hdb?.metrics || {});

    if (kmeans?.metrics) {
      this.metricsKMeans = Object.entries(kmeans.metrics).map(([name, value]) => ({ name, value }));
    }
    if (meanshift?.metrics) {
      this.metricsMeanShift = Object.entries(meanshift.metrics).map(([name, value]) => ({ name, value }));
    }
    if (hdb?.metrics) {
      this.metricsHDBSCAN = Object.entries(hdb.metrics).map(([name, value]) => ({ name, value }));
    }
    if (randomforest?.metrics) {
      this.metricsRandomForest = Object.entries(randomforest.metrics).map(([name, value]) => ({ name, value }));
    }
    if (XGBoots?.metrics) {
      this.metricsXGBoots = Object.entries(XGBoots.metrics).map(([name, value]) => ({ name, value }));
    }
    if (AdaBoots?.metrics) {
      this.metricsAdaBoots = Object.entries(AdaBoots.metrics).map(([name, value]) => ({ name, value }));
    }

    // console.log("KMeans metrics array:", this.metricsKMeans);
    // console.log("MeanShift metrics array:", this.metricsMeanShift);
    // console.log("HDBSCAN metrics array:", this.metricsHDBSCAN);
  }


  logSelectedModelsall() {
    const selectedData = this.models
      .filter(m => m.checked)
      .map(m => ({ name: m.name, data: m.data() }));

    console.log('Selected Models Data:', selectedData);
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
    this.selectedHeader = this.buttons2[index].label;

    // เก็บชื่อโมเดลล่าสุด
    this.nameModel = this.buttons2[index].label;
    // console.log('nameModel:', this.nameModel);

    handler(this.data as any[][]).then(() => {
      this.isLoading2 = false;
    });
  }

  // KMeans
  getKMeansSummary(): { key: string, count: number }[] {
    const counts: { [key: string]: number } = {};
    if (this.kmeansFiltered) {
      this.kmeansFiltered.forEach(row => {
        const cluster = row[row.length - 1];
        counts[cluster] = (counts[cluster] || 0) + 1;
      });
    }
    return Object.keys(counts).map(key => ({ key, count: counts[key] }));
  }

  // MeanShift
  getMeanShiftSummary(): { key: string, count: number }[] {
    const counts: { [key: string]: number } = {};
    if (this.meanshiftFiltered) {
      this.meanshiftFiltered.forEach(row => {
        const cluster = row[row.length - 1];
        counts[cluster] = (counts[cluster] || 0) + 1;
      });
    }
    return Object.keys(counts).map(key => ({ key, count: counts[key] }));
  }

  // HDBSCAN
  getHDBSCANSummary(): { key: string, count: number }[] {
    const counts: { [key: string]: number } = {};
    if (this.hdbscanFiltered) {
      this.hdbscanFiltered.forEach(row => {
        const cluster = row[row.length - 1]; // สมมติค่า cluster อยู่คอลัมน์สุดท้าย
        counts[cluster] = (counts[cluster] || 0) + 1;
      });
    }
    return Object.keys(counts).map(key => ({ key, count: counts[key] }));
  }

  // RandomForest
  getRandomForestSummary(): { key: string, count: number }[] {
    const counts: { [key: string]: number } = {};
    if (this.randomforestFiltered) {
      this.randomforestFiltered.forEach(row => {
        const cluster = row[row.length - 1]; // สมมติค่า cluster อยู่คอลัมน์สุดท้าย
        counts[cluster] = (counts[cluster] || 0) + 1;
      });
    }
    return Object.keys(counts).map(key => ({ key, count: counts[key] }));
  }

  // XGBoots
  getXGBootsSummary(): { key: string, count: number }[] {
    const counts: { [key: string]: number } = {};
    if (this.xgbPredictions) {
      this.xgbPredictions.forEach(pred => {
        const key = String(pred); // แปลงเป็น string เผื่อเป็นตัวเลข
        counts[key] = (counts[key] || 0) + 1;
      });
    }
    // แปลงเป็น array ของ object
    return Object.keys(counts).map(key => ({ key, count: counts[key] }));
  }

  // AdaBoost summary
  getAdaSummary(): { key: string, count: number }[] {
    const counts: { [key: string]: number } = {};
    if (this.adaPredictions) {
      this.adaPredictions.forEach(pred => {
        const key = String(pred);
        counts[key] = (counts[key] || 0) + 1;
      });
    }
    return Object.keys(counts).map(key => ({ key, count: counts[key] }));
  }

  async handleXGBoost(modelData: any[][]): Promise<any> {
    try {
      // เลือกเฉพาะที่ถูกติ้ก
      const selectedData = this.models
        .filter(m => m.checked)
        .map(m => ({ name: m.name, data: m.data() }));

      // เตรียม body เริ่มต้น
      const body: any = {
        missingColumns: this.missingColumns,
        train: this.train,
        test: this.test,
        resultColumn: this.resultColumn,
      };

      // ใส่เฉพาะโมเดลที่เลือก
      if (selectedData.find(m => m.name === 'HDBSCAN')) {
        body.hdbscan = {
          columns: this.hdbscan?.columns || [],
          data: this.hdbscan?.filled_data || []
        };
      }
      if (selectedData.find(m => m.name === 'KMeans')) {
        body.kmeans = {
          columns: this.kmeans?.columns || [],
          data: this.kmeans?.filled_data || []
        };
      }
      if (selectedData.find(m => m.name === 'MeanShift')) {
        body.meanshift = {
          columns: this.meanshift?.columns || [],
          data: this.meanshift?.filled_data || []
        };
      }
      if (selectedData.find(m => m.name === 'RandomForest')) {
        body.randomforest = {
          columns: this.randomforest?.columns || [],
          data: this.randomforest?.filled_data || []
        };
      }

      // ส่งไป backend
      const response = await fetch('https://back-diaglnfect.onrender.com/XGBoots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const result = await response.json();
      console.log('XGBoost response:', result);

      this.result = result;

      this.predictions = this.result.predictions?.CRP || {};
      this.status = this.result.status;
      this.datafilled_XGBoots = result.data_filled;
      this.metrics = result.metrics || {};

      // เก็บ metrics แยกตัว
    this.metrics_XGBoots = result.metrics
      ? Object.entries(result.metrics).map(([name, value]) => ({ name, value }))
      : [];

      console.log('metrics XGBoost:', this.metrics);
      return result;

    } catch (error) {
      console.error('Error during XGBoost ensemble:', error);
      throw error;
    }
  }

  async handleAdaBoost(modelData: any[][]): Promise<any> {
    try {
      // เลือกเฉพาะโมเดลที่ถูกติ้ก
      const selectedData = this.models
        .filter(m => m.checked)
        .map(m => ({ name: m.name, data: m.data() }));

      // เตรียม body
      const body: any = {
        missingColumns: this.missingColumns,
        train: this.train,
        test: this.test,
        resultColumn: this.resultColumn,
      };

      if (selectedData.find(m => m.name === 'HDBSCAN')) {
        body.hdbscan = { columns: this.hdbscan?.columns || [], data: this.hdbscan?.filled_data || [] };
      }
      if (selectedData.find(m => m.name === 'KMeans')) {
        body.kmeans = { columns: this.kmeans?.columns || [], data: this.kmeans?.filled_data || [] };
      }
      if (selectedData.find(m => m.name === 'MeanShift')) {
        body.meanshift = { columns: this.meanshift?.columns || [], data: this.meanshift?.filled_data || [] };
      }
      if (selectedData.find(m => m.name === 'RandomForest')) {
        body.randomforest = {
          columns: this.randomforest?.columns || [],
          data: this.randomforest?.filled_data || []
        };
      }

      // ส่งไป backend
      const response = await fetch('https://back-diaglnfect.onrender.com/AdaBoots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const result = await response.json();

      console.log('AdaBoost response:', result);

      // เก็บผลลัพธ์ใน this.result 
      this.result = result;

      // แยก predictions + status
      this.predictions = result.predictions?.CRP || [];
      this.status = result.status;
      this.datafilled_AdaBoots = result.data_filled;

      // เก็บ metrics แยกตัว
    this.metrics_AdaBoots = result.metrics
      ? Object.entries(result.metrics).map(([name, value]) => ({ name, value }))
      : [];

      this.metrics = result.metrics || {};
      console.log('metrics AdaBoost:', this.metrics);

      return result;

    } catch (error) {
      console.error('Error during AdaBoost ensemble:', error);
      throw error;
    }
  }

  allowedMetrics = ['silhouette_score', 'davies_bouldin_index', 'calinski_harabasz_index', 'adjusted_rand_index', 'mutual_info_score'];

  getFilteredMetrics() {
    if (!this.metrics) return [];
    return Object.entries(this.metrics)
      .filter(([key]) => this.allowedMetrics.includes(key))
      .map(([key, value]) => ({ key, value }));
  }

  async runBothModels(data: any[][]): Promise<any> {
    const modelData = data || this.selectedModelData;

    // เรียก XGBoost และ AdaBoost พร้อมกัน
    const [xgbRes, adaRes] = await Promise.all([
      this.handleXGBoost(modelData),
      this.handleAdaBoost(modelData)
    ]);

    // แยก predictions ให้เป็น array
    this.xgbPredictions = xgbRes.predictions?.CRP || [];
    this.adaPredictions = adaRes.predictions?.CRP || [];

    // แปลง metrics เป็น array { key, value }
    this.xgbMetrics = Object.entries(xgbRes.metrics || {}).map(([key, value]) => ({ key, value }));
    this.adaMetrics = Object.entries(adaRes.metrics || {}).map(([key, value]) => ({ key, value }));

    this.selectedHeaderXGB = 'XGBoost Predictions';
    this.selectedHeaderAda = 'AdaBoost Predictions';
  }
}