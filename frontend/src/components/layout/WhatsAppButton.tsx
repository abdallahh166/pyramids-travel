import { FaWhatsapp } from 'react-icons/fa';
import { motion } from 'framer-motion';
import { WHATSAPP_NUMBER } from '@/utils/constants';

const WhatsAppButton = () => {
  const message = 'Hello! I have a question about your travel packages.';
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  return (
    <motion.a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-50 bg-success text-card p-4 rounded-full shadow-lg hover:scale-110 transition-transform duration-300"
      initial={{ opacity: 0, y: 100 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1 }}
      aria-label="Contact us on WhatsApp"
    >
      <FaWhatsapp size={28} />
    </motion.a>
  );
};

export default WhatsAppButton;
