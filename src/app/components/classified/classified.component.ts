import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-classified',
  imports: [CommonModule],
  standalone: true,
  templateUrl: './classified.component.html',
  styleUrls: ['./classified.component.scss']
})
export class ClassifiedComponent {
  fileData: any[] = [];
  headers: string[] = [];

  constructor(private router: Router) {

    // รับข้อมูลจาก Router State
    const navigation = this.router.getCurrentNavigation();
    if (navigation?.extras.state) {
      this.fileData = navigation.extras.state['data'] || [];
      this.headers = navigation.extras.state['headers'] || [];
    }
  }
}
