import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-predict2',
  standalone: true,
  imports: [],
  templateUrl: './predict2.component.html',
  styleUrl: './predict2.component.scss'
})
export class Predict2Component {
  constructor(private router: Router) {
    const nav = this.router.getCurrentNavigation();
    const state = nav?.extras.state;

    if (state) {
      console.log('Model:', state['model']);
      console.log('Columns:', state['columns']);
      console.log('Filled Data:', state['filled_data']);
    }
  }

}
