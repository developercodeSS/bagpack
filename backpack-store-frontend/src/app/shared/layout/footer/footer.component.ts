import { Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [],
  template: `
    <footer class="bg-brand-cream font-sans border-t border-brand-border">

      <!-- Subscribe Section -->
      <div class="max-w-container mx-auto px-4 sm:px-6 md:px-10 py-8 md:py-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-brand-border">
        <h2 class="font-display text-[40px] sm:text-[52px] md:text-[64px] leading-none tracking-wide text-brand-green uppercase text-center sm:text-left">Subscribe Us</h2>
        <a href="#" class="w-12 h-12 md:w-14 md:h-14 rounded-full border-2 border-brand-green flex items-center justify-center text-brand-green hover:bg-brand-green hover:text-white transition-all duration-200 shrink-0">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M7 17L17 7M17 7H7M17 7v10"/>
          </svg>
        </a>
      </div>

      <!-- Main Footer Body -->
      <div class="max-w-container mx-auto px-4 sm:px-6 md:px-10 py-8 md:py-12 grid grid-cols-1 md:grid-cols-[auto_1fr] gap-10 md:gap-20 items-start">

        <!-- Link Columns -->
        <div class="flex flex-col sm:flex-row gap-8 sm:gap-10 md:gap-16">
          <div>
            <h4 class="text-[13px] font-semibold text-brand-green mb-4 md:mb-5 tracking-[0.01em]">Help &amp; Information</h4>
            <ul class="flex flex-col gap-2 md:gap-2.5 list-none">
              <li><a href="#" class="text-[13px] text-[#888] no-underline transition-colors duration-200 hover:text-brand-green">Pagination</a></li>
              <li><a href="#" class="text-[13px] text-[#888] no-underline transition-colors duration-200 hover:text-brand-green">Terms &amp; Condition</a></li>
              <li><a href="#" class="text-[13px] text-[#888] no-underline transition-colors duration-200 hover:text-brand-green">Accessories</a></li>
              <li><a href="#" class="text-[13px] text-[#888] no-underline transition-colors duration-200 hover:text-brand-green">Term of Use</a></li>
              <li><a href="#" class="text-[13px] text-[#888] no-underline transition-colors duration-200 hover:text-brand-green">Pagination</a></li>
            </ul>
          </div>

          <div>
            <h4 class="text-[13px] font-semibold text-brand-green mb-4 md:mb-5 tracking-[0.01em]">About Us</h4>
            <ul class="flex flex-col gap-2 md:gap-2.5 list-none">
              <li><a href="#" class="text-[13px] text-[#888] no-underline transition-colors duration-200 hover:text-brand-green">Help Center</a></li>
              <li><a href="#" class="text-[13px] text-[#888] no-underline transition-colors duration-200 hover:text-brand-green">Address Store</a></li>
              <li><a href="#" class="text-[13px] text-[#888] no-underline transition-colors duration-200 hover:text-brand-green">Privacy Policy</a></li>
              <li><a href="#" class="text-[13px] text-[#888] no-underline transition-colors duration-200 hover:text-brand-green">Recovery &amp; Amplifiers</a></li>
              <li><a href="#" class="text-[13px] text-[#888] no-underline transition-colors duration-200 hover:text-brand-green">Craftmasters</a></li>
            </ul>
          </div>
        </div>

        <!-- FAQ Column -->
        <div>
          <h4 class="text-[14px] md:text-[15px] font-semibold text-brand-green leading-snug mb-5 md:mb-6 max-w-xs">
            Maybe Your Question Is Have Been<br>Answered, Check This Out.
          </h4>
          <div class="flex flex-col">
            <a href="#" class="flex items-center justify-between py-[12px] md:py-[13px] border-b border-brand-border no-underline text-[#555] text-[13px] transition-colors duration-200 hover:text-brand-green group">
              <span>What is RIDGED Soft</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="transition-transform duration-200 group-hover:translate-x-1 shrink-0"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </a>
            <a href="#" class="flex items-center justify-between py-[12px] md:py-[13px] border-b border-brand-border no-underline text-[#555] text-[13px] transition-colors duration-200 hover:text-brand-green group">
              <span>How can I get service from Ridged Soft</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="transition-transform duration-200 group-hover:translate-x-1 shrink-0"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </a>
            <a href="#" class="flex items-center justify-between py-[12px] md:py-[13px] border-b border-brand-border no-underline text-[#555] text-[13px] transition-colors duration-200 hover:text-brand-green group">
              <span>What kind of service will I get</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="transition-transform duration-200 group-hover:translate-x-1 shrink-0"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </a>
          </div>
        </div>

      </div>

      <!-- Footer Bar -->
      <div class="border-t border-brand-border">
        <div class="max-w-container mx-auto px-4 sm:px-6 md:px-10 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-6">

          <div class="flex gap-4 md:gap-5 flex-wrap justify-center">
            <a href="#" class="text-[12px] text-[#888] no-underline transition-colors duration-200 hover:text-brand-green">Terms</a>
            <a href="#" class="text-[12px] text-[#888] no-underline transition-colors duration-200 hover:text-brand-green">Privacy</a>
            <a href="#" class="text-[12px] text-[#888] no-underline transition-colors duration-200 hover:text-brand-green">Cookies</a>
            <a href="#" class="text-[12px] text-[#888] no-underline transition-colors duration-200 hover:text-brand-green">Legal</a>
            <a href="#" class="text-[12px] text-[#888] no-underline transition-colors duration-200 hover:text-brand-green">Results</a>
          </div>

          <p class="text-[12px] text-[#888] text-center order-last sm:order-none">&copy; 2024 Copyright By Saralau - RIDGED</p>

          <div class="flex gap-2 items-center">
            <a href="#" title="YouTube"  class="w-[28px] h-[28px] md:w-[30px] md:h-[30px] rounded-md bg-brand-cream-dark flex items-center justify-center text-[#666] no-underline transition-all duration-200 hover:bg-brand-green hover:text-white">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M22.54 6.42a2.78 2.78 0 00-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 001.46 6.42 29 29 0 001 12a29 29 0 00.46 5.58 2.78 2.78 0 001.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 001.95-1.96A29 29 0 0023 12a29 29 0 00-.46-5.58zM9.75 15.02V8.98L15.5 12l-5.75 3.02z"/></svg>
            </a>
            <a href="#" title="Google"   class="w-[28px] h-[28px] md:w-[30px] md:h-[30px] rounded-md bg-brand-cream-dark flex items-center justify-center text-[#666] no-underline transition-all duration-200 hover:bg-brand-green hover:text-white">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M21.35 11.1H12v2.8h5.35C16.83 16.3 14.63 18 12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.49 0 2.84.55 3.87 1.45l2.1-2.1A9.96 9.96 0 0012 3C6.48 3 2 7.48 2 13s4.48 10 10 10c5.52 0 10-4.48 10-10 0-.66-.07-1.3-.19-1.9H21.35z"/></svg>
            </a>
            <a href="#" title="LinkedIn" class="w-[28px] h-[28px] md:w-[30px] md:h-[30px] rounded-md bg-brand-cream-dark flex items-center justify-center text-[#666] no-underline transition-all duration-200 hover:bg-brand-green hover:text-white">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/></svg>
            </a>
            <a href="#" title="Facebook" class="w-[28px] h-[28px] md:w-[30px] md:h-[30px] rounded-md bg-brand-cream-dark flex items-center justify-center text-[#666] no-underline transition-all duration-200 hover:bg-brand-green hover:text-white">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/></svg>
            </a>
          </div>

        </div>
      </div>

    </footer>
  `,
})
export class FooterComponent {}
