import { useEffect } from 'react';
import { Loader2, RefreshCw, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAngorStore } from '@/services/angorService';
import ProjectCard from './ProjectCard';
import { useInView } from 'react-intersection-observer';

const ProjectsList = () => {
  const { 
    projects, 
    loading, 
    error, 
    currentNetwork,
    fetchProjects,
    totalProjectsFetched 
  } = useAngorStore();

  const { ref: loadMoreRef, inView } = useInView({
    threshold: 0.1,
    triggerOnce: false,
  });

  // Initial load
  useEffect(() => {
    fetchProjects(true);
  }, [currentNetwork]);

  // Load more when scrolling to bottom
  useEffect(() => {
    if (inView && !loading && !totalProjectsFetched) {
      fetchProjects(false);
    }
  }, [inView, loading, totalProjectsFetched]);

  const handleRefresh = () => {
    fetchProjects(true);
  };

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {error}
          </AlertDescription>
        </Alert>
        <Button onClick={handleRefresh} className="w-full">
          <RefreshCw className="w-4 h-4 mr-2" />
          Try Again
        </Button>
      </div>
    );
  }
  return (
    <div id="projects-section" className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Angor Projects
          </h1>
          <p className="text-muted-foreground mt-2">
            Discover and support innovative projects on {currentNetwork === 'mainnet' ? 'Bitcoin Mainnet' : 'Bitcoin Testnet'}
          </p>
        </div>
        <Button onClick={handleRefresh} variant="outline" disabled={loading}>
          <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Network Badge */}
      <div className="flex items-center space-x-2 mb-6">
        <div className={`w-3 h-3 rounded-full ${
          currentNetwork === 'mainnet' ? 'bg-green-500' : 'bg-orange-500'
        }`} />
        <span className="text-sm font-medium">
          {currentNetwork === 'mainnet' ? 'Bitcoin Mainnet' : 'Bitcoin Testnet'}
        </span>
      </div>

      {/* Projects Grid */}
      {projects.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {projects.map((project) => (
              <ProjectCard key={project.projectIdentifier} project={project} />
            ))}
          </div>

          {/* Load More Trigger */}
          {!totalProjectsFetched && (
            <div ref={loadMoreRef} className="flex justify-center py-8">
              {loading ? (
                <div className="flex items-center space-x-2 text-muted-foreground">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Loading more projects...</span>
                </div>
              ) : (
                <Button 
                  onClick={() => fetchProjects(false)}
                  variant="outline"
                  className="px-8"
                >
                  Load More Projects
                </Button>
              )}
            </div>
          )}

          {/* End Message */}
          {totalProjectsFetched && projects.length > 0 && (
            <div className="text-center py-8">
              <p className="text-muted-foreground">
                You've reached the end of the projects list.
              </p>
            </div>
          )}
        </>
      ) : (
        /* Empty State */
        <div className="text-center py-16">
          {loading ? (
            <div className="flex flex-col items-center space-y-4">
              <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
              <p className="text-muted-foreground">Loading projects...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center space-y-4">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
                <AlertCircle className="w-8 h-8 text-muted-foreground" />
              </div>
              <div>
                <h3 className="text-lg font-medium text-foreground mb-2">
                  No projects found
                </h3>
                <p className="text-muted-foreground mb-4">
                  There are no projects available on the {currentNetwork} network at the moment.
                </p>
                <Button onClick={handleRefresh}>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Refresh
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ProjectsList;
