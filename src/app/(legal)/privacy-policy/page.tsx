
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield } from 'lucide-react';

export default function PrivacyPolicyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-1 px-4 py-12 md:px-8">
        <div className="mx-auto w-full max-w-3xl space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-3xl font-bold">
                <Shield className="text-primary" />
                Privacy Policy
              </CardTitle>
            </CardHeader>
            <CardContent className="prose dark:prose-invert max-w-none">
                <p>Your privacy is important to us. It is Mnyama's policy to respect your privacy regarding any information we may collect from you across our website, and other sites we own and operate.</p>
                
                <h4>1. Information we collect</h4>
                <p>Log data: When you visit our website, our servers may automatically log the standard data provided by your web browser. It may include your computer’s Internet Protocol (IP) address, your browser type and version, the pages you visit, the time and date of your visit, the time spent on each page, and other details.</p>
                <p>Personal information: We may ask for personal information, such as your: Name, Email, Social media profiles, Date of birth, Phone/mobile number, Home/Mailing address, Work address, Payment information.</p>

                <h4>2. Legal bases for processing</h4>
                <p>We will process your personal information lawfully, fairly and in a transparent manner. We collect and process information about you only where we have legal bases for doing so.</p>

                <h4>3. Use of information</h4>
                <p>We may use information to fulfill our contractual obligations, for our legitimate interests, or where you have given us your consent.</p>
                
                <h4>4. Security of your personal information</h4>
                <p>We will protect personal information by reasonable security safeguards against loss and theft, as well as unauthorized access, disclosure, copying, use or modification.</p>
                
                <h4>5. Your rights and controlling your personal information</h4>
                <p>You always retain the right to withhold personal information from us, with the understanding that your experience of our website may be affected. We will not discriminate against you for exercising any of your rights over your personal information.</p>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
