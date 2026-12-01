import html
#!/usr/bin/env python3
"""
Mithila Games - Static Article Generator for SEO
Generates static HTML files for all articles in public/js/data/newsData.js
into news/{id}.html, ensuring 100% crawlability, metadata, OpenGraph, and JSON-LD schema.
"""

import os
import re
import json

def parse_news_data():
    js_path = 'public/js/data/newsData.js'
    with open(js_path, 'r', encoding='utf-8') as f:
        content = f.read()

    articles = []
    raw_articles = re.split(r'\n\s*\{\s*\n\s*id:\s*["\']', content)
    
    for block in raw_articles[1:]:
        block = 'id: "' + block
        
        id_m = re.search(r'id:\s*(["\'])(.*?)\1', block)
        title_m = re.search(r'title:\s*(["\'])(.*?)\1', block)
        date_m = re.search(r'date:\s*(["\'])(.*?)\1', block)
        cat_m = re.search(r'category:\s*(["\'])(.*?)\1', block)
        badge_m = re.search(r'badge:\s*(["\'])(.*?)\1', block)
        image_m = re.search(r'image:\s*(["\'])(.*?)\1', block)
        author_m = re.search(r'author:\s*(["\'])(.*?)\1', block)
        read_m = re.search(r'readTime:\s*(["\'])(.*?)\1', block)
        summary_m = re.search(r'summary:\s*(["\'])(.*?)\1', block)
        tags_m = re.search(r'tags:\s*\[(.*?)\]', block, re.DOTALL)
        content_m = re.search(r'content:\s*`(.*?)`', block, re.DOTALL)
        
        if not (id_m and title_m):
            continue
            
        tags = []
        if tags_m:
            raw_tags = tags_m.group(1)
            tags = [t.strip().strip('"\'') for t in raw_tags.split(',') if t.strip()]
            
        article = {
            'id': id_m.group(2).strip(),
            'title': title_m.group(2).strip(),
            'date': date_m.group(2).strip() if date_m else '2026-11-01',
            'category': cat_m.group(2).strip() if cat_m else 'GAME DEV & ENGINES',
            'badge': badge_m.group(2).strip() if badge_m else 'TECH GUIDE',
            'image': image_m.group(2).strip() if image_m else 'https://mithilagames.com/public/assets/images/wings_paper_hero.jpg',
            'author': author_m.group(2).strip() if author_m else 'Mithila Games Tech Team',
            'readTime': read_m.group(2).strip() if read_m else '5 MIN READ',
            'summary': summary_m.group(2).strip() if summary_m else '',
            'tags': tags,
            'content': content_m.group(1).strip() if content_m else '<p>Read more on Mithila Games.</p>'
        }
        articles.append(article)
        
    return articles

