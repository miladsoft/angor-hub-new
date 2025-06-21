import { useSeoMeta } from '@unhead/react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAngorStore } from '@/services/angorService';
import { useState } from 'react';
import { useTheme } from '@/hooks/useTheme';

const Settings = () => {
  const { currentNetwork, setCurrentNetwork, indexers, addIndexer, removeIndexer, setPrimaryIndexer } = useAngorStore();
  const { theme, setTheme } = useTheme();
  const [newIndexerUrl, setNewIndexerUrl] = useState('');

  useSeoMeta({
    title: 'Settings - Angor Hub',
    description: 'Configure your Angor Hub preferences and network settings.',
  });

  const handleAddIndexer = () => {
    if (newIndexerUrl.trim()) {
      const success = addIndexer(newIndexerUrl, currentNetwork === 'mainnet');
      if (success) {
        setNewIndexerUrl('');
      }
    }
  };

  const networkIndexers = currentNetwork === 'mainnet' ? indexers.mainnet : indexers.testnet;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">Settings</h1>

          {/* Appearance Settings */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Appearance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Theme</Label>
                  <p className="text-sm text-muted-foreground">Choose your preferred theme</p>
                </div>
                <Select value={theme} onValueChange={setTheme}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="dark">Dark</SelectItem>
                    <SelectItem value="system">System</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Network Settings */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Network Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Default Network</Label>
                  <p className="text-sm text-muted-foreground">Choose your preferred Bitcoin network</p>
                </div>
                <Select value={currentNetwork} onValueChange={(value: 'mainnet' | 'testnet') => setCurrentNetwork(value)}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mainnet">Mainnet</SelectItem>
                    <SelectItem value="testnet">Testnet</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-base font-medium">Indexer Endpoints ({currentNetwork})</Label>
                <p className="text-sm text-muted-foreground mb-4">
                  Manage indexer endpoints for the {currentNetwork} network
                </p>
                
                <div className="space-y-3 mb-4">
                  {networkIndexers.map((indexer, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className={`w-3 h-3 rounded-full ${indexer.isPrimary ? 'bg-green-500' : 'bg-gray-300'}`} />
                        <span className="text-sm font-mono">{indexer.url}</span>
                        {indexer.isPrimary && (
                          <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">Primary</span>
                        )}
                      </div>
                      <div className="flex space-x-2">
                        {!indexer.isPrimary && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPrimaryIndexer(indexer.url, currentNetwork === 'mainnet')}
                          >
                            Set Primary
                          </Button>
                        )}
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => removeIndexer(indexer.url, currentNetwork === 'mainnet')}
                          disabled={networkIndexers.length === 1}
                        >
                          Remove
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex space-x-2">
                  <Input
                    placeholder="https://new-indexer.example.com/"
                    value={newIndexerUrl}
                    onChange={(e) => setNewIndexerUrl(e.target.value)}
                    className="flex-1"
                  />
                  <Button onClick={handleAddIndexer} disabled={!newIndexerUrl.trim()}>
                    Add Indexer
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Privacy Settings */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Privacy & Security</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Anonymous Mode</Label>
                  <p className="text-sm text-muted-foreground">Hide your profile information from other users</p>
                </div>
                <Switch />
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <Label>Analytics</Label>
                  <p className="text-sm text-muted-foreground">Allow anonymous usage analytics</p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>

          {/* Advanced Settings */}
          <Card>
            <CardHeader>
              <CardTitle>Advanced</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button variant="outline" className="w-full">
                Export Settings
              </Button>
              <Button variant="outline" className="w-full">
                Import Settings
              </Button>
              <Button variant="destructive" className="w-full">
                Reset to Defaults
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Settings;
