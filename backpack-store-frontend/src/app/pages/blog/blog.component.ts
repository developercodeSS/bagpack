import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Title, Meta } from '@angular/platform-browser';
import { BlogService, BlogPost } from '../../shared/services/blog.service';

@Component({
  selector: 'app-blog',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <!-- Hero -->
    <section class="bg-brand-green relative overflow-hidden">
      <div class="absolute inset-0 opacity-10">
        <div class="absolute top-0 right-0 w-96 h-96 rounded-full bg-brand-gold blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>
        <div class="absolute bottom-0 left-0 w-64 h-64 rounded-full bg-brand-green-light blur-2xl transform -translate-x-1/3 translate-y-1/3"></div>
      </div>
      <div class="max-w-container mx-auto px-4 sm:px-6 py-20 md:py-28 relative">
        <div class="max-w-xl">
          <span class="inline-block text-brand-gold font-sans text-xs tracking-[0.2em] uppercase mb-4">Rooted in Knowledge</span>
          <h1 class="font-display text-6xl md:text-8xl text-brand-cream leading-none mb-5">Our<br>Journal</h1>
          <p class="text-brand-cream/70 font-sans text-base md:text-lg leading-relaxed max-w-md">
            Explore the world of herbal wellness — from ancient wisdom to modern rituals. Stories, guides, and recipes crafted with care.
          </p>
        </div>
      </div>
      <div class="absolute bottom-0 right-0 w-72 h-72 opacity-5">
        <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="100" cy="100" r="80" stroke="#d4a853" stroke-width="1"/>
          <circle cx="100" cy="100" r="55" stroke="#d4a853" stroke-width="1"/>
          <circle cx="100" cy="100" r="30" stroke="#d4a853" stroke-width="1"/>
          <line x1="20" y1="100" x2="180" y2="100" stroke="#d4a853" stroke-width="1"/>
          <line x1="100" y1="20" x2="100" y2="180" stroke="#d4a853" stroke-width="1"/>
        </svg>
      </div>
    </section>

    <!-- Category Filter -->
    <section class="bg-brand-cream-dark border-b border-brand-border sticky top-0 z-20">
      <div class="max-w-container mx-auto px-4 sm:px-6">
        <div class="flex items-center gap-1 overflow-x-auto py-1">
          @for (cat of categories; track cat) {
            <button
              (click)="setCategory(cat)"
              [class]="activeCategory() === cat
                ? 'shrink-0 px-5 py-3 font-sans text-sm font-semibold bg-brand-green text-brand-cream transition-all'
                : 'shrink-0 px-5 py-3 font-sans text-sm text-brand-green/70 hover:text-brand-green hover:bg-brand-cream transition-all'"
            >{{ cat }}</button>
          }
        </div>
      </div>
    </section>

    <main class="bg-brand-cream min-h-screen">
      <div class="max-w-container mx-auto px-4 sm:px-6 py-12 md:py-16">

        <!-- Featured Post -->
        @if (featuredPost()) {
          <article class="mb-16 group cursor-pointer" [routerLink]="['/blog', featuredPost()!.id]">
            <div class="grid md:grid-cols-5 gap-0 border border-brand-border bg-white overflow-hidden hover:shadow-xl transition-shadow duration-300">
              <!-- Image -->
              <div class="md:col-span-3 relative overflow-hidden min-h-[280px] md:min-h-[420px]">
                <img
                  [src]="featuredPost()!.heroImage"
                  [alt]="featuredPost()!.title"
                  class="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div class="absolute inset-0 bg-brand-green/10 group-hover:bg-brand-green/20 transition-all duration-500"></div>
                <div class="absolute top-4 left-4">
                  <span class="inline-block bg-brand-gold text-brand-green font-sans text-[10px] font-bold tracking-[0.15em] uppercase px-3 py-1.5">
                    Featured
                  </span>
                </div>
              </div>
              <!-- Content -->
              <div class="md:col-span-2 p-8 md:p-10 flex flex-col justify-between bg-white">
                <div>
                  <span class="inline-block text-brand-gold font-sans text-[11px] font-semibold tracking-[0.15em] uppercase mb-4">
                    {{ featuredPost()!.category }}
                  </span>
                  <h2 class="font-display text-4xl md:text-5xl text-brand-green leading-tight mb-4 group-hover:text-brand-green-dark transition-colors">
                    {{ featuredPost()!.title }}
                  </h2>
                  <p class="text-brand-green/65 font-sans text-sm leading-relaxed mb-6">
                    {{ featuredPost()!.excerpt }}
                  </p>
                </div>
                <div>
                  <div class="flex items-center gap-3 mb-6 pb-6 border-b border-brand-border">
                    <div class="w-9 h-9 rounded-full bg-brand-green flex items-center justify-center text-brand-cream font-sans text-xs font-bold">
                      {{ featuredPost()!.authorInitials }}
                    </div>
                    <div>
                      <p class="font-sans text-xs font-semibold text-brand-green">{{ featuredPost()!.author }}</p>
                      <p class="font-sans text-xs text-brand-green/50">{{ featuredPost()!.date }} · {{ featuredPost()!.readTime }}</p>
                    </div>
                  </div>
                  <span class="inline-flex items-center gap-2 font-sans text-sm font-semibold text-brand-green group-hover:gap-3 transition-all">
                    Read Full Article
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M3 8H13M9 4L13 8L9 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                  </span>
                </div>
              </div>
            </div>
          </article>
        }

        <!-- Section Label -->
        <div class="flex items-center gap-4 mb-8">
          <span class="font-sans text-xs font-semibold tracking-[0.2em] uppercase text-brand-green/50">
            {{ activeCategory() === 'All' ? 'Latest Posts' : activeCategory() }}
          </span>
          <div class="flex-1 h-px bg-brand-border"></div>
          <span class="font-sans text-xs text-brand-green/40">{{ filteredPosts().length }} articles</span>
        </div>

        <!-- Posts Grid -->
        <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 mb-14">
          @for (post of paginatedPosts(); track post.id) {
            <article
              class="group flex flex-col bg-white border border-brand-border hover:border-brand-green/30 hover:shadow-lg transition-all duration-300 cursor-pointer"
              [routerLink]="['/blog', post.id]"
            >
              <!-- Image -->
              <div class="relative overflow-hidden h-52">
                <img
                  [src]="post.image"
                  [alt]="post.title"
                  class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div class="absolute inset-0 bg-brand-green/0 group-hover:bg-brand-green/10 transition-all duration-400"></div>
                <div class="absolute top-3 left-3">
                  <span class="inline-block bg-white/90 backdrop-blur-sm text-brand-green font-sans text-[10px] font-bold tracking-[0.12em] uppercase px-2.5 py-1">
                    {{ post.category }}
                  </span>
                </div>
              </div>
              <!-- Content -->
              <div class="p-6 flex flex-col flex-1">
                <h3 class="font-display text-2xl text-brand-green leading-tight mb-3 group-hover:text-brand-green-dark transition-colors">
                  {{ post.title }}
                </h3>
                <p class="font-sans text-sm text-brand-green/60 leading-relaxed mb-5 flex-1">
                  {{ post.excerpt }}
                </p>
                <div class="flex items-center justify-between pt-4 border-t border-brand-border">
                  <div class="flex items-center gap-2">
                    <div class="w-7 h-7 rounded-full bg-brand-tint border border-brand-border flex items-center justify-center font-sans text-[10px] font-bold text-brand-green">
                      {{ post.authorInitials }}
                    </div>
                    <span class="font-sans text-xs text-brand-green/50">{{ post.author }}</span>
                  </div>
                  <div class="flex items-center gap-2 text-brand-green/40 font-sans text-xs">
                    <span>{{ post.date }}</span>
                    <span>·</span>
                    <span>{{ post.readTime }}</span>
                  </div>
                </div>
              </div>
            </article>
          }
        </div>

        <!-- Pagination -->
        @if (totalPages() > 1) {
          <div class="flex items-center justify-center gap-2 mb-16">
            <button (click)="prevPage()" [disabled]="currentPage() === 1"
              class="w-10 h-10 border border-brand-border flex items-center justify-center text-brand-green/60 hover:bg-brand-green hover:text-brand-cream hover:border-brand-green disabled:opacity-30 disabled:cursor-not-allowed transition-all">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                <path d="M10 4L6 8L10 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
            @for (page of pageNumbers(); track page) {
              <button (click)="goToPage(page)"
                [class]="currentPage() === page
                  ? 'w-10 h-10 bg-brand-green text-brand-cream font-sans text-sm font-semibold transition-all'
                  : 'w-10 h-10 border border-brand-border text-brand-green/70 hover:bg-brand-cream font-sans text-sm transition-all'"
              >{{ page }}</button>
            }
            <button (click)="nextPage()" [disabled]="currentPage() === totalPages()"
              class="w-10 h-10 border border-brand-border flex items-center justify-center text-brand-green/60 hover:bg-brand-green hover:text-brand-cream hover:border-brand-green disabled:opacity-30 disabled:cursor-not-allowed transition-all">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                <path d="M6 4L10 8L6 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
          </div>
        }

      </div>

      <!-- Newsletter CTA -->
      <section class="bg-brand-green relative overflow-hidden">
        <div class="absolute inset-0">
          <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full border border-brand-gold/10"></div>
          <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full border border-brand-gold/10"></div>
        </div>
        <div class="max-w-container mx-auto px-4 sm:px-6 py-16 md:py-20 relative text-center">
          <span class="inline-block text-brand-gold font-sans text-xs tracking-[0.2em] uppercase mb-4">Stay Rooted</span>
          <h2 class="font-display text-5xl md:text-6xl text-brand-cream mb-4">Never Miss a Story</h2>
          <p class="text-brand-cream/60 font-sans text-sm md:text-base max-w-md mx-auto mb-8">
            Monthly dispatches on herbal wisdom, seasonal recipes, and wellness rituals — straight to your inbox.
          </p>
          <div class="flex flex-col sm:flex-row gap-0 max-w-md mx-auto">
            <input
              type="email"
              [(ngModel)]="newsletterEmail"
              placeholder="your@email.com"
              class="flex-1 px-5 py-3.5 bg-white/10 border border-brand-cream/20 text-brand-cream placeholder-brand-cream/30 font-sans text-sm outline-none focus:border-brand-gold transition-all"
            />
            <button class="px-7 py-3.5 bg-brand-gold text-brand-green font-sans text-sm font-bold tracking-wide hover:bg-brand-gold/90 transition-colors whitespace-nowrap">
              Subscribe
            </button>
          </div>
          <p class="text-brand-cream/30 font-sans text-xs mt-3">No spam. Unsubscribe anytime.</p>
        </div>
      </section>
    </main>
  `,
})
export class BlogComponent implements OnInit {
  categories = ['All', 'Wellness', 'Ingredients', 'Recipes', 'Lifestyle'];
  activeCategory = signal('All');
  currentPage = signal(1);
  postsPerPage = 6;
  newsletterEmail = '';

  allPosts = signal<BlogPost[]>([]);

  featuredPost = computed(() => this.allPosts().find(p => p.featured));

  filteredPosts = computed(() => {
    const cat = this.activeCategory();
    const posts = this.allPosts().filter(p => !p.featured);
    if (cat === 'All') return posts;
    return posts.filter(p => p.category === cat);
  });

  totalPages = computed(() => Math.ceil(this.filteredPosts().length / this.postsPerPage));
  pageNumbers = computed(() => Array.from({ length: this.totalPages() }, (_, i) => i + 1));

  paginatedPosts = computed(() => {
    const start = (this.currentPage() - 1) * this.postsPerPage;
    return this.filteredPosts().slice(start, start + this.postsPerPage);
  });

  constructor(
    private titleService: Title,
    private metaService: Meta,
    private blogService: BlogService
  ) {}

  ngOnInit() {
    this.titleService.setTitle('Our Journal — Herbal Wellness Blog');
    this.metaService.updateTag({ name: 'description', content: 'Explore the world of herbal wellness through our journal. Discover ingredient guides, wellness rituals, recipes, and lifestyle stories crafted with care.' });
    this.blogService.getBlogs().subscribe(posts => {
      this.allPosts.set(posts);
    });
  }

  setCategory(cat: string) {
    this.activeCategory.set(cat);
    this.currentPage.set(1);
  }

  goToPage(page: number) {
    this.currentPage.set(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  prevPage() { if (this.currentPage() > 1) this.currentPage.update(p => p - 1); }
  nextPage() { if (this.currentPage() < this.totalPages()) this.currentPage.update(p => p + 1); }
}
