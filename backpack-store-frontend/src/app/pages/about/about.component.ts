import { Component } from '@angular/core';
import { Title, Meta } from '@angular/platform-browser';
import { NgFor } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [NgFor, RouterLink],
  template: `

    <!-- ════ HERO ════ -->
    <section class="relative bg-brand-green overflow-hidden">
      <div class="max-w-container mx-auto px-4 sm:px-6 md:px-10 py-16 md:py-24 grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 items-center min-h-auto md:min-h-[520px]">

        <div class="relative z-10 text-center md:text-left">
          <p class="text-[11px] font-semibold text-brand-green-light tracking-[0.18em] uppercase mb-4 md:mb-5 flex items-center gap-3 justify-center md:justify-start
                     before:content-[''] before:w-9 before:h-[1.5px] before:bg-brand-green-light before:inline-block">
            Our Story
          </p>
          <h1 class="font-display text-[52px] sm:text-[64px] md:text-[80px] leading-[0.9] text-white tracking-[0.02em] mb-5 md:mb-6">
            CRAFTED<br>WITH<br><span class="text-brand-gold">PURPOSE.</span>
          </h1>
          <p class="text-[14px] md:text-[15px] text-brand-green-light leading-[1.75] max-w-[420px] mb-7 md:mb-8 mx-auto md:mx-0">
            Since 2018, RIDGED has been building bags that go the distance — designed for people who refuse to slow down and demand the best from their gear.
          </p>
          <a routerLink="/products"
             class="inline-block bg-brand-gold text-brand-green px-6 md:px-7 py-[12px] md:py-[13px] rounded-lg font-sans text-[14px] font-bold no-underline hover:brightness-105 transition-all duration-200">
            Shop Our Collection &rarr;
          </a>
        </div>

        <div class="relative flex justify-center items-center">
          <div class="w-[280px] h-[320px] sm:w-[360px] sm:h-[400px] md:w-[440px] md:h-[500px] rounded-[28px] overflow-hidden relative">
            <img
              src="https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&q=80"
              alt="RIDGED Craftsmanship"
              class="w-full h-full object-cover"
            >
            <div class="absolute inset-0 bg-gradient-to-t from-brand-green/60 to-transparent"></div>
          </div>
          <!-- Floating stat card -->
          <div class="absolute -left-2 sm:-left-6 bottom-8 md:bottom-12 bg-white rounded-2xl px-4 md:px-6 py-3 md:py-4 shadow-xl">
            <p class="font-display text-[28px] md:text-[36px] text-brand-green leading-none">50K+</p>
            <p class="text-[11px] md:text-[12px] text-[#888] font-medium mt-0.5">Happy Adventurers</p>
          </div>
        </div>

      </div>

      <!-- Decorative arc -->
      <div class="absolute bottom-0 left-0 right-0 h-10 bg-brand-cream rounded-t-[60%]"></div>
    </section>

    <!-- ════ STATS STRIP ════ -->
    <div class="bg-brand-cream border-b border-brand-border">
      <div class="max-w-container mx-auto px-4 sm:px-6 md:px-10 flex flex-wrap justify-center">
        <div *ngFor="let s of stats; let last = last"
             class="flex flex-col items-center py-6 md:py-8 px-8 md:px-14">
          <span class="font-display text-[30px] md:text-[38px] text-brand-green leading-none mb-1">{{s.num}}</span>
          <span class="text-[11px] md:text-[12px] text-[#888] font-medium tracking-[0.04em]">{{s.lbl}}</span>
        </div>
      </div>
    </div>

    <!-- ════ OUR STORY ════ -->
    <section class="py-16 md:py-24 bg-brand-cream">
      <div class="max-w-container mx-auto px-4 sm:px-6 md:px-10 grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-20 items-center">

        <div class="relative">
          <div class="rounded-[20px] md:rounded-[24px] overflow-hidden h-[300px] sm:h-[380px] md:h-[480px]">
            <img
              src="https://images.unsplash.com/photo-1622560480654-d96214fdc887?w=800&auto=format&q=80"
              alt="Our Story"
              class="w-full h-full object-cover"
            >
          </div>
          <!-- Year badge -->
          <div class="absolute -right-3 md:-right-6 -top-3 md:-top-6 w-20 h-20 md:w-24 md:h-24 bg-brand-gold rounded-full flex flex-col items-center justify-center shadow-lg">
            <span class="font-display text-[28px] md:text-[32px] text-white leading-none">7</span>
            <span class="text-[9px] md:text-[10px] font-bold text-white/80 tracking-wider">YEARS</span>
          </div>
        </div>

        <div>
          <p class="text-[11px] font-semibold text-brand-green tracking-[0.18em] uppercase mb-3 md:mb-4 flex items-center gap-3
                     before:content-[''] before:w-7 before:h-[1.5px] before:bg-brand-green before:inline-block">
            Who We Are
          </p>
          <h2 class="font-display text-[34px] md:text-[46px] text-[#111] leading-[1.05] tracking-[0.02em] mb-5 md:mb-6">
            BUILT FOR THE<br>MODERN EXPLORER.
          </h2>
          <p class="text-[14px] text-[#666] leading-[1.8] mb-4">
            RIDGED was born out of frustration. Our founder, an avid traveller and daily commuter, couldn't find a bag that could keep up — one that looked sharp in a meeting but held its own on a weekend hike.
          </p>
          <p class="text-[14px] text-[#666] leading-[1.8] mb-6 md:mb-8">
            So we built one ourselves. Starting from a small workshop in Portland, we obsessed over every stitch, every zipper, every panel — until we had something worth being proud of. Seven years later, RIDGED bags are carried in 40+ countries by people who demand the best.
          </p>
          <div class="flex flex-col sm:flex-row gap-4 md:gap-6">
            <div class="border-l-2 border-brand-green pl-4">
              <p class="text-[13px] font-semibold text-[#111] mb-0.5">Premium Materials</p>
              <p class="text-[12.5px] text-[#888]">Military-grade fabrics & hardware</p>
            </div>
            <div class="border-l-2 border-brand-gold pl-4">
              <p class="text-[13px] font-semibold text-[#111] mb-0.5">Ethical Production</p>
              <p class="text-[12.5px] text-[#888]">Fair-wage certified factories</p>
            </div>
          </div>
        </div>

      </div>
    </section>

    <!-- ════ VALUES ════ -->
    <section class="py-16 md:py-20 bg-white">
      <div class="max-w-container mx-auto px-4 sm:px-6 md:px-10">
        <div class="text-center mb-10 md:mb-14">
          <p class="text-[11px] font-semibold text-brand-green tracking-[0.18em] uppercase mb-3">What Drives Us</p>
          <h2 class="font-display text-[32px] md:text-[42px] text-[#111] tracking-[0.03em]">OUR CORE VALUES</h2>
        </div>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          <div *ngFor="let v of values"
               class="bg-brand-cream rounded-[16px] md:rounded-[20px] p-5 md:p-7 transition-all duration-200 hover:-translate-y-1.5 hover:shadow-[0_14px_36px_rgba(0,0,0,0.07)]">
            <div class="w-10 h-10 md:w-12 md:h-12 rounded-[12px] md:rounded-[14px] flex items-center justify-center mb-4 md:mb-5" [style.background]="v.bg">
              <svg [attr.viewBox]="v.vb" width="22" height="22" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path [attr.d]="v.icon"/>
              </svg>
            </div>
            <h3 class="text-[13px] md:text-[14px] font-semibold text-[#111] mb-2">{{v.title}}</h3>
            <p class="text-[12px] md:text-[13px] text-[#777] leading-[1.7]">{{v.text}}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ════ CRAFTSMANSHIP STRIP ════ -->
    <section class="py-16 md:py-20 bg-brand-green">
      <div class="max-w-container mx-auto px-4 sm:px-6 md:px-10 grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-20 items-center">

        <div>
          <p class="text-[11px] font-semibold text-brand-green-light tracking-[0.18em] uppercase mb-3 md:mb-4 flex items-center gap-3
                     before:content-[''] before:w-7 before:h-[1.5px] before:bg-brand-green-light before:inline-block">
            The RIDGED Difference
          </p>
          <h2 class="font-display text-[34px] md:text-[46px] text-white leading-[1.05] tracking-[0.02em] mb-5 md:mb-6">
            QUALITY IN<br>EVERY DETAIL.
          </h2>
          <div class="flex flex-col gap-4 md:gap-5">
            <div *ngFor="let f of craftFeatures" class="flex items-start gap-3 md:gap-4">
              <div class="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#d4a853" stroke-width="2" stroke-linecap="round">
                  <path [attr.d]="f.icon"/>
                </svg>
              </div>
              <div>
                <p class="text-[13px] md:text-[13.5px] font-semibold text-white mb-1">{{f.title}}</p>
                <p class="text-[12px] md:text-[13px] text-brand-green-light leading-snug">{{f.text}}</p>
              </div>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3 md:gap-4">
          <div class="rounded-[14px] md:rounded-[18px] overflow-hidden h-[160px] md:h-[220px]">
            <img src="https://images.unsplash.com/photo-1547949003-9792a18a2601?w=500&h=400&fit=crop&auto=format&q=80"
                 alt="Craftsmanship detail" class="w-full h-full object-cover">
          </div>
          <div class="rounded-[14px] md:rounded-[18px] overflow-hidden h-[160px] md:h-[220px] md:mt-8">
            <img src="https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=500&h=400&fit=crop&auto=format&q=80"
                 alt="Product detail" class="w-full h-full object-cover">
          </div>
          <div class="rounded-[14px] md:rounded-[18px] overflow-hidden h-[160px] md:h-[220px] md:-mt-8">
            <img src="https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&h=400&fit=crop&auto=format&q=80"
                 alt="Material quality" class="w-full h-full object-cover">
          </div>
          <div class="rounded-[14px] md:rounded-[18px] overflow-hidden h-[160px] md:h-[220px]">
            <img src="https://images.unsplash.com/photo-1622560480654-d96214fdc887?w=500&h=400&fit=crop&auto=format&q=80"
                 alt="Design process" class="w-full h-full object-cover">
          </div>
        </div>

      </div>
    </section>

    <!-- ════ TEAM ════ -->
    <section class="py-16 md:py-24 bg-brand-cream">
      <div class="max-w-container mx-auto px-4 sm:px-6 md:px-10">
        <div class="text-center mb-10 md:mb-14">
          <p class="text-[11px] font-semibold text-brand-green tracking-[0.18em] uppercase mb-3">The People Behind RIDGED</p>
          <h2 class="font-display text-[32px] md:text-[42px] text-[#111] tracking-[0.03em]">MEET THE TEAM</h2>
        </div>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          <div *ngFor="let m of team" class="group text-center">
            <div class="rounded-[16px] md:rounded-[20px] overflow-hidden h-[220px] sm:h-[260px] md:h-[280px] mb-3 md:mb-4 relative">
              <img [src]="m.img" [alt]="m.name"
                   class="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105">
              <div class="absolute inset-0 bg-brand-green/0 group-hover:bg-brand-green/20 transition-all duration-300"></div>
            </div>
            <h3 class="text-[13px] md:text-[14px] font-semibold text-[#111] mb-0.5">{{m.name}}</h3>
            <p class="text-[12px] md:text-[12.5px] text-brand-green font-medium">{{m.role}}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ════ CTA BANNER ════ -->
    <section class="pb-16 md:pb-24 bg-brand-cream">
      <div class="max-w-container mx-auto px-4 sm:px-6 md:px-10">
        <div class="bg-brand-green rounded-[18px] md:rounded-[22px] p-8 sm:p-12 md:p-16 flex flex-col md:flex-row items-center justify-between gap-8 md:gap-10">
          <div class="text-center md:text-left">
            <h2 class="font-display text-[38px] sm:text-[46px] md:text-[52px] text-white leading-[1.05] tracking-[0.02em] mb-3">
              READY TO CARRY<br>YOUR WORLD?
            </h2>
            <p class="text-[14px] text-brand-green-light leading-[1.7] max-w-md mx-auto md:mx-0">
              Explore our full collection of premium bags designed to keep up with your most ambitious days.
            </p>
          </div>
          <div class="flex flex-col gap-3 shrink-0 w-full md:w-auto">
            <a routerLink="/products"
               class="bg-brand-gold text-brand-green px-7 md:px-8 py-[13px] md:py-[14px] rounded-lg font-sans text-[14px] font-bold no-underline text-center hover:brightness-105 transition-all duration-200">
              Shop All Products
            </a>
            <a routerLink="/products"
               class="border border-white/30 text-white px-7 md:px-8 py-[12px] md:py-[13px] rounded-lg font-sans text-[14px] font-semibold no-underline text-center hover:bg-white/10 transition-all duration-200">
              View New Arrivals &rarr;
            </a>
          </div>
        </div>
      </div>
    </section>

  `,
})
export class AboutComponent {

