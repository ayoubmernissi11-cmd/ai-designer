# AI Designer — توليد صور المنتجات

أداة لتوليد صور تسويقية احترافية للمنتجات باستخدام Fal.ai.

## خطوات النشر على Vercel

### 1. رفع الكود على GitHub
1. اذهب إلى [github.com/new](https://github.com/new)
2. اسم المشروع: `ai-designer`
3. اضغط **Create repository**
4. ارفع الملفات (drag & drop أو عبر GitHub Desktop)

### 2. النشر على Vercel
1. اذهب إلى [vercel.com](https://vercel.com)
2. اضغط **Add New Project**
3. اختر repository `ai-designer`
4. قبل الضغط على Deploy، اذهب إلى **Environment Variables** وأضف:
   - Name: `FAL_KEY`
   - Value: مفتاح Fal.ai الخاص بك
5. اضغط **Deploy**

### 3. الموقع جاهز!
ستحصل على رابط مثل: `https://ai-designer-xxx.vercel.app`

## ملاحظة مهمة
لا ترفع ملف `.env.local` على GitHub — وهو مُستثنى تلقائياً عبر `.gitignore`
