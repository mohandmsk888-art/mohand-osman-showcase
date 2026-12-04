-- Optional illustrative records only. Keep as drafts until replaced with real product data.
INSERT INTO products (slug,brand_id,product_type,title,short_description,category,status,amazon_url,amazon_market,tshirt_details,book_details)
SELECT v.slug,b.id,v.product_type,v.title,v.short_description,v.category,'draft',NULL,NULL,v.tshirt_details::jsonb,v.book_details::jsonb
FROM (VALUES
('demo-teeloom-geometric','teeloom','tshirt','تيشيرت تجريبي – تصميم هندسي','بيانات نموذجية للتجربة فقط. استبدلها بوصف المنتج الحقيقي.','تصاميم','{}','{}'),
('demo-teeloom-minimal','teeloom','tshirt','تيشيرت تجريبي – أسلوب minimal','بيانات نموذجية للتجربة فقط. استبدلها بوصف المنتج الحقيقي.','تصاميم','{}','{}'),
('demo-mohand-book-one','mohand-osman','book','كتاب تجريبي – عنوان أول','سجل تجريبي غير منشور؛ لا يمثل كتابًا حقيقيًا.','تجريبي','{}','{}'),
('demo-mohand-book-two','mohand-osman','book','كتاب تجريبي – عنوان ثانٍ','سجل تجريبي غير منشور؛ لا يمثل كتابًا حقيقيًا.','تجريبي','{}','{}')
) AS v(slug,brand_slug,product_type,title,short_description,category,tshirt_details,book_details)
JOIN brands b ON b.slug=v.brand_slug
ON CONFLICT (slug) DO NOTHING;
