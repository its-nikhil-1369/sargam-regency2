import './style.css'

// Premium Scroll & Animation Engine
document.addEventListener('DOMContentLoaded', () => {

  // Page Transitions removed as requested


  // 0. Inject Luxury UI Elements
  const injectUI = () => {
    if (!document.querySelector('.scroll-progress')) {
      const progress = document.createElement('div');
      progress.className = 'scroll-progress';
      document.body.appendChild(progress);
    }
  };
  injectUI();

  const progress = document.querySelector('.scroll-progress');

  // 1. Scroll Progress & Header Logic
  window.addEventListener('scroll', () => {
    // Progress Bar
    if (progress) {
      const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
      const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scrolled = (winScroll / height) * 100;
      progress.style.width = scrolled + "%";
    }

    // Header Sophistication
    const header = document.querySelector('header');
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    // Parallax Hero
    const hero = document.querySelector('.hero');
    if (hero) {
      hero.style.backgroundPositionY = (window.pageYOffset * 0.5) + 'px';
    }
  });

  // 3. Staggered reveal observer
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.reveal').forEach((el) => {
    revealObserver.observe(el);
  });

  // 4. Mobile Menu
  const menuBtn = document.querySelector('.mobile-menu-btn');
  const navLinks = document.querySelector('.nav-links');

  if (menuBtn) {
    menuBtn.addEventListener('click', () => {
      navLinks.classList.toggle('mobile-active');
      const icon = menuBtn.querySelector('i');
      if (icon) {
        icon.classList.toggle('fa-bars');
        icon.classList.toggle('fa-xmark');
      }
      document.body.style.overflow = navLinks.classList.contains('mobile-active') ? 'hidden' : 'auto';
    });
  }

  // 4a. Scroll-Linked Widget Color Engine
  const setupScrollReactors = () => {
    const widgets = document.querySelectorAll('.room-details-widget');
    if (!widgets.length) return;

    window.addEventListener('scroll', () => {
      widgets.forEach(widget => {
        const parent = widget.closest('.room-card');
        if (!parent) return;

        const rect = parent.getBoundingClientRect();
        const viewportHeight = window.innerHeight;

        // Calculate centrality (0 = centered, >0 = offset)
        const centerOffset = Math.abs((rect.top + rect.height / 2) - viewportHeight / 2);
        const maxDistance = viewportHeight / 1.2;

        // Map distance to opacity (starts at 0.3, goes to 0.9 depending on closeness to center)
        let intensity = 1 - (centerOffset / maxDistance);
        intensity = Math.max(0, Math.min(1, intensity));

        const bgOpacity = 0.3 + (intensity * 0.65);
        const borderOpacity = 0.1 + (intensity * 0.3);

        // Apply decent dark theme reacting to scroll
        widget.style.backgroundColor = `rgba(15, 15, 15, ${bgOpacity})`;
        widget.style.borderColor = `rgba(212, 176, 108, ${borderOpacity})`;
        widget.style.backdropFilter = `blur(${5 + (intensity * 10)}px)`;
      });
    }, { passive: true });
  };
  setupScrollReactors();

  // 5. Advanced Booking Bar Engine
  const setupAdvancedBooking = () => {
    const bookingBar = document.querySelector('.advanced-booking-bar');
    if (!bookingBar) return;

    const locationTrigger = document.querySelector('.location-item');
    const locationPopover = document.getElementById('location-popover');
    const destInput = document.getElementById('destination');
    const dateTrigger = document.getElementById('date-range-picker');
    const guestTrigger = document.getElementById('guest-trigger');
    const guestPopover = document.getElementById('guest-popover');
    const addRoomBtn = document.getElementById('add-room-btn');
    const roomsContainer = document.getElementById('rooms-container');
    const guestDisplay = document.getElementById('guest-display');

    // --- Popover Toggles ---
    const closeAllPopovers = () => {
      locationPopover.classList.remove('active');
      guestPopover.classList.remove('active');
    };

    locationTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      closeAllPopovers();
      locationPopover.classList.add('active');
    });

    guestTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      closeAllPopovers();
      guestPopover.classList.add('active');
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.booking-item')) {
        closeAllPopovers();
      }
    });

    document.getElementById('close-guest-popover').addEventListener('click', (e) => {
      e.stopPropagation();
      updateGuestSummary();
      closeAllPopovers();
    });

    // --- Location Selection & Search ---
    const locationOptions = document.querySelectorAll('.location-option');

    destInput.addEventListener('input', (e) => {
      const val = e.target.value.toLowerCase();
      locationPopover.classList.add('active'); // Show popover when typing

      locationOptions.forEach(opt => {
        const text = opt.getAttribute('data-value').toLowerCase();
        if (text.includes(val)) {
          opt.style.display = 'flex';
        } else {
          opt.style.display = 'none';
        }
      });
    });

    locationOptions.forEach(opt => {
      opt.addEventListener('click', (e) => {
        e.stopPropagation();
        destInput.value = opt.getAttribute('data-value');
        locationPopover.classList.remove('active');
      });
    });

    // --- Flatpickr Logic ---
    const fp = flatpickr("#date-range-picker", {
      mode: "range",
      minDate: "today",
      dateFormat: "Y-m-d",
      showMonths: window.innerWidth > 768 ? 2 : 1,
      onChange: function (selectedDates, dateStr, instance) {
        if (selectedDates.length === 2) {
          const options = { month: 'long', day: 'numeric' };
          const start = selectedDates[0].toLocaleDateString('en-US', options);
          const end = selectedDates[1].toLocaleDateString('en-US', options);
          document.getElementById('date-display').innerHTML = `${start} &rarr; ${end}`;
          document.getElementById('check-in-date').value = selectedDates[0].toISOString();
          document.getElementById('check-out-date').value = selectedDates[1].toISOString();
        }
      }
    });

    // --- Guest/Room Management ---
    let roomCount = 1;

    const updateGuestSummary = () => {
      let totalAdults = 0;
      let totalChildren = 0;
      const rooms = document.querySelectorAll('.room-entry');

      rooms.forEach(room => {
        totalAdults += parseInt(room.querySelector('.adults-count').textContent);
        totalChildren += parseInt(room.querySelector('.children-count').textContent);
      });

      guestDisplay.textContent = `${rooms.length} Room(s) - ${totalAdults + totalChildren} Guest(s)`;
    };

    const setupCounterListeners = (parentElement) => {
      parentElement.querySelectorAll('.count-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const countSpan = btn.parentElement.querySelector('.count-val');
          let val = parseInt(countSpan.textContent);
          const isPlus = btn.classList.contains('plus');

          if (isPlus) {
            val++;
          } else if (val > 0) {
            // Prevent 0 adults if it's the only guest
            if (btn.dataset.type === 'adults' && val === 1) return;
            val--;
          }

          countSpan.textContent = val;
          updateGuestSummary();
        });
      });
    };

    setupCounterListeners(roomsContainer);

    addRoomBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      roomCount++;
      const roomHtml = `
            <div class="room-entry" data-room="${roomCount}">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
                    <h5 class="room-title" style="margin: 0;">ROOM ${roomCount}</h5>
                    <button type="button" class="remove-room-btn" style="background: none; border: none; color: #e74c3c; font-size: 0.8rem; cursor: pointer;">Remove</button>
                </div>
                <div class="guest-selector">
                    <div class="selector-label"><strong>Adult(s)</strong></div>
                    <div class="counter-control">
                        <button type="button" class="count-btn minus" data-type="adults">-</button>
                        <span class="count-val adults-count">1</span>
                        <button type="button" class="count-btn plus" data-type="adults">+</button>
                    </div>
                </div>
                <div class="guest-selector">
                    <div class="selector-label"><strong>Child(ren)</strong></div>
                    <div class="counter-control">
                        <button type="button" class="count-btn minus" data-type="children">-</button>
                        <span class="count-val children-count">0</span>
                        <button type="button" class="count-btn plus" data-type="children">+</button>
                    </div>
                </div>
            </div>
        `;
      roomsContainer.insertAdjacentHTML('beforeend', roomHtml);
      const lastRoom = roomsContainer.lastElementChild;
      setupCounterListeners(lastRoom);

      lastRoom.querySelector('.remove-room-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        const currentRooms = roomsContainer.querySelectorAll('.room-entry');
        if (currentRooms.length > 1) { // Only remove if there's more than one room
          lastRoom.remove();
          updateGuestSummary();
        } else {
          showLuxuryNotification('At least one room must be selected.', 'error');
        }
      });

      updateGuestSummary();
    });

    // Submit Action
    bookingBar.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = bookingBar.querySelector('button[type="submit"]');
      const originalText = btn.textContent;

      btn.textContent = 'Searching...';
      btn.disabled = true;

      setTimeout(() => {
        const checkIn = document.getElementById('check-in-date').value;
        const checkOut = document.getElementById('check-out-date').value;
        const dest = destInput.value || 'Hotel Sargam Dhule';

        const message = `Booking Inquiry for ${dest}: Dates: ${checkIn || 'TBD'} to ${checkOut || 'TBD'}. ${guestDisplay.textContent}`;
        window.location.href = `contact.html?message=${encodeURIComponent(message)}`;
      }, 1500);
    });
  };
  setupAdvancedBooking();

  // 6. Contact Form Real Email Integration
  const contactForm = document.querySelector('#contact form');
  if (contactForm) {
    // Check for query params to auto-fill
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.has('message')) {
      const msgArea = contactForm.querySelector('textarea');
      if (msgArea) msgArea.value = urlParams.get('message');
    }

    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = contactForm.querySelector('button');
      const originalText = btn.textContent;
      btn.textContent = 'Transmitting...';
      btn.disabled = true;

      const formData = new FormData(contactForm);
      const data = Object.fromEntries(formData.entries());

      // Constructing a detailed message with Action Links for the Admin
      const adminMessage = `
NEW BOOKING/INQUIRY RECEIVED
---------------------------------
Guest Name: ${data.name}
Guest Email: ${data.email}
Guest Phone: ${data.phone}
Subject: ${data.subject || 'N/A'}

Message:
${data.message}

-----------------------------------
ADMIN QUICK ACTIONS (Click to Reply):

✅ ACCEPT BOOKING:
mailto:${data.email}?subject=Booking%20Confirmation%20-%20Hotel%20Sargam%20Dhule&body=Hi%20${data.name},%0D%0A%0D%0AWe%20are%20pleased%20to%20inform%20you%20that%20we%20have%20accepted%20your%20booking%20request.%20The%20rooms%20are%20available%20for%20your%20requested%20dates.%0D%0A%0D%0APlease%20let%20us%20know%20your%20expected%20arrival%20time.%0D%0A%0D%0ABest%20Regards,%0D%0AManager,%20Hotel%20Sargam%20Dhule

❌ REJECT (FULLY BOOKED):
mailto:${data.email}?subject=Booking%20Update%20-%20Hotel%20Sargam%20Dhule&body=Hi%20${data.name},%0D%0A%0D%0AThank%20you%20for%20contacting%20us.%20Unfortunately,%20we%20are%20fully%20booked%20for%20the%20dates%20you%20requested%20and%20cannot%20accommodate%20your%20stay%20at%20this%20time.%0D%0A%0D%0AWe%20hope%20to%20serve%20you%20in%20the%20future.%0D%0A%0D%0ABest%20Regards,%0D%0AManager,%20Hotel%20Sargam%20Dhule
      `;

      try {
        const response = await fetch('https://formsubmit.co/ajax/nikhilpawar12apr@gmail.com', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({
            name: data.name,
            email: data.email,
            phone: data.phone,
            subject: data.subject || 'New Booking/Inquiry',
            message: adminMessage,
            _subject: `🏨 New Booking Request from ${data.name}`
          })
        });

        if (response.ok) {
          showLuxuryNotification('Transmission successful. Our VIP concierge will contact you shortly.', 'success');
          contactForm.reset();
        } else {
          throw new Error('Failed to send');
        }
      } catch (error) {
        showLuxuryNotification('Connection error. Please try again or call us directly.', 'error');
      } finally {
        btn.textContent = originalText;
        btn.disabled = false;
      }
    });
  }

  // 7. Newsletter Integration
  const newsletterForms = document.querySelectorAll('.newsletter-form');
  newsletterForms.forEach(form => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = form.querySelector('button');
      const email = form.querySelector('input[type="email"]').value;

      btn.style.opacity = '0.5';
      btn.disabled = true;

      try {
        await fetch('https://formsubmit.co/ajax/nikhilpawar12apr@gmail.com', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: email,
            _subject: 'New Newsletter Subscription!',
            message: `New subscriber: ${email}`
          })
        });
        showLuxuryNotification('You have been added to our exclusive list.', 'success');
        form.reset();
      } catch (err) {
        showLuxuryNotification('Subscription failed. Please try again.', 'error');
      } finally {
        btn.style.opacity = '1';
        btn.disabled = false;
      }
    });
  });

  // Luxury Notification System
  function showLuxuryNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `luxury-notification ${type}`;
    notification.innerHTML = `
      <div class="notif-content">
        <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
        <span>${message}</span>
      </div>
    `;
    document.body.appendChild(notification);

    setTimeout(() => {
      notification.classList.add('show');
    }, 100);

    setTimeout(() => {
      notification.classList.remove('show');
      setTimeout(() => notification.remove(), 500);
    }, 5000);
  }

  // Customer Utility Features
  // WhatsApp Chat Button
  const whatsappBtn = document.createElement('a');
  whatsappBtn.href = 'https://wa.me/919876543210?text=Hello%20Hotel%20Sargam%20Regency!%20I%20would%20like%20to%20inquire%20about%20room%20availability.';
  whatsappBtn.target = '_blank';
  whatsappBtn.className = 'whatsapp-float';
  whatsappBtn.innerHTML = '<i class="fab fa-whatsapp"></i>';
  whatsappBtn.title = 'Chat with us on WhatsApp';
  document.body.appendChild(whatsappBtn);

  // Click to Call Button (Mobile Only)
  const callBtn = document.createElement('a');
  callBtn.href = 'tel:+919876543210';
  callBtn.className = 'call-float';
  callBtn.innerHTML = '<i class="fas fa-phone-alt"></i>';
  callBtn.title = 'Call us now';
  document.body.appendChild(callBtn);

  // Back to Top Button
  const backToTopBtn = document.createElement('div');
  backToTopBtn.className = 'back-to-top';
  backToTopBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
  backToTopBtn.title = 'Back to top';
  document.body.appendChild(backToTopBtn);

  // Show/Hide Back to Top button
  window.addEventListener('scroll', () => {
    if (window.scrollY > 300) {
      backToTopBtn.classList.add('show');
    } else {
      backToTopBtn.classList.remove('show');
    }
  });

  // Back to Top functionality
  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });

  // 8. Room Filter Functionality
  const setupRoomFilters = () => {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const roomCards = document.querySelectorAll('.room-card');

    if (!filterBtns.length || !roomCards.length) return;

    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        // Remove active class from all buttons
        filterBtns.forEach(b => b.classList.remove('active'));
        // Add active class to clicked button
        btn.classList.add('active');

        const filter = btn.getAttribute('data-filter');

        roomCards.forEach(card => {
          if (filter === 'all') {
            card.style.display = 'block';
            setTimeout(() => card.classList.add('active'), 10);
          } else {
            const category = card.getAttribute('data-category');
            if (category === filter) {
              card.style.display = 'block';
              setTimeout(() => card.classList.add('active'), 10);
            } else {
              card.classList.remove('active');
              setTimeout(() => card.style.display = 'none', 300);
            }
          }
        });
      });
    });
  };
  setupRoomFilters();

});

