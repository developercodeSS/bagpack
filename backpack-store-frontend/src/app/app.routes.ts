import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { ProductListComponent } from './pages/product-list/product-list.component';
import { ProductDetailComponent } from './pages/product-detail/product-detail.component';
import { AboutComponent } from './pages/about/about.component';
import { CartComponent } from './pages/cart/cart.component';
import { AuthLayoutComponent } from './pages/auth/auth-layout.component';
import { LoginComponent } from './pages/auth/login/login.component';
import { RegisterComponent } from './pages/auth/register/register.component';
import { ForgotComponent } from './pages/auth/forgot/forgot.component';
import { OtpComponent } from './pages/auth/otp/otp.component';
import { NewPasswordComponent } from './pages/auth/new-password/new-password.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { OrderDetailComponent } from './pages/order-detail/order-detail.component';
import { CheckoutComponent } from './pages/checkout/checkout.component';
import { BlogComponent } from './pages/blog/blog.component';
import { BlogDetailComponent } from './pages/blog/blog-detail.component';
import { FindStoreComponent } from './pages/find-store/find-store.component';
import { authGuard } from './shared/guards/auth.guard';
import { adminGuard } from './shared/guards/admin.guard';
import { AdminLayoutComponent } from './pages/admin/admin-layout.component';
import { AdminLoginComponent } from './pages/admin/auth/login/login.component';
import { AdminDashboardComponent } from './pages/admin/dashboard/dashboard.component';
import { AdminProfileComponent } from './pages/admin/profile/profile.component';
import { AdminUsersComponent } from './pages/admin/users/users.component';
import { AdminProductsComponent } from './pages/admin/products/products.component';
import { AdminOrdersComponent } from './pages/admin/orders/orders.component';
import { AdminOrderDetailComponent } from './pages/admin/orders/order-detail.component';
import { AdminProductEditComponent } from './pages/admin/products/product-edit.component';
import { AdminProductRatingsComponent } from './pages/admin/products/ratings.component';
import { AdminCategoriesComponent } from './pages/admin/categories/categories.component';
import { AdminCouponsComponent } from './pages/admin/coupons/coupons.component';

export const routes: Routes = [
  { path: '', redirectTo: '/home', pathMatch: 'full' },
  { path: 'home', component: HomeComponent },
  { path: 'products', component: ProductListComponent },
  { path: 'product', component: ProductDetailComponent },
  { path: 'cart', component: CartComponent },
  { path: 'about', component: AboutComponent },
  { path: 'profile', component: ProfileComponent, canActivate: [authGuard] },
  { path: 'checkout', component: CheckoutComponent, canActivate: [authGuard] },
  { path: 'order/:id', component: OrderDetailComponent, canActivate: [authGuard] },
  { path: 'blog', component: BlogComponent },
  { path: 'blog/:id', component: BlogDetailComponent },
  { path: 'find-store', component: FindStoreComponent },
  {
    path: 'auth',
    component: AuthLayoutComponent,
    children: [
      { path: '', redirectTo: 'login', pathMatch: 'full' },
      { path: 'login', component: LoginComponent },
      { path: 'register', component: RegisterComponent },
      { path: 'forgot', component: ForgotComponent },
      { path: 'otp', component: OtpComponent },
      { path: 'new-password', component: NewPasswordComponent },
    ],
  },
  {
    path: 'admin/auth/login',
    component: AdminLoginComponent,
  },
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [adminGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: AdminDashboardComponent },
      { path: 'profile', component: AdminProfileComponent },
      { path: 'users', component: AdminUsersComponent },
      { path: 'products', component: AdminProductsComponent },
      { path: 'products/new', component: AdminProductEditComponent },
      { path: 'products/edit/:id', component: AdminProductEditComponent },
      { path: 'products/:productId/ratings', component: AdminProductRatingsComponent },
      { path: 'categories', component: AdminCategoriesComponent },
      { path: 'coupons', component: AdminCouponsComponent },
      { path: 'orders', component: AdminOrdersComponent },
      { path: 'orders/:id', component: AdminOrderDetailComponent },
    ],
  },
  { path: '**', redirectTo: '/home' },
];
