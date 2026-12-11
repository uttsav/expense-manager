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
 template: `<main class="feature-page"><div class="feature-shell">
<a class="feature-back" routerLink="/dashboard">← Dashboard</a>
<header><h1>Monthly reports</h1><p class="feature-sub">Understand where your money goes.</p></header>
<section class="feature-card"><label>Reporting month<input type="month" [ngModel]="month()" (ngModelChange)="month.set($event)" /></label></section>
@if(error()){<p role="alert">{{error()}}</p>}
@if(loading()){<p role="status">Loading report…</p>} @else {
<section class="feature-total"><p>Total monthly spending</p><strong>₹{{total() | number:'1.2-2'}}</strong><p>{{selected().length}} transactions</p></section>
<section class="feature-card"><h2>Spending by category</h2>
@for(row of breakdown();track row.id){<div class="feature-breakdown"><div class="feature-row"><span>{{row.name}}<small>{{(total() ? row.amount / total() * 100 : 0) | number:'1.0-1'}}% of spending</small></span><strong>₹{{row.amount | number:'1.2-2'}}</strong></div><progress class="feature-bar" [value]="row.amount" [max]="total() || 1" [attr.aria-label]="row.name"></progress></div>} @empty {<p class="feature-empty">No expenses for this month.</p>}
</section>}
</div></main>`
})
export class ReportsComponent {
 private readonly service=inject(ExpenseService);
 private readonly family=inject(FamilyService);
 private readonly categoryService=inject(CategoryService);
 readonly expenses=signal<Expense[]>([]);
 readonly categories=signal<Category[]>([]);
 readonly error=signal('');
 readonly loading=signal(true);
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
 finally{this.loading.set(false);}
 }
}
