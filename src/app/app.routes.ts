import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { ClassifiedComponent } from './components/classified/classified.component';


export const routes: Routes = [
    {path: '', component: HomeComponent},
    {path: 'classified', component: ClassifiedComponent}
];
