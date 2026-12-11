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
  template: `
    <main style="max-width:640px;margin:auto;padding:20px">
      <a routerLink="/dashboard">Back to dashboard</a>
      <h1>Expense history</h1>
      <label>Search <input [ngModel]="search()" (ngModelChange)="search.set($event)" /></label>
      <label>From <input type="date" [ngModel]="from()" (ngModelChange)="from.set($event)" /></label>
      <label>To <input type="date" [ngModel]="to()" (ngModelChange)="to.set($event)" /></label>
      <label>Category <select [ngModel]="category()" (ngModelChange)="category.set($event)">
        <option value="">All</option>
        @for (c of categories(); track c.id) { <option [value]="c.id">{{c.name}}</option> }
      </select></label>
      <label>Payment <select [ngModel]="payment()" (ngModelChange)="payment.set($event)">
        <option value="">All</option>
        @for (p of payments(); track p.id) { <option [value]="p.id">{{p.name}}</option> }
      </select></label>
      @if (error()) { <p role="alert">{{error()}}</p> }
      @if (loading()) { <p>Loading…</p> }
      <p>{{filtered().length}} expenses · ₹{{total() | number:'1.2-2'}}</p>
      @for (e of filtered(); track e.id) {
        <p><a [routerLink]="['/expenses',e.id,'edit']">{{e.note || 'Expense'}} · {{e.expenseDate.slice(0,10)}} · ₹{{e.amount | number:'1.2-2'}}</a></p>
      } @empty { @if (!loading()) { <p>No matching expenses.</p> } }
    </main>
  `,
  styles: ['label {display:block;margin:12px 0} input,select {max-width:100%;padding:8px}']
})
export class HistoryComponent {
  private readonly service = inject(ExpenseService);
  private readonly family = inject(FamilyService);
  private readonly categoryService = inject(CategoryService);
  private readonly paymentService = inject(PaymentMethodService);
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
  }));
  readonly total = computed(() => this.filtered().reduce((sum,e) => sum + Number(e.amount),0));
  constructor() { void this.load(); }
  private async load() {
    try {
      this.expenses.set((await this.service.getExpenses()).filter(e => e.familyId === this.family.familyId && !e.deletedAt));
      const results = await Promise.allSettled([this.categoryService.getCategories(),this.paymentService.getPaymentMethods()]);
      if (results[0].status === 'fulfilled') this.categories.set(results[0].value as Category[]);
      if (results[1].status === 'fulfilled') this.payments.set(results[1].value as PaymentMethod[]);
    } catch { this.error.set('Unable to load expenses.'); }
    finally { this.loading.set(false); }
  }
}