  stats = [
    { num: '2018', lbl: 'Founded' },
    { num: '50K+', lbl: 'Happy Customers' },
    { num: '40+',  lbl: 'Countries Shipped' },
    { num: '4.8★', lbl: 'Average Rating' },
  ];

  values = [
    {
      title: 'Uncompromising Quality',
      text: 'Every bag passes a 42-point quality check before it leaves our workshop. We refuse to ship anything we wouldn\'t carry ourselves.',
      bg: '#1c3829', vb: '0 0 24 24',
      icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
    },
    {
      title: 'Purposeful Design',
      text: 'Form follows function. Every pocket, strap, and panel is placed with intent — solving real problems for real people.',
      bg: '#d4a853', vb: '0 0 24 24',
      icon: 'M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5',
    },
    {
      title: 'Built to Last',
      text: 'We use military-spec fabrics and YKK zippers rated for 10,000+ cycles. Buy once, use forever.',
      bg: '#7ba3be', vb: '0 0 24 24',
      icon: 'M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z',
    },
    {
      title: 'Planet Conscious',
      text: 'Recycled linings, water-based dyes, and carbon-offset shipping on every order. Good for you, better for the planet.',
      bg: '#5a8a6a', vb: '0 0 24 24',
      icon: 'M12 2a10 10 0 100 20A10 10 0 0012 2zM2 12h20M12 2a15.3 15.3 0 010 20M12 2a15.3 15.3 0 000 20',
    },
  ];

