import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FamilyService, FamilyMembership } from '../../core/family/family.service';
@Component({ imports:[RouterLink], template:`
<main class="feature-page"><div class="feature-shell">
<a class="feature-back" routerLink="/dashboard">← Dashboard</a>
<header><h1>Your family</h1><p class="feature-sub">Manage your shared household.</p></header>
@if(error()){<p role="alert">{{error()}}</p>}
<section class="feature-card"><h2>Members</h2>
@if(loading()){<p>Loading members…</p>}
@for(member of members();track member.id){<div class="feature-row"><span>{{member.name}}</span><strong>{{member.role === 'owner' ? 'Owner' : 'Member'}}</strong></div>}
</section>
@if(family.isOwner){<section class="feature-card"><h2>Invite a family member</h2><p>Share this private code with your intended family member only. It expires in 24 hours and can be used once.</p>
<button class="feature-clear" type="button" [disabled]="busy()" (click)="generate()">Generate invitation</button>
@if(code()){<label style="margin-top:16px">Invitation code<input readonly [value]="code()" /></label><button class="feature-clear" type="button" (click)="copy()">Copy code</button><p role="status">{{status()}}</p>}
</section>}
</div></main>` })
export class ManageComponent {
 readonly family=inject(FamilyService);
 readonly members=signal<FamilyMembership[]>([]);
 readonly loading=signal(true);
 readonly busy=signal(false);
 readonly code=signal('');
 readonly status=signal('');
 readonly error=signal('');
 constructor(){void this.load();}
 private async load(){try{this.members.set(await this.family.getMembers());}catch{this.error.set('Unable to load family members.');}finally{this.loading.set(false);}}
 async generate(){if(this.busy())return;this.busy.set(true);this.error.set('');this.code.set('');this.status.set('');try{this.code.set(await this.family.generateInvitation());}catch{this.error.set('Unable to generate invitation. Please check your connection.');}finally{this.busy.set(false);}}
 async copy(){try{await navigator.clipboard.writeText(this.code());this.status.set('Copied.');}catch{this.status.set('Select and copy the code manually.');}}
}
