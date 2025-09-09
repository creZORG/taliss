
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Flame } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-1 px-4 py-12 md:px-8">
        <div className="mx-auto w-full max-w-3xl space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-3xl font-bold">
                <Flame className="text-primary" />
                About Mnyama
              </CardTitle>
            </CardHeader>
            <CardContent className="prose dark:prose-invert max-w-none">
              <p>
                Welcome to Mnyama, the social gifting platform where creativity meets community. Our mission is to empower creators and foster meaningful connections through the spirit of generosity.
              </p>
              <p>
                Mnyama (meaning "animal" or "beast" in Swahili) represents the vibrant, untamed energy of creation. We believe that every individual has a unique gift to share with the world, whether it's art, music, writing, or simply a powerful idea. Our platform is designed to help you share that gift and be rewarded for it.
              </p>
              <h3>Our Vision</h3>
              <p>
                We envision a decentralized social ecosystem where value flows directly from supporters to creators, cutting out the middlemen. By leveraging the power of blockchain technology, we are building a transparent and fair environment where every gift makes a real impact.
              </p>
              <h3>What We Stand For</h3>
              <ul>
                <li><strong>Community:</strong> We are building a network of tribes, creators, and supporters who uplift one another.</li>
                <li><strong>Generosity:</strong> The act of gifting is at the core of our platform, creating a positive feedback loop of appreciation and support.</li>
                <li><strong>Innovation:</strong> We are constantly exploring new ways to empower our users, from airdrop quests to decentralized governance.</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
