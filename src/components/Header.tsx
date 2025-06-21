import { useState } from 'react';
import { Menu, Home, Settings, Info, Globe } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { LoginArea } from '@/components/auth/LoginArea';
import { useTheme } from '@/hooks/useTheme';
import { Toggle } from '@/components/ui/toggle';
import { Sun, Moon } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAngorStore } from '@/services/angorService';

interface NetworkSelectorProps {
  currentNetwork: 'mainnet' | 'testnet';
  onNetworkChange: (network: 'mainnet' | 'testnet') => void;
}

const NetworkSelector = ({ currentNetwork, onNetworkChange }: NetworkSelectorProps) => {
  return (
    <Select value={currentNetwork} onValueChange={onNetworkChange}>
      <SelectTrigger className="w-[120px]">
        <Globe className="w-4 h-4 mr-2" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="mainnet">Mainnet</SelectItem>
        <SelectItem value="testnet">Testnet</SelectItem>
      </SelectContent>
    </Select>
  );
};

const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { currentNetwork, setCurrentNetwork } = useAngorStore();
  const location = useLocation();
  const { theme, setTheme } = useTheme();  const navigation = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'Settings', href: '/settings', icon: Settings },
    { name: 'About', href: '/about', icon: Info },
  ];

  const isActiveRoute = (href: string) => {
    return location.pathname === href;
  };

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };
  const handleNetworkChange = (network: 'mainnet' | 'testnet') => {
    setCurrentNetwork(network);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-lg">A</span>
              </div>
              <span className="font-bold text-xl text-foreground hidden sm:block">
                Angor Hub
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`flex items-center space-x-2 text-sm font-medium transition-colors hover:text-primary ${
                    isActiveRoute(item.href)
                      ? 'text-primary border-b-2 border-primary pb-1'
                      : 'text-muted-foreground'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right side - Network selector, Theme toggle and Login */}
          <div className="flex items-center space-x-4">
            {/* Network Selector */}
            <div className="hidden md:block">
              <NetworkSelector 
                currentNetwork={currentNetwork} 
                onNetworkChange={handleNetworkChange} 
              />
            </div>

            {/* Theme Toggle */}
            <Toggle
              pressed={theme === 'dark'}
              onPressedChange={toggleTheme}
              aria-label="Toggle theme"
              size="sm"
            >
              {theme === 'light' ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4" />
              )}
            </Toggle>

            {/* Login Area */}
            <div className="hidden md:block">
              <LoginArea />
            </div>

            {/* Mobile menu button */}
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="md:hidden"
                  aria-label="Open menu"
                >
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80">
                <div className="flex flex-col space-y-6 pt-6">
                  {/* Mobile Network Selector */}
                  <div className="border-b pb-4">
                    <label className="text-sm font-medium mb-2 block">Network</label>
                    <NetworkSelector 
                      currentNetwork={currentNetwork} 
                      onNetworkChange={handleNetworkChange} 
                    />
                  </div>

                  {/* Mobile Login Area */}
                  <div className="border-b pb-4">
                    <LoginArea />
                  </div>

                  {/* Mobile Navigation */}
                  <nav className="flex flex-col space-y-4">
                    {navigation.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.name}
                          to={item.href}
                          onClick={() => setIsOpen(false)}
                          className={`flex items-center space-x-3 text-lg font-medium transition-colors hover:text-primary ${
                            isActiveRoute(item.href)
                              ? 'text-primary'
                              : 'text-muted-foreground'
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                          <span>{item.name}</span>
                        </Link>
                      );
                    })}
                  </nav>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
