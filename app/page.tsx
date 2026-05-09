import { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/app/components/ui/Button';

export const metadata: Metadata = {
  title: 'Lexova - Legal Platform',
};

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Navigation */}
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="text-2xl font-bold text-indigo-600">Lexova</div>
          <div className="flex gap-4">
            <Link href="/login">
              <Button variant="outline">Login</Button>
            </Link>
            <Link href="/register">
              <Button>Sign Up</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h1 className="text-5xl font-bold text-gray-900 mb-6">
          Legal Services Made Simple
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Document management, e-signatures, and connect with qualified lawyers all in one platform.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/register">
            <Button size="lg">Get Started Free</Button>
          </Link>
          <Link href="/lawyers">
            <Button variant="outline" size="lg">Find a Lawyer</Button>
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Features</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                title: 'Document Management',
                description: 'Create, upload, and manage your legal documents securely.'
              },
              {
                title: 'E-Signatures',
                description: 'Sign documents digitally with full audit trail and compliance.'
              },
              {
                title: 'Lawyer Network',
                description: 'Connect with qualified lawyers for consultations and legal advice.'
              }
            ].map((feature, idx) => (
              <div key={idx} className="p-6 border rounded-lg">
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
