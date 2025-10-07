import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Location } from '@angular/common';

@Component({
  selector: 'app-classified',
  imports: [CommonModule],
  standalone: true,
  templateUrl: './classified.component.html',
  styleUrls: ['./classified.component.scss'],
})
export class ClassifiedComponent {
  selectedFile?: File;
  data: any[] = [];
  headers: string[] = [];
  resultColumn: string[] = [];
  trainTestSplit;
  summary: any = {
    min: {},
    max: {},
    avg: {},
    sd: {},
  };
  numericHeaders: string[] = [];
  imputedData: any;
  imputedColumns: any;
  imputedFlags: boolean[][] = [];

  train: number = 0;
  test: number = 0;

  result: any = { metrics: {} };

  tableRows: any[] = [];
  hasParsedReport: boolean = false;

  missingColumns: any;

  isLoadingEnsemble = false;

  get metricsSummary() {
    return [
      { name: 'Silhouette', 
        value: this.result?.metrics?.silhouette_score },
      {
        name: 'Davies-Bouldin',
        value: this.result?.metrics?.davies_bouldin_index,
      },
      {
        name: 'Calinski-Harabasz',
        value: this.result?.metrics?.calinski_harabasz_index,
      },
    ];
  }

  constructor(private router: Router, private location: Location) {
    // รับข้อมูลจาก Router State
    const navigation = this.router.getCurrentNavigation();
    if (navigation?.extras.state) {
      this.data = navigation.extras.state['data'] || [];
      this.headers = navigation.extras.state['headers'] || [];
      this.resultColumn = navigation.extras.state['resultColumn'] || [];
      this.trainTestSplit = navigation.extras.state['trainTestSplit'] || [];
      this.missingColumns = navigation.extras.state['missingColumns'] || [];

      this.removeEmptyColumns();
      this.identifyNumericHeaders();
      this.calculateSummary();

      this.train = this.trainTestSplit;
      this.test = Math.round((1 - this.trainTestSplit) * 100) / 100;

      // console.log('missingColumns : ', this.missingColumns);
    }
  }

  activeIndex: number | null = null;
  isLoading = false;

  buttons = [
    { label: 'K-mean', handler: (i: number) => this.onKMean(i) },
    { label: 'Mean shift', handler: (i: number) => this.onMeanShift(i) },
    { label: 'HDBSCAN', handler: (i: number) => this.onHDBSCAN(i) },
    { label: 'RandomForest', handler: (i: number) => this.onRandomForest(i) },
  ];

  onImpute(i: number) {
    this.activeIndex = i;
  }
  
  onClick(index: number, handler: (i: number) => void) {
    if (this.activeIndex === index && !this.isLoading) {
      // กดปุ่มเดิมซ้ำ ให้ยังเรียก handler
      handler(index);
    } else if (this.activeIndex !== index) {
      this.activeIndex = index;
      handler(index);
    }
  }

