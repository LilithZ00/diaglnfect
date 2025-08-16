import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { ClassifiedComponent } from './components/classified/classified.component';
import { PredictComponent } from './components/predict/predict.component';
import { CrossValidationComponent } from './components/cross-validation/cross-validation.component';
import { EnsembleTechniqueComponent } from './components/ensemble-technique/ensemble-technique.component';


export const routes: Routes = [
    {path: '', component: HomeComponent},
    {path: 'classified', component: ClassifiedComponent},
    {path: 'predict', component: PredictComponent},
    {path: 'cos', component: CrossValidationComponent},
    {path: 'ensemble', component:EnsembleTechniqueComponent }
];