def generate_article_html(a):
    title = a['title']
    article_id = a['id']
    date = a['date']
    category = a['category']
    badge = a['badge']
    image = a['image']
    author = a['author']
    read_time = a['readTime']
    summary = a['summary']
    summary_escaped = html.escape(summary, quote=True)
    title_escaped = html.escape(title, quote=True)
    tags = a['tags']
    body_content = a['content']
    
    og_image = image
    if not og_image.startswith('http'):
        og_image = 'https://mithilagames.com/' + og_image.lstrip('/')

    display_image = image
    if not display_image.startswith('http') and not display_image.startswith('../'):
        display_image = '../' + display_image.lstrip('/')
        
    canonical_url = f"https://mithilagames.com/news/{article_id}.html"
    tags_html = "".join([f'<span class="px-2.5 py-1 rounded bg-panel border border-borderwire text-xs font-mono text-slate-300">#{t}</span>' for t in tags])
    
    schema_data = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "BlogPosting",
                "@id": f"{canonical_url}#article",
                "isPartOf": {
                    "@type": "Blog",
                    "@id": "https://mithilagames.com/news.html#blog",
                    "name": "Mithila Games Studio Devlogs",
                    "url": "https://mithilagames.com/news.html"
                },
                "headline": title,
                "description": summary,
                "image": og_image,
                "datePublished": date,
                "dateModified": date,
                "author": {
                    "@type": "Person",
                    "name": author,
                    "url": "https://mithilagames.com/Div.html" if "Divyanshu" in author else "https://mithilagames.com/about.html"
                },
                "publisher": {
                    "@type": "Organization",
                    "name": "Mithila Games",
                    "url": "https://mithilagames.com",
                    "logo": "https://mithilagames.com/public/assets/logo/logo.svg"
                },
                "mainEntityOfPage": canonical_url,
                "keywords": ", ".join(tags)
            },
            {
                "@type": "BreadcrumbList",
                "@id": f"{canonical_url}#breadcrumb",
                "itemListElement": [
                    {
                        "@type": "ListItem",
                        "position": 1,
                        "name": "Home",
                        "item": "https://mithilagames.com/"
                    },
                    {
                        "@type": "ListItem",
                        "position": 2,
                        "name": "News & Devlogs",
                        "item": "https://mithilagames.com/news.html"
                    },
                    {
                        "@type": "ListItem",
                        "position": 3,
                        "name": title,
                        "item": canonical_url
                    }
                ]
            }
        ]
    }
    
    schema_json = json.dumps(schema_data, indent=2)

    return f"""<!DOCTYPE html>
<html lang="en" class="scroll-smooth">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">

  <!-- Fonts: Preconnect & Google Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Outfit:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Syne:ital,wght@0,700;0,800;1,700;1,800&display=swap" rel="stylesheet">
  <link rel="preconnect" href="https://cdn.tailwindcss.com" crossorigin>

  <!-- Google Tag Manager / Analytics (Deferred for Core Web Vitals) -->
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){{dataLayer.push(arguments);}}
    gtag('js', new Date());

    (function() {{
      var gtmLoaded = false;
      function loadGTM() {{
        if (gtmLoaded) return;
        gtmLoaded = true;
        var s = document.createElement('script');
        s.async = true;
        s.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-TH89W6CP';
        document.head.appendChild(s);
      }}
      ['scroll', 'mousemove', 'touchstart', 'click', 'keydown'].forEach(function(evt) {{
        window.addEventListener(evt, loadGTM, {{ once: true, passive: true }});
      }});
      if (document.readyState === 'complete') {{
        setTimeout(loadGTM, 3500);
      }} else {{
        window.addEventListener('load', function() {{ setTimeout(loadGTM, 3500); }});
      }}
    }})();
  </script>
  <title>{title} // Devlogs &amp; News | Mithila Games</title>
  <meta name="description" content="{summary_escaped}">
  <meta name="keywords" content="{", ".join(tags)}">
  <meta name="author" content="{author}">
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
  <link rel="canonical" href="{canonical_url}">
  <link rel="icon" href="../public/assets/logo/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="../public/assets/logo/apple-touch-icon.png">
  <meta name="theme-color" content="#FAF6EE">

  <!-- Open Graph / Facebook -->
  <meta property="og:type" content="article">
  <meta property="og:url" content="{canonical_url}">
  <meta property="og:title" content="{title_escaped}">
  <meta property="og:description" content="{summary_escaped}">
  <meta property="og:image" content="{og_image}">
  <meta property="og:site_name" content="Mithila Games">
  <meta property="article:published_time" content="{date}">
  <meta property="article:author" content="{author}">
  <meta property="article:section" content="{category}">

  <!-- Twitter / X -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:site" content="@mithilagames">
  <meta name="twitter:creator" content="@mithilagames">
  <meta name="twitter:title" content="{title_escaped}">
  <meta name="twitter:description" content="{summary_escaped}">
  <meta name="twitter:image" content="{og_image}">

  <!-- Schema.org JSON-LD -->
  <script type="application/ld+json">
{schema_json}
  </script>

  <!-- Tailwind CSS via CDN -->
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {{
      theme: {{
        extend: {{
          colors: {{
            ivory: {{
              DEFAULT: '#FAF6EE',
              warm: '#F3ECE0',
              rule: '#E3D9C6'
            }},
            mithila: {{
              indigo: '#0E182B',
              gold: '#FDBE11',
              magenta: '#E8196A',
              sage: '#5A7A56',
              slate: '#3E4859'
            }}
          }},
          fontFamily: {{
            display: ['"Outfit"', '"Syne"', 'sans-serif'],
            sans: ['"Plus Jakarta Sans"', 'sans-serif'],
            mono: ['"JetBrains Mono"', 'monospace']
          }}
        }}
      }}
    }};
  </script>
  <link rel="stylesheet" href="../public/css/theme.css">
  <style>
    .mithila-double-border {{
      position: relative;
      border: 1.5px solid rgb(var(--rgb-indigo) / 0.85);
    }}
    .mithila-double-border::before {{
      content: "";
      position: absolute;
      inset: 5px;
      border: 1px solid rgb(var(--rgb-indigo) / 0.28);
      pointer-events: none;
      z-index: 1;
    }}
    .btn-editorial {{
      transition: background-color 0.24s cubic-bezier(0.22, 1, 0.36, 1),
                  transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
    }}
    .btn-editorial:hover {{ transform: translateY(-1.5px); }}
  </style>
</head>
<body class="bg-ivory text-mithila-indigo font-sans min-h-screen flex flex-col antialiased selection:bg-mithila-gold/40 selection:text-mithila-indigo">

  <!-- HEADER -->
  <!-- NAVIGATION HEADER (UNIFIED SYSTEM) -->
  <header class="sticky top-0 z-40 bg-ivory/95 backdrop-blur-md border-b border-mithila-indigo/15">
    <div class="max-w-[1200px] mx-auto px-5 sm:px-8 py-3.5 flex items-center justify-between gap-4">
      
      <!-- Left: Mithila Games Logo / Emblem + Wordmark -->
      <a href="../" class="flex items-center gap-3 group focus:outline-none" aria-label="Mithila Games Home">
        <div id="nav-emblem-mount" class="w-10 h-10 flex-shrink-0 transition-transform duration-500 group-hover:rotate-12">
          <img src="../public/assets/logo/logo.svg" alt="Mithila Games Emblem" width="40" height="40" class="w-10 h-10 object-contain" />
        </div>
        <span class="font-display font-bold text-xl tracking-tight text-mithila-indigo">
          Mithila Games
        </span>
      </a>

      <!-- Right: Navigation Links + Dispatch Modal Button -->
      <div class="flex items-center gap-6 sm:gap-8">
        <nav class="hidden md:flex items-center gap-7 text-sm font-medium" aria-label="Primary Navigation">
          <a href="../games.html" class="text-mithila-indigo/80 hover:text-mithila-indigo transition-colors">Games</a>
          <a href="../store.html" class="text-mithila-indigo/80 hover:text-mithila-indigo transition-colors">3D Tools</a>
          <a href="../about.html" class="text-mithila-indigo/80 hover:text-mithila-indigo transition-colors">Studio</a>
          <a href="../news.html" class="text-mithila-indigo font-bold border-b-2 border-mithila-magenta pb-0.5">News</a>
          <a href="../connect.html" class="text-mithila-indigo/80 hover:text-mithila-indigo transition-colors">Contact</a>
        </nav>

        <a href="https://mithilagames.itch.io" target="_blank" rel="noopener noreferrer"
          class="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium text-mithila-indigo border-b-2 border-mithila-magenta pb-0.5 hover:text-mithila-magenta transition-colors">
          <span>itch.io</span>
          <span aria-hidden="true" class="text-xs">↗</span>
        </a>


        <!-- Mobile Menu Toggle Button -->
        <button id="mobile-menu-toggle" type="button" aria-label="Open Navigation Menu"
          class="md:hidden p-2 text-mithila-indigo border border-mithila-indigo/25 hover:border-mithila-indigo transition-colors cursor-pointer">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
      </div>
    </div>

    <!-- Mobile Dropdown Menu -->
    <div id="mobile-menu-drawer" class="hidden md:hidden bg-ivory border-t border-mithila-indigo/15 px-5 py-4 space-y-3">
      <a href="../games.html" class="mobile-nav-item block py-1.5 text-sm font-medium text-mithila-indigo">Games</a>
      <a href="../store.html" class="mobile-nav-item block py-1.5 text-sm font-medium text-mithila-indigo">3D Tools</a>
      <a href="../about.html" class="mobile-nav-item block py-1.5 text-sm font-medium text-mithila-indigo">Studio</a>
      <a href="../news.html" class="mobile-nav-item block py-1.5 text-sm font-medium text-mithila-magenta font-bold">News</a>
      <a href="../connect.html" class="mobile-nav-item block py-1.5 text-sm font-medium text-mithila-indigo">Contact</a>
      <div class="pt-2 border-t border-mithila-indigo/10 flex items-center justify-between">
        <a href="https://mithilagames.itch.io" target="_blank" rel="noopener noreferrer"
          class="inline-flex items-center gap-1.5 text-sm font-medium text-mithila-magenta border-b-2 border-mithila-magenta pb-0.5">
          <span>itch.io ↗</span>
        </a>
        <button type="button" onclick="openNewsletterModal()" class="text-xs font-mono text-mithila-indigo underline cursor-pointer">
          Subscribe Dispatch
        </button>
      </div>
    </div>
  </header>

  <!-- MAIN ARTICLE CONTAINER -->
  <main class="flex-grow w-full max-w-4xl mx-auto px-5 sm:px-8 py-10 sm:py-16">
    
    <!-- Breadcrumb Navigation -->
    <nav aria-label="Breadcrumb" class="mb-6 flex flex-wrap items-center gap-2 font-mono text-xs text-mithila-slate">
      <a href="/" class="hover:text-mithila-indigo">HOME</a>
      <span>/</span>
      <a href="../news.html" class="hover:text-mithila-indigo">NEWS &amp; DEVLOGS</a>
      <span>/</span>
      <span class="text-mithila-magenta font-semibold truncate max-w-xs sm:max-w-md">{category}</span>
    </nav>

    <!-- Article Header -->
    <header class="space-y-4 mb-8">
      <div class="flex flex-wrap items-center gap-2.5 font-mono text-xs">
        <span class="px-2 py-0.5 bg-mithila-indigo text-ivory font-bold">{badge}</span>
        <span class="text-mithila-slate">{date}</span>
        <span>·</span>
        <span class="text-mithila-magenta font-semibold">{read_time}</span>
      </div>

      <h1 class="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl text-mithila-indigo tracking-tight leading-tight">
        {title}
      </h1>

      <div class="flex items-center gap-3 pt-3 text-xs font-mono text-mithila-slate border-t border-mithila-indigo/15">
        <div class="w-8 h-8 bg-ivory-warm border border-mithila-indigo/30 flex items-center justify-center text-mithila-indigo font-bold text-xs">
          MG
        </div>
        <div>
          <span class="text-mithila-indigo font-semibold">{author}</span>
          <span class="block text-[11px] text-mithila-slate">Mithila Games Studio Dispatch</span>
        </div>
      </div>
    </header>

    <!-- Hero Article Image -->
    <div class="mithila-double-border overflow-hidden mb-10 bg-ivory aspect-video max-h-[480px]">
      <img src="{display_image}" alt="{title_escaped}" width="800" height="450" class="w-full h-full object-cover">
    </div>

    <!-- Summary Box -->
    <div class="p-6 bg-ivory-warm border-l-4 border-mithila-magenta border border-mithila-indigo/20 mb-10 text-base text-mithila-indigo leading-relaxed font-sans">
      <p class="font-medium">{summary}</p>
    </div>

    <!-- Article Content -->
    <article class="article-prose text-base leading-relaxed text-mithila-indigo space-y-6">
      {body_content}
    </article>

    <!-- Tags Section -->
    <div class="mt-12 pt-6 border-t border-mithila-indigo/15 flex flex-wrap items-center gap-2">
      <span class="font-mono text-xs text-mithila-slate uppercase font-bold mr-2">TOPICS:</span>
      {tags_html}
    </div>

    <!-- Author & Return Box -->
    <div class="mt-12 bg-ivory-warm border border-mithila-indigo/20 p-6 sm:p-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
      <div class="space-y-1">
        <span class="font-mono text-xs text-mithila-magenta uppercase font-bold tracking-wider">// DISPATCH CONCLUDED</span>
        <h3 class="font-display font-bold text-lg sm:text-xl text-mithila-indigo">More Studio Devlogs &amp; Technical Reports</h3>
        <p class="text-xs text-mithila-slate">Explore deep dives on Godot 4, Blender 3D pipelines, shaders, physics, and gameplay architecture.</p>
      </div>
      <a href="../news.html" class="btn-editorial px-5 py-3 bg-mithila-indigo text-ivory font-mono text-xs uppercase font-bold tracking-wider whitespace-nowrap shadow-sm">
        View All Devlogs &rarr;
      </a>
    </div>

  </main>

  <!-- FOOTER -->
  <footer class="border-t border-mithila-indigo/15 bg-ivory py-10 px-5 sm:px-8 text-xs font-mono text-mithila-slate">
    <div class="max-w-[1200px] mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
      <div class="flex items-center gap-3">
        <img src="../public/assets/logo/favicon.svg" alt="Mithila Games" width="20" height="20" class="w-5 h-5">
        <span>&copy; 2026 Mithila Games. Independent Game Studio.</span>
      </div>
      <div class="flex flex-wrap gap-4 uppercase font-bold text-[11px]">
        <a href="/" class="hover:text-mithila-indigo">Home</a>
        <a href="../games.html" class="hover:text-mithila-indigo">Games</a>
        <a href="../store.html" class="hover:text-mithila-indigo">Shop</a>
        <a href="../news.html" class="hover:text-mithila-indigo">News</a>
        <a href="../about.html" class="hover:text-mithila-indigo">About</a>
        <a href="../connect.html" class="hover:text-mithila-indigo">Contact</a>
        <a href="../privacy.html" class="hover:text-mithila-indigo">Privacy</a>
        <a href="../terms.html" class="hover:text-mithila-indigo">Terms</a>
      </div>
    </div>
  </footer>

</body>
</html>"""

