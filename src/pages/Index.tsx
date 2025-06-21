import { useSeoMeta } from '@unhead/react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProjectsList from '@/components/ProjectsList';
import HeroSection from '@/components/HeroSection';

const Index = () => {
  useSeoMeta({
    title: 'Angor Hub - Discover & Support Bitcoin Projects',
    description: 'Discover and support innovative projects on the Angor network. Connect with founders, invest in the future, and be part of the decentralized revolution.',
  });

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="flex-1">
        <HeroSection />
        <ProjectsList />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
