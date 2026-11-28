export const CONTACT = {
  instagramKsuCet: 'https://www.instagram.com/ksu.cet/',
  instagramKsuCse: 'https://www.instagram.com/cse.ksu.cet/',
  instagramSacCet: 'https://www.instagram.com/studentassistcell_cet/',
  sacWebsite: 'https://sac.ksucet.in/',
  youtube: '',
  email: '',
  whatsapp: 'https://wa.me/919207920722',
};
export const TEAM = { manager: { name: 'Rajath A', phone: '9207920722' }, web: [{ name: 'Subin', phone: '8891700667' }, { name: 'Mareo', phone: '73066 41617' }] };
export const waLink = (phone: string, name: string) => `https://wa.me/91${phone.replace(/\D/g, '')}?text=${encodeURIComponent(`Hi ${name}, I am writing from SAC LEARN.`)}`;
