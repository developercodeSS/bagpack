import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // 1. Clean existing records to avoid duplicates
  await prisma.review.deleteMany({});
  await prisma.cartItem.deleteMany({});
  await prisma.cart.deleteMany({});
  await prisma.orderItem.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.subcategory.deleteMany({});
  await prisma.category.deleteMany({});
  await prisma.blogPost.deleteMany({});
  await prisma.store.deleteMany({});

  console.log('🗑️  Cleaned existing database records.');

  // 2. Create Default Admin User
  const adminPasswordHash = await bcrypt.hash('AdminPassword123', 10);
  const admin = await prisma.user.create({
    data: {
      email: 'admin@backpackstore.com',
      name: 'Admin Manager',
      passwordHash: adminPasswordHash,
      role: 'admin',
    },
  });

  // Create an ordinary demo user as well
  const userPasswordHash = await bcrypt.hash('UserPassword123', 10);
  const demoUser = await prisma.user.create({
    data: {
      email: 'user@backpackstore.com',
      name: 'Jane Doe',
      passwordHash: userPasswordHash,
      role: 'user',
    },
  });

  console.log('👤 Created User and Admin accounts.');
  console.log(`   - Admin: admin@backpackstore.com / AdminPassword123`);
  console.log(`   - User:  user@backpackstore.com / UserPassword123`);

  // 3. Seed Categories & Subcategories
  console.log('🏷️  Seeding categories and subcategories...');
  const travelCategory = await prisma.category.create({
    data: {
      name: 'Travel',
      img: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&auto=format&fit=crop&q=60',
      subcategories: {
        create: [
          { name: 'Expandable' },
          { name: 'Suitcase' }
        ]
      }
    },
    include: { subcategories: true }
  });

  const dailyCategory = await prisma.category.create({
    data: {
      name: 'Daily',
      img: 'https://images.unsplash.com/photo-1509762774605-f07235a08f1f?w=800&auto=format&fit=crop&q=60',
      subcategories: {
        create: [
          { name: 'Daypack' },
          { name: 'Compact' }
        ]
      }
    },
    include: { subcategories: true }
  });

  const workCategory = await prisma.category.create({
    data: {
      name: 'Work',
      img: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&auto=format&fit=crop&q=60',
      subcategories: {
        create: [
          { name: 'Laptop' },
          { name: 'Executive' }
        ]
      }
    },
    include: { subcategories: true }
  });

  const sportCategory = await prisma.category.create({
    data: {
      name: 'Sport',
      img: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&auto=format&fit=crop&q=60',
      subcategories: {
        create: [
          { name: 'Sling' },
          { name: 'Hiking' }
        ]
      }
    },
    include: { subcategories: true }
  });

  const bottleCategory = await prisma.category.create({
    data: {
      name: 'Bottle',
      img: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&auto=format&fit=crop&q=60',
      subcategories: {
        create: [
          { name: 'Insulated' },
          { name: 'Shaker' }
        ]
      }
    },
    include: { subcategories: true }
  });

  // Map subcategories by name under category name for quick retrieval
  const subcatMap: { [key: string]: { [name: string]: number } } = {};
  const allCats = [travelCategory, dailyCategory, workCategory, sportCategory, bottleCategory];
  for (const cat of allCats) {
    subcatMap[cat.name] = {};
    for (const sub of cat.subcategories) {
      subcatMap[cat.name][sub.name] = sub.id;
    }
  }

  const catMap: { [name: string]: number } = {
    'Travel': travelCategory.id,
    'Daily': dailyCategory.id,
    'Work': workCategory.id,
    'Sport': sportCategory.id,
    'Bottle': bottleCategory.id
  };

  // 4. Seed Products Aligned with Frontend
  const products = [
    {
      id: 1,
      name: 'Medium Expandable Knack Pack',
      category: 'Travel',
      subcategory: 'Expandable',
      color: 'blue',
      img: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&h=400&fit=crop&auto=format&q=80',
      price: 150.0,
      original: 200.0,
      rating: 5.0,
      reviews: '1.2K',
      dots: '#7ba3be,#7b5ea8,#374151,#1c3829',
      images: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700&h=700&fit=crop&auto=format&q=80,https://images.unsplash.com/photo-1622560480654-d96214fdc887?w=700&h=700&fit=crop&auto=format&q=80,https://images.unsplash.com/photo-1547949003-9792a18a2601?w=700&h=700&fit=crop&auto=format&q=80',
      description: 'A minimalist backpack with an expandable main compartment and dedicated laptop section, perfect for short trips and daily commuting. Made from durable, water-resistant fabrics.',
      specifications: 'Dimensions: 48 × 32 × 18 cm,Weight: 0.8 kg,Material: Water-resistant polyester,Laptop compartment: Up to 15",Capacity: 30L',
      features: 'Expandable main compartment,Hidden anti-theft back pocket,USB charging port pass-through,Reflective safety strips,Ergonomic padded back panel',
    },
    {
      id: 2,
      name: 'Urban Commuter Pro',
      category: 'Daily',
      subcategory: 'Compact',
      color: 'purple',
      img: 'https://images.unsplash.com/photo-1622560480654-d96214fdc887?w=500&h=400&fit=crop&auto=format&q=80',
      price: 180.0,
      original: 220.0,
      rating: 5.0,
      reviews: '890',
      dots: '#7b5ea8,#374151,#7ba3be',
      images: 'https://images.unsplash.com/photo-1622560480654-d96214fdc887?w=700&h=700&fit=crop&auto=format&q=80,https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700&h=700&fit=crop&auto=format&q=80',
      description: 'An elegant commuter backpack designed for city professionals. Includes intuitive organizational pockets, key leash, and premium leather accents.',
      specifications: 'Dimensions: 45 × 30 × 15 cm,Weight: 0.95 kg,Material: Ballistic Nylon,Laptop compartment: Up to 16",Capacity: 24L',
      features: 'Quick-access top pocket,Luggage pass-through strap,Integrated rain cover,Anti-sweat mesh backing,Magnetic chest buckle',
    },
    {
      id: 3,
      name: 'Executive Laptop Bag',
      category: 'Work',
      subcategory: 'Laptop',
      color: 'dark',
      img: 'https://images.unsplash.com/photo-1547949003-9792a18a2601?w=500&h=400&fit=crop&auto=format&q=80',
      price: 165.0,
      original: 200.0,
      rating: 4.0,
      reviews: '654',
      dots: '#374151,#111827,#7ba3be',
      images: 'https://images.unsplash.com/photo-1547949003-9792a18a2601?w=700&h=700&fit=crop&auto=format&q=80',
      description: 'A premium, high-grade laptop backpack offering unmatched protection. Its padded structure guards devices, while maintaining a slim corporate profile.',
      specifications: 'Dimensions: 44 × 29 × 12 cm,Weight: 1.1 kg,Material: 1000D Cordura,Laptop compartment: Double-padded up to 15.6",Capacity: 18L',
      features: 'Double-padded sleeve,Hard-shell tech vault,Hidden passport pocket,RFID blocking card slots,Premium metal zippers',
    },
    {
      id: 4,
      name: 'Sport Sling Compact',
      category: 'Sport',
      subcategory: 'Sling',
      color: 'green',
      img: 'https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=500&h=400&fit=crop&auto=format&q=80',
      price: 120.0,
      original: 150.0,
      rating: 4.0,
      reviews: '430',
      dots: '#4a8c6b,#e74c3c,#374151',
      images: 'https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=700&h=700&fit=crop&auto=format&q=80',
      description: 'Lightweight cross-body sling bag designed for active lifetyles, outdoor runs, and gym sessions. Ultra-breathable, secure, and ergonomic.',
      specifications: 'Dimensions: 38 × 22 × 10 cm,Weight: 0.4 kg,Material: Ripstop Nylon,Laptop compartment: Tablet up to 11",Capacity: 10L',
      features: 'Single-strap ergonomic sling,Ventilated mesh back,Hydration bottle pocket,Reflective piping,Quick-release shoulder buckle',
    },
    {
      id: 5,
      name: 'Campus Everyday Pack',
      category: 'Daily',
      subcategory: 'Daypack',
      color: 'tan',
      img: 'https://images.unsplash.com/photo-1581605405669-fcdf81165afa?w=500&h=400&fit=crop&auto=format&q=80',
      price: 140.0,
      original: 170.0,
      rating: 4.0,
      reviews: '720',
      dots: '#8c7a5e,#7ba3be,#e74c3c',
      images: 'https://images.unsplash.com/photo-1581605405669-fcdf81165afa?w=700&h=700&fit=crop&auto=format&q=80',
      description: 'A classic dome-shaped pack designed for students and everyday travelers. Includes dual bottle holders and a large front storage organizer.',
      specifications: 'Dimensions: 46 × 32 × 16 cm,Weight: 0.6 kg,Material: Recycled Canvas,Laptop compartment: Up to 15",Capacity: 26L',
      features: 'Dual side pockets,Heavy-duty canvas build,Front organizer panel,Padded shoulder straps,Internal zip pouch',
    },
    {
      id: 6,
      name: 'Navigator Travel Pro',
      category: 'Travel',
      subcategory: 'Suitcase',
      color: 'navy',
      img: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500&h=400&fit=crop&auto=format&q=80',
      price: 220.0,
      original: 280.0,
      rating: 5.0,
      reviews: '1.5K',
      dots: '#5b7fa8,#374151,#7b5ea8',
      images: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=700&h=700&fit=crop&auto=format&q=80',
      description: 'The ultimate heavy-duty travel pack. Clamshell suitcase-style opening enables easy packing, while high-capacity compartments fit clothes, shoes, and gear.',
      specifications: 'Dimensions: 52 × 34 × 22 cm,Weight: 1.4 kg,Material: 1680D Water-resistant nylon,Laptop compartment: Dedicated padded 17",Capacity: 40L',
      features: 'Suitcase-style opening,Shoe partition compartment,Tuck-away shoulder straps,Compression security straps,YKK Lockable zippers',
    },
    {
      id: 7,
      name: 'Trail Blazer Hiking',
      category: 'Sport',
      subcategory: 'Hiking',
      color: 'green',
      img: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=500&h=400&fit=crop&auto=format&q=80',
      price: 195.0,
      original: 240.0,
      rating: 5.0,
      reviews: '860',
      dots: '#6b8c5e,#8c7a5e,#374151',
      images: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=700&h=700&fit=crop&auto=format&q=80',
      description: 'A rugged mountain hiking pack. Features external loops for trekking poles, built-in emergency whistle, and internal reservoir compartment for hydration.',
      specifications: 'Dimensions: 55 × 30 × 20 cm,Weight: 1.2 kg,Material: Anti-tear ripstop nylon,Laptop compartment: Reservoir sleeve up to 3L,Capacity: 35L',
      features: 'Hydration bladder sleeve,Emergency sternum whistle,Trekking pole attachment loops,Airflow suspended back frame,Padded hip belt with pockets',
    },
    {
      id: 8,
      name: 'Slim City Walker',
      category: 'Daily',
      subcategory: 'Compact',
      color: 'tan',
      img: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=500&h=400&fit=crop&auto=format&q=80',
      price: 110.0,
      original: 140.0,
      rating: 4.0,
      reviews: '390',
      dots: '#a8956a,#7ba3be,#374151',
      images: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=700&h=700&fit=crop&auto=format&q=80',
      description: 'A super-slim, secure anti-theft pack designed for navigating busy public transits. Invisible zippers rest against your back for total peace of mind.',
      specifications: 'Dimensions: 43 × 28 × 10 cm,Weight: 0.55 kg,Material: Cut-resistant polyester,Laptop compartment: Up to 14",Capacity: 14L',
      features: 'Anti-theft rear-facing zippers,Cut-resistant armored skin,Integrated USB power bank hook,Card pockets in shoulder straps,Illuminated safety strips',
    },
  ];

  // Create mock users for reviews
  const mockReviewersData = [
    { email: 'john.smith@example.com', name: 'John Smith' },
    { email: 'alice.johnson@example.com', name: 'Alice Johnson' },
    { email: 'david.lee@example.com', name: 'David Lee' },
    { email: 'emma.watson@example.com', name: 'Emma Watson' }
  ];

  const reviewers = [];
  for (const r of mockReviewersData) {
    const pwdHash = await bcrypt.hash('ReviewerPassword123', 10);
    const reviewerUser = await prisma.user.create({
      data: {
        email: r.email,
        name: r.name,
        passwordHash: pwdHash,
        role: 'user'
      }
    });
    reviewers.push(reviewerUser);
  }

  console.log(`👤 Created ${reviewers.length} mock reviewer accounts.`);

  const productReviewsMap: { [key: number]: { rating: number, comment: string }[] } = {
    1: [
      { rating: 5, comment: 'Incredibly durable backpack! I have taken it on 3 international flights and it still looks brand new.' },
      { rating: 5, comment: 'Minimalist design, sleek materials, and very spacious inside. Absolutely love it!' },
      { rating: 5, comment: 'Outstanding quality and very water-resistant. Highly recommended!' }
    ],
    2: [
      { rating: 5, comment: 'Absolutely beautiful craftsmanship. High fidelity materials, very premium feeling.' },
      { rating: 5, comment: 'Excellent backpack. Holds my 16" MacBook Pro perfectly and has great compartment separation.' }
    ],
    3: [
      { rating: 5, comment: 'Sleek corporate profile. Looks great in boardroom meetings and is very comfortable.' },
      { rating: 3, comment: 'Solid tech protection, but I wish the shoulder straps had a bit more padding.' }
    ],
    4: [
      { rating: 5, comment: 'Perfect lightweight sling bag for quick gym runs and bike commutes. Fits all my daily essentials.' },
      { rating: 3, comment: 'A bit smaller than expected, but the ripstop material is exceptionally high quality.' }
    ],
    5: [
      { rating: 4, comment: 'A classic dome-shaped pack, great for campus life and everyday travel.' },
      { rating: 4, comment: 'Very spacious and durable canvas build. Dual bottle holders are very convenient.' }
    ],
    6: [
      { rating: 5, comment: 'The ultimate travel pack. Clamshell suitcase-style opening enables easy packing!' },
      { rating: 5, comment: 'Fits everything I need for a week-long trip. YKK zippers are extremely premium and smooth.' }
    ],
    7: [
      { rating: 5, comment: 'Excellent hiking pack. Suspended back frame keeps my back cool and comfortable on trails.' },
      { rating: 5, comment: 'Emergency whistle and trekking pole loops are great details. Highly durable green fabric!' }
    ],
    8: [
      { rating: 5, comment: 'Anti-theft rear-facing zippers give total peace of mind on public transits.' },
      { rating: 3, comment: 'Very secure, but the slim city walker is a bit too narrow if you carry thick items.' }
    ]
  };

  for (const product of products) {
    const { subcategory: subcatName, ...prodData } = product;
    const seededProduct = await prisma.product.create({
      data: {
        ...prodData,
        subcategory: subcatName || null,
        categoryId: catMap[prodData.category] || null,
        subcategoryId: (subcatName && catMap[prodData.category]) ? subcatMap[prodData.category][subcatName] : null,
        stock: Math.floor(Math.random() * 45) + 5 // Seed realistic stock levels
      }
    });

    const reviewsToSeed = productReviewsMap[product.id] || [];
    let sumRating = 0;
    let reviewerCount = 0;

    for (let rIdx = 0; rIdx < reviewsToSeed.length; rIdx++) {
      const revData = reviewsToSeed[rIdx];
      const reviewer = reviewers[rIdx % reviewers.length];

      await prisma.review.create({
        data: {
          productId: seededProduct.id,
          userId: reviewer.id,
          rating: revData.rating,
          comment: revData.comment
        }
      });

      sumRating += revData.rating;
      reviewerCount++;
    }

    const averageRating = reviewerCount > 0 ? parseFloat((sumRating / reviewerCount).toFixed(1)) : 5.0;

    // Update aggregated fields on the Product row in database
    await prisma.product.update({
      where: { id: seededProduct.id },
      data: {
        rating: averageRating,
        reviews: reviewerCount.toString()
      }
    });
  }

  console.log(`🎒 Seeded ${products.length} Products and reviews.`);

  // 4.5. Seed Orders for Demo User
  console.log('📦 Seeding orders for demo user...');
  const order1 = await prisma.order.create({
    data: {
      userId: demoUser.id,
      subtotal: 150.0,
      tax: 15.0,
      shipping: 10.0,
      total: 175.0,
      status: 'delivered',
      createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      items: {
        create: [
          {
            productId: 1,
            quantity: 1,
            price: 150.0,
            color: '#7ba3be',
          }
        ]
      }
    }
  });

  const order2 = await prisma.order.create({
    data: {
      userId: demoUser.id,
      subtotal: 300.0,
      tax: 30.0,
      shipping: 0.0,
      total: 330.0,
      status: 'shipped',
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      items: {
        create: [
          {
            productId: 2,
            quantity: 1,
            price: 180.0,
            color: '#7b5ea8',
          },
          {
            productId: 4,
            quantity: 1,
            price: 120.0,
            color: '#4a8c6b',
          }
        ]
      }
    }
  });

  const order3 = await prisma.order.create({
    data: {
      userId: demoUser.id,
      subtotal: 110.0,
      tax: 11.0,
      shipping: 10.0,
      total: 131.0,
      status: 'processing',
      createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
      items: {
        create: [
          {
            productId: 8,
            quantity: 1,
            price: 110.0,
            color: '#a8956a',
          }
        ]
      }
    }
  });

  console.log(`📦 Seeded 3 Orders for demo user ${demoUser.email}.`);

  // 4. Seed Blog Posts Aligned with Frontend
  const blogs = [
    {
      title: 'Ashwagandha: The Ancient Root Redefining Modern Calm',
      slug: 'ashwagandha-ancient-root-calm',
      excerpt: 'Explore how this adaptogenic herb has been used for over 3,000 years in Ayurvedic medicine and how modern science is finally catching up to its profound benefits.',
      category: 'Ingredients',
      author: 'Dr. Priya Nair',
      img: 'https://picsum.photos/seed/ashwagandha1/800/520',
      readTime: '6 min read',
      content: JSON.stringify([
        { type: 'paragraph', text: 'Withania somnifera — known more poetically as Ashwagandha, from the Sanskrit for "smell of horse" — has been a cornerstone of Ayurvedic healing for over three millennia. Its name hints at both its earthy, slightly pungent aroma and the ancient belief that consuming it would grant you the strength and vitality of a stallion.' },
        { type: 'heading', text: 'What Makes It an Adaptogen?' },
        { type: 'paragraph', text: 'Adaptogens are a unique class of herbs that help the body resist and recover from physical, chemical, and biological stress. Unlike stimulants that push you forward, or sedatives that pull you down, adaptogens modulate — they raise your resilience baseline. Ashwagandha does this primarily through its active compounds called withanolides, a group of steroidal lactones unique to the Withania genus.' },
        { type: 'quote', text: 'The herb does not make you calm by dulling your senses. It makes you calm by strengthening your capacity to handle what life brings.' },
        { type: 'heading', text: 'The Science Is Catching Up' },
        { type: 'paragraph', text: 'Double-blind, placebo-controlled trials published in the Journal of Clinical Psychiatry have shown significant reductions in serum cortisol levels among participants taking standardised Ashwagandha extract over 60 days. These aren\'t marginal effects — we\'re talking 27% average reductions in cortisol, with corresponding improvements in sleep quality, energy levels, and self-reported wellbeing.' },
        { type: 'list', items: ['Reduces cortisol by up to 27% in clinical trials', 'Improves thyroid hormone markers in subclinical hypothyroidism', 'Enhances VO2 max and muscular endurance in athletes', 'Reduces anxiety scores on standardised scales', 'Supports deep, restorative sleep through GABA-ergic activity'] },
        { type: 'image', src: 'https://picsum.photos/seed/ashwagandha2/900/500', caption: 'Ashwagandha root and powder — both forms carry the potent withanolide compounds.' },
        { type: 'heading', text: 'How to Take It' },
        { type: 'paragraph', text: 'The traditional Ayurvedic preparation involves simmering the root powder in warm milk with a pinch of black pepper — the fat and piperine improve bioavailability significantly. Modern standardised extracts (KSM-66 and Sensoril are the two most researched) are effective at 300–600mg daily. Cycling — eight weeks on, two weeks off — is generally recommended for long-term use.' },
        { type: 'paragraph', text: 'Start with your evening dose. Many people find it promotes deeper sleep when taken an hour before bed. As the weeks pass, notice the texture of your days: the edge taken off minor stressors, the recovery after exertion, the quality of rest. Ashwagandha rarely announces itself dramatically — it works quietly, underneath.' },
      ]),
    },
    {
      title: 'Morning Rituals That Ground You Before the World Wakes',
      slug: 'morning-rituals-grounding-calm',
      excerpt: 'Five gentle practices rooted in herbal tradition to help you start the day with intention, clarity, and a deep sense of calm.',
      category: 'Wellness',
      author: 'Lena Hartmann',
      img: 'https://picsum.photos/seed/morning22/800/520',
      readTime: '4 min read',
      content: JSON.stringify([
        { type: 'paragraph', text: 'The hour before the world demands your attention is the most sovereign time of your day. What you do with it — how you meet your own body, breath, and mind before the inbox opens and the calendar speaks — shapes everything that follows. These five practices are drawn from herbal and somatic traditions that understand morning as threshold: a liminal space for setting your nervous system\'s tone.' },
        { type: 'heading', text: '1. Tongue Scraping & Warm Water' },
        { type: 'paragraph', text: 'Before anything enters your mouth, clear it. Ayurvedic tongue scraping removes the ama (metabolic waste) that accumulates overnight. Follow immediately with 500ml of warm water — not hot, not cold. This activates the gastrocolic reflex and gently prepares your digestive system before the first meal.' },
        { type: 'heading', text: '2. A Minute of Stillness' },
        { type: 'paragraph', text: 'Not meditation — just stillness. Sit at the edge of your bed before standing. Place one hand on your chest, one on your belly. Notice three complete breaths. Let the body remember itself before it is asked to perform.' },
        { type: 'quote', text: 'You cannot pour from a vessel that has not yet been filled. The morning is your filling time.' },
        { type: 'heading', text: '3. Adaptogenic Morning Brew' },
        { type: 'paragraph', text: 'Swap your first coffee for a grounding herbal brew. A blend of Ashwagandha, Shatavari, and warming spices (cinnamon, cardamom, ginger) in warm oat milk is deeply nourishing for the adrenals. Reserve coffee for your second drink of the day, after eating, to avoid cortisol spikes on an empty stomach.' },
        { type: 'image', src: 'https://picsum.photos/seed/morning23/900/500', caption: 'A slow morning with intention — the antidote to a reactive day.' },
        { type: 'heading', text: '4. Brief Sunlight Exposure' },
        { type: 'paragraph', text: 'Step outside — even for five minutes — within an hour of waking. Morning light hitting the retina triggers a cortisol peak that anchors your circadian rhythm, making sleep easier that night. In winter, a broad-spectrum light therapy lamp for 20 minutes works well.' },
        { type: 'heading', text: '5. Write Three Lines' },
        { type: 'paragraph', text: 'Not a full journal. Just three lines: what you\'re grateful for, what you\'re leaving behind from yesterday, and one thing you want to feel today. The act of naming shapes attention. Attention shapes experience.' },
      ]),
    },
    {
      title: 'Golden Milk Latte With Turmeric & Black Pepper',
      slug: 'golden-milk-latte-turmeric-pepper',
      excerpt: "A warming recipe that unlocks turmeric's full potential — the secret lies in the pairing. This ancient drink has been updated for the modern kitchen.",
      category: 'Recipes',
      author: 'Chef Mira Osei',
      img: 'https://picsum.photos/seed/golden33/800/520',
      readTime: '3 min read',
      content: JSON.stringify([
        { type: 'paragraph', text: 'Haldi doodh — turmeric milk — has been warming Indian households for generations. Its journey to Western cafés under the alias "Golden Latte" has been both a triumph of cultural appreciation and a study in how traditional knowledge becomes mainstream. The essential wisdom, though, remains unchanged: you cannot absorb turmeric\'s curcumin without fat and black pepper.' },
        { type: 'heading', text: 'Why Black Pepper Is Non-Negotiable' },
        { type: 'paragraph', text: 'Piperine, the active compound in black pepper, inhibits the enzyme that breaks down curcumin in your gut and liver. Studies show it increases curcumin bioavailability by up to 2,000%. Without it, most of the curcumin you consume passes through unabsorbed. A fat source (whole milk, coconut milk, ghee) further enhances uptake by making curcumin — a fat-soluble compound — available to intestinal cells.' },
        { type: 'quote', text: 'The pairing of turmeric and black pepper is one of the most elegant examples of co-evolutionary food wisdom. These plants grew together, were used together, and work best together.' },
        { type: 'heading', text: 'The Recipe' },
        { type: 'list', items: [
          '400ml oat milk or full-fat coconut milk',
          '1 tsp turmeric powder (or 2cm fresh, grated)',
          '¼ tsp freshly ground black pepper',
          '½ tsp cinnamon',
          '¼ tsp ground ginger',
          'Pinch of cardamom',
          '1 tsp raw honey or maple syrup',
          'Optional: ½ tsp Ashwagandha powder for an adaptogenic boost',
        ]},
        { type: 'image', src: 'https://picsum.photos/seed/golden34/900/500', caption: 'Golden milk — warming, anti-inflammatory, and deeply nourishing.' },
        { type: 'heading', text: 'Method' },
        { type: 'paragraph', text: 'Whisk all spices into a small amount of the milk until smooth — this prevents lumps. Pour into a small saucepan with the remaining milk. Heat over medium-low, whisking frequently, until steaming but not boiling (boiling degrades some heat-sensitive compounds). Pour into a pre-warmed mug, sweeten to taste. Drink slowly, preferably in the evening.' },
        { type: 'paragraph', text: 'For a café-quality texture, use a milk frother for the final 30 seconds. The foam holds the spices beautifully and cools the drink to a perfect sipping temperature.' },
      ]),
    },
    {
      title: 'The Forest Bathing Effect: Nature as Medicine',
      slug: 'forest-bathing-nature-medicine',
      excerpt: "Shinrin-yoku, the Japanese practice of immersing yourself in nature, has measurable effects on cortisol levels, immunity, and mood. Here's the science.",
      category: 'Lifestyle',
      author: 'James Elroy',
      img: 'https://picsum.photos/seed/forest44/800/520',
      readTime: '5 min read',
      content: JSON.stringify([
        { type: 'paragraph', text: 'In 1982, Japan\'s Forest Agency coined the term Shinrin-yoku — literally "forest bathing" — as part of a national health initiative. The idea was straightforward: spending time in forests, engaging all five senses without goal or agenda, had measurable health benefits. What began as policy has since accumulated over 600 peer-reviewed studies validating its effects on the human body.' },
        { type: 'heading', text: 'What the Research Shows' },
        { type: 'paragraph', text: 'A landmark study by Qing Li at Nippon Medical School found that two-hour forest walks produced significant increases in Natural Killer (NK) cell activity — immune cells that fight tumours and viral infections — that persisted for up to 30 days after a three-day forest visit. Participants in city parks showed no comparable effect. The operative variable appeared to be phytoncides: volatile organic compounds released by trees, particularly conifers.' },
        { type: 'quote', text: 'The forest is not merely a backdrop for walking. It is an active biochemical environment that communicates with your immune system in real time.' },
        { type: 'list', items: [
          'Reduces cortisol by 12–16% in 20-minute sessions',
          'Lowers blood pressure and heart rate variability improves',
          'NK cell activity increases by up to 50% after forest immersion',
          'Reduces rumination and prefrontal cortex overactivity',
          'Boosts serotonin through light, movement, and microbiome contact',
        ]},
        { type: 'image', src: 'https://picsum.photos/seed/forest45/900/500', caption: 'Ancient woodland — a pharmacy of volatile organic compounds and restorative quiet.' },
        { type: 'heading', text: 'How to Practice It' },
        { type: 'paragraph', text: 'Forest bathing is not hiking. Speed and destination are irrelevant. Enter slowly. Leave your phone in your pocket. Let your gaze soften — peripheral vision activates the parasympathetic nervous system in a way that focused attention does not. Sit for longer than feels comfortable. Place a bare hand on bark or soil. Breathe deeply through your nose, the primary receptor for airborne phytoncides.' },
        { type: 'paragraph', text: 'A two-hour session twice a month appears sufficient to maintain measurable immune benefits. An hour weekly provides consistent cortisol regulation. Even ten minutes of sitting beneath a single tree, without the forest context, produces demonstrable reductions in stress biomarkers. The threshold for benefit is low. The barrier is only attention.' },
      ]),
    },
  ];

  for (const blog of blogs) {
    await prisma.blogPost.create({ data: blog });
  }

  console.log(`📰 Seeded ${blogs.length} Blog articles.`);

  // 5. Seed Stores Aligned with Frontend
  const stores = [
    {
      name: 'The Herb House — Mayfair',
      address: '14 Mount Street, Mayfair',
      city: 'London, W1K 3NP',
      phone: '+44 20 7495 1840',
      hours: 'Mon–Sat: 9am–7pm · Sun: 11am–5pm',
      lat: 51.51,
      lng: -0.15,
    },
    {
      name: 'Botanica — Notting Hill',
      address: '72 Portobello Road',
      city: 'London, W11 2QD',
      phone: '+44 20 7221 4456',
      hours: 'Mon–Sun: 10am–6pm',
      lat: 51.515,
      lng: -0.2,
    },
    {
      name: 'The Herb House — Edinburgh',
      address: '5 Rose Street',
      city: 'Edinburgh, EH2 2PR',
      phone: '+44 131 225 6780',
      hours: 'Mon–Sat: 9:30am–6:30pm · Sun: 12pm–5pm',
      lat: 55.95,
      lng: -3.19,
    },
    {
      name: 'Green Roots Wellness',
      address: '23 Corn Street',
      city: 'Bristol, BS1 1HT',
      phone: '+44 117 929 0055',
      hours: 'Mon–Sat: 10am–6pm',
      lat: 51.455,
      lng: -2.595,
    },
    {
      name: 'Apothecary & Co.',
      address: '8 Albert Dock',
      city: 'Liverpool, L3 4AF',
      phone: '+44 151 709 3344',
      hours: 'Tue–Sun: 10am–7pm',
      lat: 53.4,
      lng: -2.995,
    },
    {
      name: 'NatureShelf Online',
      address: 'natureshelf.co.uk',
      city: 'Nationwide Delivery',
      phone: 'support@natureshelf.co.uk',
      hours: 'Orders 24/7 · Dispatch Mon–Fri',
      lat: 0.0,
      lng: 0.0,
    },
  ];

  for (const store of stores) {
    await prisma.store.create({ data: store });
  }

  console.log(`📍 Seeded ${stores.length} Store Locations.`);
  console.log('✅ Seeding complete!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
