"use client";

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/lib/supabase';

export default function ContactForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    whatsapp: '',
    service: '',
    date: '',
    message: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState(false);

  const validate = () => {
    let tempErrors: Record<string, string> = {};
    if (!formData.name) tempErrors.name = "Nama lengkap wajib diisi";
    if (!formData.email) {
      tempErrors.email = "Email wajib diisi";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      tempErrors.email = "Format email tidak valid";
    }
    if (!formData.whatsapp) tempErrors.whatsapp = "Nomor WhatsApp wajib diisi";
    if (!formData.service) tempErrors.service = "Pilih jenis layanan";
    if (!formData.date) tempErrors.date = "Tanggal pemotretan wajib diisi";
    if (!formData.message) tempErrors.message = "Pesan wajib diisi";
    
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitMessage(null);
    if (validate()) {
      setIsSubmitting(true);
      const { error } = await supabase.from('contact_messages').insert({
        name: formData.name.trim(),
        email: formData.email.trim(),
        whatsapp: formData.whatsapp.trim() || null,
        shooting_date: formData.date || null,
        service: formData.service || null,
        message: formData.message.trim(),
      });

      if (error) {
        console.error('Contact message submission failed:', error);
        setSubmitError(true);
        setSubmitMessage('Pesan gagal dikirim. Silakan coba lagi.');
      } else {
        setSubmitError(false);
        setSubmitMessage('Pesan berhasil dikirim. Tim kami akan segera menghubungi Anda.');
        setFormData({ name: '', email: '', whatsapp: '', service: '', date: '', message: '' });
      }
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  return (
    <section className="bg-[#FAFAFA] py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-start">
          
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl font-bold text-[#111827] mb-2">Kirim Pesan</h2>
            <p className="text-[#6B7280] mb-8">Isi formulir di bawah ini dan tim kami akan segera menghubungi Anda.</p>
            
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1.5">Nama Lengkap</label>
                  <Input 
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="John Doe"
                    className={`bg-white border-[#E5E7EB] ${errors.name ? 'border-red-500' : ''}`}
                  />
                  {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1.5">Email</label>
                  <Input 
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="john@example.com"
                    className={`bg-white border-[#E5E7EB] ${errors.email ? 'border-red-500' : ''}`}
                  />
                  {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1.5">Nomor WhatsApp</label>
                  <Input 
                    name="whatsapp"
                    value={formData.whatsapp}
                    onChange={handleChange}
                    placeholder="+62 812..."
                    className={`bg-white border-[#E5E7EB] ${errors.whatsapp ? 'border-red-500' : ''}`}
                  />
                  {errors.whatsapp && <p className="text-red-500 text-xs mt-1">{errors.whatsapp}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1.5">Tanggal Pemotretan</label>
                  <Input 
                    name="date"
                    type="date"
                    value={formData.date}
                    onChange={handleChange}
                    className={`bg-white border-[#E5E7EB] ${errors.date ? 'border-red-500' : ''}`}
                  />
                  {errors.date && <p className="text-red-500 text-xs mt-1">{errors.date}</p>}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#111827] mb-1.5">Jenis Layanan</label>
                <select 
                  name="service"
                  value={formData.service}
                  onChange={handleChange}
                  className={`flex h-10 w-full rounded-md border border-[#E5E7EB] bg-white px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${errors.service ? 'border-red-500' : ''}`}
                >
                  <option value="">Pilih Layanan</option>
                  <option value="Wedding">Wedding</option>
                  <option value="Pre-Wedding">Pre-Wedding</option>
                  <option value="Family Portrait">Family Portrait</option>
                  <option value="Personal Portrait">Personal Portrait</option>
                  <option value="Commercial">Commercial</option>
                </select>
                {errors.service && <p className="text-red-500 text-xs mt-1">{errors.service}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-[#111827] mb-1.5">Pesan</label>
                <textarea 
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Ceritakan detail kebutuhan Anda..."
                  className={`flex w-full rounded-md border border-[#E5E7EB] bg-white px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${errors.message ? 'border-red-500' : ''}`}
                />
                {errors.message && <p className="text-red-500 text-xs mt-1">{errors.message}</p>}
              </div>

              <Button type="submit" className="w-full bg-[#111827] hover:bg-[#111827]/90 text-white" disabled={isSubmitting}>
                {isSubmitting ? 'Mengirim...' : 'Kirim Pesan'}
              </Button>
              {submitMessage && (
                <p className={`text-sm ${submitError ? 'text-red-600' : 'text-green-600'}`} role="status">
                  {submitMessage}
                </p>
              )}
            </form>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="relative h-full min-h-[500px] rounded-2xl overflow-hidden"
          >
            {/* Using a placeholder for the studio image since we don't have assets yet */}
            <div className="absolute inset-0 bg-[#E5E7EB]">
              <img 
                src="/images/images_unsplash_com/092343d4e9bea73a.jpg" 
                alt="Frame Studio Interior" 
                className="object-cover w-full h-full"
              />
            </div>
          </motion.div>
          
        </div>
      </div>
    </section>
  );
}