def update_sitemap(articles):
    today = "2026-11-20"
    xml_lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
        '        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
        '',
        '  <!-- Core Main Pages -->',
        '  <url>',
        '    <loc>https://mithilagames.com/</loc>',
        f'    <lastmod>{today}</lastmod>',
        '    <changefreq>weekly</changefreq>',
        '    <priority>1.0</priority>',
        '    <image:image>',
        '      <image:loc>https://mithilagames.com/public/assets/images/wings_paper_hero.webp</image:loc>',
        '      <image:title>Mithila Games Studio Showcase</image:title>',
        '      <image:caption>Building Immersive Interactive Experiences &amp; Games</image:caption>',
        '    </image:image>',
        '  </url>',
        '  <url>',
        '    <loc>https://mithilagames.com/games.html</loc>',
        f'    <lastmod>{today}</lastmod>',
        '    <changefreq>weekly</changefreq>',
        '    <priority>0.9</priority>',
        '    <image:image>',
        '      <image:loc>https://mithilagames.com/content/t-r-l/cover.png</image:loc>',
        '      <image:title>T R L - 3D Parkour Platformer</image:title>',
        '      <image:caption>A non-ordinary 3D parkour game playable in browser by Mithila Games</image:caption>',
        '    </image:image>',
        '    <image:image>',
        '      <image:loc>https://mithilagames.com/content/wings_of_paper/cover_art.webp</image:loc>',
        '      <image:title>Wings of Paper - Arcade 3D Glider Game</image:title>',
        '      <image:caption>Take flight in a peaceful low-poly 3D world by Mithila Games</image:caption>',
        '    </image:image>',
        '  </url>',
        '  <url>',
        '    <loc>https://mithilagames.com/store.html</loc>',
        f'    <lastmod>{today}</lastmod>',
        '    <changefreq>weekly</changefreq>',
        '    <priority>0.9</priority>',
        '    <image:image>',
        '      <image:loc>https://mithilagames.com/content/Haircards/banner.png</image:loc>',
        '      <image:title>Haircards Addon for Blender</image:title>',
        '    </image:image>',
        '  </url>',
        '  <url>',
        '    <loc>https://mithilagames.com/news.html</loc>',
        f'    <lastmod>{today}</lastmod>',
        '    <changefreq>daily</changefreq>',
        '    <priority>0.9</priority>',
        '  </url>',
        '  <url>',
        '    <loc>https://mithilagames.com/about.html</loc>',
        f'    <lastmod>{today}</lastmod>',
        '    <changefreq>monthly</changefreq>',
        '    <priority>0.8</priority>',
        '  </url>',
        '  <url>',
        '    <loc>https://mithilagames.com/connect.html</loc>',
        f'    <lastmod>{today}</lastmod>',
        '    <changefreq>monthly</changefreq>',
        '    <priority>0.7</priority>',
        '  </url>',
        '  <url>',
        '    <loc>https://mithilagames.com/careers.html</loc>',
        f'    <lastmod>{today}</lastmod>',
        '    <changefreq>monthly</changefreq>',
        '    <priority>0.7</priority>',
        '  </url>',
        '  <url>',
        '    <loc>https://mithilagames.com/Div.html</loc>',
        f'    <lastmod>{today}</lastmod>',
        '    <changefreq>monthly</changefreq>',
        '    <priority>0.7</priority>',
        '  </url>',
        '  <url>',
        '    <loc>https://mithilagames.com/privacy.html</loc>',
        f'    <lastmod>{today}</lastmod>',
        '    <changefreq>yearly</changefreq>',
        '    <priority>0.4</priority>',
        '  </url>',
        '  <url>',
        '    <loc>https://mithilagames.com/terms.html</loc>',
        f'    <lastmod>{today}</lastmod>',
        '    <changefreq>yearly</changefreq>',
        '    <priority>0.4</priority>',
        '  </url>',
        '',
        '  <!-- Technical Devlogs and Articles -->',
    ]

    for a in articles:
        art_url = f"https://mithilagames.com/news/{a['id']}.html"
        xml_lines.append('  <url>')
        xml_lines.append(f'    <loc>{art_url}</loc>')
        xml_lines.append(f'    <lastmod>{a["date"]}</lastmod>')
        xml_lines.append('    <changefreq>monthly</changefreq>')
        xml_lines.append('    <priority>0.8</priority>')
        if a['image']:
            img_loc = a['image']
            if not img_loc.startswith('http'):
                img_loc = 'https://mithilagames.com/' + img_loc.lstrip('/')
            clean_title = a['title'].replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
            clean_img = img_loc.replace('&', '&amp;')
            xml_lines.append('    <image:image>')
            xml_lines.append(f'      <image:loc>{clean_img}</image:loc>')
            xml_lines.append(f'      <image:title>{clean_title}</image:title>')
            xml_lines.append('    </image:image>')
        xml_lines.append('  </url>')

    xml_lines.append('</urlset>')
    xml_lines.append('')

    with open('sitemap.xml', 'w', encoding='utf-8') as f:
        f.write('\n'.join(xml_lines))
    print(f"Successfully generated sitemap.xml with {10 + len(articles)} URLs!")

def main():
    articles = parse_news_data()
    print(f"Loaded {len(articles)} articles from newsData.js.")
    
    os.makedirs('news', exist_ok=True)
    
    generated = []
    for a in articles:
        filename = f"news/{a['id']}.html"
        html = generate_article_html(a)
        with open(filename, 'w', encoding='utf-8') as f:
            f.write(html)
        generated.append(filename)
        
    print(f"Successfully generated {len(generated)} static article pages in news/ directory!")
    update_sitemap(articles)

if __name__ == '__main__':
    main()