// 11. Swiper Reviews Initialization (Robust - Moved to Root to ensure init)
const initReviewsSlider = () => {
  // Wait for Swiper to be available if loaded async
  const checkSwiper = setInterval(() => {
    if (typeof Swiper !== 'undefined') {
      clearInterval(checkSwiper);

      const reviewsSlider = document.querySelector('.reviews-slider');
      if (!reviewsSlider) return;

      try {
        new Swiper('.reviews-slider', {
          slidesPerView: 1,
          spaceBetween: 30,
          loop: true,
          speed: 8000,
          allowTouchMove: true,
          autoplay: {
            delay: 0,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
          },
          pagination: {
            el: '.swiper-pagination',
            clickable: true,
          },
          breakpoints: {
            768: {
              slidesPerView: 2,
            },
            1024: {
              slidesPerView: 3,
            },
          }
        });
        console.log('Swiper Initialized Successfully');
      } catch (e) {
        console.error('Swiper Init Failed', e);
      }
    }
  }, 100);
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initReviewsSlider);
} else {
  initReviewsSlider();
}

// 9. Explore Menu Logic (Robust - Moved to Root)
const toggleExploreMenu = (show) => {
  const overlay = document.getElementById('explore-overlay');
  if (overlay) {
    if (show) {
      overlay.classList.add('active');
      overlay.style.visibility = 'visible';
      overlay.style.right = '0';
      document.body.style.overflow = 'hidden';
    } else {
      overlay.classList.remove('active');
      overlay.style.right = '-100%';
      document.body.style.overflow = '';
      setTimeout(() => { if (!overlay.classList.contains('active')) overlay.style.visibility = 'hidden'; }, 500);
    }
  } else {
    // Retry once if loaded late
    setTimeout(() => {
      const retryOverlay = document.getElementById('explore-overlay');
      if (retryOverlay && show) retryOverlay.classList.add('active');
    }, 500);
  }
};

