import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { FaMapMarkerAlt, FaPhone, FaEnvelope, FaWhatsapp, FaClock } from 'react-icons/fa';
import { useUIStore } from '@/store/uiStore';
import { COMPANY_INFO } from '@/utils/constants';
import { images } from '@/utils/images';
import { inquiryService } from '@/services/inquiryService';
import { getApiError, setValidationErrors } from '@/utils/formError';

const contactSchema = z.object({
  fullName: z.string().min(3, 'Name must be at least 3 characters'),
  email: z.string().email('Invalid email'),
  phone: z.string().min(10, 'Invalid phone number'),
  subject: z.string().optional(),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

type ContactForm = z.infer<typeof contactSchema>;

const ContactPage = () => {
  const { language } = useUIStore();
  const { register, handleSubmit, formState: { errors }, reset, setError } = useForm<ContactForm>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data: ContactForm) => {
    try {
      await inquiryService.create({
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        subject: data.subject,
        message: data.message,
      });
      toast.success(language === 'ar' ? 'تم إرسال الرسالة بنجاح!' : 'Message sent! We\'ll respond within 24 hours.');
      reset();
    } catch (err: unknown) {
      const { message: msg, validationErrors: ve } = getApiError(err);
      if (ve) setValidationErrors(ve, setError);
      toast.error(msg);
    }
  };

  return (
    <main>
      {/* Hero */}
      <section className="relative h-64 md:h-80 flex items-end overflow-hidden">
        <img src={images.heroPyramids} alt="Contact us" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-primary/60" />
        <div className="relative z-10 container mx-auto px-4 pb-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <p className="text-gold-light text-sm tracking-widest uppercase mb-2">
              {language === 'ar' ? 'تواصل معنا' : 'Get In Touch'}
            </p>
            <h1 className="text-3xl md:text-5xl font-display font-bold text-primary-foreground">
              {language === 'ar' ? 'نحن هنا لمساعدتك' : "We're Here to Help"}
            </h1>
            <p className="text-primary-foreground/80 mt-2 max-w-lg">
              {language === 'ar' ? 'دعنا نساعدك في التخطيط لرحلتك المثالية' : 'Let us help you plan your perfect trip to Egypt'}
            </p>
          </motion.div>
        </div>
      </section>

      {/* Content */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Form */}
            <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <h2 className="text-2xl font-display font-bold text-foreground mb-6">
                {language === 'ar' ? 'أرسل لنا رسالة' : 'Send Us a Message'}
              </h2>
              <form onSubmit={handleSubmit(onSubmit)} className="bg-card rounded-xl shadow-card p-8 space-y-5">
                <div>
                  <label className="block text-sm font-medium text-card-foreground mb-1">
                    {language === 'ar' ? 'الاسم الكامل' : 'Full Name'} *
                  </label>
                  <input
                    {...register('fullName')}
                    className="w-full px-4 py-2.5 border border-border rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
                    placeholder={language === 'ar' ? 'اسمك الكامل' : 'Your full name'}
                  />
                  {errors.fullName && <p className="text-xs text-destructive mt-1">{errors.fullName.message}</p>}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-card-foreground mb-1">
                      {language === 'ar' ? 'البريد الإلكتروني' : 'Email'} *
                    </label>
                    <input
                      type="email"
                      {...register('email')}
                      className="w-full px-4 py-2.5 border border-border rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
                      placeholder="your@email.com"
                    />
                    {errors.email && <p className="text-xs text-destructive mt-1">{errors.email.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-card-foreground mb-1">
                      {language === 'ar' ? 'الهاتف' : 'Phone'} *
                    </label>
                    <input
                      type="tel"
                      {...register('phone')}
                      className="w-full px-4 py-2.5 border border-border rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
                      placeholder="+20 1234567890"
                    />
                    {errors.phone && <p className="text-xs text-destructive mt-1">{errors.phone.message}</p>}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-card-foreground mb-1">
                    {language === 'ar' ? 'الموضوع' : 'Subject'}
                  </label>
                  <input
                    {...register('subject')}
                    className="w-full px-4 py-2.5 border border-border rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
                    placeholder={language === 'ar' ? 'موضوع الرسالة' : 'What is this about?'}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-card-foreground mb-1">
                    {language === 'ar' ? 'الرسالة' : 'Message'} *
                  </label>
                  <textarea
                    {...register('message')}
                    rows={5}
                    className="w-full px-4 py-2.5 border border-border rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50 resize-none"
                    placeholder={language === 'ar' ? 'أخبرنا عن خطط سفرك...' : 'Tell us about your travel plans...'}
                  />
                  {errors.message && <p className="text-xs text-destructive mt-1">{errors.message.message}</p>}
                </div>
                <button
                  type="submit"
                  className="w-full py-3 bg-gradient-gold text-primary font-bold rounded-lg text-sm hover:shadow-gold transition-all duration-300"
                >
                  {language === 'ar' ? 'إرسال الرسالة' : 'Send Message'}
                </button>
              </form>
            </motion.div>

            {/* Contact Info */}
            <motion.div initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="space-y-6">
              <h2 className="text-2xl font-display font-bold text-foreground mb-6">
                {language === 'ar' ? 'معلومات الاتصال' : 'Contact Information'}
              </h2>

              <div className="bg-card rounded-xl shadow-card p-6 space-y-5">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-gradient-gold rounded-lg flex items-center justify-center flex-shrink-0">
                    <FaMapMarkerAlt className="text-primary" size={16} />
                  </div>
                  <div>
                    <h4 className="font-semibold text-card-foreground text-sm">Address</h4>
                    <p className="text-muted-foreground text-sm">{language === 'ar' ? COMPANY_INFO.addressAr : COMPANY_INFO.address}</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-gradient-gold rounded-lg flex items-center justify-center flex-shrink-0">
                    <FaPhone className="text-primary" size={16} />
                  </div>
                  <div>
                    <h4 className="font-semibold text-card-foreground text-sm">Phone</h4>
                    <a href={`tel:${COMPANY_INFO.phone}`} className="text-muted-foreground text-sm hover:text-accent transition-colors">{COMPANY_INFO.phone}</a>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-gradient-gold rounded-lg flex items-center justify-center flex-shrink-0">
                    <FaEnvelope className="text-primary" size={16} />
                  </div>
                  <div>
                    <h4 className="font-semibold text-card-foreground text-sm">Email</h4>
                    <a href={`mailto:${COMPANY_INFO.email}`} className="text-muted-foreground text-sm hover:text-accent transition-colors">{COMPANY_INFO.email}</a>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-success rounded-lg flex items-center justify-center flex-shrink-0">
                    <FaWhatsapp className="text-card" size={16} />
                  </div>
                  <div>
                    <h4 className="font-semibold text-card-foreground text-sm">WhatsApp</h4>
                    <a
                      href={`https://wa.me/${COMPANY_INFO.whatsapp}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-muted-foreground text-sm hover:text-accent transition-colors"
                    >
                      {COMPANY_INFO.whatsapp}
                    </a>
                  </div>
                </div>
              </div>

              {/* Business Hours */}
              <div className="bg-card rounded-xl shadow-card p-6">
                <div className="flex items-center gap-3 mb-4">
                  <FaClock className="text-accent" size={18} />
                  <h3 className="font-display font-bold text-card-foreground">
                    {language === 'ar' ? 'ساعات العمل' : 'Business Hours'}
                  </h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-card-foreground">
                    <span>{language === 'ar' ? 'الاثنين - الجمعة' : 'Monday - Friday'}</span>
                    <span className="font-medium">{COMPANY_INFO.hours.weekday}</span>
                  </div>
                  <div className="flex justify-between text-card-foreground">
                    <span>{language === 'ar' ? 'السبت' : 'Saturday'}</span>
                    <span className="font-medium">{COMPANY_INFO.hours.saturday}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>{language === 'ar' ? 'الأحد' : 'Sunday'}</span>
                    <span className="font-medium">{COMPANY_INFO.hours.sunday}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default ContactPage;
