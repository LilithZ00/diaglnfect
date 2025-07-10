import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { ClassifiedComponent } from './components/classified/classified.component';
import { PredictComponent } from './components/predict/predict.component';


export const routes: Routes = [
    {path: '', component: HomeComponent},
    {path: 'classified', component: ClassifiedComponent},
    {path: 'predict', component: PredictComponent}
];
