import Link from 'next/link';

import { SITE_NAME } from '../../../@generic/constant/site-name.constant.ts';
import { SITE_ORIGIN } from '../../../@generic/constant/site-origin.constant.ts';
import { homePageMetadata } from '../../../home/metadata/home-page.metadata.ts';
import { privacyPolicyPageMetadata } from '../../../product/metadata/privacy-policy-page.metadata.ts';
import { sudokuInChatGptAndClaudePageMetadata } from '../../../product/metadata/sudoku-in-chat-gpt-and-claude-page.metadata.ts';
import { PageHeader } from '../../../seo/component/page-header.component.tsx';
import { buildPageMetadata } from '../../../seo/util/build-page-metadata.util.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(privacyPolicyPageMetadata);

const CONTACT_EMAIL = 'vitalyiegorov@gmail.com';
const EFFECTIVE_DATE = '25 May 2023';
const LAST_UPDATED_DATE = '2 December 2026';

const BREADCRUMBS = [{ label: 'Home', path: homePageMetadata.path }, { label: 'Privacy policy' }];

const PrivacyPolicyPage = () => (
    <main>
        <PageHeader metadata={privacyPolicyPageMetadata} breadcrumbs={BREADCRUMBS} />
        <p>Privacy Policy Effective Date: {EFFECTIVE_DATE}</p>
        <p>Thank you for choosing {SITE_NAME} (“App,” “we,” “us,” or “our”).</p>
        <p>
            This Privacy Policy is intended to inform you about the types of information we collect from you when you use our App, how we
            use that information, and the choices you have regarding our use of your information.
        </p>
        <h2>Information We Collect</h2>
        <p>
            1.1 Personal Information: We do not knowingly collect personal information from children under the age of 13. If you are a
            parent or guardian and believe that your child has provided us with personal information, please contact us immediately at{' '}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>, and we will take steps to remove that information from our systems.
        </p>
        <p>
            1.2 Non-Personal Information: When you use our App, we may collect certain non-personal information, such as device information
            (including device type, operating system version, and unique device identifiers), usage data (such as the features you use
            within the App and the time spent on each feature), and anonymized user analytics data.
        </p>
        <h2>Use of Information</h2>
        <p>
            2.1 Non-Personal Information: We use non-personal information for statistical purposes, to improve and optimize our App, and to
            enhance user experience. This information helps us understand how users interact with our App and allows us to make necessary
            updates and improvements.
        </p>
        <p>
            2.2 Third-Party Analytics: We may use third-party analytics tools to collect, measure, and analyze non-personal information.
            These tools assist us in understanding user behavior and preferences, and they help us provide a better user experience.
        </p>
        <h2>3. Data Security</h2>
        <p>
            We are committed to protecting the security of your information. We implement reasonable technical and organizational measures
            to safeguard your data against unauthorized access, loss, or alteration. However, please be aware that no method of transmission
            over the internet or electronic storage is 100% secure. While we strive to use commercially acceptable means to protect your
            information, we cannot guarantee its absolute security.
        </p>
        <h2>4. Children’s Privacy</h2>
        <p>
            Our App is intended for general audiences and does not specifically target or market to children under the age of 13. If a
            parent or guardian becomes aware that their child has provided us with personal information without their consent, they should
            contact us at <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. We will promptly delete the information from our records.
        </p>
        <h2>5. The ChatGPT and Claude App</h2>
        <p>
            The <Link href={sudokuInChatGptAndClaudePageMetadata.path}>{SITE_NAME} app in ChatGPT and connector in Claude</Link> use the
            endpoint <code>{SITE_ORIGIN}/mcp</code>.
        </p>
        <p>
            5.1 Account and personal information. {SITE_NAME} has no account or sign-in for this service. We do not collect your name, email
            address or conversation history. The server uses the requested difficulty and any Sudoku grids you send to answer the tool call.
            We do not store those grids. The board state lives only in the chat widget.
        </p>
        <p>
            5.2 Request metadata. Our hosting provider keeps operational request logs that include the IP address, request time and user
            agent. ChatGPT or Claude may attach identifiers, locale or approximate location information to a tool call. The {SITE_NAME}{' '}
            server ignores those fields and does not store them.
        </p>
        <p>5.3 Use of data. We do not sell this data, share it for advertising or use it to train models. The app has no ads.</p>
        <p>
            5.4 Your conversation: ChatGPT is operated by OpenAI and Claude by Anthropic. Your conversation, including what you type and
            what the assistant answers, is governed by the privacy policy of the product you use, and not by this one.
        </p>
        <h2>6. Changes to this Privacy Policy</h2>
        <p>
            We may update our Privacy Policy from time to time. We will notify you of any changes by posting the updated Privacy Policy
            within the App. We recommend that you review this Privacy Policy periodically for any updates or modifications.
        </p>
        <h2>7. Contact Us</h2>
        <p>
            If you have any questions or concerns about this Privacy Policy or our privacy practices, please contact us at{' '}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
        <p>By using {SITE_NAME}, you agree to the collection and use of information as described in this Privacy Policy.</p>
        <p>Last updated: {LAST_UPDATED_DATE}</p>
    </main>
);

export default PrivacyPolicyPage;
