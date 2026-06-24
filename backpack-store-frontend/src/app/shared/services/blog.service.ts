import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface BlogSection {
  type: 'paragraph' | 'heading' | 'quote' | 'image' | 'list';
  text?: string;
  items?: string[];
  src?: string;
  caption?: string;
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readTime: string;
  author: string;
  authorBio: string;
  authorInitials: string;
  featured?: boolean;
  image: string;
  heroImage: string;
  content: BlogSection[];
  tags: string[];
}

@Injectable({ providedIn: 'root' })
export class BlogService {
  private API_URL = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getBlogs(): Observable<BlogPost[]> {
    return this.http.get<any[]>(`${this.API_URL}/blogs`).pipe(
      map(posts => posts.map(p => this.mapDbToBlogPost(p)))
    );
  }

  getBlogBySlugOrId(idOrSlug: string): Observable<BlogPost> {
    return this.http.get<any>(`${this.API_URL}/blogs/${idOrSlug}`).pipe(
      map(p => this.mapDbToBlogPost(p))
    );
  }

  private mapDbToBlogPost(dbPost: any): BlogPost {
    let contentParsed: BlogSection[] = [];
    try {
      contentParsed = typeof dbPost.content === 'string' ? JSON.parse(dbPost.content) : dbPost.content;
    } catch (e) {
      contentParsed = [{ type: 'paragraph', text: dbPost.content }];
    }

    const initials = dbPost.author
      ? dbPost.author.split(' ').map((n: string) => n[0]).join('').toUpperCase()
      : 'ED';

    const dateObj = new Date(dbPost.publishedAt);
    const formattedDate = dateObj.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });

    let tags = ['Wellness', 'Ritual'];
    if (dbPost.category === 'Ingredients') {
      tags = ['Adaptogens', 'Ayurveda', 'Herbs', 'Roots'];
    } else if (dbPost.category === 'Recipes') {
      tags = ['Cooking', 'Nutrition', 'Warming', 'Tasty'];
    } else if (dbPost.category === 'Lifestyle') {
      tags = ['Nature', 'Mindfulness', 'Calm', 'Forest'];
    } else if (dbPost.category === 'Wellness') {
      tags = ['Morning', 'Habits', 'Grounding', 'Daily'];
    }

    const authorBio = `${dbPost.author} is a regular contributor to our journal, specialized in herbalism, nutrition, and modern wellness rituals.`;

    return {
      id: dbPost.id,
      title: dbPost.title,
      excerpt: dbPost.excerpt,
      category: dbPost.category,
      date: formattedDate,
      readTime: dbPost.readTime,
      author: dbPost.author,
      authorBio: authorBio,
      authorInitials: initials.slice(0, 2),
      featured: dbPost.slug === 'ashwagandha-ancient-root-calm',
      image: dbPost.img,
      heroImage: dbPost.img,
      content: contentParsed,
      tags: tags
    };
  }
}
