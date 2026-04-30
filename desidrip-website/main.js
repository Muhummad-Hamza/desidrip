// Main Application Logic

document.addEventListener('DOMContentLoaded', () => {

  // --- 1. CART MANAGER ---
  class CartManager {
    constructor() {
      this.items = JSON.parse(localStorage.getItem('desidrip_cart')) || [];
      this.cartCounterEl = document.getElementById('cart-counter');
      this.initCartUI();
      this.updateCounter();
      this.renderCartItems();
    }

    initCartUI() {
      const drawerHTML = `
        <div class="cart-overlay" id="cart-overlay"></div>
        <div class="cart-drawer" id="cart-drawer">
          <div class="cart-header">
            <h2 class="h4">Your Cart</h2>
            <button class="cart-close-btn" id="cart-close-btn">
              <span class="material-symbols-outlined">close</span>
            </button>
          </div>
          <div class="cart-body" id="cart-body"></div>
          <div class="cart-footer">
            <div class="cart-total-row">
              <span>Total</span>
              <span class="h3" id="cart-total-price">$0</span>
            </div>
            <button class="btn btn-primary cart-checkout-btn" id="cart-checkout-btn">Checkout</button>
          </div>
        </div>
      `;
      // Don't inject if admin page (just in case it's still lingering)
      if (!document.querySelector('.admin-body')) {
        document.body.insertAdjacentHTML('beforeend', drawerHTML);
        
        // Listeners for open/close
        const cartBtn = document.getElementById('cart-btn');
        const overlay = document.getElementById('cart-overlay');
        const closeBtn = document.getElementById('cart-close-btn');

        if (cartBtn) cartBtn.addEventListener('click', () => this.toggleCart(true));
        if (overlay) overlay.addEventListener('click', () => this.toggleCart(false));
        if (closeBtn) closeBtn.addEventListener('click', () => this.toggleCart(false));

        // Checkout mock
        const checkoutBtn = document.getElementById('cart-checkout-btn');
        if (checkoutBtn) {
          checkoutBtn.addEventListener('click', () => {
            if (this.items.length === 0) return;
            const originalText = checkoutBtn.textContent;
            checkoutBtn.textContent = 'Processing...';
            setTimeout(() => {
              checkoutBtn.textContent = 'Order Placed!';
              checkoutBtn.style.backgroundColor = '#a3ff12';
              checkoutBtn.style.color = '#191c1d';
              this.items = [];
              this.saveCart();
              setTimeout(() => {
                this.toggleCart(false);
                checkoutBtn.textContent = originalText;
                checkoutBtn.style.backgroundColor = '';
                checkoutBtn.style.color = '';
              }, 1500);
            }, 1500);
          });
        }
      }
    }

    toggleCart(state) {
      const overlay = document.getElementById('cart-overlay');
      const drawer = document.getElementById('cart-drawer');
      if (overlay) overlay.classList.toggle('open', state);
      if (drawer) drawer.classList.toggle('open', state);
    }

    updateCounter() {
      if (this.cartCounterEl) {
        this.cartCounterEl.textContent = this.items.length;
        if (this.items.length > 0) {
          this.cartCounterEl.classList.add('active');
        } else {
          this.cartCounterEl.classList.remove('active');
        }
      }
    }

    saveCart() {
      localStorage.setItem('desidrip_cart', JSON.stringify(this.items));
      this.updateCounter();
      this.renderCartItems();
    }

    addItem(product) {
      this.items.push(product);
      this.saveCart();
      this.toggleCart(true); // Auto open
    }

    removeItem(index) {
      this.items.splice(index, 1);
      this.saveCart();
    }

    renderCartItems() {
      const body = document.getElementById('cart-body');
      const totalEl = document.getElementById('cart-total-price');
      if (!body) return;

      if (this.items.length === 0) {
        body.innerHTML = `
          <div class="cart-empty-state">
            <span class="material-symbols-outlined" style="font-size: 48px; margin-bottom: 16px;">shopping_bag</span>
            <p>Your cart is empty.</p>
          </div>
        `;
        if (totalEl) totalEl.textContent = '$0';
        return;
      }

      let html = '';
      let total = 0;

      this.items.forEach((item, index) => {
        total += item.price;
        html += `
          <div class="cart-item">
            <img src="${item.img}" class="cart-item-img" alt="${item.title}">
            <div class="cart-item-info">
              <p class="cart-item-title">${item.title}</p>
              <p class="cart-item-price">$${item.price}</p>
              <button class="cart-remove-btn" data-index="${index}">Remove</button>
            </div>
          </div>
        `;
      });

      body.innerHTML = html;
      if (totalEl) totalEl.textContent = `$${total}`;

      const removeBtns = body.querySelectorAll('.cart-remove-btn');
      removeBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
          this.removeItem(parseInt(e.target.dataset.index));
        });
      });
    }
  }

  const cartManager = new CartManager();

  // --- 2. QUICK ADD BUTTON LOGIC ---
  const addBtns = document.querySelectorAll('.quick-add-btn:not(.disabled)');
  addBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      
      const card = btn.closest('.product-card');
      const title = card.querySelector('.product-title').textContent;
      const priceStr = card.querySelector('.product-price').textContent;
      const price = parseInt(priceStr.replace('$', ''));
      const img = card.querySelector('.product-image').src;

      cartManager.addItem({ title, price, img });

      const originalText = btn.textContent;
      btn.textContent = 'Added!';
      btn.classList.add('success');
      setTimeout(() => {
        btn.textContent = originalText;
        btn.classList.remove('success');
      }, 2000);
    });
  });

  // --- 3. CHATBOT MANAGER ---
  class SupportBot {
    constructor() {
      this.initUI();
      this.isOpen = false;
      this.messagesEl = document.getElementById('chat-messages');
      this.inputEl = document.getElementById('chat-input');
      this.bindEvents();
    }

    initUI() {
      const chatbotHTML = `
        <div class="chatbot-btn" id="chatbot-btn">
          <span class="material-symbols-outlined">forum</span>
        </div>
        <div class="chatbot-window" id="chatbot-window">
          <div class="chatbot-header">
            <div class="chat-avatar">
              <span class="material-symbols-outlined" style="font-size: 20px;">support_agent</span>
            </div>
            <div>
              <p class="chat-title">DesiDrip Concierge</p>
              <p class="chat-status">Online</p>
            </div>
          </div>
          <div class="chatbot-messages" id="chat-messages">
            <div class="message-bubble message-bot">
              Hey there! Welcome to the Urban Elite Pod. How can I help you style your day?
            </div>
          </div>
          <form class="chatbot-input-area" id="chat-form">
            <input type="text" class="chat-input" id="chat-input" placeholder="Type a message..." autocomplete="off">
            <button type="submit" class="chat-send-btn">
              <span class="material-symbols-outlined" style="font-size: 18px;">send</span>
            </button>
          </form>
        </div>
      `;
      document.body.insertAdjacentHTML('beforeend', chatbotHTML);
    }

    bindEvents() {
      const btn = document.getElementById('chatbot-btn');
      const window = document.getElementById('chatbot-window');
      const form = document.getElementById('chat-form');

      btn.addEventListener('click', () => {
        this.isOpen = !this.isOpen;
        window.classList.toggle('open', this.isOpen);
      });

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const msg = this.inputEl.value.trim();
        if (msg) {
          this.addUserMessage(msg);
          this.inputEl.value = '';
          this.processResponse(msg);
        }
      });
    }

    addUserMessage(text) {
      const msgHTML = `<div class="message-bubble message-user">${text}</div>`;
      this.messagesEl.insertAdjacentHTML('beforeend', msgHTML);
      this.scrollToBottom();
    }

    addBotMessage(text) {
      const msgHTML = `<div class="message-bubble message-bot">${text}</div>`;
      this.messagesEl.insertAdjacentHTML('beforeend', msgHTML);
      this.scrollToBottom();
    }

    showTyping() {
      const typingHTML = `
        <div class="message-bubble message-bot typing-bubble" id="typing-bubble">
          <div class="typing-indicator">
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
          </div>
        </div>
      `;
      this.messagesEl.insertAdjacentHTML('beforeend', typingHTML);
      this.scrollToBottom();
    }

    removeTyping() {
      const el = document.getElementById('typing-bubble');
      if (el) el.remove();
    }

    scrollToBottom() {
      this.messagesEl.scrollTop = this.messagesEl.scrollHeight;
    }

    processResponse(query) {
      this.showTyping();
      const q = query.toLowerCase();
      
      let response = "I'm sorry, I couldn't quite catch that. Could you rephrase? I'm here to help with sizing, shipping, or material details.";
      
      if (q.includes('shipping') || q.includes('delivery')) {
        response = "We offer global shipping. It typically takes 3-5 business days to arrive anywhere in the world. Plus, shipping is free on orders over $150!";
      } else if (q.includes('return') || q.includes('refund')) {
        response = "We have a 14-day hassle-free return policy. As long as the garment is unworn and tags are attached, you can send it back to our NY flagship.";
      } else if (q.includes('material') || q.includes('fabric')) {
        response = "We pride ourselves on using premium organic cotton and heavyweight 12oz blends. Our outerwear uses a durable nylon-tech for maximum weather resistance.";
      } else if (q.includes('size') || q.includes('fit')) {
        response = "Our aesthetic leans heavily into an oversized, relaxed fit. If you prefer a tailored look, we recommend sizing down one size.";
      } else if (q.includes('custom') || q.includes('print')) {
        response = "Check out our 'Customization' page! You can choose your fabric, colorway, and add your own text overlay instantly.";
      } else if (q.includes('hello') || q.includes('hi ')) {
        response = "Hello! Looking for any specific pieces today?";
      }

      // Simulate network / "human" thinking delay
      setTimeout(() => {
        this.removeTyping();
        this.addBotMessage(response);
      }, 1200 + Math.random() * 800);
    }
  }

  // Initialize Chatbot only if we are not on the admin page fallback
  if (!document.querySelector('.admin-body')) {
    new SupportBot();
  }

  // --- 4. CAROUSEL LOGIC ---
  const heroImages = [
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDHzuBj-EVPH_XV3RRtS-jC6LZEJvTnBArg4XlWagevdMBWlmHNPJNyczMfbg4pw4Nl0VN977iJmpXVK4dVd-MNE1HjLavTZbk3-Hy5697cxaCEBs2D6ZyFrL8QbJE4Z--1egA9ot99eVVINADvk2gBVyaEl0bvDMZW6kM6eD84J8kLlsmmMhrMLUlPAm0CDj_2pb9KRw1lHJ4wkkAhXQdAFrGiETkZzSMS8p0GAXVFvFboVRO7QsDQVpuefGxhLBFRRdmGy4w79oo7',
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCIZgknXHFf7SwgkJ0Td3WYdOQc9wQRVbBk84JeTCz1YbLJzpwRMLm7HJFCYyep_JHekAkYkA6F22LyDBxbrhKU0vkUZCHJt7MI5Om5o2al6XPoO5Ct0-ahidgtXW3ngDXFheLFUg4hAqzPKHOCh7x99r1dx7SvWgDV4zjY55P5CQWxCK4UlA32NLVIuhMrKe_lttno3zeVXTa4NACLeyXHmcUhzGVvyNjtHO576RIOfJcN0EqvsHD_yG_qe4o2SXPENcztN5g8FR1f',
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCRivuaNDSFcdYqUYkmjSF074U70-JL_PJ8mGVV7dRfbQ6YLwSjUoSUQiyK8avW-diiTSw3jPxh0eJci8qIhbqun0qfiPDUrG_dyBQBAY-t0rWlYoXBFJdf128009PIKVxeIfJ3aD3e2gGuEm9sl09AOf0_i4ZXpfhZyxLzOk0SGTYV_6Llu3fCZQNiuPV5prxlDzwTTFNgSGFKuD8bUFo98RdeIPRVTEwltzIZ_gQvfgoEc2kB-Aupl33uq0pGiT9roMB3xamMm_b5',
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCz17g6vJgo45cAVJv0QKljKd6JYd-VAhnogv-Qpr1H4teOlD0TC3cGq3SYZpO_al06-_aBKC5yyWWOF2PzBb-Zs91IY4OhorrGHatThqBK144dflM31dPwiSurVyUE2KIRAxx7j6YhvvJ3_L26MDjOLzC05ooKchjZD6NEruzhi7qy24A4aBNLYexPRTZVid1JQX3zxF3hQVUeXZd7MHEkK6KooU7rMVqJ5HomgJQtl9fma6GyN7FUbECmyWRpE0_hhNeQt_hJjRtH'
  ];
  let currentSlide = 0;
  const heroImgEl = document.getElementById('hero-img');
  const slideIndicator = document.getElementById('hero-current');
  const nextBtn = document.getElementById('hero-next');
  const prevBtn = document.getElementById('hero-prev');

  if (heroImgEl && nextBtn && prevBtn) {
    const updateSlide = () => {
      heroImgEl.style.opacity = '0';
      setTimeout(() => {
        heroImgEl.src = heroImages[currentSlide];
        heroImgEl.style.opacity = '1';
        slideIndicator.textContent = `0${currentSlide + 1}`;
      }, 300);
    };

    heroImgEl.style.transition = 'opacity 0.3s ease-out';
    nextBtn.addEventListener('click', () => {
      currentSlide = (currentSlide + 1) % heroImages.length;
      updateSlide();
    });
    prevBtn.addEventListener('click', () => {
      currentSlide = (currentSlide - 1 + heroImages.length) % heroImages.length;
      updateSlide();
    });
  }

  // --- 4.5 PRODUCT SLIDER LOGIC ---
  const slider = document.getElementById('home-products-slider');
  const prevSlideBtn = document.getElementById('slider-prev-btn');
  const nextSlideBtn = document.getElementById('slider-next-btn');

  if (slider && prevSlideBtn && nextSlideBtn) {
    const scrollAmount = () => {
      const card = slider.querySelector('.product-card');
      return card ? card.offsetWidth + 24 : 300;
    };

    prevSlideBtn.addEventListener('click', () => {
      slider.scrollBy({ left: -scrollAmount(), behavior: 'smooth' });
    });

    nextSlideBtn.addEventListener('click', () => {
      slider.scrollBy({ left: scrollAmount(), behavior: 'smooth' });
    });
  }

  // --- 5. NEWSLETTER MOCK ---
  const newsletterForm = document.getElementById('newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = newsletterForm.querySelector('button');
      const originalText = btn.textContent;
      const input = newsletterForm.querySelector('input');
      
      btn.textContent = 'Joined!';
      btn.style.backgroundColor = '#a3ff12';
      btn.style.color = '#191c1d';
      input.value = '';
      
      setTimeout(() => {
        btn.textContent = originalText;
        btn.style.backgroundColor = '';
        btn.style.color = '';
      }, 3000);
    });
  }

  // --- 6. PAGE SPECIFIC LOGIC ---
  const sizeBtns = document.querySelectorAll('.size-btn');
  sizeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      sizeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  const customTextOverlay = document.getElementById('custom-text-overlay');
  const customTextInput = document.getElementById('custom-text-input');
  const colorSwatches = document.querySelectorAll('.color-swatch');
  const customForm = document.getElementById('customization-form');

  if (customTextInput && customTextOverlay) {
    customTextInput.addEventListener('input', (e) => {
      customTextOverlay.textContent = e.target.value;
    });
  }

  if (colorSwatches.length > 0) {
    colorSwatches.forEach(swatch => {
      swatch.addEventListener('click', () => {
        colorSwatches.forEach(s => s.classList.remove('active'));
        swatch.classList.add('active');
        const customImg = document.getElementById('custom-preview-img');
        if (customImg) customImg.style.opacity = '0.7';
        setTimeout(() => { if (customImg) customImg.style.opacity = '1'; }, 200);
      });
    });
  }

  if (customForm) {
    customForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = customForm.querySelector('button[type="submit"]');
      const originalText = btn.textContent;
      
      cartManager.addItem({ 
        title: 'Custom Tailored Piece', 
        price: 120, 
        img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCRivuaNDSFcdYqUYkmjSF074U70-JL_PJ8mGVV7dRfbQ6YLwSjUoSUQiyK8avW-diiTSw3jPxh0eJci8qIhbqun0qfiPDUrG_dyBQBAY-t0rWlYoXBFJdf128009PIKVxeIfJ3aD3e2gGuEm9sl09AOf0_i4ZXpfhZyxLzOk0SGTYV_6Llu3fCZQNiuPV5prxlDzwTTFNgSGFKuD8bUFo98RdeIPRVTEwltzIZ_gQvfgoEc2kB-Aupl33uq0pGiT9roMB3xamMm_b5' 
      });
      
      btn.textContent = 'Custom Item Added!';
      btn.style.backgroundColor = '#191c1d';
      
      setTimeout(() => {
        btn.textContent = originalText;
        btn.style.backgroundColor = '';
        customForm.reset();
        if (customTextOverlay) customTextOverlay.textContent = '';
      }, 2000);
    });
  }

  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = contactForm.querySelector('button[type="submit"]');
      const originalText = btn.textContent;
      
      btn.textContent = 'Message Sent';
      btn.classList.add('success');
      
      setTimeout(() => {
        btn.textContent = originalText;
        btn.classList.remove('success');
        contactForm.reset();
      }, 3000);
    });
  }
});
