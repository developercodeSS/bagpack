import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { Title, Meta } from '@angular/platform-browser';
import { BlogService, BlogPost } from '../../shared/services/blog.service';

@Component({
  selector: 'app-blog-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    @if (post()) {
      <!-- Hero Image -->
      <div class="relative w-full overflow-hidden bg-brand-green" style="height: clamp(320px, 55vh, 600px);">
        <img
          [src]="post()!.heroImage"
          [alt]="post()!.title"
          class="w-full h-full object-cover"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-brand-green/80 via-brand-green/20 to-transparent"></div>

        <!-- Breadcrumb -->
        <div class="absolute top-6 left-0 right-0">
          <div class="max-w-container mx-auto px-4 sm:px-6">
            <nav class="flex items-center gap-2 font-sans text-xs text-white/70">
              <a routerLink="/home" class="hover:text-white transition-colors">Home</a>
              <span>/</span>
              <a routerLink="/blog" class="hover:text-white transition-colors">Journal</a>
              <span>/</span>
              <span class="text-white/50 truncate max-w-[200px]">{{ post()!.title }}</span>
            </nav>
          </div>
        </div>

        <!-- Hero Text -->
        <div class="absolute bottom-0 left-0 right-0 pb-10 pt-16">
          <div class="max-w-container mx-auto px-4 sm:px-6">
            <div class="max-w-3xl">
              <span class="inline-block bg-brand-gold text-brand-green font-sans text-[10px] font-bold tracking-[0.18em] uppercase px-3 py-1.5 mb-4">
                {{ post()!.category }}
              </span>
              <h1 class="font-display text-4xl sm:text-5xl md:text-6xl text-white leading-tight">
                {{ post()!.title }}
              </h1>
            </div>
          </div>
        </div>
      </div>

      <!-- Article Meta Bar -->
      <div class="bg-white border-b border-brand-border">
        <div class="max-w-container mx-auto px-4 sm:px-6">
          <div class="flex flex-wrap items-center justify-between gap-4 py-4">
            <!-- Author -->
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-full bg-brand-green flex items-center justify-center text-brand-cream font-sans text-sm font-bold shrink-0">
                {{ post()!.authorInitials }}
              </div>
              <div>
                <p class="font-sans text-sm font-semibold text-brand-green">{{ post()!.author }}</p>
                <p class="font-sans text-xs text-brand-green/50">{{ post()!.date }} · {{ post()!.readTime }}</p>
              </div>
            </div>
            <!-- Tags + Share -->
            <div class="flex items-center gap-2 flex-wrap">
              @for (tag of post()!.tags; track tag) {
                <span class="px-3 py-1 bg-brand-tint border border-brand-border font-sans text-[11px] text-brand-green/70">
                  {{ tag }}
                </span>
              }
              <div class="ml-2 flex items-center gap-2">
                <span class="font-sans text-xs text-brand-green/40">Share:</span>
                <button class="w-8 h-8 border border-brand-border flex items-center justify-center text-brand-green/50 hover:bg-brand-green hover:text-brand-cream hover:border-brand-green transition-all">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/></svg>
                </button>
                <button class="w-8 h-8 border border-brand-border flex items-center justify-center text-brand-green/50 hover:bg-brand-green hover:text-brand-cream hover:border-brand-green transition-all">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z"/></svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Article Content -->
      <div class="bg-brand-cream">
        <div class="max-w-container mx-auto px-4 sm:px-6 py-12 md:py-16">
          <div class="grid lg:grid-cols-[1fr_300px] gap-12 xl:gap-16">

            <!-- Main Content -->
            <article class="min-w-0">
              <!-- Excerpt / Lead -->
              <p class="font-sans text-lg md:text-xl text-brand-green/80 leading-relaxed mb-10 pb-10 border-b border-brand-border font-medium">
                {{ post()!.excerpt }}
              </p>

              <!-- Body Sections -->
              <div class="prose-content space-y-6">
                @for (section of post()!.content; track $index) {

                  @if (section.type === 'paragraph') {
                    <p class="font-sans text-base text-brand-green/75 leading-[1.85] mb-0">
                      {{ section.text }}
                    </p>
                  }

                  @if (section.type === 'heading') {
                    <h2 class="font-display text-3xl md:text-4xl text-brand-green mt-10 mb-2 leading-tight">
                      {{ section.text }}
                    </h2>
                  }

                  @if (section.type === 'quote') {
                    <blockquote class="my-10 pl-6 border-l-4 border-brand-gold">
                      <p class="font-display text-2xl md:text-3xl text-brand-green leading-snug italic">
                        "{{ section.text }}"
                      </p>
                    </blockquote>
                  }

                  @if (section.type === 'list') {
                    <ul class="space-y-2 my-2">
                      @for (item of section.items; track item) {
                        <li class="flex items-start gap-3 font-sans text-base text-brand-green/75">
                          <span class="mt-2 w-1.5 h-1.5 rounded-full bg-brand-gold shrink-0"></span>
                          {{ item }}
                        </li>
                      }
                    </ul>
                  }

                  @if (section.type === 'image') {
                    <figure class="my-10">
                      <img
                        [src]="section.src"
                        [alt]="section.caption"
                        class="w-full object-cover"
                        style="max-height: 480px;"
                      />
                      @if (section.caption) {
                        <figcaption class="mt-3 font-sans text-xs text-brand-green/45 text-center italic">
                          {{ section.caption }}
                        </figcaption>
                      }
                    </figure>
                  }

                }
              </div>

              <!-- Author Bio -->
              <div class="mt-14 pt-10 border-t border-brand-border">
                <div class="flex gap-5 items-start bg-white border border-brand-border p-6">
                  <div class="w-14 h-14 rounded-full bg-brand-green flex items-center justify-center text-brand-cream font-sans text-lg font-bold shrink-0">
                    {{ post()!.authorInitials }}
                  </div>
                  <div>
                    <p class="font-sans text-xs font-bold tracking-[0.15em] uppercase text-brand-gold mb-1">About the Author</p>
                    <h3 class="font-display text-2xl text-brand-green mb-2">{{ post()!.author }}</h3>
                    <p class="font-sans text-sm text-brand-green/65 leading-relaxed">{{ post()!.authorBio }}</p>
                  </div>
                </div>
              </div>

              <!-- Navigation: prev / next -->
              <div class="mt-10 grid grid-cols-2 gap-4">
                @if (prevPost()) {
                  <a [routerLink]="['/blog', prevPost()!.id]"
                     class="group flex flex-col gap-1 border border-brand-border bg-white p-5 hover:border-brand-green/40 hover:shadow-md transition-all">
                    <span class="font-sans text-[10px] text-brand-green/40 tracking-[0.15em] uppercase flex items-center gap-1">
                      <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M10 4L6 8L10 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
                      Previous
                    </span>
                    <span class="font-display text-lg text-brand-green leading-snug group-hover:text-brand-green-dark transition-colors line-clamp-2">
                      {{ prevPost()!.title }}
                    </span>
                  </a>
                } @else {
                  <div></div>
                }
                @if (nextPost()) {
                  <a [routerLink]="['/blog', nextPost()!.id]"
                     class="group flex flex-col gap-1 border border-brand-border bg-white p-5 hover:border-brand-green/40 hover:shadow-md transition-all text-right">
                    <span class="font-sans text-[10px] text-brand-green/40 tracking-[0.15em] uppercase flex items-center gap-1 justify-end">
                      Next
                      <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M6 4L10 8L6 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
                    </span>
                    <span class="font-display text-lg text-brand-green leading-snug group-hover:text-brand-green-dark transition-colors line-clamp-2">
                      {{ nextPost()!.title }}
                    </span>
                  </a>
                }
              </div>
            </article>

            <!-- Sidebar -->
            <aside class="hidden lg:block">
              <div class="sticky top-24 space-y-8">

                <!-- Back to Journal -->
                <a routerLink="/blog"
                   class="flex items-center gap-2 font-sans text-sm font-semibold text-brand-green hover:gap-3 transition-all group">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M10 4L6 8L10 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                  Back to Journal
                </a>

                <!-- Related Posts -->
                <div>
                  <h3 class="font-sans text-xs font-bold tracking-[0.2em] uppercase text-brand-green/40 mb-4">Related Articles</h3>
                  <div class="space-y-4">
                    @for (related of relatedPosts(); track related.id) {
                      <a [routerLink]="['/blog', related.id]"
                         class="group flex gap-3 items-start hover:opacity-90 transition-opacity">
                        <img [src]="related.image" [alt]="related.title"
                             class="w-16 h-16 object-cover shrink-0 border border-brand-border"/>
                        <div>
                          <span class="font-sans text-[10px] font-bold tracking-wide uppercase text-brand-gold">{{ related.category }}</span>
                          <h4 class="font-sans text-sm font-semibold text-brand-green leading-snug group-hover:text-brand-green-dark transition-colors line-clamp-2 mt-0.5">
                            {{ related.title }}
                          </h4>
                          <p class="font-sans text-xs text-brand-green/40 mt-1">{{ related.readTime }}</p>
                        </div>
                      </a>
                    }
                  </div>
                </div>

                <!-- Tags -->
                <div>
                  <h3 class="font-sans text-xs font-bold tracking-[0.2em] uppercase text-brand-green/40 mb-3">Tags</h3>
                  <div class="flex flex-wrap gap-2">
                    @for (tag of post()!.tags; track tag) {
                      <span class="px-3 py-1.5 bg-white border border-brand-border font-sans text-xs text-brand-green/65 hover:border-brand-green/30 transition-colors cursor-default">
                        {{ tag }}
                      </span>
                    }
                  </div>
                </div>

                <!-- Newsletter mini -->
                <div class="bg-brand-green p-6">
                  <p class="font-sans text-[10px] font-bold tracking-[0.18em] uppercase text-brand-gold mb-2">Stay Rooted</p>
                  <h4 class="font-display text-2xl text-brand-cream mb-3 leading-tight">Never Miss a Story</h4>
                  <div class="flex flex-col gap-2">
                    <input type="email" placeholder="your@email.com"
                      class="px-4 py-2.5 bg-white/10 border border-brand-cream/20 text-brand-cream placeholder-brand-cream/30 font-sans text-xs outline-none focus:border-brand-gold transition-all w-full"/>
                    <button class="w-full py-2.5 bg-brand-gold text-brand-green font-sans text-xs font-bold tracking-wide hover:bg-brand-gold/90 transition-colors">
                      Subscribe
                    </button>
                  </div>
                </div>

              </div>
            </aside>

          </div>
        </div>
      </div>

      <!-- Related Posts (mobile) -->
      <div class="lg:hidden bg-white border-t border-brand-border">
        <div class="max-w-container mx-auto px-4 sm:px-6 py-10">
          <h3 class="font-sans text-xs font-bold tracking-[0.2em] uppercase text-brand-green/40 mb-6">Related Articles</h3>
          <div class="grid sm:grid-cols-3 gap-5">
            @for (related of relatedPosts(); track related.id) {
              <a [routerLink]="['/blog', related.id]"
                 class="group flex flex-col gap-3 hover:opacity-90 transition-opacity">
                <img [src]="related.image" [alt]="related.title"
                     class="w-full h-40 object-cover border border-brand-border"/>
                <div>
                  <span class="font-sans text-[10px] font-bold tracking-wide uppercase text-brand-gold">{{ related.category }}</span>
                  <h4 class="font-sans text-sm font-semibold text-brand-green leading-snug group-hover:text-brand-green-dark transition-colors mt-0.5">
                    {{ related.title }}
                  </h4>
                </div>
              </a>
            }
          </div>
        </div>
      </div>

    } @else {
      <!-- 404 state -->
      <div class="bg-brand-cream min-h-[60vh] flex items-center justify-center">
        <div class="text-center px-4">
          <h2 class="font-display text-5xl text-brand-green mb-3">Article Not Found</h2>
          <p class="font-sans text-sm text-brand-green/50 mb-6">This post may have moved or been removed.</p>
          <a routerLink="/blog" class="inline-block px-8 py-3.5 bg-brand-green text-brand-cream font-sans text-sm font-semibold hover:bg-brand-green-dark transition-colors">
            Back to Journal
          </a>
        </div>
      </div>
    }
  `,
})
export class BlogDetailComponent implements OnInit {
  post = signal<BlogPost | undefined>(undefined);
  prevPost = signal<BlogPost | undefined>(undefined);
  nextPost = signal<BlogPost | undefined>(undefined);
  relatedPosts = signal<BlogPost[]>([]);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private titleService: Title,
    private metaService: Meta,
    private blogService: BlogService,
  ) {}

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (!id) return;

      this.blogService.getBlogs().subscribe(allBlogs => {
        const found = allBlogs.find(p => p.id === id);
        this.post.set(found);

        if (found) {
          this.titleService.setTitle(`${found.title} — Our Journal`);
          this.metaService.updateTag({ name: 'description', content: found.excerpt });

          const idx = allBlogs.findIndex(p => p.id === found.id);
          this.prevPost.set(idx > 0 ? allBlogs[idx - 1] : undefined);
          this.nextPost.set(idx < allBlogs.length - 1 ? allBlogs[idx + 1] : undefined);

          // Related: same category, exclude current, max 3
          const related = allBlogs.filter(p => p.id !== found.id && p.category === found.category).slice(0, 3);
          // Fill with any posts if not enough
          if (related.length < 3) {
            const extras = allBlogs.filter(p => p.id !== found.id && p.category !== found.category);
            related.push(...extras.slice(0, 3 - related.length));
          }
          this.relatedPosts.set(related);

          if (typeof window !== 'undefined') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }
      });
    });
  }
}