document.addEventListener('click', (e) => {
  const btn = e.target.closest('#explore-btn');
  const closeBtn = e.target.closest('.close-explore');
  const overlay = document.getElementById('explore-overlay');

  if (btn) {
    e.preventDefault();
    e.stopPropagation();
    console.log("Opening Menu via Delegation Root");
    toggleExploreMenu(true);
  } else if (closeBtn) {
    e.preventDefault();
    e.stopPropagation();
    toggleExploreMenu(false);
  } else if (overlay && overlay.classList.contains('active') && !overlay.contains(e.target)) {
    // Check if click was on the button (bubbled up) - already handled by first if.
    // But if we clicked outside overlay AND button, close it.
    if (!btn) toggleExploreMenu(false);
  }
});

// 10. Highlight Current Page in Explore Menu
const highlightCurrentPage = () => {
  const currentPath = window.location.pathname;
  const currentPage = currentPath.substring(currentPath.lastIndexOf('/') + 1) || 'index.html';

  // Get all explore menu links
  const exploreLinks = document.querySelectorAll('.explore-links a');

  exploreLinks.forEach(link => {
    const linkHref = link.getAttribute('href');

    // Check if this link matches current page
    if (linkHref === currentPage ||
      (currentPage === '' && linkHref === 'index.html') ||
      (currentPage === '/' && linkHref === 'index.html')) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
};

// Run on page load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', highlightCurrentPage);
} else {
  highlightCurrentPage();
}

console.log('Hotel Sargam Luxury Engine v3.5 Active');