  craftFeatures = [
    {
      title: '1000D Cordura® Nylon Shell',
      text: 'Tear-resistant outer shell used in military field equipment.',
      icon: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
    },
    {
      title: 'YKK AquaGuard® Zippers',
      text: 'Water-resistant zippers rated for 10,000 open/close cycles.',
      icon: 'M18 8h1a4 4 0 010 8h-1M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8zM6 1v3M10 1v3M14 1v3',
    },
    {
      title: 'Ergonomic Back System',
      text: 'Contoured foam panels with ventilation channels for all-day wear.',
      icon: 'M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z',
    },
    {
      title: '2-Year Warranty, Always',
      text: 'If it breaks under normal use, we fix or replace it. No questions asked.',
      icon: 'M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z',
    },
  ];

  team = [
    {
      name: 'James Harlow',
      role: 'Founder & CEO',
      img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=480&fit=crop&auto=format&q=80',
    },
    {
      name: 'Mia Chen',
      role: 'Head of Design',
      img: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=480&fit=crop&auto=format&q=80',
    },
    {
      name: 'Carlos Reyes',
      role: 'Lead Engineer',
      img: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=480&fit=crop&auto=format&q=80',
    },
    {
      name: 'Sophie Laurent',
      role: 'Head of Sustainability',
      img: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=480&fit=crop&auto=format&q=80',
    },
  ];

  constructor(private titleService: Title, private metaService: Meta) {
    this.titleService.setTitle('About Us | RIDGED Premium Backpacks');
    this.metaService.updateTag({ name: 'description', content: 'Learn about RIDGED — premium bags built for modern explorers. Our story, values, craftsmanship, and the team behind every bag.' });
    this.metaService.updateTag({ property: 'og:title', content: 'About RIDGED | Crafted With Purpose' });
  }
}
