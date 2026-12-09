import React from 'react';
import { MotionConfig } from 'motion/react';
import { SiteDataProvider, useSiteData } from './context/SiteDataContext';
import { useHashRoute } from './utils/router';
import { PublicLayout } from './components/layout/PublicLayout';
import { PageTransition } from './components/MotionPrimitives';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ServicesPage } from './pages/ServicesPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { ContactPage } from './pages/ContactPage';
import { CustomDynamicPage } from './pages/CustomDynamicPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';

function AppRouter() {
  const { path, navigate } = useHashRoute();
  const { isAuthenticated, authLoading, isPreviewMode, refreshPublishedState } = useSiteData();

  React.useEffect(() => {
    const isAdminRoute = path === '/admin/login' || path === '/admin' || path.startsWith('/admin/');
    if (!isAdminRoute) {
      refreshPublishedState();
    }
  }, [path, isPreviewMode, refreshPublishedState]);

  if (path === '/admin/login' || path === '/admin' || path.startsWith('/admin/')) {
    if (authLoading) {
      return (
        <PublicLayout currentPath={path} onNavigate={navigate}>
          <div className="min-h-[65vh] bg-[#F5F6F8] flex items-center justify-center p-6">
            <div className="bg-white border border-[#DCE0E7] rounded-lg px-8 py-6 text-center space-y-2 shadow-sm">
              <div className="w-6 h-6 mx-auto border-2 border-[#13161C] border-t-transparent rounded-full animate-spin" />
              <p className="text-xs font-medium text-[#4A5260]">
                Verifying administrator session…
              </p>
            </div>
          </div>
        </PublicLayout>
      );
    }

    if (!isAuthenticated) {
      return (
        <PublicLayout currentPath={path} onNavigate={navigate}>
          <PageTransition routeKey="/admin/login">
            <AdminLoginPage onNavigate={navigate} />
          </PageTransition>
        </PublicLayout>
      );
    }

    return (
      <PageTransition routeKey="/admin">
        <AdminDashboardPage onNavigate={navigate} />
      </PageTransition>
    );
  }

  let content: React.ReactNode;
  if (path === '/' || path === '') {
    content = <HomePage onNavigate={navigate} />;
  } else if (path === '/about') {
    content = <AboutPage onNavigate={navigate} />;
  } else if (path === '/services' || path === '/expertise') {
    content = <ServicesPage onNavigate={navigate} />;
  } else if (path === '/projects' || path.startsWith('/projects?')) {
    const queryStr = path.includes('?') ? path.split('?')[1] : '';
    const params = new URLSearchParams(queryStr);
    const categoryParam = params.get('category') || undefined;
    content = <ProjectsPage initialCategoryParam={categoryParam} onNavigate={navigate} />;
  } else if (path.startsWith('/projects/')) {
    const slug = path.replace('/projects/', '').split('/')[0];
    content = <ProjectDetailPage slug={slug} onNavigate={navigate} />;
  } else if (path === '/contact') {
    content = <ContactPage />;
  } else if (path.startsWith('/page/')) {
    const slug = path.replace('/page/', '').split('/')[0];
    content = <CustomDynamicPage slug={slug} onNavigate={navigate} />;
  } else {
    content = <HomePage onNavigate={navigate} />;
  }

  const transitionKey = path.split('?')[0] || '/';

  return (
    <PublicLayout currentPath={path} onNavigate={navigate}>
      <PageTransition routeKey={transitionKey}>{content}</PageTransition>
    </PublicLayout>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SiteDataProvider>
        <AppRouter />
      </SiteDataProvider>
    </MotionConfig>
  );
}
