-- Run this SQL in your Supabase SQL Editor to create the necessary tables

-- Admins Table
CREATE TABLE IF NOT EXISTS admins (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Products Table
CREATE TABLE IF NOT EXISTS products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  price NUMERIC NOT NULL,
  category TEXT NOT NULL,
  image_url TEXT NOT NULL,
  is_published BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Requests Table
CREATE TABLE IF NOT EXISTS requests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  message TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'contacted', 'completed', 'cancelled')),
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Settings Table
CREATE TABLE IF NOT EXISTS settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  website_title TEXT DEFAULT 'Metal Art & Product Design',
  admin_email TEXT NOT NULL,
  admin_phone TEXT NOT NULL,
  logo_url TEXT,
  hero_subtitle TEXT DEFAULT 'Bespoke Metal Craft',
  hero_title TEXT DEFAULT 'Where Metal Meets Mastery',
  hero_button TEXT DEFAULT 'Explore Collection',
  featured_title TEXT DEFAULT 'Featured Works',
  featured_description TEXT DEFAULT 'Explore our latest agricultural innovations, engineered with precision and built to transform modern farming.',
  collection_title TEXT DEFAULT 'The Collection',
  collection_description TEXT DEFAULT 'Browse our complete range of precision-engineered agricultural machinery and smart farming solutions. Every product is built with rugged durability, advanced engineering, and uncompromising attention to performance.',
  about_title TEXT DEFAULT 'The Atelier',
  about_subtitle TEXT DEFAULT 'Forging the Future of Agriculture',
  about_story TEXT DEFAULT E'VALLERY AgriWorks was founded on a singular vision: to redefine modern agriculture through precision-engineered machinery and innovative rural technologies. Our workshop combines rugged fabrication expertise with advanced engineering to create durable solutions built for the future of farming.\n\nEvery machine that leaves our facility reflects our commitment to performance, reliability, and craftsmanship. We don’t simply manufacture equipment; we engineer tools that empower farmers, increase productivity, and withstand real-world agricultural demands.\n\nFrom smart farming systems and custom agricultural machinery to heavy-duty field equipment and next-generation rural mobility solutions, our work is defined by uncompromising durability, functional innovation, and a bold engineering identity.',
  about_philosophy_title TEXT DEFAULT 'Our Philosophy',
  about_philosophy_text TEXT DEFAULT 'We believe that true luxury lies in the details. The weight of a handle, the patina of aged brass, the perfect weld—these are the elements that transform the ordinary into the extraordinary.',
  about_process_title TEXT DEFAULT 'Our Process',
  about_process_text TEXT DEFAULT 'Each project begins with a dialogue. We work closely with our clients to understand their vision, translating concepts into detailed designs before our master craftsmen bring them to life.',
  website_description TEXT DEFAULT 'Crafting innovative agricultural machinery and smart farming solutions with uncompromising durability and precision engineering.',
  atelier_address TEXT DEFAULT 'Kanniyakumari\nTamil Nadu\nIndia',
  instagram_username TEXT DEFAULT '@vallery_studio.lab',
  formspree_key TEXT DEFAULT '',
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);
