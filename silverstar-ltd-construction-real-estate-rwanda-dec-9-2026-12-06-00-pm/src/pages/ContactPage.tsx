import React, { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { Reveal } from '../components/MotionPrimitives';

export const ContactPage: React.FC = () => {
  const { publicSite, submitEnquiry } = useSiteData();
  const { contact } = publicSite;

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Residential & Investment Enquiry');
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (fullName.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setErrorMsg('Please provide a brief description of your project or enquiry.');
      return;
    }

    submitEnquiry({
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim() || 'Not provided',
      subject: subject.trim(),
      message: message.trim(),
    });
    setSubmitted(true);
    setFullName('');
    setEmail('');
    setPhone('');
    setMessage('');
  };

  return (
    <div className="bg-white">
      <section className="relative bg-architectural-dark text-white py-16 lg:py-22 overflow-hidden">
        <div className="absolute inset-0 bg-architectural-grid opacity-45 pointer-events-none" />
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-4 relative z-10">
          <p className="text-sm font-medium text-[#C8CFD9]">Contact Silverstar Ltd</p>
          <h1
            className="font-display font-semibold tracking-tight text-white max-w-2xl leading-[1.12]"
            style={{ fontSize: 'clamp(2rem, 3.6vw, 3.1rem)', textWrap: 'balance' }}
          >
            Start a Conversation With Our Kigali Team.
          </h1>
          <p className="text-base sm:text-lg text-[#9CA5B4] max-w-2xl leading-relaxed">
            Whether commissioning a commercial build, scheduling a residential viewing, or exploring
            development partnerships in Rwanda, our engineering and advisory desk is ready to assist.
          </p>
        </div>
        <div className="h-[1px] w-full chrome-hairline absolute bottom-0 left-0" />
      </section>

      <section className="py-16 lg:py-24">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Contact Details & Kigali Office Card */}
          <Reveal className="lg:col-span-5 space-y-8">
            <div className="space-y-6">
              <h2 className="font-display text-2xl font-semibold text-[#13161C]">
                {contact.officeName}
              </h2>

              <div className="space-y-4 text-sm text-[#4A5260]">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#5E6775] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-medium text-[#13161C]">{contact.streetAddress}</div>
                    <div>
                      {contact.districtCity}, {contact.country}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#5E6775] shrink-0 mt-0.5" />
                  <div>
                    <a
                      href={`tel:${contact.phone.replace(/\s+/g, '')}`}
                      className="font-medium text-[#13161C] hover:text-[#4A5260] tabular-nums block transition-colors"
                    >
                      {contact.phone}
                    </a>
                    <span className="text-xs text-[#646D7A]">
                      WhatsApp Business: {contact.whatsapp}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-[#5E6775] shrink-0 mt-0.5" />
                  <a
                    href={`mailto:${contact.email}`}
                    className="font-medium text-[#13161C] hover:text-[#4A5260] transition-colors"
                  >
                    {contact.email}
                  </a>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-[#5E6775] shrink-0 mt-0.5" />
                  <div>{contact.officeHours}</div>
                </div>
              </div>
            </div>

            {/* Brushed Charcoal & Silver Architectural Location Diagram */}
            <div className="rounded-lg border border-[#DCE0E7] bg-architectural-dark text-white p-6 space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#D7DCE4] font-medium">{contact.mapDistrictLabel}</span>
                <span className="font-mono text-[#9CA5B4] tabular-nums">
                  {contact.coordinatesLabel}
                </span>
              </div>
              <div className="relative h-44 rounded bg-[#0C0E12] border border-white/10 overflow-hidden flex items-center justify-center">
                <svg
                  viewBox="0 0 400 180"
                  className="w-full h-full opacity-80"
                  aria-hidden="true"
                >
                  <path d="M0 130 Q140 90 400 110" stroke="#2D3340" strokeWidth="10" fill="none" />
                  <path d="M60 0 L190 180" stroke="#2D3340" strokeWidth="6" fill="none" />
                  <path d="M260 0 L220 180" stroke="#424B5D" strokeWidth="4" fill="none" />
                  <path d="M0 55 L400 72" stroke="#424B5D" strokeWidth="3" fill="none" />
                  <circle cx="204" cy="94" r="24" fill="#D7DCE4" fillOpacity="0.16" />
                  <circle cx="204" cy="94" r="6" fill="#E4E8EE" />
                </svg>
                <div className="absolute bottom-3 left-3 bg-[#13161C]/90 px-3 py-1.5 rounded border border-white/15 text-xs text-[#E4E8EE]">
                  Silverstar Headquarters · Kigali
                </div>
              </div>
            </div>
          </Reveal>

          {/* Enquiry Form */}
          <Reveal
            delay={0.08}
            className="lg:col-span-7 bg-[#F5F6F8] border border-[#DCE0E7] rounded-lg p-6 sm:p-10"
          >
            {submitted ? (
              <div className="py-10 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-[#13161C] mx-auto" />
                <h3 className="font-display text-2xl font-semibold text-[#13161C]">
                  Enquiry Received
                </h3>
                <p className="text-sm text-[#4A5260] max-w-md mx-auto">
                  Thank you for contacting {publicSite.company.name}. Your message has been logged
                  and our Kigali client advisory desk will respond within one business day.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="px-5 py-2.5 rounded charcoal-metallic-btn text-sm font-medium"
                >
                  Send Another Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div className="space-y-1">
                  <h2 className="font-display text-xl font-semibold text-[#13161C]">
                    Project & Property Enquiry Form
                  </h2>
                  <p className="text-xs text-[#646D7A]">
                    Submissions are saved in this prototype and visible in the Administrator
                    Dashboard.
                  </p>
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="p-3 rounded bg-red-50 border border-red-200 text-xs font-medium text-red-800"
                  >
                    {errorMsg}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="contact-name" className="block text-xs font-medium text-[#13161C]">
                      Full Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Aline Mukamana"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D1D7E0] rounded focus:outline-none focus:border-[#13161C]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="contact-email" className="block text-xs font-medium text-[#13161C]">
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.rw"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D1D7E0] rounded focus:outline-none focus:border-[#13161C]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="contact-phone" className="block text-xs font-medium text-[#13161C]">
                      Phone / WhatsApp
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+250 788 ..."
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D1D7E0] rounded focus:outline-none focus:border-[#13161C]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="contact-subject" className="block text-xs font-medium text-[#13161C]">
                      Enquiry Topic
                    </label>
                    <select
                      id="contact-subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D1D7E0] rounded focus:outline-none focus:border-[#13161C]"
                    >
                      <option>Residential & Investment Enquiry</option>
                      <option>Turnkey Construction Tender</option>
                      <option>Property Management Services</option>
                      <option>Private Site Tour</option>
                      <option>General Corporate Enquiry</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-message" className="block text-xs font-medium text-[#13161C]">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your timeline, property interest, or construction scope..."
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D1D7E0] rounded focus:outline-none focus:border-[#13161C]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto px-7 py-3 rounded charcoal-metallic-btn text-sm font-semibold"
                >
                  Submit Enquiry
                </button>
              </form>
            )}
          </Reveal>
        </div>
      </section>
    </div>
  );
};
