import { ArrowRight, Bitcoin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAngorStore } from '@/services/angorService';
import { useCurrentUser } from '@/hooks/useCurrentUser';

const HeroSection = () => {
  const { currentNetwork } = useAngorStore();
  const currentUser = useCurrentUser();

  const scrollToProjects = () => {
    const projectsSection = document.getElementById('projects-section');
    if (projectsSection) {
      projectsSection.scrollIntoView({ behavior: 'smooth' });
    }
  };
  return (
    <section className="relative bg-gradient-to-br from-background to-muted/20 py-20">
      {/* Background Effect */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-orange-500/5 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center max-w-4xl mx-auto">
          {/* Network Badge */}
          <div className="flex items-center justify-center space-x-2 mb-8">
            <div className={`w-3 h-3 rounded-full ${
              currentNetwork === 'mainnet' ? 'bg-green-500' : 'bg-orange-500'
            }`} />
            <Badge variant="secondary" className="text-sm font-medium">
              Bitcoin {currentNetwork === 'mainnet' ? 'Mainnet' : 'Testnet'}
            </Badge>
          </div>

          {/* Main Heading */}
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
            <span className="bg-gradient-to-r from-foreground to-primary bg-clip-text text-transparent">
              Angor Hub
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground mb-12 leading-relaxed">
            Discover and support innovative Bitcoin projects
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              className="text-lg px-8 py-6 rounded-full"
              onClick={scrollToProjects}
            >
              Explore Projects
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            {!currentUser && (
              <Button 
                variant="outline" 
                size="lg"
                className="text-lg px-8 py-6 rounded-full"
              >
                <Bitcoin className="mr-2 w-5 h-5" />
                Connect with Nostr
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
