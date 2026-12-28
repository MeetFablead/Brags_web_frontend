import { ProtectedRoute, PublicOnlyRoute } from '@/components/auth/RouteGuards'
import { SiteLayout } from '@/components/layout/SiteLayout'
import { AccountPage } from '@/pages/AccountPage'
import { AccountSettingsPage } from '@/pages/AccountSettingsPage'
import { AllCategoriesPage } from '@/pages/AllCategoriesPage'
import { BasketPage } from '@/pages/BasketPage'
import { BragDropPage } from '@/pages/BragDropPage'
import { BrowsePage } from '@/pages/BrowsePage'
import { BusinessProfilePage } from '@/pages/BusinessProfilePage'
import { BusinessesPage } from '@/pages/BusinessesPage'
import { ReportSellerPage } from '@/pages/ReportSellerPage'
import { CategoryPage } from '@/pages/CategoryPage'
import { ChangePasswordPage } from '@/pages/ChangePasswordPage'
import { DailyBragArticlePage } from '@/pages/DailyBragArticlePage'
import { DailyBragPage } from '@/pages/DailyBragPage'
import { DeleteAccountPage } from '@/pages/DeleteAccountPage'
import { ExploreShnoupPage } from '@/pages/ExploreShnoupPage'
import { ForgotPasswordPage } from '@/pages/ForgotPasswordPage'
import { HelpPage } from '@/pages/HelpPage'
import { HomePage } from '@/pages/HomePage'
import { LegalPage } from '@/pages/LegalPage'
import { ListingPage } from '@/pages/ListingPage'
import { LoginPage } from '@/pages/LoginPage'
import { MagicLinkSentPage } from '@/pages/MagicLinkSentPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { NotificationsPage } from '@/pages/NotificationsPage'
import { OurStoryPage } from '@/pages/OurStoryPage'
import { OtpVerificationPage } from '@/pages/OtpVerificationPage'
import { PurchasedItemsPage } from '@/pages/PurchasedItemsPage'
import { RegisterPage } from '@/pages/RegisterPage'
import { ResetPasswordPage } from '@/pages/ResetPasswordPage'
import { SearchResultsPage } from '@/pages/SearchResultsPage'
import { ShnouponsPage } from '@/pages/ShnouponsPage'
import { WebCardPage } from '@/pages/WebCardPage'
import { WishlistPage } from '@/pages/WishlistPage'
import { Route, Routes } from 'react-router-dom'

function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        {/* Public discovery, shopping & support routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/categories" element={<AllCategoriesPage />} />
        <Route path="/search" element={<SearchResultsPage />} />
        <Route path="/listing/:id" element={<ListingPage />} />
        {/* Web cards get their own screen: no player, no gallery, no Basket. */}
        <Route path="/web-card/:id" element={<WebCardPage />} />
        <Route path="/category/:slug" element={<CategoryPage />} />
        <Route path="/browse/:type" element={<BrowsePage />} />
        <Route path="/discover" element={<BrowsePage />} />
        <Route path="/businesses" element={<BusinessesPage />} />
        {/* The app names this route /local-businesses; both reach the same page. */}
        <Route path="/local-businesses" element={<BusinessesPage />} />
        <Route path="/report-seller" element={<ReportSellerPage />} />
        <Route path="/business/:id" element={<BusinessProfilePage />} />
        <Route path="/shnoupons" element={<ShnouponsPage />} />
        <Route path="/brag-drop" element={<BragDropPage />} />
        <Route path="/bragdrop" element={<BragDropPage />} />
        <Route path="/daily-brag" element={<DailyBragPage />} />
        <Route path="/daily-brag/:slug" element={<DailyBragArticlePage />} />
        <Route path="/explore-shnoup" element={<ExploreShnoupPage />} />
        <Route path="/basket" element={<BasketPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/help" element={<HelpPage />} />
        <Route path="/our-story" element={<OurStoryPage />} />
        <Route path="/privacy" element={<LegalPage />} />
        <Route path="/terms" element={<LegalPage />} />
        <Route path="/cookies" element={<LegalPage />} />
        <Route path="/accessibility" element={<LegalPage />} />
        <Route path="/modern-slavery" element={<LegalPage />} />

        {/* Public-only authentication routes (redirect signed-in users) */}
        <Route element={<PublicOnlyRoute />}>
          <Route path="/signin" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/magic-link" element={<MagicLinkSentPage />} />
          <Route path="/verify" element={<OtpVerificationPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
        </Route>

        {/* Protected routes (require signed-in user) */}
        <Route element={<ProtectedRoute />}>
          <Route path="/account" element={<AccountPage />} />
          <Route path="/settings" element={<AccountSettingsPage />} />
          <Route path="/change-password" element={<ChangePasswordPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/delete-account" element={<DeleteAccountPage />} />
          <Route path="/purchased" element={<PurchasedItemsPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App
