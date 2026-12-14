import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, Outlet } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Helmet } from 'react-helmet-async';
import Layout from 'layout/Layout';
import HomeView from 'views/HomeView';
import SupportView from 'views/SupportView';
import FaqView from 'views/FaqView';
import TemplatesView from 'views/TemplatesView';
import PreviousCoverLettersView from 'views/PreviousCoverLettersView';
import ResumeView from 'views/ResumeView';
import ogImage from 'assets/og-image.png';
import { fetchCurrentUser } from 'store/authSlice';
import { useAppDispatch } from 'store';

// Seasonal feature: lazy-loaded so its fonts and styles stay out of the main bundle.
const WrappedView = lazy(() => import('features/wrapped'));

const App = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(fetchCurrentUser());
  }, [dispatch]);

  return (
    <>
      <Helmet>
        <title>Career Covered | Create free cover letters in 2 seconds</title>
        <meta
          name="description"
          content="100% free cover letters. No payments needed. Create cover letters in 2 seconds. Cover letters based on job description and your template."
        />
        <link rel="canonical" href="https://careercovered.com/" />

        {/* Open Graph / Facebook / LinkedIn */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://careercovered.com/" />
        <meta
          property="og:title"
          content="Career Covered | Free AI Cover Letter Generator"
        />
        <meta
          property="og:description"
          content="Generate professional, tailored cover letters in seconds for free. No account required, no hidden costs."
        />
        <meta
          property="og:image"
          content={`https://careercovered.com${ogImage}`}
        />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content="https://careercovered.com/" />
        <meta
          name="twitter:title"
          content="Career Covered | Free AI Cover Letter Generator"
        />
        <meta
          name="twitter:description"
          content="Generate professional, tailored cover letters in seconds for free. No account required, no hidden costs."
        />
        <meta
          name="twitter:image"
          content={`https://careercovered.com${ogImage}`}
        />
      </Helmet>
      <Toaster position="bottom-right" />
      <Routes>
        <Route
          path="/wrapped"
          element={
            <Suspense fallback={null}>
              <WrappedView />
            </Suspense>
          }
        />
        <Route
          element={
            <Layout>
              <Outlet />
            </Layout>
          }
        >
          <Route path="/faq" element={<FaqView />} />
          <Route path="/support" element={<SupportView />} />
          <Route path="/cover-letter/templates" element={<TemplatesView />} />
          <Route
            path="/cover-letter/previous"
            element={<PreviousCoverLettersView />}
          />
          <Route path="/resume" element={<ResumeView />} />
          <Route path="/" element={<HomeView />} />
        </Route>
      </Routes>
    </>
  );
};

export default App;
