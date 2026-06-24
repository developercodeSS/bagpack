import { Component, OnInit, AfterViewInit, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser, NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProductService, Product } from '../../shared/services/product.service';
import { BlogService, BlogPost } from '../../shared/services/blog.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [NgFor, NgIf, RouterLink],
  template: `

    <!-- ════ HERO BANNERS (SWIPER SLIDER) ════ -->
    <section class="relative bg-brand-green overflow-hidden">
      <div class="swiper hero-swiper">
        <div class="swiper-wrapper">
          <div class="swiper-slide relative bg-brand-green overflow-hidden" *ngFor="let slide of slides">
            <div class="max-w-container mx-auto px-4 sm:px-6 md:px-10 py-16 md:py-24 grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 items-center min-h-auto md:min-h-[520px] relative z-10">
              
              <!-- Left: Text -->
              <div class="relative z-10 text-center md:text-left">
                <p class="text-[11px] font-semibold text-brand-green-light tracking-[0.18em] uppercase mb-4 md:mb-5 flex items-center gap-3 justify-center md:justify-start
                           before:content-[''] before:w-9 before:h-[1.5px] before:bg-brand-green-light before:inline-block">
                  {{ slide.badge }}
                </p>
                <h1 class="font-display text-[52px] sm:text-[64px] md:text-[80px] leading-[0.9] text-white tracking-[0.02em] mb-5 md:mb-6">
                  {{ slide.titleLine1 }}<br>
                  {{ slide.titleLine2 }}<br>
                  <span [class.text-brand-gold]="slide.isGoldTitle" [class.text-white]="!slide.isGoldTitle">{{ slide.titleLine3 }}</span>
                </h1>
                <p class="text-[14px] md:text-[15px] text-brand-green-light leading-[1.75] max-w-[420px] mb-7 md:mb-8 mx-auto md:mx-0">
                  {{ slide.desc }}
                </p>
                <div class="flex gap-3 justify-center md:justify-start flex-wrap">
                  <a [routerLink]="slide.ctaLink"
                     class="inline-block bg-brand-gold text-brand-green px-6 md:px-7 py-[12px] md:py-[13px] rounded-lg font-sans text-[14px] font-bold no-underline hover:brightness-105 transition-all duration-200">
                    {{ slide.ctaText }} &rarr;
                  </a>
                  <a [routerLink]="slide.secondaryCtaLink"
                     class="inline-block border border-white/30 text-white px-6 md:px-7 py-[12px] md:py-[13px] rounded-lg font-sans text-[14px] font-semibold no-underline hover:bg-white/10 transition-all duration-200">
                    {{ slide.secondaryCtaText }}
                  </a>
                </div>
              </div>

              <!-- Right: Product image with floating badge -->
              <div class="relative flex justify-center items-center">
                <div class="w-[280px] h-[320px] sm:w-[360px] sm:h-[400px] md:w-[440px] md:h-[500px] rounded-[28px] overflow-hidden relative">
                  <img
                    [src]="slide.img"
                    [alt]="slide.titleLine1"
                    class="w-full h-full object-cover"
                  />
                  <div class="absolute inset-0 bg-gradient-to-t from-brand-green/60 to-transparent"></div>
                </div>
                <!-- Floating rating badge -->
                <div class="absolute -left-2 sm:-left-6 bottom-8 md:bottom-12 bg-white rounded-2xl px-4 md:px-6 py-3 md:py-4 shadow-xl z-10">
                  <p class="font-display text-[28px] md:text-[36px] text-brand-green leading-none">{{ slide.rating }}</p>
                  <p class="text-[11px] md:text-[12px] text-[#888] font-medium mt-0.5">{{ slide.ratingText }}</p>
                </div>
                <!-- Floating discount badge -->
                <div class="absolute -right-2 sm:-right-4 top-8 md:top-12 bg-brand-gold rounded-2xl px-4 py-3 shadow-xl z-10">
                  <p class="font-display text-[26px] md:text-[32px] text-white leading-none">{{ slide.discount }}</p>
                  <p class="text-[10px] md:text-[11px] font-bold text-white/80 tracking-wider">{{ slide.discountText }}</p>
                </div>
              </div>

            </div>
          </div>
        </div>
        
        <!-- Swiper Controls -->
        <div class="swiper-pagination"></div>
        <div class="swiper-button-prev"></div>
        <div class="swiper-button-next"></div>
      </div>

      <!-- Decorative arc -->
      <div class="absolute bottom-0 left-0 right-0 h-10 bg-brand-cream rounded-t-[60%] z-20"></div>
    </section>

    <!-- ════ LATEST COLLECTION ════ -->
    <section class="py-12 md:py-20 bg-white">
      <div class="max-w-container mx-auto px-4 sm:px-6 md:px-10">

        <div class="mb-8 md:mb-10">
          <h2 class="font-display text-[36px] md:text-[52px] tracking-[0.04em] text-[#111] leading-none mb-2">LATEST COLLECTION</h2>
          <p class="font-sans text-[13.5px] md:text-[14px] text-[#888] max-w-[480px]">
            Shop our stylish backpack collection, featuring trendy designs, versatile styles, and exceptional quality for every adventure.
          </p>
        </div>

        <!-- Skeleton for Collections -->
        <div *ngIf="loadingCollections" class="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-5 animate-pulse">
          <div *ngFor="let dummy of [1, 2, 3]" class="bg-[#f0ebe4]/60 rounded-[16px] aspect-[3/4] md:aspect-[4/5]"></div>
        </div>

        <div *ngIf="!loadingCollections" class="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-5">
          <div *ngFor="let c of collections"
               class="relative rounded-[16px] overflow-hidden group cursor-pointer"
               [routerLink]="['/products']"
               [queryParams]="{ category: c.name.toLowerCase() }">
            <div class="aspect-[3/4] md:aspect-[4/5] overflow-hidden">
              <img [src]="c.img" [alt]="c.label"
                   class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"/>
            </div>
            <div class="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
            <!-- Show More button at bottom -->
            <div class="absolute bottom-4 left-0 right-0 flex justify-center">
              <span class="bg-white/90 text-[#111] font-sans text-[12px] font-semibold px-5 py-2 rounded-full backdrop-blur-sm
                           transition-all duration-200 group-hover:bg-white group-hover:shadow-lg">
                Show More
              </span>
            </div>
          </div>
        </div>

      </div>
    </section>

    <!-- ════ FIND THE BACKPACK ════ -->
    <section class="py-12 md:py-20 bg-brand-cream">
      <div class="max-w-container mx-auto px-4 sm:px-6 md:px-10">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 items-center">

          <!-- Left: Text + small products -->
          <div>
            <h2 class="font-display text-[44px] md:text-[60px] lg:text-[72px] leading-[0.9] tracking-[0.02em] text-[#111] mb-5">
              FIND THE<br>BACKPACK OF<br>YOUR CHOICE
            </h2>
            <p class="font-sans text-[13.5px] text-[#777] leading-[1.75] mb-7 max-w-[380px]">
              Experience the benefits of the top drink for health — combining superior energy boost with wellness enhancing for optimal performance.
            </p>
            <a routerLink="/products"
               class="inline-flex items-center gap-2 border border-[#111] text-[#111] font-sans text-[13px] font-semibold px-6 py-3 rounded-full no-underline transition-all duration-200 hover:bg-[#111] hover:text-white mb-8">
              Explore More
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </a>

            <!-- Skeletons for Pick Products -->
            <div *ngIf="loadingProducts" class="grid grid-cols-2 gap-4 animate-pulse">
              <div *ngFor="let dummy of [1, 2]" class="bg-white rounded-[14px] overflow-hidden p-0 border border-brand-border/40">
                <div class="aspect-square bg-[#f0ebe4]/60 w-full"></div>
                <div class="p-3 flex flex-col gap-2">
                  <div class="h-3 bg-[#f0ebe4]/60 rounded w-3/4"></div>
                  <div class="h-3 bg-[#f0ebe4]/60 rounded w-1/2"></div>
                </div>
              </div>
            </div>

            <!-- 2 small product thumbnails -->
            <div *ngIf="!loadingProducts" class="grid grid-cols-2 gap-4">
              <div *ngFor="let p of pickProducts"
                   [routerLink]="['/product']" [queryParams]="{ id: p.id }"
                   class="bg-white rounded-[14px] overflow-hidden cursor-pointer transition-all duration-200 hover:shadow-md hover:-translate-y-1">
                <div class="aspect-square overflow-hidden">
                  <img [src]="p.img" [alt]="p.name" class="w-full h-full object-cover"/>
                </div>
                <div class="p-3">
                  <p class="font-sans text-[12px] font-semibold text-[#111] mb-1 truncate">{{p.name}}</p>
                  <p class="font-sans text-[12px] text-brand-green font-bold">from \${{p.price}}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Right: Large lifestyle image -->
          <div class="relative">
            <div class="rounded-[20px] overflow-hidden aspect-[3/4] md:aspect-auto md:h-[600px]">
              <img
                src="https://images.unsplash.com/photo-1622560480654-d96214fdc887?w=700&auto=format&q=85"
                alt="Woman wearing backpack"
                class="w-full h-full object-cover object-top"
              />
            </div>
          </div>

        </div>
      </div>
    </section>

    <!-- ════ ALL PRODUCTS AVAILABLE ════ -->
    <!-- <section class="py-12 md:py-20 bg-white">
      <div class="max-w-container mx-auto px-4 sm:px-6 md:px-10">

        <div class="flex flex-col md:flex-row md:items-end md:justify-between mb-8 md:mb-10 gap-3">
          <h2 class="font-display text-[36px] md:text-[52px] tracking-[0.04em] text-[#111] leading-none">ALL PRODUCTS<br>AVAILABLE</h2>
          <p class="font-sans text-[12.5px] text-[#aaa] md:text-right max-w-[200px]">We produce limitedly only 3000 units worldwide</p>
        </div>

        <div *ngIf="loadingProducts" class="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6 animate-pulse">
          <div *ngFor="let dummy of [1, 2, 3, 4, 5, 6]" class="p-0">
            <div class="rounded-[14px] md:rounded-[16px] overflow-hidden bg-[#f0ebe4]/60 aspect-square mb-3"></div>
            <div class="h-3.5 bg-[#f0ebe4]/60 rounded w-3/4 mb-2"></div>
            <div class="h-2.5 bg-[#f0ebe4]/60 rounded w-1/3 mb-2"></div>
            <div class="h-3 bg-[#f0ebe4]/60 rounded w-1/4"></div>
          </div>
        </div>

        <div *ngIf="!loadingProducts" class="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
          <div *ngFor="let p of allProducts"
               [routerLink]="['/product']" [queryParams]="{ id: p.id }"
               class="group cursor-pointer">
            <div class="rounded-[14px] md:rounded-[16px] overflow-hidden bg-brand-cream aspect-square mb-3">
              <img [src]="p.img" [alt]="p.name"
                   class="w-full h-full object-cover transition-transform duration-400 group-hover:scale-105"/>
            </div>
            <p class="font-sans text-[13px] md:text-[14px] font-semibold text-[#111] mb-1 truncate">{{p.name}}</p>
            <div class="flex items-center gap-0.5 mb-1">
              <span *ngFor="let s of [1,2,3,4,5]"
                    class="text-[12px]"
                    [class.text-brand-gold]="s <= p.rating"
                    [class.text-[#ddd]]="s > p.rating">★</span>
            </div>
            <p class="font-sans text-[12.5px] text-[#888]">from <span class="text-[#111] font-bold">\${{p.price}}</span></p>
          </div>
        </div>

      </div>
    </section> -->

    <!-- ════ DARK COMFORT BANNER ════ -->
    <section class="relative min-h-[420px] md:min-h-[500px] flex items-center overflow-hidden">
      <div class="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1511884642898-4c92249e20b6?w=1600&auto=format&q=80"
          alt=""
          class="w-full h-full object-cover"
        />
        <div class="absolute inset-0 bg-black/65"></div>
      </div>
      <div class="relative z-10 max-w-container mx-auto px-4 sm:px-6 md:px-10 py-16 md:py-20 text-center">
        <h2 class="font-display text-[40px] sm:text-[60px] md:text-[80px] lg:text-[96px] leading-[0.9] tracking-[0.03em] text-white mb-6 max-w-[860px] mx-auto">
          THE SECRET BEHIND OUR BACKPACK'S COMFORT
        </h2>
        <p class="font-sans text-white/65 text-[13.5px] md:text-[15px] leading-[1.75] max-w-[520px] mx-auto">
          The Backpack Is Designed For Those Who Are Active, Confident, And Appreciate Purposive Design Without Sacrificing Style. With High Quality Materials And Ample Storage Space, This Bag Is Ready To Accompany You On Any Occasion — From The Office To A Weekend Trip.
        </p>
      </div>
    </section>

    <!-- ════ RECENT BLOG POSTS ════ -->
    <section class="py-12 md:py-20 bg-white">
      <div class="max-w-container mx-auto px-4 sm:px-6 md:px-10">

        <h2 class="font-display text-[36px] md:text-[52px] tracking-[0.04em] text-[#111] leading-none mb-8 md:mb-10 text-center">RECENT BLOG POSTS</h2>

        <!-- Skeletons for Blog Posts -->
        <div *ngIf="loadingBlogs" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 md:gap-6 mb-10 md:mb-12 animate-pulse">
          <div *ngFor="let dummy of [1, 2, 3]" class="p-0">
            <div class="rounded-[14px] overflow-hidden aspect-video bg-[#f0ebe4]/60 mb-4"></div>
            <div class="h-3 bg-[#f0ebe4]/60 rounded w-1/4 mb-2"></div>
            <div class="h-4 bg-[#f0ebe4]/60 rounded w-5/6 mb-2"></div>
            <div class="h-3 bg-[#f0ebe4]/60 rounded w-full mb-1"></div>
            <div class="h-3 bg-[#f0ebe4]/60 rounded w-2/3"></div>
          </div>
        </div>

        <div *ngIf="!loadingBlogs" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 md:gap-6 mb-10 md:mb-12">
          <article *ngFor="let post of blogPosts"
                   [routerLink]="['/blog', post.id]"
                   class="group cursor-pointer">
            <div class="rounded-[14px] overflow-hidden aspect-video mb-4">
              <img [src]="post.image" [alt]="post.title"
                   class="w-full h-full object-cover transition-transform duration-400 group-hover:scale-105"/>
            </div>
            <p class="font-sans text-[11px] font-semibold text-[#bbb] tracking-[0.08em] uppercase mb-1.5">{{post.date}}</p>
            <h3 class="font-sans text-[14px] md:text-[15px] font-semibold text-[#111] mb-2 group-hover:text-brand-green transition-colors duration-200">{{post.title}}</h3>
            <p class="font-sans text-[12.5px] text-[#999] leading-[1.65] line-clamp-2">{{post.excerpt}}</p>
          </article>
        </div>

        <div class="flex justify-center">
          <a href="#"
             class="font-sans text-[13px] font-semibold text-brand-green border border-brand-green px-8 py-3 rounded-full no-underline transition-all duration-200 hover:bg-brand-green hover:text-white">
            See All
          </a>
        </div>

      </div>
    </section>

    <!-- ════ PROMO BANNER ════ -->
    <section class="bg-brand-green overflow-hidden">
      <div class="max-w-container mx-auto px-4 sm:px-6 md:px-10">
        <div class="grid grid-cols-1 md:grid-cols-2 items-center gap-8 md:gap-12 py-12 md:py-16">

          <!-- Left: Offer text -->
          <div>
            <h2 class="font-display text-[44px] md:text-[60px] lg:text-[72px] leading-[0.9] tracking-[0.02em] text-white mb-5">
              SAVE 20% OR MORE ON EERGY DRINKS
            </h2>
            <p class="font-sans text-white/65 text-[13.5px] leading-[1.75] mb-7 max-w-[360px]">
              Unlock Savings: Get 20% or More Off Your Favorite Energy Drinks. Shop Now And Fuel Your Active Lifestyle For Less!
            </p>
            <a href="#"
               class="inline-flex items-center gap-2 bg-white text-brand-green font-sans text-[13px] font-semibold px-6 py-3 rounded-full no-underline transition-all duration-200 hover:bg-brand-cream">
              Shop Now
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </a>
          </div>

          <!-- Right: image -->
          <div class="flex justify-center md:justify-end relative">
            <img
              src="https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500&auto=format&q=85"
              alt="Promo bag"
              class="h-[320px] md:h-[380px] w-auto object-contain drop-shadow-2xl rounded-[16px]"
            />
          </div>

        </div>
      </div>
    </section>

  `,
})
export class HomeComponent implements OnInit, AfterViewInit {

