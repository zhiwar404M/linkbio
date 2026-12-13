// داتای بنەڕەتی: ئەگەر Firebase ڕێک نەخرابێت یان دانەبەزێت، ئەمە پیشان دەدرێت.
export const defaults = {
  name: "Zhiwar Jaff Dev",
  bio: "ئامادەین بۆ دروستکردنی: سیمینار • ڕاپۆرت • پۆستەر\nسیڤی • دیزاینی دەفتەر بۆ هەر بوارێک",
  avatar: "assets/profile.png",
  email: "",     // نموونە: "name@gmail.com"
  website: "",   // نموونە: "https://example.com"
  bg: {
    url: "assets/bg.gif",   // GIF / وێنە / ڤیدیۆی mp4 یان webm
    overlay: 0.45           // تاریکی سەر باگراوند (٠ تا ١)
  },
  links: [
    // دووگمەیەک ئەگەر چەند ئەکاونتی هەبێت (accounts)، کاتێک دادەگیرێت لیستی ئەکاونتەکان دەکرێتەوە
    { title: "Instagram", icon: "fab fa-instagram", enabled: true, url: "", accounts: [
        { title: "Sanaria Technology", url: "https://instagram.com/sanaria_technologya" },
        { title: "Sanaria Design",     url: "https://instagram.com/sanaria_design" } ] },
    { title: "TikTok",   url: "https://tiktok.com/@sanariadesign",       icon: "fab fa-tiktok",   enabled: true },
    { title: "Snapchat", url: "https://snapchat.com/add/sanariadesigne", icon: "fab fa-snapchat", enabled: true },
    { title: "Telegram", url: "https://t.me/Sanaria_Students_Tech",      icon: "fab fa-telegram", enabled: true },
    { title: "Facebook", icon: "fab fa-facebook", enabled: true, url: "", accounts: [
        { title: "Sanaria Technology", url: "https://facebook.com/sanariatechnologya" },
        { title: "Page 2",             url: "https://www.facebook.com/share/19JzZuzRRh/?mibextid=wwXIfr" } ] },
    { title: "YouTube",  url: "https://youtube.com/@sanaria_technology", icon: "fab fa-youtube",  enabled: true }
  ],
  ads: {
    enabled: true,
    cooldownHours: 12,   // دوای نیشاندانی ڕیکلام، ١٢ سەعات چاوەڕێ دەکات
    skipSeconds: 5,      // چەند چرکە تا دووگمەی بەردەوامبوون چالاک دەبێت
    items: [
      { title: "Sanaria Design", text: "سیمینار • ڕاپۆرت • پۆستەر • سیڤی", image: "", url: "https://instagram.com/sanaria_design" }
    ]
  }
};
