import express from 'express';
import { supabase } from '../utils/supabase.js';
import { authenticateAdmin } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import { uploadToCloudinary } from '../utils/cloudinary.js';

const router = express.Router();

const DEFAULT_ABOUT_STORY = [
  'VALLERY AgriWorks was founded on a singular vision: to redefine modern agriculture through precision-engineered machinery and innovative rural technologies. Our workshop combines rugged fabrication expertise with advanced engineering to create durable solutions built for the future of farming.',
  'Every machine that leaves our facility reflects our commitment to performance, reliability, and craftsmanship. We don’t simply manufacture equipment; we engineer tools that empower farmers, increase productivity, and withstand real-world agricultural demands.',
  'From smart farming systems and custom agricultural machinery to heavy-duty field equipment and next-generation rural mobility solutions, our work is defined by uncompromising durability, functional innovation, and a bold engineering identity.',
].join('\n\n');

type SettingFieldSpec = {
  apiKey: string;
  dbCol: string;
  defaultValue: string;
  requiredNonEmpty?: boolean;
};

const SETTINGS_FIELDS: SettingFieldSpec[] = [
  { apiKey: 'websiteTitle', dbCol: 'website_title', defaultValue: 'Metal Art & Product Design', requiredNonEmpty: true },
  { apiKey: 'adminEmail', dbCol: 'admin_email', defaultValue: process.env.DEFAULT_ADMIN_EMAIL || 'admin@example.com', requiredNonEmpty: true },
  { apiKey: 'adminPhone', dbCol: 'admin_phone', defaultValue: '8807972934', requiredNonEmpty: true },
  { apiKey: 'heroSubtitle', dbCol: 'hero_subtitle', defaultValue: 'Bespoke Metal Craft' },
  { apiKey: 'heroTitle', dbCol: 'hero_title', defaultValue: 'Where Metal Meets Mastery' },
  { apiKey: 'heroButton', dbCol: 'hero_button', defaultValue: 'Explore Collection' },
  { apiKey: 'featuredTitle', dbCol: 'featured_title', defaultValue: 'Featured Works' },
  {
    apiKey: 'featuredDescription',
    dbCol: 'featured_description',
    defaultValue:
      'Explore our latest agricultural innovations, engineered with precision and built to transform modern farming.',
  },
  { apiKey: 'collectionTitle', dbCol: 'collection_title', defaultValue: 'The Collection' },
  {
    apiKey: 'collectionDescription',
    dbCol: 'collection_description',
    defaultValue:
      'Browse our complete range of precision-engineered agricultural machinery and smart farming solutions. Every product is built with rugged durability, advanced engineering, and uncompromising attention to performance.',
  },
  { apiKey: 'aboutTitle', dbCol: 'about_title', defaultValue: 'The Atelier' },
  { apiKey: 'aboutSubtitle', dbCol: 'about_subtitle', defaultValue: 'Forging the Future of Agriculture' },
  { apiKey: 'aboutStory', dbCol: 'about_story', defaultValue: DEFAULT_ABOUT_STORY },
  { apiKey: 'aboutPhilosophyTitle', dbCol: 'about_philosophy_title', defaultValue: 'Our Philosophy' },
  {
    apiKey: 'aboutPhilosophyText',
    dbCol: 'about_philosophy_text',
    defaultValue:
      'We believe that true luxury lies in the details. The weight of a handle, the patina of aged brass, the perfect weld—these are the elements that transform the ordinary into the extraordinary.',
  },
  { apiKey: 'aboutProcessTitle', dbCol: 'about_process_title', defaultValue: 'Our Process' },
  {
    apiKey: 'aboutProcessText',
    dbCol: 'about_process_text',
    defaultValue:
      'Each project begins with a dialogue. We work closely with our clients to understand their vision, translating concepts into detailed designs before our master craftsmen bring them to life.',
  },
  { apiKey: 'atelierAddress', dbCol: 'atelier_address', defaultValue: 'Kanniyakumari\nTamil Nadu\nIndia' },
  { apiKey: 'instagramUsername', dbCol: 'instagram_username', defaultValue: '@vallery_studio.lab' },
  {
    apiKey: 'websiteDescription',
    dbCol: 'website_description',
    defaultValue:
      'Crafting innovative agricultural machinery and smart farming solutions with uncompromising durability and precision engineering.',
  },
  { apiKey: 'formspreeKey', dbCol: 'formspree_key', defaultValue: '' },
];

const formatSettingsResponse = (settings: any, overrides: Record<string, any> = {}) => {
  const result: Record<string, any> = { logoUrl: settings?.logo_url };
  for (const field of SETTINGS_FIELDS) {
    result[field.apiKey] = settings?.[field.dbCol] || overrides[field.apiKey] || field.defaultValue;
  }
  return result;
};

// Get settings (public)
router.get('/', async (req, res) => {
  try {
    let { data: settings, error } = await supabase.from('settings').select('*').limit(1).single();
    
    if (error || !settings) {
      settings = {};
    }
    
    res.json(formatSettingsResponse(settings));
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update settings (admin)
router.put('/', authenticateAdmin, upload.single('logo'), async (req: any, res) => {
  try {
    const { adminName, websiteTitle, adminEmail, adminPhone } = req.body;
    
    let { data: settings } = await supabase.from('settings').select('*').limit(1).single();
    
    const updateData: Record<string, any> = {};
    for (const field of SETTINGS_FIELDS) {
      const value = req.body[field.apiKey];
      if (field.requiredNonEmpty ? Boolean(value) : value !== undefined) {
        updateData[field.dbCol] = value;
      }
    }

    if (req.file) {
      updateData.logo_url = await uploadToCloudinary(req.file.buffer);
    }

    const persistSettings = async (payload: Record<string, any>) => {
      if (!settings) {
        const { data, error } = await supabase.from('settings').insert([payload]).select().single();
        if (error) throw error;
        return data;
      }
      const { data, error } = await supabase.from('settings').update(payload).eq('id', settings.id).select().single();
      if (error) throw error;
      return data;
    };

    let updateError: string | undefined;
    const missingColumns: string[] = [];
    const remainingData: Record<string, any> = { ...updateData };

    while (Object.keys(remainingData).length > 0) {
      try {
        settings = await persistSettings(remainingData);
        break;
      } catch (err: any) {
        const msg = err?.message || '';
        const isMissingCol = msg.includes('column') || msg.includes('does not exist') || msg.includes('attribute');
        if (!isMissingCol) throw err;

        updateError = 'DATABASE_COLUMNS_MISSING';
        const colMatch = msg.match(/'([^']+)'\s+column|column\s+"([^"]+)"/);
        const missingCol = colMatch?.[1] || colMatch?.[2];

        if (missingCol && missingCol in remainingData) {
          missingColumns.push(missingCol);
          delete remainingData[missingCol];
          continue;
        }

        // Generic fallback to core columns if column name couldn't be parsed
        const fallbackData: any = {};
        if (websiteTitle) fallbackData.website_title = websiteTitle;
        if (adminEmail) fallbackData.admin_email = adminEmail;
        if (adminPhone) fallbackData.admin_phone = adminPhone;
        if (req.file) fallbackData.logo_url = updateData.logo_url;
        settings = await persistSettings(fallbackData);
        break;
      }
    }

    if (adminName) {
      await supabase.from('admins').update({ name: adminName }).eq('id', req.adminId);
    }

    res.json({
      ...formatSettingsResponse(settings, req.body),
      warning: updateError,
      ...(missingColumns.length > 0 ? { missingColumns } : {}),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