  loadingCollections = true;
  loadingProducts = true;
  loadingBlogs = true;

  slides = [
    {
      badge: 'New Collection 2025',
      titleLine1: 'CARRY',
      titleLine2: 'YOUR',
      titleLine3: 'WORLD.',
      desc: 'Premium backpacks engineered for modern life — from boardroom to basecamp, one bag for every journey.',
      ctaText: 'Shop Now',
      ctaLink: '/products',
      secondaryCtaText: 'Our Story',
      secondaryCtaLink: '/about',
      img: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&q=80',
      rating: '4.8★',
      ratingText: 'Avg. Rating',
      discount: '30%',
      discountText: 'OFF TODAY',
      isGoldTitle: true
    },
    {
      badge: 'Limited Edition Offer',
      titleLine1: 'EXPLORE',
      titleLine2: 'THE',
      titleLine3: 'WILD.',
      desc: 'High-performance backpacks designed to weather any storm. Get 20% off plus free shipping this week.',
      ctaText: 'View Deals',
      ctaLink: '/products',
      secondaryCtaText: 'View Gallery',
      secondaryCtaLink: '/products',
      img: 'https://images.unsplash.com/photo-1571988840298-3b5301d5109b?w=800&auto=format&q=80',
      rating: '4.9★',
      ratingText: 'Highly Recommended',
      discount: '20%',
      discountText: 'FREE SHIPPING',
      isGoldTitle: false
    },
    {
      badge: 'Urban Commuter Essentials',
      titleLine1: 'BUILT',
      titleLine2: 'FOR',
      titleLine3: 'STREETS.',
      desc: 'Anti-theft locks, water-resistant fabrics, and USB charging ports. Carry smart, move fast.',
      ctaText: 'Buy Now',
      ctaLink: '/products',
      secondaryCtaText: 'Features',
      secondaryCtaLink: '/about',
      img: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&auto=format&q=80',
      rating: '4.7★',
      ratingText: 'Verified Users',
      discount: 'BOGO',
      discountText: 'BUY 1 GET 1 50%',
      isGoldTitle: true
    }
  ];

