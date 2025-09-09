
import Header from '@/components/layout/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollText } from 'lucide-react';

export default function TermsOfServicePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-1 px-4 py-12 md:px-8">
        <div className="mx-auto w-full max-w-3xl space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-3xl font-bold">
                <ScrollText className="text-primary" />
                Terms of Service
              </CardTitle>
            </CardHeader>
            <CardContent className="prose dark:prose-invert max-w-none">
                <h4>1. Terms</h4>
                <p>By accessing the website at giftchain.app, you are agreeing to be bound by these terms of service, all applicable laws and regulations, and agree that you are responsible for compliance with any applicable local laws. If you do not agree with any of these terms, you are prohibited from using or accessing this site. The materials contained in this website are protected by applicable copyright and trademark law.</p>

                <h4>2. Use License</h4>
                <p>Permission is granted to temporarily download one copy of the materials (information or software) on GiftChain's website for personal, non-commercial transitory viewing only. This is the grant of a license, not a transfer of title, and under this license you may not: modify or copy the materials; use the materials for any commercial purpose, or for any public display (commercial or non-commercial); attempt to decompile or reverse engineer any software contained on GiftChain's website; remove any copyright or other proprietary notations from the materials; or transfer the materials to another person or "mirror" the materials on any other server. This license shall automatically terminate if you violate any of these restrictions and may be terminated by GiftChain at any time.</p>

                <h4>3. Disclaimer</h4>
                <p>The materials on GiftChain's website are provided on an 'as is' basis. GiftChain makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties including, without limitation, implied warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of intellectual property or other violation of rights.</p>

                <h4>4. Limitations</h4>
                <p>In no event shall GiftChain or its suppliers be liable for any damages (including, without limitation, damages for loss of data or profit, or due to business interruption) arising out of the use or inability to use the materials on GiftChain's website, even if GiftChain or a GiftChain authorized representative has been notified orally or in writing of the possibility of such damage.</p>

                <h4>5. Governing Law</h4>
                <p>These terms and conditions are governed by and construed in accordance with the laws of the relevant jurisdiction and you irrevocably submit to the exclusive jurisdiction of the courts in that State or location.</p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
