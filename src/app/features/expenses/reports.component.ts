import { Component, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ExpenseService } from '../../core/expenses/expense.service';
import { FamilyService } from '../../core/family/family.service';
import { Category, CategoryService } from '../../core/family/category.service';
import { Expense } from '../../shared/models/expense.model';

@Component({
 imports:[DecimalPipe,FormsModule,RouterLink],
 template:`
 <main style="max-width:640px;margin:auto;padding:20px">
 <a routerLink="/dashboard">Back to dashboard</a><h1>Monthly reports</h1>
 <label>Month <input type="month" [ngModel]="month()" (ngModelChange)="month.set($event)" /></label>
 @if(error()){<p role="alert">{{error()}}</p>}
 <h2>₹{{total() | number:'1.2-2'}}</h2><p>{{selected().length}} expenses</p>
 @for(row of breakdown();track row.id){
 <p>{{row.name}} · ₹{{row.amount | number:'1.2-2'}}</p>
 <progress [value]="row.amount" [max]="total() || 1" [attr.aria-label]="row.name"></progress>
 }
 </main>`
})
export class ReportsComponent {
 private readonly service=inject(ExpenseService);
 private readonly family=inject(FamilyService);
 private readonly categoryService=inject(CategoryService);
 readonly expenses=signal<Expense[]>([]);
 readonly categories=signal<Category[]>([]);
 readonly error=signal('');
 readonly month=signal(new Date().getFullYear()+'-'+String(new Date().getMonth()+1).padStart(2,'0'));
 readonly selected=computed(()=>this.expenses().filter(e=>e.expenseDate.slice(0,7)===this.month()));
 readonly total=computed(()=>this.selected().reduce((s,e)=>s+Number(e.amount),0));
 readonly breakdown=computed(()=>{
 const sums=new Map<string,number>();
 for(const e of this.selected()) sums.set(e.categoryId,(sums.get(e.categoryId)??0)+Number(e.amount));
 return Array.from(sums,([id,amount])=>({id,amount,name:this.categories().find(c=>c.id===id)?.name??'Unknown category'})).sort((a,b)=>b.amount-a.amount);
 });
 constructor(){void this.load();}
 private async load(){
 try{this.expenses.set((await this.service.getExpenses()).filter(e=>e.familyId===this.family.familyId&&!e.deletedAt));this.categories.set(await this.categoryService.getCategories());}
 catch{this.error.set('Some report data could not be loaded.');}
 }
}
