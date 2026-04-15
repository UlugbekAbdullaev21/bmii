document.addEventListener('DOMContentLoaded', function() {

    let globalProducts = [];

    async function initializeAll() {
        initThemeToggler();
        initAOS();
        initHeaderScroll();
        initSearchBar();
        initCalculator();
        initGooeyNav();
        initHeroCarousel();

        try {
            const [prodRes, projRes] = await Promise.all([
                fetch('/api/products'),
                fetch('/api/projects')
            ]);
            globalProducts = await prodRes.json();
            const projects = await projRes.json();
            
            renderProducts(globalProducts);
            renderProjects(projects);
            
            // Re-initialize dynamic listeners
            initFilters();
            initProductVariations();
            initSystemBuilder();
            
            // Ensure AOS sees new elements
            setTimeout(() => { if (typeof AOS !== 'undefined') AOS.refresh(); }, 500);
        } catch(e) {
            console.error("API error, server might not be running.", e);
        }
    }

    function renderProducts(products) {
        const container = document.getElementById('products-container');
        if(!container) return;
        container.innerHTML = '';
        products.forEach(p => {
            container.innerHTML += `
            <div class="product-card" data-category="${p.category}" data-aos="zoom-in">
                <img src="${p.image}" alt="${p.name}">
                <div class="product-info">
                    <h3>${p.name}</h3>
                    ${p.power ? `<p style="color:#666; margin-bottom:10px;">Quvvati: ${p.power} ${p.category === 'inverter' ? 'kVt' : 'W'}</p>` : ''}
                    <p class="product-price">${p.price.toLocaleString('uz-UZ')} so'm</p>
                </div>
            </div>`;
        });
    }

    function renderProjects(projects) {
        const container = document.getElementById('projects-container');
        if(!container) return;
        container.innerHTML = '';
        projects.forEach(p => {
            container.innerHTML += `
            <div class="portfolio-item-full" data-category="${p.category}" data-aos="zoom-in">
                <img src="${p.image}" alt="${p.title}">
                <div class="portfolio-overlay">
                    <h3>${p.title}</h3>
                    <p>${p.power} kVt</p>
                </div>
            </div>`;
        });
    }

    initializeAll();

    // ==========================================================
    // 1. LIGHT/DARK REJIMNI BOSHQARISH FUNKSIYASI
    // ==========================================================
    function initThemeToggler() {
        const themeToggle = document.getElementById('theme-toggle');
        if (!themeToggle) return;
        const body = document.body;
        const applyInitialTheme = () => {
            const savedTheme = localStorage.getItem('theme');
            const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
            if (savedTheme === 'light' || (!savedTheme && prefersLight)) {
                body.classList.add('light-mode');
            } else {
                body.classList.remove('light-mode');
            }
        };
        applyInitialTheme();
        themeToggle.addEventListener('click', () => {
            body.classList.toggle('light-mode');
            const currentTheme = body.classList.contains('light-mode') ? 'light' : 'dark';
            localStorage.setItem('theme', currentTheme);
        });
    }

    // ==========================================================
    // 2. AOS (ANIMATE ON SCROLL) KUTUBXONASI FUNKSIYASI
    // ==========================================================
    function initAOS() {
        if (typeof AOS !== 'undefined') {
            AOS.init({ duration: 800, once: true, offset: 100 });
        }
    }

    // ==========================================================
    // 3. HEADER'NING SCROLL EFFEKTI FUNKSIYASI
    // ==========================================================
    function initHeaderScroll() {
        const header = document.getElementById('main-header');
        if (header) {
            window.addEventListener('scroll', () => {
                header.classList.toggle('scrolled', window.scrollY > 50);
            });
        }
    }
    
    // ==========================================================
    // 4. QIDIRUV PANELI ANIMATSIYASI FUNKSIYASI
    // ==========================================================
    function initSearchBar() {
        const searchContainer = document.querySelector(".search-container");
        const searchInput = document.querySelector(".search-input");
        const magnifierBtn = document.querySelector(".search-magnifier-btn");
        const searchForm = document.getElementById('search-form');

        if (searchContainer && magnifierBtn && searchInput) {
            // Formani avtomatik yuborib yuborishni oldini olish
            if (searchForm) {
                searchForm.addEventListener('submit', e => e.preventDefault());
            }

            magnifierBtn.addEventListener("click", (e) => {
                if (!searchContainer.classList.contains("active")) {
                    e.preventDefault();
                    searchContainer.classList.add("active");
                    searchInput.focus();
                } else if (searchInput.value.trim() === '') {
                    e.preventDefault();
                    searchContainer.classList.remove("active");
                } else {
                    e.preventDefault();
                }
            });
            
            document.addEventListener('click', function(event) {
                if (!searchContainer.contains(event.target)) {
                    searchContainer.classList.remove('active');
                }
            });

            // Mahsulotlarni qidirish (Filter)
            searchInput.addEventListener('input', function(e) {
                const searchTerm = e.target.value.toLowerCase().trim();
                const products = document.querySelectorAll('#shop .product-card');
                
                products.forEach(product => {
                    const title = product.querySelector('h3').textContent.toLowerCase();
                    if (title.includes(searchTerm)) {
                        product.style.display = ''; // yashirilmagan holatga qaytarish (css filter classlarga tayanish)
                    } else {
                        product.style.display = 'none'; // mutlaqo yashirish
                    }
                });
            });
        }
    }

    // ==========================================================
    // 5. KALKULYATOR LOGIKASI FUNKSIYASI
    // ==========================================================
    function initCalculator() {
        const form = document.getElementById('savings-calculator-form');
        if (!form) return;
        const resultContainer = document.getElementById('calculator-result-savings');
        const clientTypeRadios = form.querySelectorAll('input[name="client-type"]');
        const individualFields = document.getElementById('individual-fields');
        const legalFields = document.getElementById('legal-fields');
        clientTypeRadios.forEach(radio => {
            radio.addEventListener('change', function() {
                const isIndividual = this.value === 'individual';
                individualFields.classList.toggle('hidden', !isIndividual);
                legalFields.classList.toggle('hidden', isIndividual);
            });
        });
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            const clientType = form.querySelector('input[name="client-type"]:checked').value;
            let resultHTML = '';
            if (clientType === 'individual') {
                const totalBill = parseFloat(document.getElementById('bill-total').value) || 0;
                if (totalBill <= 0) { alert("Iltimos, o'rtacha oylik to'lov summasini kiriting."); return; }
                const KWH_LIMIT = parseFloat(document.getElementById('kwh-limit').value) || 200;
                const RATE_BELOW = parseFloat(document.getElementById('rate-below-limit').value) || 450;
                const RATE_ABOVE = parseFloat(document.getElementById('rate-above-limit').value) || 900;
                let monthlyKwh;
                const costAtLimit = KWH_LIMIT * RATE_BELOW;
                if (totalBill <= costAtLimit) { monthlyKwh = totalBill / RATE_BELOW; } 
                else { monthlyKwh = KWH_LIMIT + (totalBill - costAtLimit) / RATE_ABOVE; }
                const finalPower = Math.max(Math.ceil(monthlyKwh / 130), 3);
                const projectCost = finalPower * 7500000;
                resultHTML = `<div class="result-details" data-aos="fade-left"><h4>Jismoniy shaxs uchun tahlil:</h4><div class="result-item"><span>Oylik to'lovingiz:</span><strong class="highlight">${totalBill.toLocaleString('uz-UZ')} so'm</strong></div><div class="result-item"><span>Hisoblangan iste'mol:</span><strong>${monthlyKwh.toFixed(1)} kVt·soat</strong></div><hr><div class="result-item"><span>Tavsiya etilgan tizim:</span><strong class="highlight">${finalPower} kVt</strong></div><div class="final-price-wrapper"><span>Taxminiy loyiha narxi:</span><h3>${projectCost.toLocaleString('uz-UZ')} so'm</h3></div></div>`;
            } else {
                const monthlyBill = parseFloat(document.getElementById('monthly-bill').value) || 0;
                const legalRate = parseFloat(document.getElementById('legal-rate').value) || 900;
                if (monthlyBill <= 0) { alert("Iltimos, to'g'ri oylik xarajatni kiriting."); return; }
                const monthlyKwh = monthlyBill / legalRate;
                const finalPower = Math.max(Math.ceil(monthlyKwh / 130), 5);
                resultHTML = `<div class="result-details" data-aos="fade-left"><h4>Yuridik shaxs uchun tahlil:</h4><div class="result-item"><span>Taxminiy oylik iste'mol:</span><strong class="highlight">${Math.round(monthlyKwh)} kVt·soat</strong></div><div class="final-price-wrapper"><span>Tavsiya etilgan tizim quvvati:</span><h3>${finalPower} kVt</h3></div></div>`;
            }
            resultContainer.innerHTML = resultHTML;
            if (typeof AOS !== 'undefined') AOS.refresh();
        });
    }

    // ==========================================================
    // 6. FILTRLAR LOGIKASI FUNKSIYASI
    // ==========================================================
    function initFilters() {
        document.querySelectorAll('.filter-controls').forEach(container => {
            const grid = container.nextElementSibling;
            if (!grid) return;
            const items = grid.querySelectorAll('.product-card, .portfolio-item-full');
            container.addEventListener('click', (e) => {
                if (e.target.classList.contains('filter-btn')) {
                    container.querySelector('.active').classList.remove('active');
                    e.target.classList.add('active');
                    const filterValue = e.target.dataset.filter;
                    items.forEach(item => {
                        const show = filterValue === 'all' || item.dataset.category === filterValue;
                        item.classList.toggle('hide', !show);
                    });
                }
            });
        });
    }

    // ==========================================================
    // 7. MAHSULOT VARIANTLARI FUNKSIYASI
    // ==========================================================
    function initProductVariations() {
        document.querySelectorAll('.product-card').forEach(card => {
            const select = card.querySelector('.variation-select');
            const priceEl = card.querySelector('.product-price');
            if (select && priceEl) {
                const updatePrice = () => {
                    const option = select.options[select.selectedIndex];
                    priceEl.textContent = parseFloat(option.dataset.price).toLocaleString('uz-UZ') + " so'm";
                };
                select.addEventListener('change', updatePrice);
                updatePrice();
            }
        });
    }

    // ==========================================================
    // 8. BOSH SAHIFA KARUSELI FUNKSIYASI
    // ==========================================================
    function initHeroCarousel() {
        if (document.querySelector('.hero-carousel') && typeof Swiper !== 'undefined') {
            new Swiper('.hero-carousel', { loop: true, autoplay: { delay: 3000, disableOnInteraction: false }, effect: 'fade', fadeEffect: { crossFade: true } });
        }
    }

    // ==========================================================
    // 9. SISTEMANI YIG'ISH KONSTRUKTORI FUNKSIYASI (TO'LIQ)
    // ==========================================================
    function initSystemBuilder() {
        const builder = document.getElementById('system-builder');
        if (!builder) return;
        const mappedProducts = (globalProducts || []).map(p => {
            return {
                id: p.id.toString(),
                name: p.name,
                type: p.category,
                image: p.image,
                variations: [{ 
                    name: p.power ? p.power + (p.category === 'inverter' ? " kVt" : "W") : "1 dona", 
                    price: p.price, 
                    watts: p.power ? (p.category === 'inverter' ? p.power * 1000 : p.power) : 1 
                }]
            };
        });
        const productsData = [
            ...mappedProducts,
            { id: 'cable', name: 'Quyosh Kabeli', type: 'accessory', image: 'images/kabel.jpg', price_per_meter: 11000 },
            { id: 'connector', name: 'MC4 Konnektor', type: 'accessory', image: 'images/mc4.jpg', price_per_pair: 15000 }
        ];
        const steps = builder.querySelectorAll('.builder-step');
        let userSystem = {};
        function goToStep(stepNumber) {
            steps.forEach(step => step.style.display = 'none');
            const targetStep = document.getElementById(`builder-step-${stepNumber}`);
            if (targetStep) {
                targetStep.style.display = 'block';
                if (stepNumber === 2) populatePanelStep();
                if (stepNumber === 3) populateAccessoryStep();
                if (stepNumber === 4) displaySummary();
                if (typeof AOS !== 'undefined') AOS.refresh();
            }
        }
        function populateInverterStep() {
            const grid = document.getElementById('builder-inverters-grid');
            if (!grid) return;
            grid.innerHTML = '';
            productsData.filter(p => p.type === 'inverter').forEach(inverter => {
                const card = document.createElement('div');
                card.className = 'builder-card';
                const optionsHTML = inverter.variations.map((v, index) => `<option value="${v.watts}" data-price="${v.price}" data-name="${v.name}" ${index === 0 ? 'selected' : ''}>${v.name}</option>`).join('');
                card.innerHTML = `<img src="${inverter.image}" alt="${inverter.name}"><h3>${inverter.name}</h3><div class="builder-select-wrapper"><label for="inv-select-${inverter.id}">Quvvatni tanlang:</label><select id="inv-select-${inverter.id}" class="builder-variation-select">${optionsHTML}</select></div><p class="selected-variation-price"></p><button class="btn btn-primary full-width select-item-btn">Tanlash <i class="fa-solid fa-arrow-right"></i></button>`;
                grid.appendChild(card);
                const priceDisplay = card.querySelector('.selected-variation-price');
                const selectElement = card.querySelector('select');
                const updatePriceDisplay = () => {
                    const selectedOption = selectElement.options[selectElement.selectedIndex];
                    priceDisplay.innerHTML = `Narxi: <strong class="highlight">${parseInt(selectedOption.dataset.price).toLocaleString('uz-UZ')} so'm</strong>`;
                };
                selectElement.addEventListener('change', updatePriceDisplay);
                updatePriceDisplay();
                card.querySelector('.select-item-btn').addEventListener('click', () => {
                    const selectedOption = selectElement.options[selectElement.selectedIndex];
                    userSystem.inverter = { name: `${inverter.name} (${selectedOption.dataset.name})`, price: parseInt(selectedOption.dataset.price), watts: parseInt(selectedOption.value) };
                    goToStep(2);
                });
            });
        }
        function populatePanelStep() {
            const requiredPower = userSystem.inverter.watts * 1.2;
            document.getElementById('required-power-info').textContent = `${(requiredPower / 1000).toFixed(1)} kVt (Inverterga moslab)`;
            const grid = document.getElementById('builder-panels-grid');
            if (!grid) return;
            grid.innerHTML = '';
            productsData.filter(p => p.type === 'panel').forEach(panel => {
                const card = document.createElement('div');
                card.className = 'builder-card';
                const optionsHTML = panel.variations.map((v, index) => `<option value="${v.watts}" data-price="${v.price}" data-name="${v.name}" ${index === 0 ? 'selected' : ''}>${v.name} - ${v.price.toLocaleString('uz-UZ')} so'm/dona</option>`).join('');
                card.innerHTML = `<img src="${panel.image}" alt="${panel.name}"><h3>${panel.name}</h3><div class="builder-select-wrapper"><label for="panel-select-${panel.id}">Panel quvvati:</label><select id="panel-select-${panel.id}" class="builder-variation-select">${optionsHTML}</select></div><div class="panel-calc-info"><p class="card-info"></p><p class="card-price"></p></div><button class="btn btn-primary full-width select-item-btn">Tanlash <i class="fa-solid fa-arrow-right"></i></button>`;
                grid.appendChild(card);
                const selectElement = card.querySelector('select');
                const infoElement = card.querySelector('.card-info');
                const priceElement = card.querySelector('.card-price');
                const updatePanelCard = () => {
                    const selectedOption = selectElement.options[selectElement.selectedIndex];
                    const panelWatts = parseInt(selectedOption.value);
                    const quantity = Math.ceil(requiredPower / panelWatts);
                    infoElement.innerHTML = `Talab: <strong class="highlight">${quantity} dona</strong> (${(quantity * panelWatts / 1000).toFixed(2)} kVt)`;
                    priceElement.textContent = `Jami: ${(quantity * parseInt(selectedOption.dataset.price)).toLocaleString('uz-UZ')} so'm`;
                };
                selectElement.addEventListener('change', updatePanelCard);
                updatePanelCard();
                card.querySelector('.select-item-btn').addEventListener('click', () => {
                    const selectedOption = selectElement.options[selectElement.selectedIndex];
                    const quantity = Math.ceil(requiredPower / parseInt(selectedOption.value));
                    userSystem.panel = { name: `${panel.name} (${selectedOption.dataset.name})`, quantity: quantity, price: quantity * parseInt(selectedOption.dataset.price) };
                    goToStep(3);
                });
            });
        }
        function populateAccessoryStep() {
            const grid = document.getElementById('builder-accessories-grid');
            if (!grid || !userSystem.panel) return;
            const panelQty = userSystem.panel.quantity;
            const cable = productsData.find(p => p.id === 'cable');
            const connector = productsData.find(p => p.id === 'connector');
            const cableQty = panelQty * 5;
            const connectorQty = Math.ceil(panelQty / 2);
            const cablePrice = cableQty * cable.price_per_meter;
            const connectorPrice = connectorQty * connector.price_per_pair;
            userSystem.accessories = { cable: { name: cable.name, quantity: `${cableQty} metr`, price: cablePrice }, connector: { name: connector.name, quantity: `${connectorQty} juft`, price: connectorPrice } };
            grid.innerHTML = `<div class="builder-card selected_static"><img src="${cable.image}" alt="Kabel"><h3>${cable.name}</h3><p class="card-info">Tizim uchun <strong class="highlight">${cableQty} metr</strong> hisoblandi</p><p class="card-price bottom-price">${cablePrice.toLocaleString('uz-UZ')} so'm</p></div><div class="builder-card selected_static"><img src="${connector.image}" alt="Konnektor"><h3>${connector.name}</h3><p class="card-info">Tizim uchun <strong class="highlight">${connectorQty} juft</strong> hisoblandi</p><p class="card-price bottom-price">${connectorPrice.toLocaleString('uz-UZ')} so'm</p></div>`;
        }
        function displaySummary() {
            const container = document.getElementById('builder-summary');
            if (!container || !userSystem.inverter) return;
            const total = userSystem.inverter.price + userSystem.panel.price + userSystem.accessories.cable.price + userSystem.accessories.connector.price;
            container.innerHTML = `<div class="summary-item"><div class="summary-item-name">${userSystem.inverter.name}<span>Inverter</span></div><div class="summary-item-price">${userSystem.inverter.price.toLocaleString('uz-UZ')} so'm</div></div><div class="summary-item"><div class="summary-item-name">${userSystem.panel.name}<span>${userSystem.panel.quantity} dona (Jami)</span></div><div class="summary-item-price">${userSystem.panel.price.toLocaleString('uz-UZ')} so'm</div></div><div class="summary-item"><div class="summary-item-name">${userSystem.accessories.cable.name}<span>${userSystem.accessories.cable.quantity}</span></div><div class="summary-item-price">${userSystem.accessories.cable.price.toLocaleString('uz-UZ')} so'm</div></div><div class="summary-item"><div class="summary-item-name">${userSystem.accessories.connector.name}<span>${userSystem.accessories.connector.quantity}</span></div><div class="summary-item-price">${userSystem.accessories.connector.price.toLocaleString('uz-UZ')} so'm</div></div><div class="summary-item"><div class="summary-item-name">Montaj va o'rnatish<span>Xizmat</span></div><div class="summary-item-price">Kelishilgan holda</div></div><div class="summary-total"><div class="summary-total-label">JIHOZLAR UCHUN JAMI:</div><div class="summary-total-price">${total.toLocaleString('uz-UZ')} so'm</div></div><p style="text-align:center; margin-top:15px; color:var(--text-secondary); font-size:0.9rem;">* Bu narxlar taxminiy bo'lib, montaj konstruksiyalari va o'rnatish xizmati narxini o'z ichiga olmaydi.</p>`;
        }
        function resetAndStartBuilder() {
            userSystem = {};
            goToStep(1);
            populateInverterStep();
        }
        document.getElementById('restart-builder-btn')?.addEventListener('click', resetAndStartBuilder);
        document.getElementById('show-summary-btn')?.addEventListener('click', () => goToStep(4));
        builder.querySelectorAll('.builder-back-btn').forEach(btn => {
            btn.addEventListener('click', () => goToStep(parseInt(btn.dataset.target)));
        });
        resetAndStartBuilder();
    }

    // ==========================================================
    // 10. GOOEY NAVIGATION (YAKUNIY, KO'P SAHIFALI SAYT UCHUN)
    // ==========================================================
    function initGooeyNav() {
        const gooeyNav = document.querySelector('.gooey-nav');
        if (!gooeyNav) return;

        const gooeyBg = gooeyNav.querySelector('.gooey-bg');
        const navItems = gooeyNav.querySelectorAll('li');

        function moveGooeyBgTo(item) {
            navItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            
            const rect = item.getBoundingClientRect();
            const navRect = gooeyNav.getBoundingClientRect();
            
            gooeyBg.style.width = `${rect.width}px`;
            gooeyBg.style.height = `${rect.height}px`;
            gooeyBg.style.left = `${rect.left - navRect.left}px`;
            gooeyBg.style.top = `${rect.top - navRect.top}px`;
            gooeyBg.classList.add('active');
        }

        function setActiveByPathAndHash() {
            let activeItem = null;
            const currentHash = window.location.hash;

            if (currentHash) {
                activeItem = Array.from(navItems).find(item => {
                    const aHref = item.querySelector('a').getAttribute('href');
                    return aHref === currentHash;
                });
            }

            if (!activeItem && navItems.length > 0) {
                activeItem = navItems[0];
            }

            if (activeItem) {
                setTimeout(() => moveGooeyBgTo(activeItem), 50); // DOM yuklanishini kutish
            }
        }

        navItems.forEach(item => {
            item.addEventListener('click', e => {
                const link = item.querySelector('a');
                const href = link.getAttribute('href');
                
                if (href.startsWith('#')) {
                    e.preventDefault();
                    const targetSection = document.querySelector(href);
                    if (targetSection) {
                        targetSection.scrollIntoView({ behavior: 'smooth' });
                        moveGooeyBgTo(item);
                        history.pushState(null, null, href);
                        
                        // Qidiruv panelini ko'rsatish/yashirish
                        const searchContainer = document.querySelector(".search-container");
                        if (searchContainer) {
                            searchContainer.style.display = href === '#shop' ? 'block' : 'none';
                        }
                    }
                } else {
                    e.preventDefault();
                    document.body.classList.add('page-is-leaving');
                    setTimeout(() => {
                        window.location.href = link.href;
                    }, 300);
                }
            });
        });

        // ============================================
        // Scroll yordamida kuzatish (Scroll Spy)
        // ============================================
        const navLinksWithHash = Array.from(navItems).filter(item => {
            const link = item.querySelector('a');
            return link.getAttribute('href').startsWith('#');
        }).map(item => ({
            item: item,
            section: document.querySelector(item.querySelector('a').getAttribute('href'))
        })).filter(obj => obj.section !== null);

        if (navLinksWithHash.length > 0) {
            window.addEventListener('scroll', () => {
                let currentSectionItem = null;
                const scrollPos = window.scrollY + 100; // Header balandligi
                
                navLinksWithHash.forEach(obj => {
                    const sectionTop = obj.section.offsetTop;
                    const sectionHeight = obj.section.offsetHeight;
                    if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
                        currentSectionItem = obj.item;
                    }
                });

                if (currentSectionItem && !currentSectionItem.classList.contains('active')) {
                    moveGooeyBgTo(currentSectionItem);
                    
                    // Qidiruv panelini boshqarish
                    const searchContainer = document.querySelector(".search-container");
                    if (searchContainer) {
                        const href = currentSectionItem.querySelector('a').getAttribute('href');
                        searchContainer.style.display = href === '#shop' ? 'block' : 'none';
                    }
                }
            });
        }

        window.addEventListener('load', () => {
            setActiveByPathAndHash();
            
            // Dastlabki yuklanishda qidiruv panelini tekshirish
            const searchContainer = document.querySelector(".search-container");
            if (searchContainer) {
                const currentHash = window.location.hash;
                searchContainer.style.display = currentHash === '#shop' ? 'block' : 'none';
            }
        });

        window.addEventListener('resize', () => {
            const currentActive = gooeyNav.querySelector('li.active');
            if (currentActive) moveGooeyBgTo(currentActive);
        });
    }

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

});