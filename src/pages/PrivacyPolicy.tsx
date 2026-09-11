// © 2025 Jeff. All rights reserved.
// Unauthorized copying, distribution, or modification of this file is strictly prohibited.

import React from "react";
import PublicLayout from "@/components/PublicLayout";

const PrivacyPolicy = () => {
  return (
    <div className="py-16 px-6 sm:px-8 bg-[#fcfdfd] dark:bg-[#08090b]">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-12 pb-8 border-b border-gray-200 dark:border-gray-800">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-3">
            Privacy Policy
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-sm italic">
            Last Updated: March 2026
          </p>
        </div>

        {/* Content */}
        <div className="space-y-8 text-gray-700 dark:text-gray-300">
          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              1. Introduction
            </h2>
            <p>
              Welcome to JTech AI ("Company," "we," "us," "our"). We are
              committed to protecting your privacy and ensuring you have a
              positive experience on our website and services. This Privacy
              Policy explains how we collect, use, disclose, and safeguard your
              information when you visit our website and use our services.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              2. Information We Collect
            </h2>
            <p className="mb-4">
              We may collect information about you in a variety of ways. The
              information we may collect on the site includes:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>
                <strong>Personal Data:</strong> Name, email address, phone
                number, billing address, and payment information when you
                register for an account or make a purchase.
              </li>
              <li>
                <strong>Usage Data:</strong> Information about how you interact
                with our services, including pages visited, time spent on pages,
                links clicked, and other actions taken.
              </li>
              <li>
                <strong>Device Information:</strong> Browser type, operating
                system, IP address, and other technical information.
              </li>
              <li>
                <strong>Cookies:</strong> We use cookies and similar tracking
                technologies to enhance your experience.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              3. How We Use Your Information
            </h2>
            <p className="mb-4">We use the information we collect to:</p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Provide, maintain, and improve our services</li>
              <li>Process transactions and send related information</li>
              <li>
                Send periodic emails regarding your account or service updates
              </li>
              <li>Respond to your inquiries and provide customer support</li>
              <li>
                Monitor and analyze trends, usage, and activities for service
                improvement
              </li>
              <li>Detect, prevent, and address technical issues and fraud</li>
              <li>Personalize and improve your experience</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              4. How We Protect Your Information
            </h2>
            <p>
              We implement appropriate technical and organizational measures to
              protect your personal information against unauthorized access,
              alteration, disclosure, or destruction. However, no method of
              transmission over the Internet is 100% secure, and we cannot
              guarantee absolute security.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              5. Sharing of Information
            </h2>
            <p className="mb-4">
              We do not sell, trade, or rent your personal information to third
              parties. We may share your information with:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>
                Service providers who assist us in operating our website and
                services
              </li>
              <li>Law enforcement when required by law</li>
              <li>Business partners with your consent</li>
              <li>
                Third parties in connection with company transactions such as
                mergers or acquisitions
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              6. Cookies and Tracking Technologies
            </h2>
            <p>
              We use cookies and similar tracking technologies to track activity
              on our site and hold certain information. You can instruct your
              browser to refuse cookies or alert you when cookies are being
              sent. However, some features of our site may not function properly
              if cookies are disabled.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              7. Third-Party Links
            </h2>
            <p>
              Our website may contain links to third-party websites. We are not
              responsible for the privacy practices of these external sites. We
              encourage you to review the privacy policies of any third-party
              website before providing your personal information.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              8. Your Rights and Choices
            </h2>
            <p className="mb-4">
              Depending on your location, you may have certain rights regarding
              your personal information, including:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>The right to access your personal information</li>
              <li>The right to correct inaccurate information</li>
              <li>The right to request deletion of your information</li>
              <li>The right to opt-out of marketing communications</li>
              <li>The right to data portability</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              9. Children's Privacy
            </h2>
            <p>
              Our services are not directed to children under the age of 13. We
              do not knowingly collect personal information from children under
              13. If we discover that a child under 13 has provided us with
              personal information, we will delete such information immediately.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              10. Changes to This Privacy Policy
            </h2>
            <p>
              We may update this Privacy Policy from time to time to reflect
              changes in our practices or for other operational, legal, or
              regulatory reasons. We will notify you of any material changes by
              posting the new Privacy Policy on this page and updating the "Last
              Updated" date above.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              11. Contact Us
            </h2>
            <p className="mb-4">
              If you have any questions about this Privacy Policy or our privacy
              practices, please contact us at:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Email: support@jtechai.com</li>
              <li>Website: https://jtech.co.ke</li>
            </ul>
          </section>

          {/* Back Link */}
          <div className="pt-8 border-t border-gray-200 dark:border-gray-800">
            <a
              href="/"
              className="inline-flex items-center gap-2 text-[#43b02a] dark:text-[#86bc25] hover:opacity-80 transition-opacity font-semibold"
            >
              ← Back to Home
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