  collections: any[] = [];
  pickProducts: Product[] = [];
  allProducts: Product[] = [];
  blogPosts: BlogPost[] = [];

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private productService: ProductService,
    private blogService: BlogService
  ) { }

  ngOnInit() {
    this.loadDynamicData();
  }

  loadDynamicData() {
    // 1. Fetch products & categories to populate collections, pickProducts, and allProducts
    this.productService.getProducts().subscribe({
      next: (products) => {
        this.productService.getCategories().subscribe({
          next: (categories) => {
            // Latest Collection: Map categories dynamically, preferring cat.img, then matchedProduct.img, and finally default
            this.collections = categories
              .filter(cat => cat.img || products.some(p => p.category.toLowerCase() === cat.name.toLowerCase()))
              .map(cat => {
                const matchedProduct = products.find(p => p.category.toLowerCase() === cat.name.toLowerCase());
                return {
                  name: cat.name,
                  label: `${cat.name} Collection`,
                  img: cat.img || (matchedProduct ? matchedProduct.img : 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&auto=format&q=80')
                };
              })
              .slice(0, 3);
            this.loadingCollections = false;
          },
          error: (err) => {
            console.error('Error loading categories', err);
            this.loadingCollections = false;
          }
        });

        // Pick Products: First 2 products
        this.pickProducts = products.slice(0, 2);
        this.loadingProducts = false;

        // All Products Available: First 6 products
        this.allProducts = products.slice(0, 6);
      },
      error: (err) => {
        console.error('Error loading products', err);
        this.loadingProducts = false;
      }
    });

    // 2. Fetch blogs to populate blogPosts
    this.blogService.getBlogs().subscribe({
      next: (blogs) => {
        this.blogPosts = blogs.slice(0, 6);
        this.loadingBlogs = false;
      },
      error: (err) => {
        console.error('Error loading blogs', err);
        this.loadingBlogs = false;
      }
    });
  }

  ngAfterViewInit() {
    if (isPlatformBrowser(this.platformId)) {
      import('swiper').then(({ default: Swiper }) => {
        import('swiper/modules').then(({ Navigation, Pagination, Autoplay }) => {
          new Swiper('.hero-swiper', {
            modules: [Navigation, Pagination, Autoplay],
            loop: true,
            autoplay: {
              delay: 5000,
              disableOnInteraction: false,
            },
            pagination: {
              el: '.swiper-pagination',
              clickable: true,
            },
            navigation: {
              nextEl: '.swiper-button-next',
              prevEl: '.swiper-button-prev',
            },
            speed: 800,
          });
        });
      });
    }
  }
}
