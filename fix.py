import os

files = ['start.bat', 'admin.html', 'portfolio.html', 'index.html']
for f in files:
    if os.path.exists(f):
        with open(f, 'r', encoding='utf-8') as file:
            content = file.read()
        content = content.replace('SolarX', 'LUXON')
        content = content.replace('Solarx', 'LUXON')
        content = content.replace('solarx', 'luxon')
        with open(f, 'w', encoding='utf-8') as file:
            file.write(content)

# Inject hamburger menu
with open('index.html', 'r', encoding='utf-8') as f:
    content = f.read()

hamburger_btn = '<button id="mobile-menu-toggle" class="mobile-menu-btn"><i class="fa-solid fa-bars"></i></button>'
if 'mobile-menu-btn' not in content:
    # Insert right before theme-toggle
    content = content.replace('<button id="theme-toggle"', f'{hamburger_btn}\n                <button id="theme-toggle"')
    with open('index.html', 'w', encoding='utf-8') as f:
        f.write(content)

# Append CSS
mobile_css = """
/* ========================================= */
/* MOBILE RESPONSIVE NAVBAR FIX              */
/* ========================================= */

.mobile-menu-btn {
    display: none;
    background: none;
    border: none;
    color: var(--text-color);
    font-size: 1.5rem;
    cursor: pointer;
    margin-right: 15px;
}

@media (max-width: 992px) {
    .mobile-menu-btn {
        display: block;
    }
    .nav-wrapper {
        position: fixed;
        top: 0;
        left: -100%;
        width: 100%;
        height: 100vh;
        background: var(--bg-color);
        z-index: 1000;
        transition: 0.3s ease-in-out;
        display: flex;
        justify-content: center;
        align-items: center;
    }
    .nav-wrapper.active {
        left: 0;
    }
    .gooey-nav ul {
        flex-direction: column;
        align-items: center;
        gap: 20px;
    }
    .gooey-nav li {
        margin: 0;
    }
    .gooey-nav li a {
        font-size: 1.5rem;
    }
    .gooey-bg { display: none !important; }
}
"""

with open('css/style.css', 'r', encoding='utf-8') as f:
    css_content = f.read()

if 'MOBILE RESPONSIVE' not in css_content:
    with open('css/style.css', 'a', encoding='utf-8') as f:
        f.write("\n" + mobile_css)

# Update script.js for hamburger toggle
mobile_js_logic = """
    // Mobile Menu Toggle
    const mobileBtn = document.getElementById('mobile-menu-toggle');
    const navWrapper = document.querySelector('.nav-wrapper');
    if(mobileBtn && navWrapper) {
        mobileBtn.addEventListener('click', () => {
            navWrapper.classList.toggle('active');
            const icon = mobileBtn.querySelector('i');
            if(navWrapper.classList.contains('active')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-xmark');
            } else {
                icon.classList.remove('fa-xmark');
                icon.classList.add('fa-bars');
            }
        });

        // Close when clicking a link
        navWrapper.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navWrapper.classList.remove('active');
                const icon = mobileBtn.querySelector('i');
                icon.classList.remove('fa-xmark');
                icon.classList.add('fa-bars');
            });
        });
    }
"""

with open('js/script.js', 'r', encoding='utf-8') as f:
    js_content = f.read()

if 'Mobile Menu Toggle' not in js_content:
    # insert at the very end before the closing });
    js_content = js_content.rsplit('});', 1)
    new_js = js_content[0] + mobile_js_logic + '\n});'
    with open('js/script.js', 'w', encoding='utf-8') as f:
        f.write(new_js)

print("Update complete")
