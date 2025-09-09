
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Briefcase } from 'lucide-react';

export default function OpportunitiesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-1 px-4 py-12 md:px-8">
        <div className="mx-auto w-full max-w-3xl space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-3xl font-bold">
                <Briefcase className="text-primary" />
                Opportunities
              </CardTitle>
            </CardHeader>
            <CardContent className="prose dark:prose-invert max-w-none">
              <p>
                Join us on our mission to build the future of social interaction. We are always looking for passionate, talented individuals to become part of our growing tribe.
              </p>

              <h3>Current Openings</h3>
              <p>We are not actively hiring for specific roles at this moment, but we believe that talent doesn't fit into neat boxes. If you are passionate about what we're building and believe you can contribute, we want to hear from you.</p>

              <h4>Areas of Interest</h4>
                <ul>
                    <li>Community Management</li>
                    <li>Solidity & Smart Contract Development</li>
                    <li>Frontend Engineering (Next.js, React)</li>
                    <li>Marketing & Growth</li>
                    <li>UI/UX Design</li>
                </ul>

              <h3>How to Apply</h3>
              <p>
                If you are interested in joining our team, please send your resume, a link to your portfolio or GitHub profile, and a brief introduction about why you want to work at Mnyama to our careers email address (to be provided).
              </p>
              <p>
                We are an equal opportunity employer and value diversity at our company. We do not discriminate on the basis of race, religion, color, national origin, gender, sexual orientation, age, marital status, veteran status, or disability status.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