  async onKMean(index: number) {
    this.activeIndex = index;
    this.isLoading = true;

    const columns = this.headers;
    const formattedData = this.data.map((row) =>
      columns.map((col) => row[col])
    );

    this.imputedFlags = formattedData.map((row) =>
      row.map((cell) =>
        cell === null || cell === undefined || cell === '' ? true : false
      )
    );

    try {
      const result = await this.imputationWithKmean(formattedData);

      if (result) {
        this.imputedData = result.filled_data;
        this.imputedColumns = result.columns;
        this.result = result;
      }
    } catch (err) {
      console.error(err);
    } finally {
      this.isLoading = false;
    }
  }
  async imputationWithKmean(data: any[][]): Promise<any> {
    try {
      // เช็คว่ามี cache ไหม
      const cache = localStorage.getItem('kmeanResult');
      if (cache) {
        return JSON.parse(cache);
      }

      const response = await fetch('https://back-diaglnfect.onrender.com/K-mean1', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          columns: this.headers,
          data: data,
        }),
      });

      if (!response.ok) throw new Error('Upload failed');

      const result = await response.json();

      // เก็บ cache ไว้
      localStorage.setItem('kmeanResult', JSON.stringify(result));

      return result;
    } catch (error) {
      console.error('Error during imputation:', error);
      return null;
    }
  }

  async onMeanShift(index: number) {
    this.activeIndex = index;
    this.isLoading = true;

    const columns = this.headers;
    const formattedData = this.data.map((row) =>
      columns.map((col) => row[col])
    );

    this.imputedFlags = formattedData.map((row) =>
      row.map((cell) =>
        cell === null || cell === undefined || cell === '' ? true : false
      )
    );

    try {
      const result = await this.imputationWithMeanShift(formattedData);

      if (result) {
        this.imputedData = result.filled_data;
        this.imputedColumns = result.columns;
        this.result = result;
      }
    } catch (err) {
      console.error(err);
    } finally {
      this.isLoading = false;
    }
  }

  async imputationWithMeanShift(data: any[][]): Promise<any> {
    try {
      // ✅ ทำ key ให้ cache ไม่ชนกัน
      // ถ้ามี cache อยู่แล้ว → return ทันที
      const cache = localStorage.getItem('meanShiftResult');
      if (cache) {
        return JSON.parse(cache);
      }

      // ถ้าไม่มี cache → เรียก backend
      const response = await fetch('https://back-diaglnfect.onrender.com/MeanShift1', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          columns: this.headers,
          data: data,
        }),
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const result = await response.json();

      // ✅ เก็บ cache ไว้
      localStorage.setItem('meanShiftResult', JSON.stringify(result));

      return result;
    } catch (error) {
      console.error('Error during imputation:', error);
      return null;
    }
  }

  async onHDBSCAN(index: number) {
    this.activeIndex = index;
    this.isLoading = true;

    const columns = this.headers;
    const formattedData = this.data.map((row) =>
      columns.map((col) => row[col])
    );

    this.imputedFlags = formattedData.map((row) =>
      row.map((cell) =>
        cell === null || cell === undefined || cell === '' ? true : false
      )
    );

    try {
      const result = await this.imputationWithHDBSCAN(formattedData);

      if (result) {
        this.imputedData = result.filled_data;
        this.imputedColumns = result.columns;
        this.result = result;
      }
    } catch (err) {
      console.error(err);
    } finally {
      this.isLoading = false;
    }
  }

  async imputationWithHDBSCAN(data: any[][]): Promise<any> {
    try {
      // ถ้ามี cache อยู่แล้ว → return ทันที
      const cache = localStorage.getItem('HDBSCANSResult');
      if (cache) {
        return JSON.parse(cache);
      }

      // ถ้าไม่มี cache → เรียก backend
      const response = await fetch('https://back-diaglnfect.onrender.com/HDBSCANS1', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          columns: this.headers,
          data: data,
        }),
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const result = await response.json();

      // ✅ เก็บ cache ไว้
      localStorage.setItem('HDBSCANSResult', JSON.stringify(result));

      return result;
    } catch (error) {
      console.error('Error during imputation:', error);
      return null;
    }
  }

  async onRandomForest(index: number) {
    this.activeIndex = index;
    this.isLoading = true;

    const columns = this.headers;
    const formattedData = this.data.map((row) =>
      columns.map((col) => row[col])
    );

    this.imputedFlags = formattedData.map((row) =>
      row.map((cell) =>
        cell === null || cell === undefined || cell === '' ? true : false
      )
    );

    try {
      const result = await this.imputationWithRandomForest(formattedData);

      if (result) {
        this.imputedData = result.filled_data;
        this.imputedColumns = result.columns;
        this.result = result;
      }
    } catch (err) {
      console.error(err);
    } finally {
      this.isLoading = false;
    }
  }

  async imputationWithRandomForest(data: any[][]): Promise<any> {
    try {
      // ถ้ามี cache อยู่แล้ว → return ทันที
      const cache = localStorage.getItem('RandomForestResult');
      if (cache) {
        return JSON.parse(cache);
      }

      // ถ้าไม่มี cache → เรียก backend
      const response = await fetch('https://back-diaglnfect.onrender.com/RandomForest1', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          columns: this.headers,
          data: data,
        }),
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const result = await response.json();

      // ✅ เก็บ cache ไว้
      localStorage.setItem('RandomForestResult', JSON.stringify(result));

      return result;
    } catch (error) {
      console.error('Error during imputation:', error);
      return null;
    }
  }

  //คำนวณเฉพาะตัวเลข
  identifyNumericHeaders() {
    if (!this.data.length) return;

    this.numericHeaders = this.headers.filter(
      (header) => typeof this.data[0][header] === 'number'
    );
  }

  calculateSummary() {
    this.numericHeaders.forEach((header) => {
      const values = this.data.map((row) => row[header]);
      const sum = values.reduce((a, b) => a + b, 0);
      const avg = sum / values.length;
      const sd = Math.sqrt(
        values.reduce((a, b) => a + Math.pow(b - avg, 2), 0) / values.length
      );

      this.summary.min[header] = Math.min(...values);
      this.summary.max[header] = Math.max(...values);
      this.summary.avg[header] = avg;
      this.summary.sd[header] = sd;
    });
  }

  // ฟังก์ชันลบคอลัมน์ที่ไม่มีข้อมูล
  removeEmptyColumns() {
    // เก็บคอลัมน์ที่ไม่มีข้อมูล
    const columnsToRemove = this.headers.filter((header, index) => {
      // ตรวจสอบว่าในคอลัมน์นั้นๆ ทุกแถวไม่มีข้อมูลหรือไม่
      return this.data.every((row) => !row[header]);
    });
    // ลบคอลัมน์ที่ไม่มีข้อมูลออกจาก headers และ data
    columnsToRemove.forEach((column) => {
      const indexToRemove = this.headers.indexOf(column);
      if (indexToRemove !== -1) {
        this.headers.splice(indexToRemove, 1); // ลบคอลัมน์จาก headers
        this.data.forEach((row) => {
          delete row[column]; // ลบคอลัมน์จากแต่ละแถวใน data
        });
      }
    });
  }

  goToPredict() {
    this.router.navigate(['/predict'], {
      state: {
        data: this.imputedData,
        resultColumn: this.resultColumn,
        headers: this.headers,
        trainTestSplit: this.trainTestSplit,
      },
    });
  }

  async MoreModel() {
    this.isLoadingEnsemble = true;
    const summary = this.metricsSummary;
    const columns = this.headers;
    const formattedData = this.data.map((row) =>
      columns.map((col) => row[col])
    );

    this.imputedFlags = formattedData.map((row) =>
      row.map((cell) =>
        cell === null || cell === undefined || cell === '' ? true : false
      )
    );

    try {
      const result1 = await this.imputationWithHDBSCAN(formattedData);
      const result2 = await this.imputationWithKmean(formattedData);
      const result3 = await this.imputationWithMeanShift(formattedData);
      const result4 = await this.imputationWithRandomForest(formattedData);

      this.router.navigate(['/ensemble'], {
        state: {
          // data: this.data,
          hdbscan: result1,
          kmeans: result2,
          meanshift: result3,
          randomforest: result4,
          train: this.train,
          test: this.test,
          headers: this.headers,
          resultColumn: this.resultColumn,
          missingColumns: this.missingColumns,
          metricsSummary: summary
          
        },
        
      });
    } catch (err) {
      console.error(err);
    } finally {
      this.isLoadingEnsemble = false;
    }
  }

  async goTocos(data: any[][]): Promise<any> {
    try {
      const response = await fetch('https://back-diaglnfect.onrender.com/test2', {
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

      const result = await response.json(); // <-- ดึง JSON จาก response

      if (response.ok) {
        this.router.navigate(['/cos'], {
          state: {
            data: this.imputedData,
            resultColumn: this.resultColumn,
            headers: this.headers,
            trainTestSplit: this.trainTestSplit,
          },
        });
      } else {
        console.error('API Error:', result);
      }

      return result;
    } catch (error) {
      console.error('Error during imputation:', error);
    }
  }

  goBack(): void {
    this.location.back();
  }
}
