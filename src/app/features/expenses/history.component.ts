import { Component, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ExpenseService } from '../../core/expenses/expense.service';
import { FamilyService } from '../../core/family/family.service';
import { Category, CategoryService } from '../../core/family/category.service';
import { PaymentMethod, PaymentMethodService } from '../../core/family/payment-method.service';
import { Expense } from '../../shared/models/expense.model';

@Component({
  imports: [FormsModule, RouterLink, DecimalPipe],
  template: `<main class="feature-page"><div class="feature-shell">
<a class="feature-back" routerLink="/dashboard">← Dashboard</a>
<header><h1>Expense history</h1><p class="feature-sub">Find and manage your family transactions.</p></header>
<section class="feature-card feature-filters" aria-label="Expense filters">
<label class="wide">Search expenses<input type="search" placeholder="What did you buy?" [ngModel]="search()" (ngModelChange)="search.set($event)" /></label>
<label>From<input type="date" [ngModel]="from()" (ngModelChange)="from.set($event)" /></label>
<label>To<input type="date" [ngModel]="to()" (ngModelChange)="to.set($event)" /></label>
<label>Category<select [ngModel]="category()" (ngModelChange)="category.set($event)"><option value="">All categories</option>@for(c of categories();track c.id){<option [value]="c.id">{{c.name}}</option>}</select></label>
<label>Payment<select [ngModel]="payment()" (ngModelChange)="payment.set($event)"><option value="">All methods</option>@for(p of payments();track p.id){<option [value]="p.id">{{p.name}}</option>}</select></label>
<button class="feature-clear wide" type="button" (click)="clearFilters()">Clear filters</button>
</section>
@if(error()){<p role="alert">{{error()}}</p>}
@if(loading()){<p role="status">Loading expenses…</p>} @else {
<section class="feature-total"><p>Filtered spending</p><strong>₹{{total() | number:'1.2-2'}}</strong><p>{{filtered().length}} transactions</p></section>
<section class="feature-card"><h2>Transactions</h2>
@for(e of filtered();track e.id){<a class="feature-row" [routerLink]="['/expenses',e.id,'edit']"><span>{{e.note || 'Expense'}}<small>{{categoryName(e.categoryId)}} · {{paymentName(e.paymentMethodId)}}<br>{{e.expenseDate.slice(0,10)}} · Added by {{memberName(e.userId)}}</small></span><strong>₹{{e.amount | number:'1.2-2'}} ›</strong></a>} @empty {<p class="feature-empty">No matching expenses.</p>}
</section>}
</div></main>`
})
export class HistoryComponent {
  private readonly service = inject(ExpenseService);
  private readonly family = inject(FamilyService);
  private readonly categoryService = inject(CategoryService);
  private readonly paymentService = inject(PaymentMethodService);
  readonly members = signal<import('../../core/family/family.service').FamilyMembership[]>([]);
  memberName(id: string) { return this.members().find(m => m.user_id === id)?.name ?? 'Family member'; }
  readonly expenses = signal<Expense[]>([]);
  readonly categories = signal<Category[]>([]);
  readonly payments = signal<PaymentMethod[]>([]);
  readonly search = signal('');
  readonly from = signal('');
  readonly to = signal('');
  readonly category = signal('');
  readonly payment = signal('');
  readonly loading = signal(true);
  readonly error = signal('');
  readonly filtered = computed(() => this.expenses().filter(e => {
    const date = e.expenseDate.slice(0,10);
    return (!this.from() || date >= this.from()) && (!this.to() || date <= this.to())
      && (!this.category() || e.categoryId === this.category())
      && (!this.payment() || e.paymentMethodId === this.payment())
      && (e.note ?? '').toLowerCase().includes(this.search().trim().toLowerCase());
  }).sort((a,b) => b.expenseDate.localeCompare(a.expenseDate) || b.createdAt.localeCompare(a.createdAt)));
  readonly total = computed(() => this.filtered().reduce((sum,e) => sum + Number(e.amount),0));
  clearFilters() { this.search.set(''); this.from.set(''); this.to.set(''); this.category.set(''); this.payment.set(''); }
  categoryName(id: string) { return this.categories().find(c => c.id === id)?.name ?? 'Unknown category'; }
  paymentName(id: string) { return this.payments().find(p => p.id === id)?.name ?? 'Unknown payment'; }
  constructor() { void this.load(); }
  private async load() {
    try {
      this.expenses.set((await this.service.getExpenses()).filter(e => e.familyId === this.family.familyId && !e.deletedAt));
      void this.family.getMembers().then(m => this.members.set(m)).catch(() => undefined);
      const results = await Promise.allSettled([this.categoryService.getCategories(),this.paymentService.getPaymentMethods()]);
      if (results[0].status === 'fulfilled') this.categories.set(results[0].value as Category[]);
      if (results[1].status === 'fulfilled') this.payments.set(results[1].value as PaymentMethod[]);
    } catch { this.error.set('Unable to load expenses.'); }
    finally { this.loading.set(false); }
  }
}
